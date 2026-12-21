/**
 * The Scaffolding dashboard's views of a generated project's tree, built once when the page is written: the ASCII the
 * workflow printed is read back into a tree, which becomes Mermaid source, a standalone SVG and JSON. The page
 * shows the Mermaid render and the SVG, and offers the four as downloads.
 *
 *     report.md ── ASCII ──> parseAsciiTree ──> TreeNode ──┬──> treeToMermaid ──> Mermaid source
 *                                                          ├──> treeToSvg ──────> SVG
 *                                                          └──> treeToJson ─────> JSON
 *
 * Key design decisions:
 *     - The views come from the ASCII in the report, not from the disk: the report is all the dashboard has, and
 *       the four downloads then describe the same tree by construction.
 *     - The SVG is drawn here, without Mermaid: it is the view that needs no script from a CDN, and the one the
 *       Mermaid canvas shows until Mermaid has loaded, or when it fails to.
 *     - The SVG reads the page's colors through CSS variables, with fallbacks that keep the downloaded file readable
 *       on its own.
 *
 * Invariants, checked by `__tests__/project-tree.test.ts`:
 *     - The ASCII, the Mermaid source, the SVG and the JSON of one tree describe the same tree.
 *     - Text that is not a tree as `renderAsciiTree` writes it reads as no tree.
 */
import type { TreeNode } from '../project-tree.ts';

const BRANCH = /^((?:│ {3}| {4})*)(├── |└── )(.+)$/;

const make = (label: string, children?: TreeNode[]): TreeNode =>
  label.endsWith('/') ? { name: label.slice(0, -1), children: children ?? [] } : { name: label };

/**
 * Reads back a tree written by `renderAsciiTree`.
 *
 * @param text - The ASCII tree: a root directory ending in `/`, then one line per entry.
 * @returns The tree, or `undefined` when the text is not one (a message in its place, a file as the root, a line
 *     out of the grammar or deeper than its parent allows).
 * @example
 * parseAsciiTree('site/\n└── package.json'); // { name: 'site', children: [{ name: 'package.json' }] }
 */
export function parseAsciiTree(text: string): TreeNode | undefined {
  const [first, ...rest] = text.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');

  if (first === undefined || !first.endsWith('/') || first.length < 2) return undefined;

  const root: TreeNode[] = [];
  // The children of the open directory at each depth, the root's at depth 0.
  const stack: TreeNode[][] = [root];

  for (const line of rest) {
    const match = BRANCH.exec(line);

    if (match === null) return undefined;

    const depth = (match[1] ?? '').length / 4;
    const siblings = stack[depth];
    const label = match[3] ?? '';

    if (siblings === undefined || label === '/') return undefined;

    const children: TreeNode[] = [];
    const node = make(label, children);

    siblings.push(node);
    stack.length = depth + 1;

    if (node.children !== undefined) stack.push(children);
  }

  return { name: first.slice(0, -1), children: root };
}

const preorder = (node: TreeNode): { node: TreeNode; depth: number; parent: number }[] => {
  const rows: { node: TreeNode; depth: number; parent: number }[] = [{ node, depth: 0, parent: -1 }];

  const visit = (entry: TreeNode, level: number, at: number): void => {
    for (const child of entry.children ?? []) {
      const index = rows.length;

      rows.push({ node: child, depth: level + 1, parent: at });
      visit(child, level + 1, index);
    }
  };

  visit(node, 0, 0);

  return rows;
};

const labelOf = (node: TreeNode): string => (node.children === undefined ? node.name : `${node.name}/`);

/**
 * Writes a tree as a Mermaid flowchart, left to right: a node per entry, labeled as in the ASCII, and an edge from
 * each directory to each of its entries, in order.
 *
 * @param node - The tree's root.
 * @returns The Mermaid source, `#` and `"` in names written as Mermaid entities.
 * @example
 * treeToMermaid({ name: 'site', children: [{ name: 'a.md' }] }); // 'flowchart LR\n  n0["site/"]\n  n1["a.md"]\n ...'
 */
export function treeToMermaid(node: TreeNode): string {
  const rows = preorder(node);
  const quote = (text: string): string => text.replaceAll('#', '#35;').replaceAll('"', '#quot;');
  const directories = rows.flatMap((row, index) => (row.node.children === undefined ? [] : [`n${String(index)}`]));

  return [
    'flowchart LR',
    ...rows.map((row, index) => `  n${String(index)}["${quote(labelOf(row.node))}"]`),
    ...rows.flatMap((row, index) => (row.parent < 0 ? [] : [`  n${String(row.parent)} --> n${String(index)}`])),
    '  classDef directory font-weight:bold',
    `  class ${directories.join(',')} directory`,
  ].join('\n');
}

const ROW = 22;
const INDENT = 20;
const PAD = 12;
// A monospace character at 13px is about 7.8px wide; the width only has to hold the longest name.
const CHAR = 7.8;

const escapeXml = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/**
 * Draws a tree as a standalone SVG: one row per entry, indented by depth, an elbow from each directory to its entries.
 *
 * @param node - The tree's root.
 * @returns The SVG document: each name is a `<text>` carrying its `data-depth`, a directory's its `class="dir"`.
 * @example
 * treeToSvg({ name: 'site', children: [{ name: 'a.md' }] }); // '<svg xmlns="http://www.w3.org/2000/svg" ...'
 */
export function treeToSvg(node: TreeNode): string {
  const rows = preorder(node);
  const x = (depth: number): number => PAD + depth * INDENT;
  const y = (index: number): number => PAD + index * ROW + ROW / 2;

  const width = Math.ceil(Math.max(...rows.map((row) => x(row.depth) + 14 + labelOf(row.node).length * CHAR)) + PAD);

  const height = PAD * 2 + rows.length * ROW;

  const links = rows.flatMap((row, index) =>
    row.parent < 0
      ? []
      : [
          `M${String(x(row.depth - 1) + 4)} ${String(y(row.parent) + 7)}V${String(y(index))}H${String(x(row.depth) + 2)}`,
        ],
  );

  const texts = rows.map((row, index) => {
    const dir = row.node.children === undefined ? '' : ' class="dir"';

    return `<text x="${String(x(row.depth) + 6)}" y="${String(y(index))}" data-depth="${String(row.depth)}"${dir}>${escapeXml(labelOf(row.node))}</text>`;
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(width)} ${String(height)}" width="${String(width)}" height="${String(height)}" role="img" aria-label="Generated project tree, ${String(rows.length)} entries">`,
    `<title>${escapeXml(node.name)}: generated project tree</title>`,
    '<style>text{font:13px var(--mono,ui-monospace,monospace);fill:var(--fg,#141312);dominant-baseline:middle}' +
      '.dir{font-weight:600}path{fill:none;stroke:var(--border,#b8b5b0);stroke-width:1.2}</style>',
    `<path d="${links.join('')}"/>`,
    ...texts,
    '</svg>',
  ].join('\n');
}

/**
 * Writes a tree as JSON: `{ "name", "children" }` for a directory, `{ "name" }` for a file.
 *
 * @param node - The tree's root.
 * @returns The JSON, indented by two spaces.
 * @example
 * treeToJson({ name: 'site', children: [] }); // '{\n  "name": "site",\n  "children": []\n}'
 */
export function treeToJson(node: TreeNode): string {
  return JSON.stringify(node, null, 2);
}
