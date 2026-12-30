import { compileMDX } from '@content-collections/mdx';
import remarkGfm from 'remark-gfm';
import { expect, it } from 'vitest';

import type { HastNode } from '../headings.js';
import { llmsMarkdownOf, remarkCitations } from '../llms.js';
import { createMdxTransform, type CacheFn } from '../mdx.js';

const page = {
  _meta: { filePath: 'page.mdx', fileName: 'page.mdx', extension: 'mdx', path: 'page', directory: '' },
  content: 'Note[^citation-1]. First [@a], again [@a]. `[@missing]` [link [@missing]](/x)\n\n[^citation-1]: Written.',
};

function descendants(node: HastNode): HastNode[] {
  return [node, ...(node.children ?? []).flatMap(descendants)];
}

const cache: CacheFn = async (input, compute) => compute(input);

it.each([
  ['en', 'Footnotes', 'Back to reference'],
  ['fr', 'Notes', 'Retour à la référence'],
])(
  'renders accessible %s notes and one plain-text source with two return links',
  async (language, label, backLabel) => {
    let nodes: HastNode[] = [];

    const transform = createMdxTransform({
      compile: compileMDX,
      remarkPlugins: [remarkGfm],
      footnotes: ({ directory }) => ({
        label: directory === language ? label : '',
        backLabel,
        bibliography: { a: '<Book>', unused: 'Unused' },
      }),
      rehypePlugins: [
        () => (root: HastNode) => {
          nodes = descendants(root);
        },
      ],
    });

    const result = await transform({ ...page, _meta: { ...page._meta, directory: language } }, { cache });

    expect(result.headings).toEqual([]);
    expect(nodes.find((n) => n.properties?.['id'] === 'footnote-label')?.children?.[0]?.value).toBe(label);
    const links = nodes.filter((n) => n.tagName === 'a').map((n) => n.properties);
    const refs = links.filter((p) => p?.['dataFootnoteRef'] !== undefined);

    expect(refs).toHaveLength(3);
    const notes = nodes.filter((n) => n.tagName === 'li');

    expect(notes).toHaveLength(2);
    expect(new Set(refs.map((p) => p?.['id'])).size).toBe(3);
    expect(new Set(notes.map((n) => n.properties?.['id'])).size).toBe(2);
    expect(refs.map((p) => p?.['href'])).toEqual([0, 1, 1].map((i) => '#' + String(notes[i]?.properties?.['id'])));
    expect(refs.every((p) => String(p?.['ariaDescribedBy']) === 'footnote-label')).toBe(true);
    expect(links.filter((p) => p?.['dataFootnoteBackref'] !== undefined)).toMatchObject(
      refs.map((p, i) => ({
        href: '#' + String(p?.['id']),
        ariaLabel: backLabel + ' ' + String(['1', '2', '2-2'][i]),
      })),
    );
    expect(nodes.map((n) => n.value).join('')).toContain('<Book>');
    expect(nodes.map((n) => n.value).join('')).not.toContain('Unused');
  },
);

it('rejects unknown citations, including inherited names', async () => {
  const transform = createMdxTransform({
    compile: compileMDX,
    remarkPlugins: [remarkGfm],
    footnotes: () => ({ label: 'Notes', backLabel: 'Back', bibliography: {} }),
  });

  await expect(transform({ ...page, content: '[@constructor]' }, { cache })).rejects.toThrow('constructor');
});

/** The headings, the tags and the text of a page that may cite these sources. */
async function rendered(content: string) {
  let nodes: HastNode[] = [];

  const transform = createMdxTransform({
    compile: compileMDX,
    remarkPlugins: [remarkGfm],
    footnotes: () => ({
      label: 'Notes',
      backLabel: 'Back',
      bibliography: { a: 'Atlas', müller2020: 'Müller', 'doi/10.1+x y': 'Paper' },
    }),
    rehypePlugins: [
      () => (root: HastNode) => {
        nodes = descendants(root);
      },
    ],
  });

  const { headings } = await transform({ ...page, content }, { cache });

  return { headings, nodes, text: nodes.map((node) => node.value ?? '').join('') };
}

it('cites a key of any alphabet, and refuses a marker that would reach the reader', async () => {
  const { text } = await rendered('[@müller2020] and [@doi/10.1+x y].');

  expect(text).toContain('Müller');
  expect(text).toContain('Paper');
  expect(text).not.toContain('[@');

  for (const marker of ['[@muller2020]', '[@]', '[@a *b*]']) await expect(rendered(marker)).rejects.toThrow('[@');
});

it('leaves an escaped marker as it is, beside one that cites', async () => {
  const { text } = await rendered('> Write \\[@a] or \\[@everyone]\n> to cite [@a].');

  expect(text).toContain('Write [@a] or [@everyone]\nto cite 1.');
  expect(text).toContain('Atlas');
});

it('cites nothing inside a component that is a link', async () => {
  const { nodes, text } = await rendered('<Card href="/x">See [@a]</Card> <Note>See [@a]</Note>');

  expect(text).toContain('See [@a]');
  expect(nodes.filter((node) => node.properties?.['dataFootnoteRef'] !== undefined)).toHaveLength(1);
});

it('keeps the numbers of the notes out of the headings and their anchors', async () => {
  const { headings } = await rendered('First[^n].\n\n## Relief [@a]\n\n## Rivers[^n]\n\n[^n]: Note.');

  expect(headings).toEqual([
    { id: 'relief', text: 'Relief', depth: 2 },
    { id: 'rivers', text: 'Rivers', depth: 2 },
  ]);
});

it('gives the Markdown for LLMs the same sources', () => {
  const markdown = llmsMarkdownOf('See [@a], not \\[@b].', { remarkPlugins: [[remarkCitations, { a: 'Atlas' }]] });

  expect(markdown).toBe('See [^citation-1], not \\[@b].\n\n[^citation-1]: Atlas\n');
});

it('keys cached pages by their labels and source data', async () => {
  const keys = new Set<string>();

  const track: CacheFn = async (input, compute, options) => {
    keys.add(options?.key ?? '');

    return compute(input);
  };

  for (const [label, a] of [
    ['Notes', 'One'],
    ['Notes', 'Two'],
    ['Sources', 'Two'],
  ] as const) {
    const transform = createMdxTransform({
      compile: compileMDX,
      remarkPlugins: [remarkGfm],
      footnotes: () => ({ label, backLabel: 'Back', bibliography: { a } }),
    });

    await transform(page, { cache: track });
  }

  expect(keys.size).toBe(3);
});
