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
 *     - `projectTreeItems`, shipped to the page as text, builds the card's items: it renders Mermaid on the first
 *       opening and again on each theme change, since Mermaid takes its colors once, from the page's variables.
 *     - The SVG's styles are scoped to its own class: a `<style>` inside an inline SVG applies to the whole page.
 *
 * Invariants, checked by the test each one names:
 *     - The ASCII, the Mermaid source, the SVG and the JSON of one tree describe the same tree
 *       (`__tests__/project-tree.test.ts`).
 *     - Text that is not a tree as `renderAsciiTree` writes it reads as no tree (`__tests__/project-tree.test.ts`).
 *     - The SVG styles nothing outside itself (`__tests__/project-tree.test.ts`).
 */
import type { TreeNode } from '../project-tree.ts';
import { renderMermaidLib } from './mermaid.ts';

/** A tree's four views, as the page ships them. */
export interface TreeViews {
  readonly ascii: string;
  readonly mermaid: string;
  readonly svg: string;
  readonly json: string;
}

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
    `<svg xmlns="http://www.w3.org/2000/svg" class="project-tree" viewBox="0 0 ${String(width)} ${String(height)}" width="${String(width)}" height="${String(height)}" role="img" aria-label="Generated project tree, ${String(rows.length)} entries">`,
    `<title>${escapeXml(node.name)}: generated project tree</title>`,
    '<style>.project-tree text{font:13px var(--mono,ui-monospace,monospace);fill:var(--fg,#141312);' +
      'dominant-baseline:middle}.project-tree .dir{font-weight:600}' +
      '.project-tree path{fill:none;stroke:var(--border,#b8b5b0);stroke-width:1.2}</style>',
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

/**
 * Builds a scenario card's tree items, in the page: the Mermaid render with its source in a nested item, the SVG,
 * then the four downloads. Shipped as text (`clientHelpers`), so it reads nothing outside its body but
 * `renderMermaidLib`, shipped beside it.
 *
 * @param scenario - The scenario's name, for labels and file names.
 * @param tree - The tree's four views.
 * @param signal - Aborted when the card leaves the page: it ends the card's listening to theme changes.
 * @returns The elements to append after the tree's ASCII log.
 * @example
 * logs.append(...projectTreeItems('pnpm, blog', scenario.tree, cards.signal));
 */
export function projectTreeItems(scenario: string, tree: TreeViews, signal: AbortSignal): HTMLElement[] {
  const parseSvg = (text: string): SVGElement | undefined => {
    const root = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    const node = root.tagName.toLowerCase() === 'svg' ? document.importNode(root, true) : undefined;

    return node instanceof SVGElement ? node : undefined;
  };

  const box = (): HTMLElement => {
    const div = document.createElement('div');
    const drawn = parseSvg(tree.svg);

    div.className = 'sc-tree';

    if (drawn !== undefined) {
      // Several scenarios on one page: each tree is told by its own.
      drawn.setAttribute('aria-label', `Generated project tree of ${scenario}`);
      div.append(drawn);
    }

    return div;
  };

  const item = (title: string, ...content: Node[]): HTMLDetailsElement => {
    const details = document.createElement('details');
    const summary = document.createElement('summary');

    details.className = 'sc-log';
    summary.textContent = title;
    details.append(summary, ...content);

    return details;
  };

  const download = (text: string, filename: string, type: string): void => {
    const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
    const a = document.createElement('a');

    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    // Some browsers (Safari) read the blob after the click returns: revoking it at once can save nothing.
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  const canvas = box();
  const source = document.createElement('pre');

  source.textContent = tree.mermaid;
  const mermaid = item('Generated project tree: Mermaid', canvas, item('Mermaid source', source));

  // The SVG stands in until Mermaid has drawn, and again before each new drawing: Mermaid keeps the container's
  // first child as its fallback, and replaces it only if it is still there.
  const render = (): void => {
    canvas.replaceChildren(...box().childNodes);
    renderMermaidLib(canvas, tree.mermaid, {
      spacing: { node: 10, rank: 48 },
      onSvg: (svg) => {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', `Generated project tree of ${scenario}, rendered by Mermaid`);
        // A left-to-right tree puts its root halfway down a tall drawing: open the canvas on it.
        const root = svg.querySelector('g.node');

        if (root !== null) {
          const top = root.getBoundingClientRect().top - canvas.getBoundingClientRect().top + canvas.scrollTop;

          canvas.scrollTop = Math.max(0, top - canvas.clientHeight / 3);
        }
      },
    });
  };

  let rendered = false;

  mermaid.addEventListener('toggle', () => {
    if (!mermaid.open || rendered) return;

    rendered = true;
    render();
  });
  window.addEventListener(
    'dash:theme',
    () => {
      if (rendered) render();
    },
    { signal },
  );

  const stem = `${
    scenario
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'project'
  }-tree`;

  const downloads = document.createElement('div');

  downloads.className = 'sc-downloads';
  downloads.setAttribute('role', 'group');
  downloads.setAttribute('aria-label', `Download the generated project tree of ${scenario}`);
  const intro = document.createElement('span');

  intro.textContent = 'Download the tree:';
  downloads.append(intro);

  for (const [label, text, ext, type] of [
    ['SVG', tree.svg, 'svg', 'image/svg+xml'],
    ['ASCII', tree.ascii, 'txt', 'text/plain'],
    ['Mermaid', tree.mermaid, 'mmd', 'text/plain'],
    ['JSON', tree.json, 'json', 'application/json'],
  ] as const) {
    const button = document.createElement('button');

    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-label', `Download the tree as ${label}`);
    button.addEventListener('click', () => {
      download(text, `${stem}.${ext}`, type);
    });
    downloads.append(button);
  }

  return [mermaid, item('Generated project tree: SVG', box()), downloads];
}
