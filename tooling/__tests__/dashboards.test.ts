import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import * as fc from 'fast-check';
import { Window } from 'happy-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { bfsReach, isolateGraph } from '../dashboards/graph-inspector.ts';
import {
  buildFamilyDashboard,
  DASHBOARD_WORKFLOWS,
  missingDashboard,
  nextPackageHistory,
} from '../dashboards/index.ts';
import { listScrollBy } from '../dashboards/graphs.ts';
import { ASYNC_TIMEOUT } from '../timeouts.ts';
import { dashboardData, fluid, hoverOnly, renderDashboardPage, safeJson, tabScrollTarget } from '../dashboards/kit.ts';

const tempDirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'fig-dash-'));

  tempDirs.push(dir);

  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();

    if (dir !== undefined) rmSync(dir, { recursive: true, force: true });
  }
});

/**
 * The rules every dashboard follows, whatever its data: no em dash and no middle dot anywhere on the page, and no
 * hover style outside the fine-pointer media query, so a phone never shows one; the page, its cards and its figures
 * have a padding which grows with the screen, never a value per breakpoint (print aside, which has none); its data
 * linked as a file, which holds its headline figures as the page shows them; and plain words, its title, tabs and
 * figures in sentence case.
 */
function expectDashboardRules(html: string | undefined): void {
  expect(html).toBeDefined();
  expect(html).not.toContain('\u2014');
  expect(html).not.toContain('\u00b7');

  // A screen reader spells or mangles a shortened word: it is written whole, for everyone.
  const own = (html ?? '').replace(/<script type="application\/json"[\s\S]*?<\/script>/g, '');

  expect(
    own.match(/(?<=['"`>][^'"`<>\n]{0,60})(?:\b|(?<=\\n))(?:Avg|Perf|A11y|Mem|Min|Med|Max|vs)\b[^'"`<>\n]{0,30}/g),
  ).toBeNull();

  // A name that sells, or that only its author understands: each was a label here.
  expect(
    own.match(
      /\b(?:Explorer|Portfolio|Telemetry|Footprint|(?!Open )\w+ Matrix|Mermaid Flow|Wire Navigation|Time Share|Sequential mean|The same in a table)\b/g,
    ),
  ).toBeNull();

  const markup = own.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');

  const names = [...markup.matchAll(/<h1[^>]*>([^<]+)<|role="tab"[^>]*>([^<]+)<|class="kpi-label"[^>]*>([^<]+)</g)].map(
    ([, title, tab, figure]) => (title ?? tab ?? figure ?? '').trim(),
  );

  // Precondition: the title was found, and the tabs of a page that has a report.
  expect(names.length).toBeGreaterThan(0);
  expect(names.filter((name) => / (?:& |&amp; )?(?!Gzip|Brotli)[A-Z][a-z]+/.test(name))).toEqual([]);

  const css = [...(html ?? '').matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1] ?? '').join('');
  const opening = '@media (hover:hover) and (pointer:fine){';
  let outside = '';
  let at = 0;

  for (let start = css.indexOf(opening); start !== -1; start = css.indexOf(opening, at)) {
    outside += css.slice(at, start);
    let depth = 1;
    let end = start + opening.length;

    for (; depth > 0 && end < css.length; end++) depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0;

    at = end;
  }

  const serialized = dashboardData(html ?? '');
  const data: unknown = JSON.parse(serialized);

  expect(serialized.endsWith('\n')).toBe(true);
  expect(serialized.trimEnd()).not.toContain('\n');

  expect(html).toContain('<link rel="alternate" type="application/json" href="data.json">');
  expect(html).toContain('href="data.json">Raw JSON</a>');
  expect(data).toMatchObject({
    family: /<span>figatellultimate \/ ([a-z-]+)<\/span>/.exec(html ?? '')?.[1],
    figures: [...(html ?? '').matchAll(/<span class="kpi-value">([^<]*)</g)].map(([, value]) => ({ value })),
  });
  expect(data).toHaveProperty('data');

  expect(css).toContain(':hover');
  expect(`${outside}${css.slice(at)}`).not.toContain(':hover');

  // The visible "Switch report" label sits above the select; sibling controls share its bottom baseline.
  expect(html).toMatch(/<label class="report-field">Switch report<select class="fam-switch" data-dash-switch>/);
  expect(css).toMatch(/\.report-field,\.select-field\{[^}]*display:grid/);
  expect(css).toMatch(/\.crumbs\{[^}]*align-items:flex-end/);
  expect(css).toMatch(/\.crumbs>a,\.crumbs>span\{[^}]*display:inline-flex;align-items:center;min-height:40px/);
  expect(css).toMatch(/\.topbar \.theme-btn\{position:absolute;right:0;bottom:16px\}/);
  expect(css).toMatch(
    /@media\(max-width:639px\)\{\.topbar\{align-items:flex-end\}\.topbar \.theme-btn\{bottom:10px\}\}/,
  );
  expect(css).toMatch(
    /@media\(min-width:640px\)\{\.older-bar\{display:block\}\.older-line\{display:none\}\.topbar\{flex-direction:row;align-items:flex-end;justify-content:space-between\}/,
  );
  expect(css).not.toMatch(/\.topbar \.theme-btn\{[^}]*top:0/);

  // The two parts of the older-run link can wrap onto separate lines on a phone.
  const notice = /\.older-line\{([^}]+)\}/.exec(css)?.[1];

  expect(notice).toContain('justify-content:center');
  expect(notice).toContain('text-align:center');
  expect(css).toMatch(/\.older-run\{[^}]*min-height:44px/);

  // The fit check compares scrollWidth with clientWidth. Tabs can enter inline padding before either changes.
  for (const [, rules] of css.matchAll(/\.tabs\{([^}]+)\}/g)) {
    const padding = rules?.match(/(?:^|;)padding:([^;]+)/)?.[1]?.split(' ');

    if (padding) expect(padding[1] ?? padding[0]).toBe('0');

    // Forced colors repaint a border drawn in the page's color, there only to keep a distance.
    if (rules?.includes('solid var(--bg)') === true)
      expect(css).toMatch(/@media\(forced-colors:active\)\{\.tabs\{border-inline-color:Canvas\}/);
  }

  expect(html).not.toContain('class="kpi-arrow">↗<');
  expect(html).not.toMatch(/<button[^>]*class="kpi"/);

  for (const box of ['shell', 'card', 'kpi']) {
    const paddings = [...css.matchAll(new RegExp(`(?<=[{}\\s])\\.${box}\\{[^}]*?padding[\\w-]*:([^;}]+)`, 'g'))]
      .map((match) => match[1] ?? '')
      .filter((padding) => padding !== '0');

    // Precondition: the box's padding was found.
    expect(paddings.length, box).toBeGreaterThan(0);
    expect(paddings.filter((padding) => !padding.includes('clamp('))).toEqual([]);
  }
}

describe('custom report dashboards', () => {
  const pointer = '@media (hover:hover) and (pointer:fine)';

  it.each([
    [
      'a selected state written after its hover keeps winning',
      '.item:hover{background:gray}.item[aria-pressed=true]{background:black}',
      `${pointer}{.item:hover{background:gray}}.item[aria-pressed=true]{background:black}`,
    ],
    [
      'a shared rule keeps its focus half in place',
      'a:hover, a:focus-visible{color:red}b{color:blue}',
      `a:focus-visible{color:red}${pointer}{a:hover{color:red}}b{color:blue}`,
    ],
    [
      'two hover rules ending alike are both kept, in one media query',
      '.list tr:hover{color:red}tr:hover{color:red}',
      `${pointer}{.list tr:hover{color:red}tr:hover{color:red}}`,
    ],
    [
      'a hover rule inside a media query stays inside it',
      '@media(max-width:600px){a:hover{color:red}}',
      `@media(max-width:600px){${pointer}{a:hover{color:red}}}`,
    ],
  ])('moves hover styles under a fine pointer without reordering the cascade: %s', (_case, css, expected) => {
    expect(hoverOnly(css)).toBe(expected);
  });

  it.each([
    [320, 16],
    [640, 16],
    [960, 28],
    [1280, 40],
    [1920, 40],
  ])('grows a fluid size in a straight line between a phone and a wide screen: at %ipx, %ipx', (width, expected) => {
    const [, min, start, slope, max] =
      /^clamp\((\d+)px, calc\((-?[\d.]+)px \+ ([\d.]+)vw\), (\d+)px\)$/.exec(fluid(16, 40))?.map(Number) ?? [];

    // Precondition: the four numbers were read.
    expect([min, start, slope, max]).not.toContain(undefined);
    expect(Math.min(max ?? 0, Math.max(min ?? 0, (start ?? 0) + ((slope ?? 0) * width) / 100))).toBeCloseTo(expected);
  });

  it.each([
    ['from the bar stuck at the top of a long page, back up to the bar’s place', 2400, 380, 380],
    ['from the bar in its place, nowhere', 120, 380, undefined],
    ['from exactly the bar’s place, nowhere', 380, 380, undefined],
    ['from a page scrolled less than a pixel past it, nowhere', 380.4, 380, undefined],
    ['from below a bar placed at the very top, to the top', 900, -3, 0],
  ])('switches tab %s', (_case, scrollY, barTop, expected) => {
    expect(tabScrollTarget(scrollY, barTop)).toBe(expected);
  });

  it.each(Object.keys(DASHBOARD_WORKFLOWS))('reveals %s with the requested panel already mounted', async (family) => {
    const html = renderDashboardPage({
      family,
      title: family,
      subtitle: 'Summary',
      tabs: [
        { id: 'first', label: 'First' },
        { id: 'second', label: 'Second' },
      ],
      kpis: [],
      data: {},
      clientFns: [
        () => {
          const panel = document.querySelector('[role="tabpanel"]:not([hidden])');

          if (panel) panel.textContent = document.body.style.visibility || 'visible';
        },
      ],
    });

    const window = new Window({
      url: 'https://example.com/#second',
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    try {
      const page = window.document;

      // Pause at the start of the data block, before either the tab selection or the mount script can run.
      const probe = `<script>document.body.dataset.early = getComputedStyle(document.body).visibility;</script>`;

      page.write(html.replace('<script type="application/json"', probe + '<script type="application/json"'));
      await window.happyDOM.waitUntilComplete();
      expect(page.body.dataset['early']).toBe('hidden');
      expect(page.querySelector('#panel-second:not([hidden])')?.textContent).toBe('hidden');
      expect(page.body.style.visibility).toBe('');
    } finally {
      await window.happyDOM.close();
    }
  });

  it('never scrolls the page down on a tab switch', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1e6, noNaN: true }),
        fc.double({ min: -1e3, max: 1e6, noNaN: true }),
        (y, top) => {
          const target = tabScrollTarget(y, top);

          return target === undefined || (target >= 0 && target < Math.round(y));
        },
      ),
    );
  });

  it.each([
    ['whole at the top edge', { top: 100, bottom: 140 }, 0],
    ['whole at the bottom edge', { top: 460, bottom: 500 }, 0],
    ['below the list', { top: 800, bottom: 840 }, 520],
    ['above the list', { top: -60, bottom: -20 }, -340],
    ['cut off by a pixel', { top: 461, bottom: 501 }, 181],
  ])('brings a row of a list to its middle, unless it shows: %s', (_, row, expected) => {
    expect(listScrollBy({ top: 100, bottom: 500 }, row)).toBe(expected);
  });

  it('says of a dashboard without a report which workflow generates it, the menu to the others kept', () => {
    const html = missingDashboard('load', DASHBOARD_WORKFLOWS.load);

    expectDashboardRules(html);
    expect(html).toContain('Nothing has been generated yet');
    expect(html).toContain('href="https://github.com/mojo-molotov/figatellultimate/actions/workflows/load.yml"');
    expect(html).toContain('gh workflow run load.yml --ref dev');
    expect(html).toContain('<option value="../load/" selected>load</option>');
    expect(html).toContain('<option value="../arch-graphs/">arch-graphs</option>');
    expect(JSON.parse(dashboardData(html))).toMatchObject({
      notice: { command: 'gh workflow run load.yml --ref dev' },
    });
    // No view to choose from, so no tab strip nor empty figures.
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain('class="kpis"');
  });

  it('escapes HTML-breaking sequences in embedded JSON payloads', () => {
    const encoded = safeJson({ msg: '</script><img src=x onerror=1>&test' });

    expect(encoded).not.toContain('</script>');
    expect(encoded).toContain('\\u003c/script\\u003e');
    expect(encoded).toContain('\\u0026test');
  });

  it('builds a dedicated benchmarks dashboard from benchmark.json', () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'benchmark.json'),
      JSON.stringify({
        title: 'Benchmarks',
        workload: { posts: 100 },
        measurements: [
          {
            label: 'figatellultimate build',
            durationMs: 12000,
            peakRssBytes: 256 * 1024 * 1024,
            timing: { runs: 3, medianMs: 11800, stddevMs: 300, cvPct: 2.5, iqrMs: 250, minMs: 11500, maxMs: 12400 },
          },
        ],
        caches: [{ name: 'Compiled', path: '.cache', bytes: 1024 * 1024, files: 12 }],
        profiles: [{ label: 'build', kind: 'cpu', path: 'profiles/build.cpuprofile' }],
      }),
    );

    const html = buildFamilyDashboard({ family: 'benchmarks', markdown: '', assetsDir: dir });

    expectDashboardRules(html);
    expect(html).toContain('Time by tool');
    expect(html).toContain('>Duration<');
    expect(html).toContain('Flame graphs');
    expect(html).toContain('data-dash-theme');
    const footer = html?.split('<footer')[1]?.split('</footer>')[0];

    expect(footer).toContain('href="https://github.com/mojo-molotov/figatellultimate"');
    expect(footer).toContain('aria-label="GitHub"');
    expect(footer).not.toContain('search-hint');
    expect(footer).not.toContain('<kbd>/</kbd>');
    expect(html).toContain('search-info');
    expect(html).toContain('Press / to focus this input field');
    expect(html).toContain('.tabs>.more-list{max-height:none;overflow:visible}');
    expect(html).toContain('fig-report-theme');
    expect(html).not.toContain('markdown.html');
    expect(html).not.toContain('Legacy overview');
    // Each spread gauge opens enlarged in the zoom dialog, shipped with the page; a profile's long path breaks inside
    // its card; the trends' y axis names its lines.
    expect(html).toContain('function openZoomDialog(');
    expect(html).toContain('Enlarge the spread of ');
    expect(html).toContain('.profile-grid>*{min-width:0}');
    expect(html).toContain('.profile-card>*{max-width:100%;overflow-wrap:anywhere}');
    expect(html).toMatch(/class: ['"]trend-tick['"]/);
  });

  it('builds a dedicated load dashboard from load-test.json', () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'load-test.json'),
      JSON.stringify({
        measuredAt: '2026-12-20T00:00:00Z',
        posts: 2500,
        times: [{ step: 'build', seconds: 32.1 }],
        sizes: { searchIndexBytes: 51200 },
        pages: [
          {
            url: '/',
            html: { raw: 20000, gzip: 5000, brotli: 4000 },
            scripts: { raw: 100000, gzip: 30000, brotli: 25000 },
            ownScripts: { raw: 20000, gzip: 6000, brotli: 5000 },
          },
        ],
        shell: { files: 12, scripts: { raw: 80000, gzip: 24000, brotli: 20000 } },
        navigation: [
          { step: 'open /', rscRequests: 2, bytes: { HTML: 5000, RSC: 4000, JS: 20000, image: 1000, other: 0 } },
        ],
        budgets: [{ label: 'typecheck (s)', measured: 5, atMost: 10 }],
      }),
    );

    const html = buildFamilyDashboard({ family: 'load', markdown: '', assetsDir: dir });

    expectDashboardRules(html);
    expect(html).not.toContain('Review \u2265 95%');
    expect(html).toContain('Load test (2500 posts)');
    expect(html).toContain('>Downloads<');
    expect(html).toContain('1 / 1');
  });

  it('keeps the Compare tab without a duplicate button when example runs differ', () => {
    const markdown = ['Linux', 'Windows']
      .map((os, i) =>
        [
          `# Example app: ${os}`,
          '## Static acceptance',
          '| Area | Criterion | Checks | Result |',
          '| --- | --- | ---: | --- |',
          `| Rendering | Static | ${String(200 + i)} | Passed |`,
        ].join('\n'),
      )
      .join('\n\n');

    const html = buildFamilyDashboard({ family: 'example', markdown });

    expect(html).toContain('id="tab-diff"');
    expect(html).toContain('>Compare<');
    expect(html).not.toContain('Compare differences');
  });

  it('builds a dedicated graphs dashboard from graphs.json', () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'graphs.json'),
      JSON.stringify({
        workspace: {
          nodes: [
            { id: 'packages/cli', label: 'cli', group: 'tooling', href: 'https://example.com/cli' },
            { id: 'packages/core', label: 'core', group: 'core', href: 'https://example.com/core' },
          ],
          arrows: [{ from: 'packages/cli', to: 'packages/core' }],
          cycles: [],
        },
        packages: [{ name: 'cli', nodes: ['a.ts'], arrows: [], cycles: [] }],
        violations: [],
      }),
    );

    writeFileSync(join(dir, 'architecture.md'), '# Architecture\n');

    const html = buildFamilyDashboard({
      family: 'arch-graphs',
      markdown: '',
      assetsDir: dir,
    });

    expectDashboardRules(html);
    expect(html).toContain('Architecture and dependencies');
    expect(html).toContain('>Map<');
    expect(html).toContain('>Passed<');
    expect(html).toContain('id="tab-mermaid"');
    expect(html).toContain('>Diagram<');
    expect(html).toContain('Explore files');
    expect(html).not.toContain('Open in Diagram');
    expect(html).toContain('mermaid@13.0.0/dist/mermaid.min.js');
    expect(html).toContain('integrity="sha384-');
    expect(html).toContain('function renderMermaidLib(');
    expect(html).toContain('>Files<');
    expect(html).toContain('>Matrix<');
    expect(html).not.toContain('Cycles and violations');
    expect(html).not.toContain('markdown.html');
    expect(html).toContain('>Architecture</button>');
    expect(html).toContain('files/architecture.md');
  });

  it('builds the packages dashboard, a type to check never called compatible, a package npm lacks never unchanged', () => {
    const dir = tempDir();
    const sizes = (gzip: number) => ({ raw: gzip * 3, gzip, brotli: gzip - 10 });

    const change = {
      pkg: '@fig/core',
      entry: '.',
      name: 'load',
      kind: 'changed',
      reason: 'a use may not fit',
      via: [],
    };

    const packages = [
      {
        name: '@fig/core',
        published: '0.1.0',
        announced: 'patch',
        expected: 'minor',
        total: { now: sizes(2060), npm: sizes(2048) },
        changes: [
          { ...change, verdict: 'check', before: 'load(): A', after: 'load(): B' },
          { ...change, name: 'parse', verdict: 'breaking', before: 'parse(): A' },
        ],
        sizes: [{ now: { entry: '.', ...sizes(4096) }, npm: { entry: '.', ...sizes(2048) } }],
      },
      { name: '@fig/new', total: { now: sizes(1024) }, changes: [], sizes: [{ now: { entry: '.', ...sizes(1024) } }] },
    ];

    writeFileSync(join(dir, 'packages.json'), JSON.stringify({ brotliLabel: 'Brotli', packages }));

    const html = buildFamilyDashboard({ family: 'packages', markdown: '', assetsDir: dir });

    expectDashboardRules(html);
    expect(JSON.parse(dashboardData(html ?? ''))).toMatchObject({
      // The new package weighs 1 KiB, left out of what changed since npm.
      figures: [
        { label: 'Breaking changes', value: '1', detail: 'Some are not announced' },
        { label: 'To check', value: '1' },
        { label: 'Packages changed', value: '1 / 2' },
        { label: 'Weight in Gzip', value: '3.0 KiB', detail: '+12 B (+0.6%) since npm' },
      ],
    });
  });

  it('keeps the weight of thirty runs in each format, a rerun in place of the first try', () => {
    const [previous, assets] = [tempDir(), tempDir()];

    const total = (gzip: number) => ({
      packages: [{ name: '@fig/core', total: { now: { raw: gzip * 4, gzip, brotli: gzip - 10 } } }],
    });

    let runs: ReturnType<typeof nextPackageHistory> = [];

    expect(nextPackageHistory(previous, assets, '1', '2026-12-22')).toEqual([]);

    for (const [run, gzip] of [
      ...Array.from({ length: 32 }, (_, index) => [index + 1, 100] as const),
      [32, 250] as const,
    ]) {
      writeFileSync(join(assets, 'packages.json'), JSON.stringify(total(gzip)));
      runs = nextPackageHistory(previous, assets, String(run), '2026-12-22');
      writeFileSync(join(previous, 'package-history.json'), JSON.stringify(runs));
    }

    expect(runs.map(({ run }) => run)).toEqual(Array.from({ length: 30 }, (_, index) => String(index + 3)));
    expect(runs.at(-1)).toMatchObject({
      raw: { '@fig/core': 1000 },
      gzip: { '@fig/core': 250 },
      brotli: { '@fig/core': 240 },
    });

    // A run recorded with one format has none of the others: unknown, never a weight of zero.
    writeFileSync(join(previous, 'package-history.json'), JSON.stringify([{ run: '1', gzip: { '@fig/core': 90 } }]));
    expect(nextPackageHistory(previous, assets, '2', '2026-12-22')[0]).toMatchObject({ raw: {}, brotli: {} });
  });

  it('does not report a passing check when the cycle data is missing', () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'graphs.json'),
      JSON.stringify({ workspace: { nodes: [{ id: 'a' }] }, packages: [], violations: [] }),
    );

    expect(buildFamilyDashboard({ family: 'arch-graphs', markdown: '', assetsDir: dir })).toContain('>Unknown<');
  });

  it('shows Cycles and violations tab on graphs dashboard only when violations or cycles exist', () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'graphs.json'),
      JSON.stringify({
        workspace: {
          nodes: [
            { id: 'packages/cli', label: 'cli', group: 'tooling', href: 'https://example.com/cli' },
            { id: 'packages/core', label: 'core', group: 'core', href: 'https://example.com/core' },
          ],
          arrows: [{ from: 'packages/cli', to: 'packages/core' }],
          cycles: [['packages/cli', 'packages/core']],
        },
        packages: [],
        violations: [{ from: 'a', to: 'b', rule: { name: 'no-cycle', severity: 'error' } }],
      }),
    );

    const html = buildFamilyDashboard({ family: 'arch-graphs', markdown: '', assetsDir: dir });

    expect(html).toContain('Cycles and violations');
    expect(html).toContain('>Failed<');
    expect(html).toContain('1 violation, 1 cycle<');
  });

  it('isolates incoming and outgoing dependencies by hop count without following cycles forever', () => {
    const nodes = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));

    const arrows = [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
      { from: 'c', to: 'b' },
      { from: 'd', to: 'a' },
      { from: 'e', to: 'c' },
    ];

    const adj = new Map([
      ['a', ['b']],
      ['b', ['c']],
      ['c', ['b']],
    ]);

    const incoming = bfsReach('a', new Map([['a', ['d']]]), true);
    const direct = bfsReach('a', adj, false);
    const deep = bfsReach('a', adj, true);

    expect([...deep]).toEqual([
      ['b', 1],
      ['c', 2],
    ]);
    expect(isolateGraph(nodes, arrows, 'a', direct, incoming, true).arrows).toEqual([arrows[0], arrows[3]]);
    expect(isolateGraph(nodes, arrows, 'a', deep, incoming, true).arrows).toEqual(arrows.slice(0, 4));
    expect(isolateGraph(nodes, arrows, '', deep, incoming, true).nodes).toEqual(nodes);
  });

  it('includes full-path search, URL deep-linking, and accessible textual adjacency views in graphs dashboard', () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'graphs.json'),
      JSON.stringify({
        workspace: {
          nodes: [
            { id: 'packages/codegen', label: 'codegen', group: 'tooling', href: 'https://example.com/codegen' },
            { id: 'packages/next16', label: 'next16', group: 'kit', href: 'https://example.com/next16' },
          ],
          arrows: [{ from: 'packages/next16', to: 'packages/codegen', types: true }],
          cycles: [],
        },
        packages: [
          {
            name: 'codegen',
            nodes: [{ id: 'packages/codegen/src/routes.ts', label: 'routes.ts', href: '' }],
            arrows: [],
            cycles: [],
          },
          {
            name: 'next16',
            nodes: [{ id: 'packages/next16/src/kit/routes.ts', label: 'routes.ts', href: '' }],
            arrows: [],
            cycles: [],
          },
        ],
        violations: [],
      }),
    );

    const html = buildFamilyDashboard({ family: 'arch-graphs', markdown: '', assetsDir: dir }) ?? '';

    expect(html).toContain('Find package or file path');
    expect(html).toContain('Filter files by full path');
    expect(html).toContain('.search-results[hidden],.search-results:empty{display:none}');
    expect(html).toContain('Isolate');
    expect(html).toContain('Transitive');
    expect(html).toContain('Copy link');
    expect(html).toContain('Accessible textual adjacency view');
    expect(html).toContain('packages/codegen/src/routes.ts');
    expect(html).toContain('packages/next16/src/kit/routes.ts');
    expect(html).toContain('type-only');
    // "Explore files" opens a tab hidden until then: the package list is placed on the package once it is shown.
    expect(html).toMatch(/addEventListener\(["']dash:tab["'], placeSidebar\)/);
  });

  it('lets go of what is selected in each drawing of the graphs', async () => {
    const dir = tempDir();
    const of = (name: string) => ({ id: `packages/${name}`, label: name, group: 'kit', href: '' });
    const arrows = [{ from: 'packages/ui', to: 'packages/core', types: false }];

    const files = {
      name: 'ui',
      nodes: ['a', 'b'].map((one) => ({ id: `packages/ui/src/${one}.ts`, label: `${one}.ts`, href: '' })),
      arrows: [{ from: 'packages/ui/src/a.ts', to: 'packages/ui/src/b.ts', types: false }],
      cycles: [],
    };

    writeFileSync(
      join(dir, 'graphs.json'),
      JSON.stringify({
        workspace: { nodes: [of('core'), of('ui')], arrows, cycles: [] },
        packages: [files],
        violations: [],
      }),
    );

    const window = new Window({
      // The page writes what is selected in its address.
      url: 'https://example.com/',
      settings: {
        enableJavaScriptEvaluation: true,
        suppressInsecureJavaScriptEnvironmentWarning: true,
        disableJavaScriptFileLoading: true,
        handleDisabledFileLoadingAsSuccess: true,
      },
    });

    const page = window.document;
    const markdown = '```mermaid\nflowchart LR\n  ui["ui"] --> core["core"]\n```\n';

    writeFileSync(join(dir, 'architecture.md'), markdown);

    // Built by Node, as in CI: Vitest renames the imports of the functions that the page carries as text.
    const build = `import { buildFamilyDashboard } from ${JSON.stringify(new URL('../dashboards/index.ts', import.meta.url).href)};
      process.stdout.write(buildFamilyDashboard(JSON.parse(process.argv[1])) ?? '');`;

    page.write(
      execFileSync(
        process.execPath,
        ['--input-type=module', '-e', build, JSON.stringify({ family: 'arch-graphs', markdown, assetsDir: dir })],
        { encoding: 'utf8', maxBuffer: 2 ** 26 },
      ),
    );

    const canvases = () => [...page.querySelectorAll('.svg-canvas')].filter((one) => one.querySelector('[data-id]'));
    const selected = (at: number) => canvases()[at]?.querySelectorAll('[aria-pressed="true"]').length;
    const node = (at: number) => canvases()[at]?.querySelector('[role="button"][data-id]');

    const click = (target: ReturnType<typeof node>) =>
      target?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    expect(canvases()).toHaveLength(3);

    for (const at of canvases().keys()) {
      // The map opens on a package.
      click(canvases()[at]);

      for (const letGo of [
        () => click(node(at)),
        () => click(canvases()[at]),
        () => node(at)?.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
      ]) {
        click(node(at));
        expect([at, selected(at)]).toEqual([at, 1]);
        letGo();
        expect([at, selected(at)]).toEqual([at, 0]);
      }
    }

    // Once Mermaid has drawn, letting go keeps its drawing, and the focus on the node.
    const drawn =
      '<svg xmlns="http://www.w3.org/2000/svg"><g class="node" data-id="ui">ui</g><g class="node" data-id="core">core</g></svg>';

    Reflect.set(window, 'mermaid', { initialize: () => undefined, render: () => Promise.resolve({ svg: drawn }) });
    window.dispatchEvent(new window.Event('dash:theme'));

    const rendered = await vi.waitFor(
      () => {
        const found = page.querySelector('.svg-canvas g.node[data-id="ui"]');

        if (!(found instanceof window.SVGElement)) throw new Error('not drawn yet');

        return found;
      },
      { timeout: ASYNC_TIMEOUT },
    );

    rendered.focus();
    click(rendered);
    expect(rendered.getAttribute('aria-pressed')).toBe('true');
    rendered.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(rendered.getAttribute('aria-pressed')).toBe('false');
    expect(rendered.isConnected).toBe(true);
    expect(page.activeElement).toBe(rendered);

    await window.happyDOM.close();
  });

  // Two rows whose order differs from one column to the next, so that a sort moves them.
  it.each([
    [
      'lighthouse',
      '## Desktop\n\n### Scores\n\n| Page | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | imgWasted | Audit | Full report |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |\n| `/docs` | 99 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0.001 | 0 KiB | ✓ | - |\n| `/blog` | 90 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0.001 | 0 KiB | ✓ | - |\n',
      'Page',
      'Performance',
      ['/blog', '/docs'],
    ],
    [
      'roadmap',
      '| Milestone | Summary | Progress | Remaining |\n| --- | --- | --- | ---: |\n| [Beta](https://example.com/m2) | Polish | `██████░░░░` 3 / 5 (60%) | 2 open |\n| [Alpha](https://example.com/m1) | Ship core | `████░░░░░░` 2 / 5 (40%) | 3 open |\n',
      'Milestone',
      'Remaining',
      ['Alpha', 'Beta'],
    ],
  ])('says how the %s table is sorted and what its headers do next', async (family, markdown, text, number, sorted) => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    page.write(buildFamilyDashboard({ family, markdown }) ?? '');
    await window.happyDOM.waitUntilComplete();

    const buttonOf = (label: string) => {
      const button = [...page.querySelectorAll('th button')].find((one) => one.firstChild?.textContent === label);

      if (!(button instanceof window.HTMLButtonElement)) throw new Error(`a header named ${label} expected`);

      return button;
    };

    const heard = (label: string) => {
      const button = buttonOf(label);
      const hint = page.getElementById(button.getAttribute('aria-describedby') ?? '');

      // The arrow is drawn, never read: the name stays what is shown.
      expect(button.querySelector('[aria-hidden="true"]')?.textContent.trim()).toMatch(/^[▲▼]?$/);

      return [button.closest('th')?.getAttribute('aria-sort') ?? null, hint?.textContent];
    };

    const press = (label: string) => {
      const button = buttonOf(label);

      button.focus();
      button.click();
      expect(page.activeElement).toBe(button);

      return page.querySelector('.spoken[role="status"]')?.textContent;
    };

    const rows = () => {
      const table = buttonOf(text).closest('table');
      const at = [...(table?.querySelectorAll('th') ?? [])].findIndex((th) => th.contains(buttonOf(text)));

      return [...(table?.querySelectorAll('tbody tr') ?? [])].map((row) => row.children[at]?.textContent);
    };

    expect(heard(text)).toEqual([null, 'Not sorted. Activate to sort alphabetically.']);
    expect(press(text)).toBe(`Sorted by ${text}, alphabetically.`);
    expect(rows()).toEqual(sorted);
    expect(heard(text)).toEqual([
      'ascending',
      'Sorted alphabetically. Activate to sort in reverse alphabetical order.',
    ]);
    expect(press(text)).toBe(`Sorted by ${text}, in reverse alphabetical order.`);
    expect(rows()).toEqual([...sorted].reverse());
    expect(heard(text)).toEqual([
      'descending',
      'Sorted in reverse alphabetical order. Activate to sort alphabetically.',
    ]);

    expect(heard(number)).toEqual([null, 'Not sorted. Activate to sort in descending order.']);
    expect(press(number)).toBe(`Sorted by ${number}, in descending order.`);
    expect(heard(number)).toEqual(['descending', 'Sorted in descending order. Activate to sort in ascending order.']);
    expect(heard(text)[0]).toBeNull();

    // An acronym stays short on the screen, and is said in full after it.
    const acronyms = [...page.querySelectorAll('th')]
      .map((th) => th.querySelector('button') ?? th)
      .filter((named) => /^[A-Z]{2,}\b/.test(named.textContent))
      .map((named) => [named.firstChild?.textContent, named.getAttribute('aria-label')]);

    expect(acronyms.filter(([shown, said]) => said?.startsWith(`${shown ?? ''}, `) !== true)).toEqual([]);

    if (family === 'lighthouse') {
      expect(acronyms).toContainEqual(['LCP', 'LCP, Largest Contentful Paint']);
      expect(press('LCP')).toBe('Sorted by Largest Contentful Paint, in descending order.');
    }

    // The "i" of a search field says one thing, not the names of the fields around it.
    expect([...page.querySelectorAll('.search-info')].map((info) => info.getAttribute('aria-label'))).toContain(
      'Press / to focus this input field',
    );
  });

  it('builds dedicated lighthouse, example, and roadmap dashboards from Markdown', () => {
    const scores =
      '## Desktop\n\n### Scores\n\n| Page | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | imgWasted | Audit | Full report |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |\n| `/docs` | 99 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0.001 | 0 KiB | ✓ | [HTML](files/docs.html), [JSON](files/docs.json) |\n';

    const lhHtml = buildFamilyDashboard({
      family: 'lighthouse',
      previousRuns: [{ name: '41', published: '2026-12-21T02:48:31.000Z', hasData: true }, { name: '40' }],
      markdown: [
        scores,
        '### Optimized `/_next/image` files',
        '',
        '| Page | Preview | File | Source path | Source URL | Width | Type | Transfer | Optimized request URL |',
        '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
        '| / | ![logo](https://example.org/_next/image?url=%2Flogo.png&w=640) | logo.png | /logo.png | - | 640 | image/avif | 23.8 KiB | - |',
        '',
        '## Mobile',
        '### Downloaded `/_next/image` files',
        '',
        '| Page | Preview | File | Source path | Source URL | Width | Type | Transfer | Optimized request URL |',
        '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
        '| / | ![logo](files/images/logo.avif) | logo.png | /logo.png | - | 320 | image/webp | 10 KiB | - |',
      ].join('\n'),
    });

    // Only a run whose page has its data is given an address for it.
    expect(lhHtml).toContain('"data":"runs/41/data.json"');
    expect(lhHtml).not.toContain('runs/40/data.json');
    expect(lhHtml).toContain('id="tab-images"');
    expect(lhHtml).toContain('2 images');
    expect(lhHtml).toContain(safeJson('https://example.org/_next/image?url=%2Flogo.png&w=640'));
    expect(lhHtml).toContain(safeJson('files/images/logo.avif'));

    const exHtml = buildFamilyDashboard({
      family: 'example',
      markdown:
        '# Example app: Linux\n\n## Content and rendering\n\n| Locale | Mounted URLs | Blog entries |\n| --- | ---: | ---: |\n| en | 100 | 50 |\n\n| Rendering metric | Value |\n| --- | ---: |\n| Mounted URLs | 100 |\n| Fully static routes | 200 |\n\n## Generated artifacts\n\n| Artifact | Files | Raw | Gzip | Brotli |\n| --- | ---: | ---: | ---: | ---: |\n| Client JavaScript | 4 | 100 KiB | 30 KiB | 25 KiB |\n\n## Static acceptance\n\n| Area | Criterion | Checks | Result |\n| --- | --- | ---: | --- |\n| Rendering | Static | 200 | Passed |\n',
    });

    const rmHtml = buildFamilyDashboard({
      family: 'roadmap',
      markdown:
        '| Milestone | Summary | Progress | Remaining |\n| --- | --- | --- | ---: |\n| [Alpha](https://example.com/m1) | Ship core | `████░░░░░░` 2 / 5 (40%) | 3 open |\n',
    });

    expect(lhHtml).toContain('Lighthouse');
    // The three sizes read from the report's table, the compressed ones shown together.
    expect(exHtml).toContain('30.0 KiB');
    expect(exHtml).toContain('25.0 KiB in Brotli (quality 3), 4 chunks');
    expect(exHtml).toContain('"brotliLabel":"Brotli (quality 3)"');
    // A tab switch reads the scroll before the panels change, then goes up to the never-sticking mark before the bar.
    expect(lhHtml).toContain('<span class="tabs-place" aria-hidden="true"></span>\n  <nav class="tabs"');
    expect(lhHtml).toContain('<script data-dash-shell>function tabScrollTarget(');
    expect(lhHtml).toMatch(/scroll === ['"]up['"] \? tabScrollTarget\(fromY, top\)/);
    // A tab goes up only; a KPI jumps straight to its target block.
    expect(lhHtml).toMatch(/activate\(id, false, ['"]up['"], ['"]push['"]\)/);
    expect(lhHtml).toMatch(/jumpToTarget\(view, target, ['"]push['"]\)/);
    expect(lhHtml).not.toMatch(/\.tabs['"]\)\?\.scrollIntoView/);
    // A run dated with its zone, one without a date marked so; on a phone, each run a centered card.
    expect(lhHtml).toContain('<span>#41</span><span class="muted">2026-12-21 02:48 (UTC)</span>');
    expect(lhHtml).toContain('<span>#40</span><span class="muted">-</span>');
    expect(lhHtml).toContain('.run-row{flex-direction:column;justify-content:center');
    // The title and its sentence stay one block, on a desktop as on a phone: the hero is never split in columns.
    expect(lhHtml).not.toMatch(/\.hero\{[^}]*grid-template-columns/);
    expect(lhHtml).toContain('Best Practices');
    expect(lhHtml).toContain('.dumb-dot.equal::after');
    expect(lhHtml).toContain('--separation');
    expect(lhHtml).not.toContain('markdown.html');
    expect(exHtml).toContain('Example app');
    expect(exHtml).not.toContain('id="tab-diff"');
    expect(exHtml).not.toContain('markdown.html');
    expect(rmHtml).toContain('Roadmap');
    // One gutter between the board's cards, its head and its controls; each card's bar pushed to its bottom.
    expect(rmHtml).toContain('gap:var(--gutter)}');
    expect(rmHtml).toContain(
      '.card-head{display:flex;flex-direction:column;align-items:stretch;gap:var(--gutter);margin-bottom:var(--gutter)}',
    );
    expect(rmHtml).toContain('.m-summary{margin:0 0 auto;');
    expect(rmHtml).not.toMatch(/view more/i);
    expect(rmHtml).not.toContain('markdown.html');

    const scHtml = buildFamilyDashboard({
      family: 'scaffolding',
      markdown: [
        '# Scaffolding: pnpm, blog',
        '',
        '- package manager: pnpm 10.0.0',
        '- results: 4 passed, 1 failed',
        '',
        '| Step | Command | Result |',
        '| --- | --- | --- |',
        '| Create the site | `pnpm create figatellultimate site` | ✓ |',
        '| Build and typecheck | `pnpm run build` | ✖ |',
        '',
        '<details><summary>Console output: build and typecheck</summary>',
        '',
        '```',
        'Build failed',
        '```',
        '',
        '</details>',
        '',
        '<details><summary>Generated project tree</summary>',
        '',
        '```',
        'site/',
        '├── app/',
        '│   └── page.tsx',
        '└── package.json',
        '```',
        '',
        '</details>',
      ].join('\n'),
    });

    expect(scHtml).toContain('Scaffolding');
    expect(scHtml).toContain('pnpm, blog');

    for (const page of [lhHtml, exHtml, rmHtml, scHtml]) expectDashboardRules(page);

    expect(scHtml).toContain('Build failed');
    // The tree's views follow its ASCII log: Mermaid from the pinned build, its source, the SVG, four downloads.
    expect(scHtml).toContain('mermaid@13.0.0/dist/mermaid.min.js');
    expect(scHtml).toContain('integrity="sha384-');
    expect(scHtml).toContain('n0[\\"site/\\"]');
    expect(scHtml).toContain('data-depth=\\"2\\"\\u003epage.tsx\\u003c/text\\u003e');
    expect(scHtml).toContain('\\"name\\": \\"page.tsx\\"');
    expect(scHtml).toMatch(
      /\[\s*['"]SVG['"],\s*tree\.svg[\s\S]*\[\s*['"]ASCII['"],\s*tree\.ascii[\s\S]*\[\s*['"]Mermaid['"],\s*tree\.mermaid[\s\S]*\[\s*['"]JSON['"],\s*tree\.json/,
    );
    expect(scHtml).toContain('function renderMermaidLib(');
    // Each rendering of the list releases the previous cards' theme listeners; a download's blob outlives its click.
    expect(scHtml).toMatch(/cards\.abort\(\);\s*cards = new AbortController\(\);/);
    expect(scHtml).toMatch(/projectTreeItems\)?\(\s*item\.name,\s*item\.tree,\s*cards\.signal\s*\)/);
    expect(scHtml).toMatch(/\{\s*signal\s*\}/);
    expect(scHtml).toMatch(/setTimeout\(\(\) => \{\s*URL\.revokeObjectURL\(url\);\s*\}, (?:1e3|1000)\)/);
    // An open console output scrolls inside its card, never the page; every state label is capitalized, as wide as
    // the others and at the same inset, the scenario's own included.
    expect(scHtml).toContain('.sc-grid>*,.sc-steps>*,.sc-logs>*,.sc-step>*{min-width:0}');
    expect(scHtml).toContain('margin:0;overflow-wrap:anywhere}\n.sc-step>span:first-child{overflow-wrap:anywhere}');
    expect(scHtml).toContain('justify-content:center;min-width:64px');
    expect(scHtml).toContain('margin-bottom:12px;padding-inline:10px}');
    expect(scHtml).not.toContain('badge(step.status,');
    expect(scHtml).toContain('>Steps<');
    expect(scHtml).toContain('All managers');
    // The filter offers the three states a scenario can be told in: one partly skipped is not under "Passed".
    expect(scHtml).toMatch(
      /\[\s*['"]Failed['"],\s*['"]Failed['"]\s*\],\s*\[\s*['"]Partial['"],\s*['"]Partial['"]\s*\]/,
    );
    expect(scHtml).toContain('controls sc-filters');
    expect(scHtml).not.toMatch(/el\(['"]button['"],\s*['"]chip['"]/);
    expect(scHtml).not.toContain('markdown.html');
    expect(buildFamilyDashboard({ family: 'ci', markdown: '' })).toBeUndefined();
  });

  it('links every interactive KPI card across all nine custom dashboards to its target block with focus and instant scroll', async () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'graphs.json'),
      JSON.stringify({
        workspace: {
          nodes: [
            { id: 'packages/cli', label: 'cli', group: 'tooling', href: 'https://example.com/cli' },
            { id: 'packages/core', label: 'core', group: 'core', href: 'https://example.com/core' },
          ],
          arrows: [{ from: 'packages/cli', to: 'packages/core' }],
          cycles: [],
        },
        packages: [{ name: 'cli', nodes: ['a.ts'], arrows: [], cycles: [] }],
        violations: [],
      }),
    );
    writeFileSync(join(dir, 'architecture.md'), '# Architecture\n');
    writeFileSync(
      join(dir, 'benchmark.json'),
      JSON.stringify({
        title: 'Benchmarks',
        workload: { posts: 100 },
        measurements: [
          {
            label: 'figatellultimate build',
            durationMs: 12000,
            peakRssBytes: 256 * 1024 * 1024,
            timing: { runs: 3, medianMs: 11800, stddevMs: 300, cvPct: 2.5, iqrMs: 250, minMs: 11500, maxMs: 12400 },
          },
        ],
        caches: [{ name: 'Compiled', path: '.cache', bytes: 1024 * 1024, files: 12 }],
        profiles: [{ label: 'build', kind: 'cpu', path: 'profiles/build.cpuprofile' }],
      }),
    );
    writeFileSync(
      join(dir, 'load-test.json'),
      JSON.stringify({
        measuredAt: '2026-12-20T00:00:00Z',
        posts: 2500,
        times: [{ step: 'build', seconds: 32.1 }],
        sizes: { searchIndexBytes: 51200 },
        pages: [
          {
            url: '/',
            html: { raw: 20000, gzip: 5000, brotli: 4000 },
            scripts: { raw: 100000, gzip: 30000, brotli: 25000 },
            ownScripts: { raw: 20000, gzip: 6000, brotli: 5000 },
          },
        ],
        shell: { files: 12, scripts: { raw: 80000, gzip: 24000, brotli: 20000 } },
        navigation: [
          { step: 'open /', rscRequests: 2, bytes: { HTML: 5000, RSC: 4000, JS: 20000, image: 1000, other: 0 } },
        ],
        budgets: [{ label: 'typecheck (s)', measured: 5, atMost: 10 }],
      }),
    );
    writeFileSync(
      join(dir, 'gitflow.json'),
      JSON.stringify({
        generatedAt: '2026-12-29T00:00:00Z',
        waiting: 1,
        spared: 2,
        steps: [
          {
            number: 10,
            kind: 'feature',
            title: 'Add feature',
            head: 'feature/one',
            base: 'train/2026-12-29',
            state: 'merged',
            createdAt: '2026-12-28T10:00:00Z',
            mergedAt: '2026-12-28T11:00:00Z',
            commit: '1111111',
            additions: 10,
            deletions: 2,
            files: 1,
            train: 11,
          },
          {
            number: 11,
            kind: 'train',
            title: 'chore: train 2026-12-29',
            head: 'train/2026-12-29',
            base: 'dev',
            state: 'merged',
            createdAt: '2026-12-28T11:00:00Z',
            mergedAt: '2026-12-28T12:00:00Z',
            commit: '2222222',
            additions: 10,
            deletions: 2,
            files: 1,
            passengers: [10],
          },
          {
            number: 12,
            kind: 'batch',
            title: 'chore: batch 2026-12-29',
            head: 'batch/2026-12-29',
            base: 'main',
            state: 'merged',
            createdAt: '2026-12-28T12:00:00Z',
            mergedAt: '2026-12-28T13:00:00Z',
            commit: '3333333',
            additions: 10,
            deletions: 2,
            files: 1,
          },
        ],
        oddities: [{ number: 11, what: 'CI failed once' }],
      }),
    );
    writeFileSync(
      join(dir, 'packages.json'),
      JSON.stringify({
        brotliLabel: 'Brotli',
        packages: [
          {
            name: '@fig/core',
            published: '0.1.0',
            announced: 'patch',
            expected: 'minor',
            total: { now: { raw: 3000, gzip: 1000, brotli: 900 }, npm: { raw: 3000, gzip: 1000, brotli: 900 } },
            sizes: [
              {
                now: { entry: '.', raw: 3000, gzip: 1000, brotli: 900 },
                npm: { entry: '.', raw: 3000, gzip: 1000, brotli: 900 },
              },
            ],
            changes: [
              {
                pkg: '@fig/core',
                entry: '.',
                name: 'load',
                kind: 'changed',
                verdict: 'check',
                reason: 'check',
                via: [],
              },
            ],
          },
        ],
      }),
    );

    const requests = [
      { family: 'arch-graphs', markdown: '', assetsDir: dir },
      { family: 'benchmarks', markdown: '', assetsDir: dir },
      { family: 'load', markdown: '', assetsDir: dir },
      {
        family: 'lighthouse',
        markdown:
          '## Desktop\n\n### Scores\n\n| Page | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | imgWasted | Audit | Full report |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |\n| `/docs` | 85 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0.001 | 0 KiB | ✓ | [HTML](files/docs.html), [JSON](files/docs.json) |\n',
      },
      {
        family: 'example',
        markdown:
          '# Example app: Linux\n\n## Content and rendering\n\n| Locale | Mounted URLs | Blog entries |\n| --- | ---: | ---: |\n| en | 100 | 50 |\n\n| Rendering metric | Value |\n| --- | ---: |\n| Mounted URLs | 100 |\n| Fully static routes | 200 |\n\n## Generated artifacts\n\n| Artifact | Files | Raw | Gzip | Brotli |\n| --- | ---: | ---: | ---: | ---: |\n| Client JavaScript | 4 | 100 KiB | 30 KiB | 25 KiB |\n\n## Static acceptance\n\n| Area | Criterion | Checks | Result |\n| --- | --- | ---: | --- |\n| Rendering | Static | 200 | Passed |\n',
      },
      { family: 'gitflow', markdown: '', assetsDir: dir },
      { family: 'packages', markdown: '', assetsDir: dir },
      {
        family: 'roadmap',
        markdown:
          '| Milestone | Summary | Progress | Remaining |\n| --- | --- | --- | ---: |\n| [Alpha](https://example.com/m1) | Ship core | `████░░░░░░` 2 / 5 (40%) | 3 open |\n',
      },
      {
        family: 'scaffolding',
        markdown:
          '# Scaffolding: pnpm, blog\n\n- package manager: pnpm 10.0.0\n- results: 4 passed, 1 failed\n\n| Step | Command | Result |\n| --- | --- | --- |\n| Create the site | `pnpm create figatellultimate site` | ✓ |\n| Build and typecheck | `pnpm run build` | ✖ |\n',
      },
    ];

    // Built by Node, as in CI: Vitest renames imported helpers that the page serializes via `.toString()`.
    const buildAll = `import { buildFamilyDashboard } from ${JSON.stringify(new URL('../dashboards/index.ts', import.meta.url).href)};
      const list = JSON.parse(process.argv[1]);
      process.stdout.write(JSON.stringify(list.map((item) => [item.family, buildFamilyDashboard(item) ?? ''])));`;

    const rawPages: unknown = JSON.parse(
      execFileSync(process.execPath, ['--input-type=module', '-e', buildAll, JSON.stringify(requests)], {
        encoding: 'utf8',
        maxBuffer: 2 ** 26,
      }),
    );

    const pages: (readonly [string, string])[] = Array.isArray(rawPages)
      ? rawPages.filter(
          (entry): entry is readonly [string, string] =>
            Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'string',
        )
      : [];

    expect(pages.map(([family]) => family).sort()).toEqual(Object.keys(DASHBOARD_WORKFLOWS).sort());

    let interactiveCount = 0;
    let staticCount = 0;
    let backChecks = 0;
    let pushChecks = 0;
    let arrowChecks = 0;
    let modifiedClickChecks = 0;

    for (const [family, html] of pages) {
      expectDashboardRules(html);

      const win = new Window({
        url: `https://example.com/${family}/`,
        settings: {
          enableJavaScriptEvaluation: true,
          suppressInsecureJavaScriptEnvironmentWarning: true,
          disableJavaScriptFileLoading: true,
          handleDisabledFileLoadingAsSuccess: true,
        },
      });

      const scrollCalls: ScrollToOptions[] = [];
      const pushedHashes: string[] = [];
      const replacedHashes: string[] = [];
      let tabEvents = 0;

      win.scrollTo = (arg: ScrollToOptions | number) => {
        if (typeof arg === 'object') scrollCalls.push(arg);
      };

      const origPushState = win.history.pushState.bind(win.history);
      const origReplaceState = win.history.replaceState.bind(win.history);

      win.history.pushState = (state, title, url) => {
        if (typeof url === 'string') pushedHashes.push(url);

        origPushState(state, title, url);
      };

      win.history.replaceState = (state, title, url) => {
        if (typeof url === 'string') replacedHashes.push(url);

        origReplaceState(state, title, url);
      };

      win.addEventListener('dash:tab', () => {
        tabEvents += 1;
      });

      try {
        win.document.write(html);
        await win.happyDOM.waitUntilComplete();

        const cards = [...win.document.querySelectorAll('.kpi')];

        expect(cards.length, family).toBeGreaterThan(0);

        const tabs = [...win.document.querySelectorAll('[role="tab"]')];

        if (tabs.length >= 2) {
          const pushesBeforeArrow = pushedHashes.length;
          const replacesBeforeArrow = replacedHashes.length;

          tabs[0]?.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
          expect(pushedHashes.length, `${family} arrow key does not push history`).toBe(pushesBeforeArrow);
          expect(replacedHashes.length, `${family} arrow key replaces history`).toBeGreaterThan(replacesBeforeArrow);
          tabs[1]?.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
          arrowChecks += 1;
        }

        for (const card of cards) {
          if (card instanceof win.HTMLAnchorElement) {
            interactiveCount += 1;
            const view = card.dataset['view'];
            const targetId = card.dataset['target'];
            const arrow = card.querySelector('.kpi-arrow');
            const spoken = card.querySelector('.spoken');

            expect(view, `${family} card view`).toBeTruthy();
            expect(targetId, `${family} card target`).toBeTruthy();
            expect(card.getAttribute('href'), `${family} card href`).toBe(`#${targetId ?? ''}`);
            expect(card.hasAttribute('title'), `${family} card avoids duplicate title`).toBe(false);
            expect(arrow?.textContent, `${family} arrow`).toBe('↓');
            expect(arrow?.getAttribute('aria-hidden'), `${family} arrow hidden`).toBe('true');
            expect(spoken?.textContent, `${family} accessible destination`).toContain(', go to ');

            if (modifiedClickChecks === 0) {
              const modEvent = new win.MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true });

              card.dispatchEvent(modEvent);
              expect(modEvent.defaultPrevented, `${family} modified KPI click preserves default`).toBe(false);
              modifiedClickChecks += 1;
            }

            const prevHash = win.location.hash;
            const prevTab = win.document.querySelector('[role="tab"][aria-selected="true"]')?.id;
            const beforeCount = scrollCalls.length;
            const pushesBeforeClick = pushedHashes.length;

            card.click();

            const panel = win.document.getElementById(`panel-${view ?? ''}`);
            const tab = win.document.getElementById(`tab-${view ?? ''}`);
            const target = win.document.getElementById(targetId ?? '');

            expect(tab?.getAttribute('aria-selected'), `${family}:${targetId ?? ''} tab selected`).toBe('true');
            expect(panel?.hasAttribute('hidden'), `${family}:${targetId ?? ''} panel visible`).toBe(false);
            expect(target, `${family}:${targetId ?? ''} target exists`).not.toBeNull();
            expect(
              target !== null && panel?.contains(target) === true,
              `${family}:${targetId ?? ''} target inside panel`,
            ).toBe(true);
            expect(win.location.hash, `${family}:${targetId ?? ''} hash`).toBe(`#${targetId ?? ''}`);
            expect(win.document.activeElement, `${family}:${targetId ?? ''} focus`).toBe(target);
            expect(scrollCalls.length, `${family}:${targetId ?? ''} scrolled`).toBeGreaterThan(beforeCount);
            expect(scrollCalls.at(-1)?.behavior, `${family}:${targetId ?? ''} instant scroll`).toBe('instant');

            if (prevHash !== `#${targetId ?? ''}` && prevTab !== undefined) {
              expect(pushedHashes.length, `${family}:${targetId ?? ''} pushes history`).toBe(pushesBeforeClick + 1);
              expect(pushedHashes.at(-1), `${family}:${targetId ?? ''} pushed hash`).toBe(`#${targetId ?? ''}`);
              pushChecks += 1;

              origReplaceState(null, '', prevHash);
              const eventsBeforeBack = tabEvents;

              win.dispatchEvent(new win.PopStateEvent('popstate'));
              win.dispatchEvent(new win.HashChangeEvent('hashchange'));
              expect(tabEvents, `${family}:${targetId ?? ''} popstate+hashchange runs once`).toBe(eventsBeforeBack + 1);
              expect(
                win.document.getElementById(prevTab)?.getAttribute('aria-selected'),
                `${family}:${targetId ?? ''} back restores tab`,
              ).toBe('true');
              backChecks += 1;
            }
          } else {
            staticCount += 1;
            expect(card.tagName, `${family} non-interactive card`).toBe('DIV');
            expect(card.querySelector('.kpi-arrow'), `${family} non-interactive arrow`).toBeNull();
          }
        }
      } finally {
        await win.happyDOM.close();
      }
    }

    expect(interactiveCount).toBeGreaterThanOrEqual(30);
    expect(staticCount).toBeGreaterThanOrEqual(2);
    expect(arrowChecks).toBeGreaterThanOrEqual(8);
    expect(modifiedClickChecks).toBe(1);
    expect(pushChecks).toBeGreaterThanOrEqual(30);
    expect(backChecks).toBeGreaterThanOrEqual(30);
  });

  it('restores arch-graphs explorer state on browser Back after entering via a KPI card without spurious tab scroll', async () => {
    const html = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { renderGraphsDashboard } from './tooling/dashboards/graphs.ts';
        const graph = {
          generatedAt: '2026-12-29T12:00:00Z',
          workspace: {
            nodes: [
              { id: 'packages/core', label: 'core', layer: 'foundation', kind: 'workspace', fanIn: 1, fanOut: 0 },
              { id: 'packages/cli', label: 'cli', layer: 'tooling', kind: 'workspace', fanIn: 0, fanOut: 1 },
            ],
            edges: [{ from: 'packages/cli', to: 'packages/core', kind: 'runtime' }],
            cycles: [],
            violations: [],
          },
          packages: [
            {
              name: 'core',
              layer: 'foundation',
              nodes: [
                { id: 'src/a.ts', label: 'a.ts', kind: 'module', fanIn: 0, fanOut: 1 },
                { id: 'src/b.ts', label: 'b.ts', kind: 'module', fanIn: 1, fanOut: 0 },
              ],
              edges: [{ from: 'src/a.ts', to: 'src/b.ts', kind: 'runtime' }],
              cycles: [],
              violations: [],
            },
            {
              name: 'cli',
              layer: 'tooling',
              nodes: [{ id: 'src/index.ts', label: 'index.ts', kind: 'module', fanIn: 0, fanOut: 0 }],
              edges: [],
              cycles: [],
              violations: [],
            },
          ],
          mermaid: {},
        };
        process.stdout.write(renderGraphsDashboard(graph));`,
      ],
      { cwd: new URL('../..', import.meta.url), encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    );

    const win = new Window({
      url: 'https://example.com/arch-graphs/',
      settings: {
        enableJavaScriptEvaluation: true,
        suppressInsecureJavaScriptEnvironmentWarning: true,
        disableJavaScriptFileLoading: true,
        handleDisabledFileLoadingAsSuccess: true,
      },
    });

    const scrollCalls: ScrollToOptions[] = [];
    let tabEvents = 0;

    win.scrollTo = (arg: ScrollToOptions | number) => {
      if (typeof arg === 'object') scrollCalls.push(arg);
    };

    win.addEventListener('dash:tab', () => {
      tabEvents += 1;
    });

    try {
      win.document.write(html);
      await win.happyDOM.waitUntilComplete();

      const kpi = win.document.querySelector('a.kpi[data-target="graphs-explorer"]');

      expect(kpi instanceof win.HTMLAnchorElement).toBe(true);

      if (!(kpi instanceof win.HTMLAnchorElement)) return;

      kpi.click();
      expect(win.location.hash).toBe('#graphs-explorer');

      const select = win.document.querySelector('#panel-explorer select');

      expect(select instanceof win.HTMLSelectElement).toBe(true);

      if (!(select instanceof win.HTMLSelectElement)) return;

      expect(select.value).toBe('cli');
      select.value = 'core';
      select.dispatchEvent(new win.Event('change', { bubbles: true }));
      expect(win.location.search).toContain('graph=core');
      expect(win.location.hash).toBe('#graphs-explorer');

      const scrollsBeforeBack = scrollCalls.length;
      const tabsBeforeBack = tabEvents;

      // Simulate browser Back to the KPI entry (#graphs-explorer with no query parameters).
      win.history.replaceState(null, '', '/arch-graphs/#graphs-explorer');
      win.dispatchEvent(new win.PopStateEvent('popstate'));
      expect(select.value).toBe('cli');
      expect(scrollCalls.length).toBe(scrollsBeforeBack);
      expect(tabEvents).toBe(tabsBeforeBack);
    } finally {
      await win.happyDOM.close();
    }
  });
});
