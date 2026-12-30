import { compileMDX } from '@content-collections/mdx';
import remarkGfm from 'remark-gfm';
import { expect, it } from 'vitest';

import type { HastNode } from '../headings.js';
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
