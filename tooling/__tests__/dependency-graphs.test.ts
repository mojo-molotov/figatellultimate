import { describe, expect, it } from 'vitest';

import {
  architectureMarkdown,
  arrowsOf,
  drawGraph,
  findCycles,
  galleryReport,
  graphCheck,
  graphSummary,
  type Import,
} from '../dependency-graphs.ts';
import { compareGraphs, revisionGraphs } from '../dashboards/graph-comparison.ts';
import { routeEdgePaths, routeLrEdges } from '../dashboards/graphs.ts';
import { renderMarkdownPage } from '../reports-index.ts';

/** Imports written `a>b`: `a~b` for types only, `a=b` for `export … from`. */
const importsOf = (written: string): readonly Import[] =>
  written.split(' ').map((one) => ({
    from: one.charAt(0),
    to: one.charAt(2),
    types: one.charAt(1) === '~',
    exports: one.charAt(1) === '=',
  }));

const box = (id: string) => ({ id, label: `${id}.ts`, group: '', href: `https://example.org/${id}.ts` });

/** Graphviz's place: the DOT it is given, inside an SVG. */
const render = (dot: string): string => `<svg width="10pt" viewBox="0 0 10 10">\n${dot}\n</svg>`;

describe('published architecture check', () => {
  const clean = drawGraph('workspace', ['a', 'b'].map(box), importsOf('a>b'), render);
  const cyclic = drawGraph('core', ['a', 'b'].map(box), importsOf('a>b b>a'), render);
  const violation = { from: 'a', to: 'b', rule: { name: 'boundary', severity: 'error' } };

  it('counts exactly one result across the workspace and every package', () => {
    expect(graphCheck([clean], []).counts).toEqual({ passed: 1 });
    expect(graphCheck([clean], [violation]).counts).toEqual({ failed: 1 });
    expect(graphCheck([clean, cyclic], []).counts).toEqual({ failed: 1 });
    expect(graphCheck([cyclic, clean], [violation, violation]).counts).toEqual({ failed: 1 });
  });
});

describe('the dependency graphs', () => {
  it.each([
    ['an arrow that a longer path implies is left out', 'a>c a>b b>c', 'a>b b>c', []],
    ['a runtime import needs a runtime path', 'a>c a~b b>c', 'a>c a~b b>c', []],
    ['both sides of a cycle stay', 'a>b b>a', 'a>b b>a', []],
    ['an import written twice is one arrow, of types only when both are', 'a~b a>b b~c b~c', 'a>b b~c', []],
    ['an entry that only exports has no arrow, and no box', 'a=b a=c b>c', 'b>c', ['a']],
    ['an entry that a file imports keeps its box', 'a=b c>a', 'c>a', []],
  ])('%s', (_, written, drawn, entries) => {
    const found = arrowsOf(importsOf(written));

    expect(found.arrows.map(({ from, to, types }) => `${from}${types ? '~' : '>'}${to}`)).toEqual(drawn.split(' '));
    expect([...found.entries]).toEqual(entries);
  });

  it('count every import, drawn or not, in colors that follow the reader’s theme', () => {
    const graph = drawGraph('core', ['a', 'b', 'c'].map(box), importsOf('a~c a>b b~c'), render);

    expect(graph).toMatchObject({ name: 'core', nodes: 3 });
    expect(graph.svg).toMatch(/<svg [^>]*>\n<style>[\s\S]*prefers-color-scheme: dark[\s\S]*<\/style>/);
    expect(graph.svg).toContain('.graph:has(#box0:is(:hover, .highlighted)) .edge:not(.of0)');
    expect(graph.raw.nodes.map(({ id }) => id)).toEqual(['a', 'b', 'c']);
    expect(graph.raw.arrows.map(({ from, to }) => `${from}>${to}`)).toEqual(['a>b', 'b>c']);
    expect(graph.svg.match(/ -> .*/g)).toEqual([
      expect.stringMatching(/^ -> "b" \[class="c0 of0 of1"\]/),
      expect.stringMatching(/^ -> "c" \[class="c0 of1 of2", style=dashed\]/),
    ]);
  });

  it('make a page showing the workspace whole, then every package in one gallery', () => {
    const [workspace, ...packages] = ['workspace', 'core', 'ui'].map((name) =>
      drawGraph(name, ['a', 'b'].map(box), importsOf('a>b'), render),
    );

    if (workspace === undefined) throw new Error('a workspace graph expected');

    const html = renderMarkdownPage('Dependency graphs', galleryReport(workspace, packages), '../', {
      family: 'arch-graphs',
    });

    const shown = [...html.matchAll(/<div class="(plate|gallery)">(.*?)<\/div>/g)];

    expect(
      shown.map(([, kind, figures = '']) => [kind, [...figures.matchAll(/src="([^"]+)"/g)].map(([, src]) => src)]),
    ).toEqual([
      ['plate', ['files/workspace.svg']],
      ['gallery', ['files/core.svg', 'files/ui.svg']],
    ]);
    expect(html).toContain('<h2>Big picture</h2>');
    expect(html).toContain('<h2>package by package</h2>');
    expect(html).toContain('alt="workspace"');
    expect(html).not.toContain('2 packages, 1 import');

    for (const name of ['workspace', 'core', 'ui']) {
      expect(html).toContain(`<figure><a href="files/${name}.svg"><img src="files/${name}.svg"`);
    }

    expect(html).not.toContain('class="viewer"');
    expect(html).toContain('href="files/graphs.json"');
    expect(html).toContain('<span>Raw graphs (JSON)</span>');
    expect(html).toContain('href="files/architecture.md"');
    expect(html).toContain('<span>Architecture overview (Markdown)</span>');
  });

  it('generates architecture markdown with package table and dynamic Mermaid flowchart from workspace graph', () => {
    const workspace = drawGraph(
      'workspace',
      [
        { id: 'packages/cli', label: 'cli', group: 'tooling', href: 'https://example.org/cli' },
        { id: 'packages/core', label: 'core', group: 'pure', href: 'https://example.org/core' },
      ],
      [{ from: 'packages/cli', to: 'packages/core', types: false, exports: false }],
      render,
    );

    const md = architectureMarkdown(workspace, [
      {
        dir: 'packages/cli',
        name: '@figatellultimate/cli',
        role: 'tooling',
        description: 'CLI runner.',
        workspaceDependencies: ['core'],
      },
      {
        dir: 'packages/core',
        name: '@figatellultimate/core',
        role: 'pure',
        description: 'Core model.',
        workspaceDependencies: [],
      },
    ]);

    expect(md).toContain('| `@figatellultimate/cli` | `tooling` | CLI runner. | `core` |');
    expect(md).toContain('| `@figatellultimate/core` | `pure` | Core model. | none |');
    expect(md).toContain('```mermaid\nflowchart LR');
    expect(md).toContain('packages_cli --> packages_core');
    expect(md).toContain('## Size and coupling');
    // Shown in the graphs report's own tab: a link back to that report would only switch tab.
    expect(md).not.toContain('](../)');
    expect(md).toContain('- [Workspace graph (SVG)](workspace.svg)');
  });

  it('summarizes visible nodes, arrows, type-only arrows, and coupling hubs', () => {
    const graph = drawGraph(
      'workspace',
      [
        { id: 'a', label: 'a', group: 'tooling', href: 'https://example.org/a' },
        { id: 'b', label: 'b', group: 'runtime', href: 'https://example.org/b' },
        { id: 'c', label: 'c', group: 'core', href: 'https://example.org/c' },
      ],
      [
        { from: 'a', to: 'c', types: false, exports: false },
        { from: 'b', to: 'c', types: true, exports: false },
      ],
      render,
    );

    expect(graphSummary(graph)).toEqual({
      name: 'workspace',
      nodes: 3,
      arrows: 2,
      typeOnlyArrows: 1,
      topIncoming: [{ label: 'c', count: 2 }],
      topOutgoing: [
        { label: 'a', count: 1 },
        { label: 'b', count: 1 },
      ],
    });
  });

  it('detects acyclic, self-loop, and multi-node dependency cycles and marks them non-color-only', () => {
    expect(findCycles(['a', 'b', 'c'], importsOf('a>b b>c'))).toEqual([]);
    expect(findCycles(['a', 'b'], importsOf('a>a a>b'))).toEqual([['a']]);
    expect(findCycles(['a', 'b', 'c', 'd'], importsOf('a>b b>c c>a c>d'))).toEqual([['a', 'b', 'c']]);

    const cyclic = drawGraph('pkg', ['a', 'b'].map(box), importsOf('a>b b>a'), render);

    expect(cyclic.raw.cycles).toEqual([['a', 'b']]);
    expect(cyclic.svg).toContain('cycle');
    expect(cyclic.svg).toContain('style=bold');
    expect(cyclic.svg).toContain('label="cycle"');
  });

  it('omits empty cycle/violation sections when clean and renders multi-severity violations with source links when present', () => {
    const clean = drawGraph('workspace', ['a', 'b'].map(box), importsOf('a>b'), render);
    const cleanMd = galleryReport(clean, []);

    expect(cleanMd).not.toContain('## Boundary violations');
    expect(cleanMd).not.toContain('## Dependency cycles');

    const violations = [
      {
        from: 'packages/core/src/a.ts',
        to: 'packages/ui/src/b.ts',
        rule: { name: 'no-core-to-ui', severity: 'error' },
      },
      {
        from: 'packages/site/src/c.ts',
        to: 'packages/cli/src/d.ts',
        rule: { name: 'warn-site-to-cli', severity: 'warn' },
      },
    ];

    const flagged = drawGraph(
      'pkg',
      [
        { id: 'packages/core/src/a.ts', label: 'a.ts', group: '', href: 'https://example.org/a' },
        { id: 'packages/ui/src/b.ts', label: 'b.ts', group: '', href: 'https://example.org/b' },
      ],
      [{ from: 'packages/core/src/a.ts', to: 'packages/ui/src/b.ts', types: false, exports: false }],
      render,
      violations,
    );

    expect(flagged.svg).toContain('label="violation"');

    const md = galleryReport(flagged, [], violations);

    expect(md).toContain('`[error]`');
    expect(md).toContain('`no-core-to-ui`');
    expect(md).toContain('`[warn]`');
    expect(md).toContain('`warn-site-to-cli`');
    expect(md).toContain('https://github.com/mojo-molotov/figatellultimate/blob/dev/packages/core/src/a.ts');
  });
});

describe('the dashboard’s edges', () => {
  // Boxes 120×36: edges going down, going up and staying on a row; left to right, forward, backward (c is left of
  // a's right side) and between columns close together.
  const pos = new Map([
    ['a', { x: 0, y: 0 }],
    ['b', { x: 300, y: 0 }],
    ['c', { x: 40, y: 200 }],
    ['d', { x: 600, y: 60 }],
  ]);

  const edges = [
    { from: 'a', to: 'c' },
    { from: 'c', to: 'b' },
    { from: 'a', to: 'b' },
    { from: 'b', to: 'd' },
    { from: 'b', to: 'a' },
  ];

  // Each ends in a straight run along its arrowhead's axis, at least as long as the head (14 pixels), and the curve
  // before it leaves its last control point in that same direction: no corner, and no head on a bending curve.
  it.each([
    ['top to bottom', routeEdgePaths],
    ['left to right', routeLrEdges],
  ] as const)('end %s in a straight run the curve enters along its axis', (_, route) => {
    const paths = route(edges, pos, 120, 36);

    expect(paths.size).toBe(edges.length);

    for (const d of paths.values()) {
      expect(d).toMatch(/ L[\d.-]+,[\d.-]+$/);

      const [pull = [], run = [], end = []] = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)]
        .slice(-3)
        .map((m) => [Number(m[1]), Number(m[2])]);

      const into = [(run[0] ?? 0) - (pull[0] ?? 0), (run[1] ?? 0) - (pull[1] ?? 0)];
      const along = [(end[0] ?? 0) - (run[0] ?? 0), (end[1] ?? 0) - (run[1] ?? 0)];

      expect(Math.hypot(along[0] ?? 0, along[1] ?? 0)).toBeGreaterThanOrEqual(14);
      expect(Math.abs((into[0] ?? 0) * (along[1] ?? 0) - (into[1] ?? 0) * (along[0] ?? 0))).toBeLessThan(1e-6);
      expect((into[0] ?? 0) * (along[0] ?? 0) + (into[1] ?? 0) * (along[1] ?? 0)).toBeGreaterThan(0);
    }
  });
});

describe('retained revisions', () => {
  const snapshot = (ids: string, edges: string) => ({
    workspace: drawGraph('workspace', ids.split('').map(box), importsOf(edges), render).raw,
    packages: [],
  });

  it('distinguishes edge kind changes from additions and removals and preserves endpoints', () => {
    const base = revisionGraphs(snapshot('abcx', 'a~b b>c'))?.get('workspace');
    const target = revisionGraphs(snapshot('abdx', 'a>b d>b'))?.get('workspace');

    if (!base || !target) throw new Error('Producer output was rejected');

    const diff = compareGraphs(base, target, true);

    expect(diff.changes).toEqual([
      'Changed import: a → b (type-only → runtime)',
      'Removed import: b → c (runtime)',
      'Added import: d → b (runtime)',
      'Removed node: c',
      'Added node: d',
    ]);
    expect(diff.nodes.map((n) => n.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(compareGraphs(target, base, false).nodes).toHaveLength(5);
    expect(compareGraphs(base, base, true)).toEqual({ nodes: [], arrows: [], changes: [] });
  });

  it('rejects malformed or incomplete snapshots', () => {
    expect(revisionGraphs(undefined)).toBeUndefined();
    const raw = snapshot('ab', 'a>b');

    for (const arrows of [[{ from: 'a', to: 'b' }], importsOf('a>z'), importsOf('a>b a~b')]) {
      expect(revisionGraphs({ ...raw, workspace: { ...raw.workspace, arrows } })).toBeUndefined();
    }
  });
});
