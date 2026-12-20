/**
 * The gallery of the packages' dependency graphs: one of the whole workspace, one per package, drawn by Graphviz.
 *
 *     dependency-cruiser (its own rules' configuration) ──> imports ──> graph (what is worth an arrow) ──> DOT
 *     DOT ──> Graphviz (WebAssembly) ──> SVG, light and dark
 *     report.md + files/*.svg + files/graphs.json ──> reports-index.ts ──> the reports' site (`.github/workflows/graphs.yml`)
 *
 *     pnpm graphs [<folder>]   writes them, in `.tmp/dependency-graphs` by default
 *
 * Key design decisions:
 *     - The imports are read by the tool that enforces the boundaries, with the same configuration: what the graphs
 *       show is what is checked. Rejected: madge, a second reader of the same imports.
 *     - Made to be read, not to list everything: an arrow that a longer path already implies is left out, as are the
 *       arrows of an entry file that only exports the others. Rejected: dependency-cruiser's own drawing, where the
 *       199 imports of the core hide one another, and its nested boxes for folders, which force the arrows around them;
 *       a color per folder says the same.
 *     - Graphviz comes from npm (`@viz-js/viz`), compiled to WebAssembly: nothing to install on a machine or in CI.
 *     - Colors are a stylesheet inside each SVG, which wins over the attributes Graphviz writes: an image follows the
 *       reader's theme without the page's help. So does pointing at a box, which fades the arrows of the others.
 *     - Tests are left out: they may wire anything together, and would hide the structure.
 *
 * Invariants, checked by `__tests__/dependency-graphs.test.ts`:
 *     - Removing redundant arrows preserves reachability, including through runtime imports alone.
 *     - An entry file that only exports is shown only when a file of the package imports it.
 *     - A graph follows both themes.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { instance } from '@viz-js/viz';
import * as v from 'valibot';

import { discoverPackages } from './boundaries/roles.ts';

const REPOSITORY = 'https://github.com/mojo-molotov/figatellultimate';

/** The colors of the folders, light then dark: told apart next to one another, readable on their background. */
const COLORS = [
  ['#1d4ed8', '#93c5fd'],
  ['#c2410c', '#fdba74'],
  ['#15803d', '#86efac'],
  ['#a21caf', '#f0abfc'],
  ['#0e7490', '#67e8f9'],
  ['#be123c', '#fda4af'],
  ['#854d0e', '#fde047'],
  ['#475569', '#cbd5e1'],
] as const;

/** What dependency-cruiser answers, the fields read here. */
const Cruise = v.object({
  modules: v.array(
    v.object({
      source: v.string(),
      dependencies: v.array(v.object({ resolved: v.string(), dependencyTypes: v.array(v.string()) })),
    }),
  ),
});

/** An import, from a file (or a package) to another. */
export interface Import {
  readonly from: string;
  readonly to: string;
  /** Only types are imported: nothing is left of it once compiled. */
  readonly types: boolean;
  /** Written `export … from`. */
  readonly exports: boolean;
}

/** A box of a graph. */
export interface Box {
  readonly id: string;
  readonly label: string;
  /** What gives its color: its folder, or a package's role. */
  readonly group: string;
  readonly href: string;
}

/** A drawn graph. */
export interface DependencyGraph {
  readonly name: string;
  readonly svg: string;
  /** Its files, or its packages. */
  readonly nodes: number;
  /** Exactly what is drawn: the visible boxes and arrows, with no external dependency. */
  readonly raw: {
    readonly name: string;
    readonly nodes: readonly Box[];
    readonly arrows: readonly Import[];
  };
}

/** One import from a box to another, however many times it is written: of types only when each one is. */
function merged(imports: readonly Import[]): readonly Import[] {
  const byEnds = new Map<string, Import>();

  for (const next of imports) {
    if (next.from === next.to) continue;

    const key = `${next.from}\n${next.to}`;
    const known = byEnds.get(key);

    byEnds.set(
      key,
      known === undefined
        ? next
        : { ...next, types: known.types && next.types, exports: known.exports && next.exports },
    );
  }

  return [...byEnds.values()];
}

/** Whether the remaining arrows imply the removed import. */
function leads(arrows: ReadonlySet<Import>, { from, to, types }: Import): boolean {
  const seen = new Set<string>();
  const waiting = [from];

  for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
    if (at === to) return true;

    if (seen.has(at)) continue;

    seen.add(at);

    for (const arrow of arrows) if (arrow.from === at && (types || !arrow.types)) waiting.push(arrow.to);
  }

  return false;
}

/**
 * The imports worth an arrow: those of the entry files that only export are left out, then those a longer path implies.
 *
 * @param imports - Every import between the boxes.
 * @returns The arrows to draw, and the entry files nothing imports, which have no arrow left.
 *
 * @example
 * arrowsOf([ab, bc, ac]).arrows; // [ab, bc]: `a` already reaches `c`
 */
export function arrowsOf(imports: readonly Import[]): {
  readonly arrows: readonly Import[];
  readonly entries: ReadonlySet<string>;
} {
  const all = merged(imports);
  const exporting = new Set(all.map(({ from }) => from));

  for (const { from, exports } of all) if (!exports) exporting.delete(from);

  const arrows = new Set(all.filter(({ from }) => !exporting.has(from)));

  for (const arrow of [...arrows]) {
    arrows.delete(arrow);

    // Back in when nothing else leads there.
    if (!leads(arrows, arrow)) arrows.add(arrow);
  }

  const imported = new Set([...arrows].map(({ to }) => to));

  return {
    arrows: all.filter((arrow) => arrows.has(arrow)),
    entries: new Set([...exporting].filter((id) => !imported.has(id))),
  };
}

/** The stylesheet of a graph: its colors in both themes, and a box pointed at or tapped, its own arrows left. */
function styleOf(boxes: number, groups: number): string {
  const palette = (theme: 0 | 1): string =>
    Array.from(
      { length: groups },
      (_, index) => `--c${String(index)}: ${COLORS[index % COLORS.length]?.[theme] ?? ''};`,
    ).join(' ');

  return [
    '<style>',
    `svg { --paper: #ffffff; --box: #f8fafc; --text: #0f172a; ${palette(0)} }`,
    '@media (prefers-color-scheme: dark) {',
    `  svg { --paper: #161922; --box: #1e2430; --text: #e2e8f0; ${palette(1)} }`,
    '}',
    '.graph > polygon { fill: var(--paper); }',
    '.node path { fill: var(--box); }',
    '.node text { fill: var(--text); }',
    '.edge { transition: opacity 0.15s; }',
    ...Array.from({ length: groups }, (_, index) => {
      const color = `var(--c${String(index)})`;

      return `.c${String(index)} path, .edge.c${String(index)} polygon { stroke: ${color}; } .edge.c${String(index)} polygon, .node.c${String(index)} text[font-size="11.00"] { fill: ${color}; }`;
    }),
    ...Array.from(
      { length: boxes },
      (_, index) =>
        `.graph:has(#box${String(index)}:is(:hover, .highlighted)) .edge:not(.of${String(index)}) { opacity: 0.08; } .graph:has(#box${String(index)}:is(:hover, .highlighted)) .edge.of${String(index)} path { stroke-width: 3; }`,
    ),
    '</style>',
  ].join('\n');
}

const quoted = (text: string): string => `"${text.replace(/["\\]/g, '\\$&')}"`;

const labelText = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * Draws a graph.
 *
 * @param name - What it shows: a package's folder name.
 * @param boxes - Its files, or its packages.
 * @param imports - Every import between them.
 * @param render - Graphviz: an SVG from a DOT.
 * @returns The graph, in colors that follow the reader's theme.
 *
 * @example
 * drawGraph('core', boxes, imports, (dot) => viz.renderString(dot, { format: 'svg' })).nodes; // 44
 */
export function drawGraph(
  name: string,
  boxes: readonly Box[],
  imports: readonly Import[],
  render: (dot: string) => string,
): DependencyGraph {
  const { arrows, entries } = arrowsOf(imports);
  const shown = boxes.filter(({ id }) => !entries.has(id));
  const groups = [...new Set(shown.map(({ group }) => group))].sort();
  const indexes = new Map(shown.map(({ id }, index) => [id, index]));
  const colors = new Map(shown.map(({ id, group }) => [id, groups.indexOf(group)]));

  const dot = [
    'digraph {',
    'rankdir=LR; nodesep=0.4; ranksep=1.2; splines=spline; pad=0.5;',
    'node [shape=box, style="rounded,filled", fontname=Helvetica, fontsize=15, margin="0.22,0.12", penwidth=1.5];',
    'edge [penwidth=1.5, arrowsize=0.9];',
    ...shown.map(({ id, label, group, href }, index) => {
      const above = group === '' ? '' : `<font point-size="11">${labelText(group)}</font><br/>`;

      return `${quoted(id)} [id="box${String(index)}", class="c${String(colors.get(id) ?? 0)}", label=<${above}${labelText(label)}>, tooltip=${quoted(id)}, URL=${quoted(href)}, target="_blank"];`;
    }),
    ...arrows.map(({ from, to, types }) => {
      const ends = `of${String(indexes.get(from) ?? '')} of${String(indexes.get(to) ?? '')}`;

      return `${quoted(from)} -> ${quoted(to)} [class="c${String(colors.get(from) ?? 0)} ${ends}"${types ? ', style=dashed' : ''}];`;
    }),
    '}',
  ].join('\n');

  return {
    name,
    svg: render(dot).replace(/(<svg\b[^>]*>)/, `$1\n${styleOf(shown.length, groups.length)}`),
    nodes: shown.length,
    raw: { name, nodes: shown, arrows },
  };
}

/** Metadata read from a workspace package's `package.json` for generated architecture docs. */
export interface PackageManifestInfo {
  readonly dir: string;
  readonly name: string;
  readonly role: string;
  readonly description: string;
  readonly workspaceDependencies: readonly string[];
}

function mermaidId(id: string): string {
  return id.replaceAll(/[^a-zA-Z0-9_]/g, '_');
}

/** Summary counts and strongest coupling hubs of one dependency graph. */
export interface GraphSummary {
  readonly name: string;
  readonly nodes: number;
  readonly arrows: number;
  readonly typeOnlyArrows: number;
  readonly topIncoming: readonly { readonly label: string; readonly count: number }[];
  readonly topOutgoing: readonly { readonly label: string; readonly count: number }[];
}

/**
 * Computes visible node/edge counts and strongest incoming/outgoing hubs for a graph.
 *
 * @param graph - A drawn dependency graph.
 * @returns Counts and up to three top fan-in and fan-out hubs.
 *
 * @example
 * const summary = graphSummary(workspace);
 */
export function graphSummary(graph: DependencyGraph): GraphSummary {
  const labels = new Map(graph.raw.nodes.map((node) => [node.id, node.label]));
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();
  let typeOnlyArrows = 0;

  for (const arrow of graph.raw.arrows) {
    if (arrow.types) typeOnlyArrows += 1;

    incoming.set(arrow.to, (incoming.get(arrow.to) ?? 0) + 1);
    outgoing.set(arrow.from, (outgoing.get(arrow.from) ?? 0) + 1);
  }

  const top = (counts: ReadonlyMap<string, number>) =>
    [...counts.entries()]
      .map(([id, count]) => ({ label: labels.get(id) ?? id, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 3);

  return {
    name: graph.name,
    nodes: graph.raw.nodes.length,
    arrows: graph.raw.arrows.length,
    typeOnlyArrows,
    topIncoming: top(incoming),
    topOutgoing: top(outgoing),
  };
}

function formatHubs(hubs: readonly { readonly label: string; readonly count: number }[]): string {
  return hubs.length === 0 ? '—' : hubs.map((hub) => `\`${hub.label}\` (${String(hub.count)})`).join(', ');
}

function couplingTable(graphs: readonly DependencyGraph[]): readonly string[] {
  const rows = graphs.map((graph) => {
    const s = graphSummary(graph);

    return `| \`${s.name}\` | ${String(s.nodes)} | ${String(s.arrows)} | ${String(s.typeOnlyArrows)} | ${formatHubs(s.topIncoming)} | ${formatHubs(s.topOutgoing)} |`;
  });

  return [
    '| Graph | Nodes | Arrows | Type-only | Top fan-in | Top fan-out |',
    '| --- | ---: | ---: | ---: | --- | --- |',
    ...rows,
  ];
}

/**
 * Generates an always-current `architecture.md` from live package manifests and the dependency-cruiser workspace graph.
 *
 * @param workspace - The workspace dependency graph produced by `drawGraph`.
 * @param manifests - Live manifest metadata read from each `packages/<dir>/package.json`.
 * @returns Markdown containing the package table and a dynamic Mermaid `flowchart LR` diagram.
 *
 * @example
 * writeFileSync(join(out, 'files', 'architecture.md'), architectureMarkdown(workspace, manifests));
 */
export function architectureMarkdown(workspace: DependencyGraph, manifests: readonly PackageManifestInfo[]): string {
  const sorted = [...manifests].sort((a, b) => a.name.localeCompare(b.name));

  const tableRows = sorted.map((pkg) => {
    const deps =
      pkg.workspaceDependencies.length === 0 ? '—' : pkg.workspaceDependencies.map((dep) => `\`${dep}\``).join(', ');

    return `| \`${pkg.name}\` | \`${pkg.role}\` | ${pkg.description} | ${deps} |`;
  });

  const nodeLines = workspace.raw.nodes.map((node) => `  ${mermaidId(node.id)}["${node.label}"]`);

  const edgeLines = workspace.raw.arrows.map(
    (arrow) => `  ${mermaidId(arrow.from)} ${arrow.types ? '-.->' : '-->'} ${mermaidId(arrow.to)}`,
  );

  return [
    '# Architecture (generated)',
    '',
    'Generated automatically by `pnpm graphs` (`tooling/dependency-graphs.ts`) from `packages/*/package.json` and `dependency-cruiser`. Do not edit by hand.',
    '',
    '- [Interactive dependency graphs](../)',
    '- [Workspace graph (SVG)](workspace.svg)',
    '- [Raw graphs (JSON)](graphs.json)',
    '',
    '## Size and coupling',
    '',
    ...couplingTable([workspace]),
    '',
    '## Packages',
    '',
    '| Package | Role | Responsibility | Workspace dependencies |',
    '| --- | --- | --- | --- |',
    ...tableRows,
    '',
    '## Dependency flow',
    '',
    'Solid arrows (`-->`) are runtime imports; dashed arrows (`-.->`) are type-only imports. Redundant transitive edges are omitted.',
    '',
    '```mermaid',
    'flowchart LR',
    ...nodeLines,
    ...edgeLines,
    '```',
    '',
  ].join('\n');
}

function readPackageManifests(
  found: readonly { readonly dir: string; readonly role: string }[],
): readonly PackageManifestInfo[] {
  return found.map(({ dir, role }) => {
    const parsed: unknown = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    const record = typeof parsed === 'object' && parsed !== null ? parsed : {};
    const nameValue: unknown = Reflect.get(record, 'name');
    const descValue: unknown = Reflect.get(record, 'description');
    const depsValue: unknown = Reflect.get(record, 'dependencies');
    const peerValue: unknown = Reflect.get(record, 'peerDependencies');

    const depKeys = new Set<string>();

    for (const bucket of [depsValue, peerValue]) {
      if (typeof bucket !== 'object' || bucket === null) continue;

      for (const key of Object.keys(bucket)) {
        if (key.startsWith('@figatellultimate/')) depKeys.add(key.replace('@figatellultimate/', ''));
      }
    }

    return {
      dir,
      name: typeof nameValue === 'string' ? nameValue : dir.replace('packages/', ''),
      role,
      description: typeof descValue === 'string' ? descValue : '',
      workspaceDependencies: [...depKeys].sort(),
    };
  });
}

/**
 * The gallery's page, in the Markdown the reports' site renders.
 *
 * @param workspace - The graph of the packages.
 * @param packages - Each package's own graph.
 * @returns The report: how to read a graph, the workspace's graph whole, then a gallery of the packages'.
 *
 * @example
 * writeFileSync('report.md', galleryReport(workspace, packages));
 */
export function galleryReport(workspace: DependencyGraph, packages: readonly DependencyGraph[]): string {
  const image = ({ name }: DependencyGraph): string => `![${name}](files/${name}.svg)`;

  return [
    '# Dependency graphs',
    '',
    '## How to read them',
    '',
    '- **An arrow** means “uses”: `a.ts` → `b.ts` says that `a.ts` imports `b.ts`.',
    '- **A dashed arrow** imports TypeScript types only: nothing is left of it when the code runs.',
    '- **A color** is a folder. In the first graph, it is the role of the package.',
    '- **Not shown**: the tests, and the `index.ts` files that only export the others.',
    '',
    'Click or tap a graph to enlarge it, then move between them with ← and →. Point at or tap a box to highlight its arrows. On a computer, click a box to open its code.',
    '',
    '- [Raw graphs (JSON)](files/graphs.json)',
    '- [Architecture overview (Markdown)](files/architecture.md)',
    '',
    '## Big picture',
    '',
    image(workspace),
    '',
    '## Size and coupling',
    '',
    ...couplingTable([workspace, ...packages]),
    '',
    '## package by package',
    '',
    ...packages.map((graph) => image(graph)),
    '',
  ].join('\n');
}

if (import.meta.main) {
  const out = process.argv[2] ?? join('.tmp', 'dependency-graphs');
  const viz = await instance();
  const render = (dot: string): string => viz.renderString(dot, { format: 'svg' });

  const cruised = execFileSync(
    process.execPath,
    [
      join('node_modules', 'dependency-cruiser', 'bin', 'dependency-cruiser.mjs'),
      'packages',
      ...['--config', '.dependency-cruiser.mjs', '--exclude', '__tests__'],
      ...['--include-only', '^packages/[^/]+/src', '--output-type', 'json'],
    ],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );

  const { modules } = v.parse(Cruise, JSON.parse(cruised));

  const imports = modules.flatMap(({ source, dependencies }) =>
    dependencies.map(({ resolved, dependencyTypes }): Import => ({
      from: source,
      to: resolved,
      types: dependencyTypes.includes('type-only'),
      exports:
        source.endsWith('/index.ts') && dependencyTypes.includes('export') && !dependencyTypes.includes('import'),
    })),
  );

  const found = discoverPackages('.');
  const packageOf = (file: string): string => file.split('/').slice(0, 2).join('/');

  const workspace = drawGraph(
    'workspace',
    found.map(({ dir, role }) => ({
      id: dir,
      label: dir.replace('packages/', ''),
      group: role,
      href: `${REPOSITORY}/tree/dev/${dir}`,
    })),
    // A package that exports another's modules uses it, as any other import does.
    imports.map(({ from, to, types }) => ({ from: packageOf(from), to: packageOf(to), types, exports: false })),
    render,
  );

  const packages = found
    .map(({ dir }) => {
      const root = `${dir}/src/`;

      return drawGraph(
        dir.replace('packages/', ''),
        modules
          .filter(({ source }) => source.startsWith(root))
          .map(({ source }) => {
            const path = source.slice(root.length);
            const name = path.slice(path.lastIndexOf('/') + 1);

            return {
              id: source,
              label: name,
              group: path.slice(0, path.length - name.length),
              href: `${REPOSITORY}/blob/dev/${source.split('/').map(encodeURIComponent).join('/')}`,
            };
          }),
        imports.filter(({ from, to }) => from.startsWith(root) && to.startsWith(root)),
        render,
      );
    })
    // Nothing to draw between fewer than two files.
    .filter(({ nodes }) => nodes > 1);

  mkdirSync(join(out, 'files'), { recursive: true });

  for (const { name, svg } of [workspace, ...packages]) writeFileSync(join(out, 'files', `${name}.svg`), svg);

  writeFileSync(
    join(out, 'files', 'graphs.json'),
    `${JSON.stringify({ workspace: workspace.raw, packages: packages.map(({ raw }) => raw) }, null, 2)}\n`,
  );
  writeFileSync(join(out, 'files', 'architecture.md'), architectureMarkdown(workspace, readPackageManifests(found)));
  writeFileSync(join(out, 'report.md'), galleryReport(workspace, packages));
  process.stdout.write(`${String(packages.length + 1)} graphs written to ${out}\n`);
}
