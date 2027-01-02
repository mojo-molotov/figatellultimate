import { compileMDX } from '@content-collections/mdx';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { expect, it } from 'vitest';

import { llmsFullOf } from '../../../site/src/llms.js';
import type { HastNode } from '../headings.js';
import { llmsMarkdownOf, remarkCitations } from '../llms.js';
import { createMdxTransform, type CacheFn } from '../mdx.js';

const page = {
  _meta: { filePath: 'page.mdx', fileName: 'page.mdx', extension: 'mdx', path: 'page', directory: '' },
  content: 'Note[^citation-a]. First [@a], again [@a]. `[@missing]` [link [@missing]](/x)\n\n[^citation-a]: Written.',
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

/** A page's Markdown for LLMs, with these sources. */
const forLlms = (content: string, components = {}) =>
  llmsMarkdownOf(content, {
    components,
    remarkPlugins: [[remarkCitations, { a: 'Atlas', A: 'Upper', b: 'Book', 'a b': 'Spaced' }]],
  });

it('gives the Markdown for LLMs the same sources', () => {
  expect(forLlms('See [@a], not \\[@b].')).toBe('See [^citation-a], not \\[@b].\n\n[^citation-a]: Atlas\n');
});

it('names a source by its key, so that pages joined in one file never swap theirs', () => {
  const joined = ['[@a]', '[@b]', '[@A]', '[@a b]'].map((page) => forLlms(page)).join('\n');
  const sources = [...joined.matchAll(/^\[\^(.+)\]: (.+)$/gm)].map(([, name, source]) => [name, source]);

  expect(sources.map(([, source]) => source)).toEqual(['Atlas', 'Book', 'Upper', 'Spaced']);
  expect(new Set(sources.map(([name]) => name?.toLowerCase())).size).toBe(4);
});

it.each([
  ['an email address', 'Write \\[@zz] at docs/me@x.com, then [@a].'],
  ['a bare address', '**Bold** \\[@zz] on site:www.x.com, then [@a].'],
  ['a component', '<Note title="[@zz]">Write \\[@zz] to docs/me@x.com, then [@a].</Note>'],
  ['an escaped @', 'Write [\\@zz], then [@a].'],
  ['an entity', 'Write &#91;@zz], then [@a].'],
])('keeps an escaped marker beside %s', async (_, content) => {
  const { nodes, text } = await rendered(content);

  expect(text).toContain('[@zz]');
  expect(text).toContain('Atlas');
  expect(nodes.filter((node) => node.properties?.['dataFootnoteRef'] !== undefined)).toHaveLength(1);
});

it('leaves out of the Markdown for LLMs a note that only a removed passage cites', () => {
  const markdown = forLlms(
    [
      'Text [@b] <llm-exclude>and [@a], or [^mine]</llm-exclude> <Gone>[@A]</Gone> <Kept>[@a b]</Kept> end.',
      '[^mine]: For readers, as [^other] says.',
      '[^other]: Too.',
      '[^unused]: Written.',
    ].join('\n\n'),
    { Gone: () => '', Kept: (_: unknown, content: string) => content },
  );

  for (const kept of ['Book', 'Spaced', 'Written.']) expect(markdown).toContain(kept);

  for (const gone of ['Atlas', 'Upper', 'For readers', 'Too.']) expect(markdown).not.toContain(gone);
});

it('keeps each page’s handwritten footnotes apart in llms-full.txt when parsed as GFM', () => {
  const pageA = forLlms('Note[^map], inline `[^map]` and [@a].\n\n```md\n[^map]\n```\n\n[^map]: Map of A.');
  const pageB = forLlms('Note[^map], inline `[^map]` and [@a].\n\n```md\n[^map]\n```\n\n[^map]: Map of B.');

  // Each page's standalone .md keeps the author's original footnote identifier.
  expect(pageA).toContain('Note[^map]');
  expect(pageA).toContain('[^map]: Map of A.');
  expect(pageB).toContain('Note[^map]');
  expect(pageB).toContain('[^map]: Map of B.');

  const full = llmsFullOf({
    title: 'Site',
    site: { origin: 'https://x.com', defaultLocale: 'en' },
    pages: [
      { url: '/a.md', markdown: pageA },
      { url: '/b.md', markdown: pageB },
    ],
  });

  interface MdNode {
    readonly type: string;
    readonly identifier?: string | undefined;
    readonly value?: unknown;
    readonly children?: readonly MdNode[] | undefined;
  }

  const tree: MdNode = unified().use(remarkParse).use(remarkGfm).parse(full);
  const definitions = new Map<string, string[]>();
  const references: string[] = [];
  const codes: string[] = [];

  const textOf = (node: MdNode): string =>
    typeof node.value === 'string' ? node.value : (node.children ?? []).map(textOf).join('');

  const walk = (node: MdNode): void => {
    if (node.type === 'footnoteDefinition' && node.identifier !== undefined) {
      const key = node.identifier.toLowerCase();

      definitions.set(key, [...(definitions.get(key) ?? []), textOf(node).trim()]);
    }

    if (node.type === 'footnoteReference' && node.identifier !== undefined)
      references.push(node.identifier.toLowerCase());

    if ((node.type === 'code' || node.type === 'inlineCode') && typeof node.value === 'string') codes.push(node.value);

    for (const child of node.children ?? []) walk(child);
  };

  walk(tree);

  // First reference on page A resolves to Map of A.; first reference on page B resolves to Map of B.
  const resolved = references.map((id) => definitions.get(id)?.[0]);

  expect(resolved).toEqual(['Map of A.', 'Atlas', 'Map of B.', 'Atlas']);
  // Handwritten notes have unique definitions (no duplicate keys); code spans and blocks stay verbatim.
  expect(definitions.get(references[0] ?? '')).toEqual(['Map of A.']);
  expect(definitions.get(references[2] ?? '')).toEqual(['Map of B.']);
  expect(codes).toEqual(['[^map]', '[^map]', '[^map]', '[^map]']);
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
