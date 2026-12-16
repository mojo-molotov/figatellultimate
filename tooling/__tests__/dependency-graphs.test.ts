import { describe, expect, it } from 'vitest';

import { galleryReport, themedGraph } from '../dependency-graphs.ts';
import { renderMarkdownPage } from '../reports-index.ts';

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

  it('make a page showing the workspace whole, then every package in one gallery', () => {
    const [workspace, ...packages] = ['workspace', 'core', 'ui'].map((name) => themedGraph(name, DRAWN));

    if (workspace === undefined) throw new Error('a workspace graph expected');

    const html = renderMarkdownPage('Dependency graphs', galleryReport(workspace, packages), '../');
    const shown = [...html.matchAll(/<div class="(plate|gallery)">(.*?)<\/div>/g)];

    expect(
      shown.map(([, kind, figures = '']) => [kind, [...figures.matchAll(/src="([^"]+)"/g)].map(([, src]) => src)]),
    ).toEqual([
      ['plate', ['graphs/workspace.svg']],
      ['gallery', ['graphs/core.svg', 'graphs/ui.svg']],
    ]);
  });
});
