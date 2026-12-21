import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterEach, describe, expect, it } from 'vitest';

import { parseAsciiTree, treeToJson, treeToMermaid, treeToSvg } from '../dashboards/tree-views.ts';
import { readProjectTree, renderAsciiTree, renderProjectTree, type TreeNode } from '../project-tree.ts';

const root = mkdtempSync(join(tmpdir(), 'project-tree-'));

/** Rebuilds a tree from its entries in preorder, each with its depth and its label as in the ASCII. */
function fromPreorder(rows: readonly { readonly depth: number; readonly label: string }[]): TreeNode | undefined {
  const made = rows.map(({ label }): { name: string; children?: TreeNode[] } =>
    label.endsWith('/') ? { name: label.slice(0, -1), children: [] } : { name: label },
  );

  const open: { children: TreeNode[] }[] = [];

  for (const [index, row] of rows.entries()) {
    const node = made[index];

    if (node === undefined) return undefined;

    if (row.depth > 0) open[row.depth - 1]?.children.push(node);

    if (node.children !== undefined) open[row.depth] = { children: node.children };
  }

  return made[0];
}

/** Reads a tree back from the Mermaid source: node labels, then the edges in their order. */
function fromMermaid(source: string): TreeNode | undefined {
  const labels = new Map<string, string>();
  const parents = new Map<string, string>();
  const order: string[] = [];

  for (const line of source.split('\n')) {
    const node = /^ {2}(n\d+)\["([^"]*)"\]$/.exec(line);
    const edge = /^ {2}(n\d+) --> (n\d+)$/.exec(line);

    if (node?.[1] !== undefined) {
      labels.set(node[1], (node[2] ?? '').replaceAll('#quot;', '"').replaceAll('#35;', '#'));
      order.push(node[1]);
    }

    if (edge?.[1] !== undefined && edge[2] !== undefined) parents.set(edge[2], edge[1]);
  }

  const depth = (id: string): number => {
    const parent = parents.get(id);

    return parent === undefined ? 0 : depth(parent) + 1;
  };

  return fromPreorder(order.map((id) => ({ depth: depth(id), label: labels.get(id) ?? '' })));
}

/** Reads a tree back from the SVG: each `<text>` in order, with its depth. */
function fromSvg(svg: string): TreeNode | undefined {
  const unescape = (text: string): string =>
    text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');

  return fromPreorder(
    [...svg.matchAll(/<text [^>]*data-depth="(\d+)"[^>]*>([^<]*)<\/text>/g)].map((match) => ({
      depth: Number(match[1]),
      label: unescape(match[2] ?? ''),
    })),
  );
}

describe('renderProjectTree', () => {
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('renders every nested file as a tree, with directories first and caches excluded @allure.label.severity:trivial', () => {
    mkdirSync(join(root, 'app', '[locale]'), { recursive: true });
    mkdirSync(join(root, 'content', 'posts'), { recursive: true });
    mkdirSync(join(root, 'node_modules', 'package'), { recursive: true });
    mkdirSync(join(root, '.next', 'server'), { recursive: true });
    mkdirSync(join(root, '.figatellultimate', 'pages'), { recursive: true });
    mkdirSync(join(root, '.content-collections', 'cache'), { recursive: true });
    mkdirSync(join(root, '.git', 'objects'), { recursive: true });
    mkdirSync(join(root, 'scaffolding-report'), { recursive: true });
    writeFileSync(join(root, 'app', '[locale]', 'page.tsx'), 'page');
    writeFileSync(join(root, 'content', 'posts', 'first.mdx'), 'first');
    writeFileSync(join(root, 'package.json'), '{}');
    writeFileSync(join(root, 'tsconfig.json'), '{}');
    writeFileSync(join(root, 'node_modules', 'package', 'index.js'), 'ignored');
    writeFileSync(join(root, '.next', 'server', 'app.js'), 'ignored');
    writeFileSync(join(root, '.figatellultimate', 'pages', 'index.js'), 'ignored');
    writeFileSync(join(root, '.content-collections', 'cache', 'index.js'), 'ignored');
    writeFileSync(join(root, '.git', 'objects', 'object'), 'ignored');
    writeFileSync(join(root, 'scaffolding-report', 'report.md'), 'ignored');

    expect(renderProjectTree(root)).toBe(
      `${basename(root)}/\n` +
        '├── app/\n' +
        '│   └── [locale]/\n' +
        '│       └── page.tsx\n' +
        '├── content/\n' +
        '│   └── posts/\n' +
        '│       └── first.mdx\n' +
        '├── package.json\n' +
        '└── tsconfig.json',
    );
  });

  it('downloads the same tree as ASCII, Mermaid, SVG and JSON @allure.label.severity:normal', () => {
    // An empty directory, and deeper branches closed before a sibling directory.
    mkdirSync(join(root, 'app', '[locale]', '(site)'), { recursive: true });
    mkdirSync(join(root, 'content', 'posts'), { recursive: true });
    mkdirSync(join(root, 'empty'), { recursive: true });
    writeFileSync(join(root, 'app', '[locale]', '(site)', 'page.tsx'), 'page');
    writeFileSync(join(root, 'app', 'notes.md'), 'notes');
    writeFileSync(join(root, 'content', 'posts', 'first.mdx'), 'first');
    writeFileSync(join(root, 'package.json'), '{}');

    const read = readProjectTree(root);

    // Names Mermaid and XML both escape, which Windows refuses on a disk.
    const odd: TreeNode = {
      name: 'site',
      children: [{ name: 'a "quoted" #35; <b>&', children: [{ name: '"x".md' }] }],
    };

    expect(read.children?.map((entry) => entry.name)).toEqual(['app', 'content', 'empty', 'package.json']);
    expect(renderProjectTree(root)).toBe(renderAsciiTree(read));

    for (const tree of [read, odd]) {
      expect(parseAsciiTree(renderAsciiTree(tree))).toEqual(tree);
      expect(fromMermaid(treeToMermaid(tree))).toEqual(tree);
      expect(fromSvg(treeToSvg(tree))).toEqual(tree);
      expect(JSON.parse(treeToJson(tree))).toEqual(tree);
    }

    // Inline in the page, the SVG's own styles reach only its own elements.
    const svg = treeToSvg(read);
    const selectors = [...(/<style>([^<]*)<\/style>/.exec(svg)?.[1] ?? '').matchAll(/([^{}]+)\{[^}]*\}/g)];

    expect(svg).toMatch(/^<svg [^>]*class="project-tree"/);
    expect(selectors.length).toBeGreaterThan(0);
    expect(selectors.filter((rule) => !(rule[1] ?? '').startsWith('.project-tree '))).toEqual([]);
  });

  it.each([
    ['a message in the place of the tree', 'The project directory was not created.'],
    ['a file as the root', 'package.json'],
    ['a root with no name', '/\n└── a.md'],
    ['a line out of the grammar', 'site/\n├── app/\nnot a branch'],
    ['an entry deeper than its parent allows', 'site/\n└── a.md\n    └── b.md'],
  ])('reads %s as no tree @allure.label.severity:minor', (_case, text) => {
    expect(parseAsciiTree(text)).toBeUndefined();
  });
});
