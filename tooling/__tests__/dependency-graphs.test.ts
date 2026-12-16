import { describe, expect, it } from 'vitest';

import { galleryReport, themedGraph } from '../dependency-graphs.ts';

const DRAWN = `<?xml version="1.0"?>
<svg width="10pt" viewBox="0 0 10 10">
<g class="graph"><g id="node1" class="node"><text>a.ts</text></g><g id="node2" class="node"><text>b.ts</text></g>
<g id="edge1" class="edge"><path d="M0,0"/></g></g>
</svg>`;

describe('the dependency graphs', () => {
  it('keep all Graphviz drew, counted, in colors that follow the reader’s theme', () => {
    const graph = themedGraph('core', DRAWN);

    expect(graph).toMatchObject({ name: 'core', nodes: 2, edges: 1 });
    expect(graph.svg).toMatch(/<svg [^>]*>\n<style>[\s\S]*prefers-color-scheme: dark[\s\S]*<\/style>/);
    expect(graph.svg.replace(/\n<style>[\s\S]*<\/style>/, '')).toBe(DRAWN);
  });

  it('are laid out with the workspace first, then every package in a row, each with its figures', () => {
    const [workspace, core, ui] = ['workspace', 'core', 'ui'].map((name) => themedGraph(name, DRAWN));

    if (workspace === undefined || core === undefined || ui === undefined) throw new Error('three graphs expected');

    const report = galleryReport(workspace, [core, ui]);

    expect(report).toContain('## Packages\n\n![workspace: 2 packages, 1 imports](graphs/workspace.svg)\n');
    expect(report).toContain(
      '![core: 2 files, 1 imports](graphs/core.svg)\n![ui: 2 files, 1 imports](graphs/ui.svg)\n',
    );
  });
});
