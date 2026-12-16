/**
 * The gallery of the packages' dependency graphs: one of the whole workspace, one per package, drawn by Graphviz.
 *
 *     dependency-cruiser (its own rules' configuration) ──> DOT ──> Graphviz (WebAssembly) ──> SVG, light and dark
 *                                                                                          ──> report.md
 *     report.md + graphs/*.svg ──> reports-index.ts ──> a page of the reports' site (`.github/workflows/graphs.yml`)
 *
 *     pnpm graphs [<folder>]   writes them, in `.tmp/dependency-graphs` by default
 *
 * Key design decisions:
 *     - The graphs are read by the tool that enforces the boundaries, with the same configuration: what they show is
 *       what is checked. Rejected: madge, a second reader of the same imports.
 *     - Graphviz comes from npm (`@viz-js/viz`), compiled to WebAssembly: nothing to install on a machine or in CI.
 *     - Colors are a stylesheet inside each SVG, which wins over the attributes Graphviz writes: an image follows the
 *       reader's theme without the page's help.
 *     - Tests are left out: they may wire anything together, and would hide the structure.
 *
 * Invariants, checked by `__tests__/dependency-graphs.test.ts`:
 *     - A graph keeps every node and edge Graphviz drew, and follows both themes.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { instance } from '@viz-js/viz';

const SOURCES = 'https://github.com/mojo-molotov/figatellultimate/blob/dev/';

const STYLE = `<style>
svg { --paper: #ffffff; --box: #eff6ff; --line: #1d4ed8; --text: #0f172a; --group: #cbd5e1; --edge: #64748b; }
@media (prefers-color-scheme: dark) {
  svg { --paper: #161922; --box: #1e2a44; --line: #93c5fd; --text: #e2e8f0; --group: #334155; --edge: #94a3b8; }
}
.graph > polygon { fill: var(--paper); }
.cluster path, .cluster polygon { fill: none; stroke: var(--group); stroke-width: 1; }
.node path, .node polygon { fill: var(--box); stroke: var(--line); }
.node polyline { stroke: var(--line); }
.edge path, .edge polygon { stroke: var(--edge); stroke-opacity: 0.6; }
.edge polygon { fill: var(--edge); fill-opacity: 0.6; }
text { fill: var(--text); }
</style>`;

/** A drawn graph. */
export interface DependencyGraph {
  readonly name: string;
  readonly svg: string;
  /** Its files, or its packages. */
  readonly nodes: number;
  readonly edges: number;
}

/**
 * A graph as Graphviz drew it, in the colors of the reports, light and dark.
 *
 * @param name - What it shows: a package's folder name.
 * @param svg - Graphviz's SVG.
 * @returns The graph, its nodes and edges counted.
 *
 * @example
 * themedGraph('core', viz.renderString(dot, { format: 'svg' })).nodes; // 31
 */
export function themedGraph(name: string, svg: string): DependencyGraph {
  return {
    name,
    svg: svg.replace(/(<svg\b[^>]*>)/, `$1\n${STYLE}`),
    nodes: svg.match(/class="node"/g)?.length ?? 0,
    edges: svg.match(/class="edge"/g)?.length ?? 0,
  };
}

/**
 * The gallery's page, in the Markdown the reports' site renders.
 *
 * @param workspace - The graph of the packages.
 * @param packages - Each package's own graph.
 * @returns The report: the workspace's graph whole, then a gallery of the packages'.
 *
 * @example
 * writeFileSync('report.md', galleryReport(workspace, packages));
 */
export function galleryReport(workspace: DependencyGraph, packages: readonly DependencyGraph[]): string {
  const image = ({ name, nodes, edges }: DependencyGraph, unit: string): string =>
    `![${name}: ${String(nodes)} ${unit}, ${String(edges)} imports](graphs/${name}.svg)`;

  return [
    '# Dependency graphs',
    '',
    'Who imports whom, read by dependency-cruiser with the rules CI enforces. An arrow goes from a file to the one it imports; a hollow arrow imports types only. Tests are left out. A graph opens in full, its files linked to their source.',
    '',
    '## Packages',
    '',
    image(workspace, 'packages'),
    '',
    '## Inside each package',
    '',
    ...packages.map((graph) => image(graph, 'files')),
    '',
  ].join('\n');
}

if (import.meta.main) {
  const out = process.argv[2] ?? join('.tmp', 'dependency-graphs');
  const viz = await instance();

  const draw = (name: string, folder: string, ...options: readonly string[]): DependencyGraph => {
    const dot = execFileSync(
      process.execPath,
      [
        join('node_modules', 'dependency-cruiser', 'bin', 'dependency-cruiser.mjs'),
        folder,
        ...['--config', '.dependency-cruiser.mjs', '--exclude', '__tests__', '--prefix', SOURCES],
        ...options,
      ],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );

    return themedGraph(name, viz.renderString(dot, { format: 'svg' }));
  };

  const workspace = draw(
    'workspace',
    'packages',
    ...['--output-type', 'archi', '--include-only', '^packages/[^/]+/src', '--collapse', '^packages/[^/]+'],
  );

  // A package of a single file has no graph to show.
  const packages = readdirSync('packages')
    .map((name) =>
      draw(name, join('packages', name), '--output-type', 'dot', '--include-only', `^packages/${name}/src`),
    )
    .filter(({ nodes }) => nodes > 1);

  mkdirSync(join(out, 'graphs'), { recursive: true });

  for (const { name, svg } of [workspace, ...packages]) writeFileSync(join(out, 'graphs', `${name}.svg`), svg);

  writeFileSync(join(out, 'report.md'), galleryReport(workspace, packages));
  process.stdout.write(`${String(packages.length + 1)} graphs written to ${out}\n`);
}
