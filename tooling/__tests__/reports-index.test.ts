import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { DASHBOARD_WORKFLOWS, TOOL_DASHBOARDS } from '../dashboards/index.ts';
import { GAUGE_COLORS } from '../dashboards/kit.ts';

import {
  buildCiDigest,
  buildGitflowDigest,
  buildReportsDigest,
  collectGrowthSignals,
  DIGEST_FILE,
  FAMILY_DIGEST_MAX_BYTES,
  INDEX_DIGEST_MAX_BYTES,
  MAX_CI_FAILURES,
  MAX_CI_RETRIED,
  MAX_GITFLOW_OPEN_PRS,
  REPORTS_DIGEST_FILE,
  serializeDigest,
} from '../report-digests.ts';
import {
  allureMeta,
  BUDGET_WARNING_RATIO,
  budgetWarning,
  keptRuns,
  markdownMeta,
  metaOf,
  renderIndex,
  renderMarkdownPage,
  safeHref,
  siteBudget,
  type ReportMeta,
} from '../reports-index.ts';

const NOW = new Date('2026-11-19T06:12:34Z');

const ENV = {
  GITHUB_SERVER_URL: 'https://github.com',
  GITHUB_REPOSITORY: 'owner/repo',
  GITHUB_SHA: '3342e8cc9a1b2c3d4e5f',
  GITHUB_RUN_ID: '44468643214',
  GITHUB_RUN_NUMBER: '17',
};

/** The cells of each row of a rendered index, as text; a cell's lines joined by `|`. */
const rowsOf = (html: string): string[][] =>
  [...html.matchAll(/<tr>\n([\s\S]*?)\n<\/tr>/g)].map((m) =>
    [...(m[1] ?? '').matchAll(/<td>([\s\S]*?)<\/td>/g)].map((cell) =>
      (cell[1] ?? '')
        .replace(/<span class="sr">[^<]*<\/span>/g, '')
        .replace(/<\/span><span/g, '</span>|<span')
        .replace(/<[^>]+>/g, '')
        .trim(),
    ),
  );

/** Euclidean distance between two sRGB hex colors in OKLab: a larger gap is easier to distinguish. */
const colorDistance = (first: string, second: string): number => {
  const okLab = (color: string): [number, number, number] => {
    const channels = [1, 3, 5].map((start) => Number.parseInt(color.slice(start, start + 2), 16) / 255);

    const [r = 0, g = 0, b = 0] = channels.map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );

    const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
    const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
    const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
    const [lRoot = 0, mRoot = 0, sRoot = 0] = [l, m, s].map((value) => Math.cbrt(value));

    return [
      0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot,
      1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot,
      0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot,
    ];
  };

  const a = okLab(first);
  const b = okLab(second);

  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};

describe('allureMeta', () => {
  it("reads a report's counts by kind from its summary, with the commit, the run and the frequency", () => {
    expect(
      allureMeta({
        family: 'ci',
        title: 'CI',
        frequency: 'push',
        summary: { stats: { total: 10, passed: 7, failed: 1, broken: 1, skipped: 1 }, status: 'failed' },
        coverage: { total: { lines: { pct: 98.815 } } },
        coverageHref: 'ci/coverage/',
        env: ENV,
        now: NOW,
      }),
    ).toEqual({
      family: 'ci',
      title: 'CI',
      frequency: 'push',
      published: '2026-11-19T06:12:34.000Z',
      counts: { passed: 7, failed: 1, broken: 1, skipped: 1 },
      coverage: { lines: 98.815, href: 'ci/coverage/' },
      commit: { sha: '3342e8c', url: 'https://github.com/owner/repo/commit/3342e8cc9a1b2c3d4e5f' },
      run: { number: '17', url: 'https://github.com/owner/repo/actions/runs/44468643214' },
    });
  });

  it('leaves out the kinds it has none of, and has no commit nor run outside GitHub Actions', () => {
    const meta = allureMeta({ family: 'lab', title: 'Lab', summary: { stats: { passed: 45 } }, env: {}, now: NOW });

    expect(meta.counts).toEqual({ passed: 45 });
    expect(meta.coverage).toBeUndefined();
    expect(meta.commit).toBeUndefined();
    expect(meta.run).toBeUndefined();
  });
});

describe('markdownMeta', () => {
  it('takes its results from the producer, never from the text', () => {
    const report = {
      family: 'load',
      title: 'Load',
      markdown: '| Budget | |\n|---|---|\n| p95 | ✖ |',
      env: ENV,
      now: NOW,
    };

    expect(markdownMeta({ ...report, counts: { passed: 3 } }).counts).toEqual({ passed: 3 });
    expect(markdownMeta(report).counts).toBeUndefined();
  });
});

describe('metaOf', () => {
  it('reads a recorded file field by field, dropping what is not of its shape', () => {
    expect(
      metaOf(
        {
          title: 'CI',
          frequency: 3,
          counts: { passed: 5, failed: 'x' },
          coverage: { lines: '90' },
          completion: 162,
          commit: { sha: 'abc' },
        },
        'ci',
      ),
    ).toEqual({
      family: 'ci',
      title: 'CI',
      frequency: undefined,
      published: undefined,
      counts: { passed: 5 },
      coverage: undefined,
      completion: undefined,
      commit: undefined,
      run: undefined,
    });
    expect(metaOf({ counts: { passed: 1 } }, 'ci')).toBeUndefined();
    expect(metaOf('not an object', 'ci')).toBeUndefined();
  });
});

describe('renderIndex', () => {
  const REPORTS: readonly ReportMeta[] = [
    {
      family: 'watch-lab',
      title: 'Watch lab',
      frequency: 'weekly',
      published: '2026-11-19T06:35:00.000Z',
      counts: { passed: 45 },
      commit: { sha: 'abc1234', url: 'https://github.com/o/r/commit/abc1234' },
      run: { number: '3', url: 'https://github.com/o/r/actions/runs/3' },
    },
    // Published before metadata existed: its name alone.
    { family: 'browsers', title: 'Real browsers' },
    { family: 'macos', title: 'macOS', frequency: 'weekly' },
    { family: 'roadmap', title: 'Roadmap', completion: 62 },
    {
      family: 'ci',
      title: 'CI',
      frequency: 'push',
      published: '2026-11-19T06:12:34.000Z',
      counts: { passed: 7, failed: 2, skipped: 1 },
      coverage: { lines: 98.815, href: 'ci/coverage/' },
    },
  ];

  it('lists every family by name: its date, a line per kind of result then its coverage or completion, its commit, run and frequency', () => {
    const html = renderIndex(REPORTS);

    expect(html).toContain('<h1>Index of /figatellultimate/</h1>');
    expect(html).toContain(
      '<th>Name</th><th>Last modified</th><th>Results</th><th>Commit</th><th>Run</th><th>Frequency</th>',
    );
    // Each name opens with what it opens, named for screen readers: an Allure report or one of our dashboards.
    expect(html).toContain(
      '<a href="macos/"><span class="kind kind-allure" role="img" aria-label="Allure report"></span>macOS/</a>',
    );
    expect(html).toContain(
      '<a href="roadmap/"><span class="kind kind-dashboard" role="img" aria-label="Dashboard"></span>roadmap/</a>',
    );

    // Each kind draws its own picture: only the dashboard's gauge has a needle's hub, a circle.
    for (const [kind, hub] of [
      ['allure', false],
      ['dashboard', true],
    ] as const) {
      const [, picture = ''] =
        new RegExp(`\\.kind-${kind} \\{ background-image: url\\("data:image/svg\\+xml,(%3Csvg[^"]*)"\\)`).exec(html) ??
        [];

      expect(picture, kind).not.toBe('');
      expect(decodeURIComponent(picture).includes('<circle'), kind).toBe(hub);
    }

    // The tile drifts by exactly its width each loop, reaching past the right edge by as much, and stands still for
    // whoever asks for less motion.
    expect(html).toMatch(/inset: 0 -600px 0 0;.* url\(reports-tile\.avif\) 0 0 \/ 600px 600px repeat;.* tile-drift /);
    expect(html).toContain('@keyframes tile-drift { to { transform: translateX(-600px); } }');
    expect(html).toContain('@media (prefers-reduced-motion: reduce) { body::before { animation: none; } }');
    expect(rowsOf(html)).toEqual([
      ['browsers/', '-', '-', '-', '-', '-'],
      ['ci/', '2026-11-19 06:12 (UTC)', '7|2|1|coverage 98.8%', '-', '-', 'push'],
      ['macOS/', '-', '-', '-', '-', 'weekly'],
      ['roadmap/', '-', '62%', '-', '-', '-'],
      ['watch-lab/', '2026-11-19 06:35 (UTC)', '45', 'abc1234', '#3', 'weekly'],
    ]);
  });

  it('knows as dashboards exactly the families whose workflow publishes Markdown or a tool’s own, each with that workflow', () => {
    const workflows = join(import.meta.dirname, '..', '..', '.github', 'workflows');

    const publishers = readdirSync(workflows)
      .map((file) => ({ file, text: readFileSync(join(workflows, file), 'utf8') }))
      .filter(({ text }) => /^\s+markdown:/m.test(text) && /^\s+workflow_dispatch:/m.test(text))
      .flatMap(({ file, text }) =>
        [...text.matchAll(/^\s+family: ([a-z0-9-]+)\s*$/gm)].map(
          (m) => [m[1] ?? '', { file, name: /^name: (.+)$/m.exec(text)?.[1] }] as const,
        ),
      );

    // Precondition: the workflows were read.
    expect(publishers.length).toBeGreaterThan(0);
    expect({ ...DASHBOARD_WORKFLOWS, ...TOOL_DASHBOARDS }).toEqual(Object.fromEntries(publishers));
  });

  it('ends every report name with exactly one slash', () => {
    for (const [name] of rowsOf(renderIndex(REPORTS))) {
      expect(name).toMatch(/[^/]\/$/);
    }
  });

  it('shows each kind as its colored dot and number only, its word kept for screen readers and as a tooltip', () => {
    const html = renderIndex(REPORTS);

    expect(html).toContain('<span class="count failed" title="2 failed">2<span class="sr"> failed</span></span>');

    // What is shown: the table's body, without the words kept for screen readers, the tooltips and the classes.
    const shown = (/<tbody>([\s\S]*)<\/tbody>/.exec(html)?.[1] ?? '').replace(
      /<span class="sr">[^<]*<\/span>|title="[^"]*"|class="[^"]*"/g,
      '',
    );

    // Precondition: the body was found.
    expect(shown).toContain('45');
    expect(shown).not.toMatch(/passed|failed|skipped/);
  });

  it('ends the results with the coverage, linked to its report, for the family that has one', () => {
    expect(renderIndex(REPORTS)).toContain('<span class="coverage"><a href="ci/coverage/">coverage 98.8%</a></span>');
  });

  it.each([
    ['2 / 5 (40%)', '40%', 'bad'],
    ['5 / 8 (63%)', '63%', 'warn'],
    ['19 / 20 (95%)', '95%', 'ok'],
  ] as const)("shows the roadmap's completion, %s, in the color its overview's gauge has", (progress, shown, tone) => {
    const markdown = `| Milestone | Summary | Progress | Remaining |\n| --- | --- | --- | ---: |\n| Core | Ship | ${progress} | 1 open |`;
    const meta = markdownMeta({ family: 'roadmap', title: 'Roadmap', markdown, env: ENV, now: NOW });
    const html = renderIndex([metaOf(JSON.parse(JSON.stringify(meta)), 'roadmap') ?? meta]);

    expect(html).toContain(`<span class="count gauge-${tone}" title="${shown} of the issues closed">${shown}<`);
    expect(html).toContain(`.count.gauge-${tone}::before { color: ${GAUGE_COLORS.light[tone]}; }`);
  });

  it('links to GitHub from the inventory and Markdown report footers', () => {
    for (const html of [renderIndex(REPORTS), renderMarkdownPage('Report', '# Report', '../')]) {
      const footer = html.match(/<footer>([\s\S]*?)<\/footer>/)?.[1];

      expect(footer).toContain('href="https://github.com/mojo-molotov/figatellultimate"');
      expect(footer).toContain('aria-label="GitHub"');
      expect(footer).toContain('<svg');
    }
  });

  it("ends with the reports' name, and Bonaparte's approval, wrapping cleanly without a separator on narrow screens", () => {
    const html = renderIndex(REPORTS);

    // A signature, not contact details: a footer's paragraph, never `<address>`.
    expect(html).toContain(
      '<footer><p><span class="footer-brand">figatellultimate test reports</span><span class="footer-sep" aria-hidden="true"> | </span><span class="footer-sign">Bonaparte approves</span></p>',
    );
    expect(html).toContain('container-type: inline-size;');
    expect(html).toContain('@container (max-width: 51ch)');
    expect(html).toContain('.footer-sep { display: none; }');
    expect(html).toContain('.footer-sign { display: block; }');
    expect(html).not.toContain('<address');

    // A phone shows no hover style: they all sit in the fine-pointer media query that closes the stylesheet.
    const [beforeHover, hover = ''] = html.split('@media (hover:hover) and (pointer:fine){');

    expect(beforeHover).not.toContain(':hover');
    expect(hover).toContain(':hover');
  });

  it('escapes every text it writes @allure.label.tag:security', () => {
    const html = renderIndex([{ family: 'x"><script>', title: 't', frequency: '<b>&</b>' }]);

    expect(html).not.toContain('x"><script>');
    expect(html).toContain('x&quot;&gt;&lt;script&gt;');
    expect(html).not.toContain('<b>&</b>');
    expect(html).toContain('&lt;b&gt;&amp;&lt;/b&gt;');
  });
});

describe('renderMarkdownPage', () => {
  it("renders the load test's report: headings, lists, tables, code and bold, escaped, below a parent link", () => {
    const html = renderMarkdownPage(
      'Load test',
      [
        '# Load test: 2500 posts',
        '',
        '## Times',
        '',
        '- next build: 38.4 s',
        '- `.figatellultimate/`: 65 MB',
        '',
        '| Step | total |',
        '|---|---|',
        '| open <a> post | **93.6 kB** |',
      ].join('\n'),
      '../',
    );

    expect(html).toContain('<a href="../">../</a>');
    expect(html).toContain('<h1>Load test: 2500 posts</h1>');
    expect(html).toContain('<h2>Times</h2>');
    expect(html).toContain('<ul><li>next build: 38.4 s</li><li><code>.figatellultimate/</code>: 65 MB</li></ul>');
    expect(html).toContain('<thead><tr><th>Step</th><th>total</th></tr></thead>');
    expect(html).toContain('<td>open &lt;a&gt; post</td><td><strong>93.6 kB</strong></td>');
  });

  it('keeps wide tables readable within their own horizontal scroll and uses the shared custom report theme', () => {
    const html = renderMarkdownPage('Report', '| Column | Count |\n| --- | ---: |\n| value | 42 |', '../');
    const indexHtml = renderIndex([{ family: 'load', title: 'Load test' }]);

    expect(html).toContain('.scroll, .table-scroll {');
    expect(html).toContain('overflow-x: auto;');
    expect(html).toContain('width: max-content;');
    expect(html).toContain('min-width: 100%;');
    expect(html).toContain('white-space: nowrap;');
    expect(html).toContain('-webkit-text-size-adjust: 100%;');
    expect(html).toContain('<th class="num">Count</th>');
    expect(html).toContain('<td class="num">42</td>');
    // The site root index keeps its Apache directory listing look unchanged.
    expect(indexHtml).toContain('--paper: #fbfbf8;');
    expect(html).not.toContain('--paper: #fbfbf8;');
  });

  it('renders blockquotes as styled callout boxes', () => {
    const html = renderMarkdownPage('Benchmarks', '# Benchmarks\n\n> CPU model changed between runs.', '../');

    expect(html).toContain('<blockquote class="callout">CPU model changed between runs.</blockquote>');
  });

  it('centers the text of image file rows vertically', () => {
    const html = renderMarkdownPage(
      'Lighthouse',
      '#### Evidence\n\n| Page | Preview | File |\n| --- | --- | --- |\n| `/docs` | ![cover](images/cover.avif) | cover.jpeg |',
      '../',
    );

    expect(html).toContain('<h4>Evidence</h4>');
    expect(html).toContain('<table class="image-files">');
    expect(html).toContain('.image-files td { vertical-align: middle; }');
  });

  it('renders image previews, figures and links with their URLs and texts escaped @allure.label.tag:security', () => {
    const html = renderMarkdownPage(
      'Lighthouse',
      [
        '### Evidence',
        '',
        '![cover.jpeg](https://example.org/_next/image?url=%2Fcovers%2Fcover.jpeg&w=640)',
        '',
        '[Full image](https://example.org/covers/cover.jpeg?x=1&y=2)',
        '',
        '![unsafe](javascript:alert(1))',
        '',
        '![core: 3 < 4](graphs/core.svg)',
      ].join('\n'),
      '../',
    );

    expect(html).toContain('<h3>Evidence</h3>');
    expect(html).toContain(
      '<img class="image-preview" referrerpolicy="no-referrer" src="https://example.org/_next/image?url=%2Fcovers%2Fcover.jpeg&amp;w=640" alt="cover.jpeg" loading="lazy">',
    );
    expect(html).toContain('<a href="https://example.org/covers/cover.jpeg?x=1&amp;y=2">Full image</a>');
    expect(html).toContain('![unsafe](javascript:alert(1))');
    expect(html).toContain('<figure><a href="graphs/core.svg"><img src="graphs/core.svg" alt="core: 3 &lt; 4"');
    expect(html).toContain('<strong>core</strong> <span>3 &lt; 4</span>');
    expect(html).not.toContain('src="javascript:');
  });

  it('trims blank lines around escaped console output in an HTML pre block', () => {
    const html = renderMarkdownPage(
      'Scaffolding',
      [
        '<details><summary>Console output: create</summary><pre>',
        '',
        ' \t',
        '  > build',
        '',
        '    > error <fatal> & retry  ',
        '\t ',
        '',
        '</pre></details>',
      ].join('\r\n'),
      '../',
    );

    expect(html).toContain(
      '<details><summary>Console output: create</summary><pre>  &gt; build\n\n    &gt; error &lt;fatal&gt; &amp; retry  </pre></details>',
    );
  });

  it('renders fenced code blocks inside details with single HTML escaping and highlights standalone link lists as action cards', () => {
    const html = renderMarkdownPage(
      'Benchmarks',
      [
        '# Benchmarks',
        '',
        '- [Overview chart and interactive flame graphs](report)',
        '- [Raw measurements](files/benchmark.json)',
        '',
        '<details><summary>Build the app</summary>',
        '',
        '```text',
        '\t ',
        '  > next build && node scripts/search.ts',
        '',
        '    Done.  ',
        '',
        ' \t',
        '```',
        '',
        '</details>',
      ].join('\n'),
      '../',
    );

    expect(html).toContain('class="report-actions"');
    expect(html).toContain(
      '<a class="report-action report-action-primary" href="report"><span>Overview chart and interactive flame graphs</span>',
    );
    expect(html).toContain('<a class="report-action" href="files/benchmark.json"><span>Raw measurements</span>');
    expect(html).toContain('--action-primary: #1d4ed8;');
    expect(html).toContain('--action-primary: #2563eb;');
    expect(html).toContain('background: var(--action-primary);');
    expect(html).toContain('<pre>  &gt; next build &amp;&amp; node scripts/search.ts\n\n    Done.  </pre>');
    expect(html).not.toContain('&amp;amp;');
  });

  it('draws each measured Lighthouse metric with distinct page colors, leaving failed runs without bars', () => {
    const report = (perf: string, lcp: string, page = '/docs', extra = ''): string =>
      [
        '## Desktop',
        '### Scores',
        '| Page | Perf | LCP |',
        '| --- | ---: | ---: |',
        `| \`${page}\` | ${perf} | ${lcp} |`,
        ...(extra === '' ? [] : [extra]),
        '### Audit evidence',
        'Desktop evidence',
        '## Mobile',
        '### Scores',
        '| Page | Perf | LCP |',
        '| --- | ---: | ---: |',
        '| `/docs` | 99 | 1.9 s |',
        'Mobile evidence',
      ].join('\n');

    const failed = report('-', '-').replaceAll('| 99 | 1.9 s |', '| - | - |');
    const shared = '| `/archive` | 100 | 0.5 s |';

    const html = renderMarkdownPage('Lighthouse', report('100', '0.5 s'), '../', {
      family: 'lighthouse',
      history: [
        { name: '31', markdown: report('100', '0.5 s', '/docs', `| \`/zero\` | 0 | 0.5 s |\n${shared}`) },
        { name: '29', markdown: failed },
        { name: '30', markdown: report('98', '1.1 s', '/<script>', shared) },
      ],
    });

    expect(html.match(/class="history-chart"/g)).toHaveLength(4);
    expect(html.match(/<details class="report-history plain-disclosure"/g)).toHaveLength(2);
    expect(html).toContain('<figcaption>Perf (higher is better)</figcaption>');
    expect(html).toContain('<figcaption>LCP (lower is better)</figcaption>');
    expect(html).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(html).toContain('max-height: 22rem');
    expect(html).toContain('aria-label="Perf (higher is better) by page across Lighthouse runs"');
    expect(html).not.toContain('<title id="history-');
    expect(html).toContain('One bar per page, grouped by run.');
    expect(html).not.toContain('<polyline');
    expect(html).not.toContain('<circle');
    expect(html).toContain('#30, /&lt;script&gt;, Perf: 98');
    expect(html).toContain('data-tooltip="#31, /docs, LCP: 0.5 s"');
    expect(html).toContain('(function lighthouseHistoryTooltips(root)');
    expect(html).not.toContain('#29,');
    expect(html).not.toContain('/<script>');
    expect(html).toContain('>#29</text>');

    const perf = html.slice(
      html.indexOf('<figcaption>Perf (higher is better)</figcaption>'),
      html.indexOf('<figcaption>LCP (lower is better)</figcaption>'),
    );

    const bars = [...perf.matchAll(/<rect class="history-bar history-series-\d+" x="([\d.]+)" y="([\d.]+)"/g)].map(
      (match) => ({ x: match[1] ?? '', y: Number(match[2]) }),
    );

    const top = Math.min(...bars.map((bar) => bar.y));
    const level = bars.filter((bar) => bar.y === top);

    expect(bars).toHaveLength(5);
    expect(level.length).toBeGreaterThan(1);
    expect(new Set(level.map((bar) => bar.x)).size).toBe(level.length);
    expect(perf).toContain('height="2.0"');
    expect(html.indexOf('aria-label="desktop history"')).toBeLessThan(html.indexOf('<h2>Mobile</h2>'));
    expect(html.indexOf('aria-label="desktop history"')).toBeGreaterThan(html.indexOf('Desktop evidence'));
    expect(html.indexOf('aria-label="mobile history"')).toBeGreaterThan(html.indexOf('Mobile evidence'));

    const pages = [
      '/',
      '/archive',
      '/blog/academy/typescript/first-lesson-on-strict-types',
      '/blog/empire/registry?tags=bassoon&tags=cello&tags=flute&tags=mandolin&tags=saxophone&authors=igor&page=13',
      '/blog/maquis/corsicamon',
      '/blog/maquis/corsicamon/pietra-strengths-and-weaknesses',
      '/blog/maquis/scrub/lentisque',
      '/docs',
      '/docs/configuration',
      '/docs/installation',
      '/docs/tailwind',
      '/series/type-discipline',
    ];

    const audit = [
      '## Desktop',
      '| Page | Perf |',
      '| --- | ---: |',
      ...pages.map((page) => `| \`${page}\` | 100 |`),
    ].join('\n');

    const colored = renderMarkdownPage('Lighthouse', audit, '../', {
      family: 'lighthouse',
      history: [{ name: '31', markdown: audit }],
    });

    const darkColors: string[] = [];

    for (const [index, page] of pages.entries()) {
      const series = `history-series-${String(index)}`;

      expect(colored).toContain(`<span class="history-legend-item ${series}">`);
      expect(colored).toContain(`<code>${page.replaceAll('&', '&amp;')}</code>`);
      expect(colored).toContain(`<rect class="history-bar ${series}"`);

      const definitions = [...colored.matchAll(new RegExp(`\\.${series} \\{ --series: (#[\\da-f]{6}); \\}`, 'g'))];

      // Light default, system dark (@media prefers-color-scheme), and explicit [data-theme='dark'] override.
      expect(definitions).toHaveLength(3);
      expect(definitions[2]?.[1]).toBe(definitions[1]?.[1]);
      darkColors.push(definitions[1]?.[1] ?? '');
    }

    for (const [index, first] of darkColors.entries()) {
      for (const second of darkColors.slice(index + 1)) {
        expect(colorDistance(first, second)).toBeGreaterThan(0.12);
      }
    }
  });

  it('renders nested Markdown lists without losing their hierarchy', () => {
    const html = renderMarkdownPage(
      'Benchmarks',
      '## Trend vs previous run\n\n- Every step\n  - Node: 24 → 26\n  - OS: Linux → Windows\n- Next alone: unchanged\n',
      '../',
    );

    expect(html).toContain(
      '<ul><li>Every step<ul><li>Node: 24 → 26</li><li>OS: Linux → Windows</li></ul></li><li>Next alone: unchanged</li></ul>',
    );
  });

  it.each(['Downloaded', 'Optimized'])(
    'folds the %s image table of each mode in a disclosure that starts open',
    (heading) => {
      const table = [
        '### ' + heading + ' `/_next/image` files',
        '',
        '| Page | Preview | File |',
        '| --- | --- | --- |',
        '| `/` | ![logo](files/images/logo.avif) | logo.png |',
      ].join('\n');

      const html = renderMarkdownPage('Lighthouse', `## Desktop\n\n${table}\n\n## Mobile\n\n${table}\n`, '../');
      const mobile = html.indexOf('<h2>Mobile</h2>');
      const first = html.indexOf('<details class="plain-disclosure" open>');
      const second = html.indexOf('<details class="plain-disclosure" open>', first + 1);

      expect(html.match(/<details class="plain-disclosure" open>/g)).toHaveLength(2);
      expect(html).not.toContain('<h3>' + heading);
      expect(html).toContain('<summary><span>' + heading + ' <code>/_next/image</code> files</span></summary>');
      expect(html).toContain('details > .scroll { margin: 0; }');
      expect(html).toContain('details.plain-disclosure { border: 0;');
      expect(html).toContain('border-bottom: 1px solid var(--border-soft); font-family: ui-monospace');
      expect(html).toContain('details > summary::after');
      expect(html).toContain('transform: rotate(45deg);');
      expect(html).toContain('details[open] > summary::after { transform: rotate(225deg); }');
      expect(first).toBeGreaterThan(-1);
      expect(first).toBeLessThan(mobile);
      expect(second).toBeGreaterThan(mobile);
      expect(html.indexOf('<table class="image-files">', first)).toBeLessThan(html.indexOf('</details>', first));
      expect(html.indexOf('<table class="image-files">', second)).toBeLessThan(html.indexOf('</details>', second));
    },
  );

  it('folds both Example app acceptance sections in disclosures that start open', () => {
    const html = renderMarkdownPage(
      'Example app: Linux',
      [
        '# Example app: Linux',
        '## Static acceptance',
        '- 1 criterion, 2 assertions executed',
        '| Area | Criterion | Checks | Result |',
        '| --- | --- | ---: | --- |',
        '| Metadata | Canonical URLs | 2 | Passed |',
        '## Browser acceptance',
        'The step was skipped.',
        '## Console output',
        'Build output',
      ].join('\n'),
      '../',
      { family: 'example' },
    );

    const staticStart = html.indexOf('<summary>Static acceptance</summary>');
    const browserStart = html.indexOf('<summary>Browser acceptance</summary>');
    const consoleStart = html.indexOf('<h2>Console output</h2>');

    expect(html.match(/<details open>/g)).toHaveLength(2);
    expect(html).not.toContain('<h2>Static acceptance</h2>');
    expect(html).not.toContain('<h2>Browser acceptance</h2>');
    expect(staticStart).toBeGreaterThan(-1);
    expect(browserStart).toBeGreaterThan(staticStart);
    expect(consoleStart).toBeGreaterThan(browserStart);
    expect(html.indexOf('| Metadata |', staticStart)).toBe(-1);
    expect(html.indexOf('<td>Canonical URLs</td>', staticStart)).toBeLessThan(browserStart);
    expect(html.indexOf('<p>The step was skipped.</p>', browserStart)).toBeLessThan(consoleStart);
    expect(html.indexOf('</details>', staticStart)).toBeLessThan(browserStart);
    expect(html.indexOf('</details>', browserStart)).toBeLessThan(consoleStart);
  });

  it('lists the previous runs below the report, newest first: each linked, dated, with its budgets', () => {
    const html = renderMarkdownPage('Load test', '# Load test', '../', {
      previous: [
        { name: '17', published: '2026-11-17T06:00:00Z', counts: { passed: 4 } },
        { name: '16', published: '2026-11-10T06:00:00Z', counts: { passed: 3, failed: 1 } },
      ],
    });

    const previous = html.slice(html.indexOf('<h2>Previous runs</h2>'));

    expect(previous).toContain('<a href="runs/17/">#17/</a>');
    expect(rowsOf(previous)).toEqual([
      ['#17/', '2026-11-17 06:00 (UTC)', '4'],
      ['#16/', '2026-11-10 06:00 (UTC)', '3|1'],
    ]);
  });

  it('numbers the report’s title and the tab’s with its run, so that each run’s page reads as its own', () => {
    const html = renderMarkdownPage('Load test', '# Load test: 2500 posts\n\n## Times', '../../', { run: '17' });

    expect(html).toContain('<h1>#17 Load test: 2500 posts</h1>');
    expect(html).toContain('<title>#17 Load test</title>');
    expect(html).toContain('<h2>Times</h2>');
  });

  it('lists no previous run when there is none', () => {
    expect(renderMarkdownPage('Load test', '# Load test', '../')).not.toContain('Previous runs');
  });

  it('escapes HTML inside summary tags and prevents raw summary injection', () => {
    const html = renderMarkdownPage(
      'Scaffolding',
      [
        '<details><summary>Logs <img src=x onerror=alert(1)></summary><pre>',
        'build ok',
        '</pre></details>',
        '<summary><img src=x onerror=alert(2)></summary>',
        '<summary>unclosed <script>alert(3)</script>',
        '<details><summary>Nested <script>alert(4)</script></summary>',
        '```',
        '</pre></details>',
        '<img src=x onerror=alert(5)>',
        '```',
        '</details>',
      ].join('\n'),
      '../',
    );

    expect(html).not.toContain('<img ');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&lt;img src=x onerror=alert(2)&gt;');
    expect(html).toContain('&lt;script&gt;alert(3)&lt;/script&gt;');
    expect(html).toContain('&lt;script&gt;alert(4)&lt;/script&gt;');
    expect(html).toContain('&lt;/pre&gt;&lt;/details&gt;');
    expect(html).toContain('&lt;img src=x onerror=alert(5)&gt;');
  });
});

describe('keptRuns', () => {
  it('keeps the newest runs by number, not by name, and drops the others', () => {
    const runs = ['9', '12', '10', '11', '8', '7'];

    expect(keptRuns(runs, 5)).toEqual({ kept: ['12', '11', '10', '9', '8'], dropped: ['7'] });
  });

  it('drops nothing while there are fewer runs than it keeps', () => {
    expect(keptRuns(['3', '2'], 5)).toEqual({ kept: ['3', '2'], dropped: [] });
  });
});

describe('safeHref', () => {
  it('rejects backslash-prefixed and scheme URLs while allowing safe relative and http(s) URLs', () => {
    expect(safeHref('/\\evil.com')).toBeUndefined();
    expect(safeHref('\\\\evil.com')).toBeUndefined();
    expect(safeHref('//evil.com')).toBeUndefined();
    expect(safeHref('javascript:alert(1)')).toBeUndefined();
    expect(safeHref('../runs/12/')).toBe('../runs/12/');
    expect(safeHref('https://example.com/report')).toBe('https://example.com/report');
  });

  it('falls back to ../ when renderMarkdownPage receives an unsafe back link', () => {
    const html = renderMarkdownPage('Load test', '# Load test', 'javascript:alert(1)');

    expect(html).toContain('<a href="../">../</a>');
    expect(html).not.toContain('javascript:');
  });

  it('omits #run prefix and adds sorting and summary toggles for the roadmap family', () => {
    const html = renderMarkdownPage(
      'Roadmap',
      '# Roadmap\n\n| Milestone | Summary | Progress | Remaining |\n| --- | --- | --- | ---: |\n| Alpha | One two three four five six seven eight | `████░░░░░░` 2 / 5 (40%) | 3 open |\n',
      '../',
      { family: 'roadmap', run: '42' },
    );

    expect(html).toContain('<title>Roadmap</title>');
    expect(html).toContain('<h1>Roadmap</h1>');
    expect(html).not.toContain('#42 Roadmap');
    expect(html).toContain('roadmap-controls');
    expect(html).toContain('(view more)');
    expect(html).toContain('Most progress');
    expect(html).toContain('Least progress');
  });

  it('protects the raw root index from custom report theme controls and preserves directory-listing columns', () => {
    const indexHtml = renderIndex([{ family: 'ci', title: 'CI', frequency: 'push' }]);

    expect(indexHtml).toContain('<th>Name</th>');
    expect(indexHtml).toContain('<th>Last modified</th>');
    expect(indexHtml).toContain('<th>Results</th>');
    expect(indexHtml).toContain('<th>Commit</th>');
    expect(indexHtml).toContain('<th>Run</th>');
    expect(indexHtml).toContain('<th>Frequency</th>');
    expect(indexHtml).not.toContain('data-report-theme-toggle');
    expect(indexHtml).not.toContain('fig-report-theme');
    expect(indexHtml).not.toContain('report-topbar');
  });

  it('adds an explicit light/dark theme toggle to custom Markdown report pages', () => {
    const reportHtml = renderMarkdownPage('Benchmarks', '# Benchmarks\n\nSummary.', '../');

    expect(reportHtml).toContain('data-report-theme-toggle');
    expect(reportHtml).toContain('fig-report-theme');
    expect(reportHtml).toContain(":root[data-theme='dark']");
    expect(reportHtml).toContain(":root:not([data-theme='light'])");
  });

  it('keeps custom report HTML, inline styles, and inline scripts within explicit size budgets', () => {
    const bytes = (text: string): number => Buffer.byteLength(text, 'utf8');

    const styleBytes = (html: string): number =>
      [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].reduce((sum, m) => sum + bytes(m[1] ?? ''), 0);

    const scriptBytes = (html: string): number =>
      [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].reduce((sum, m) => sum + bytes(m[1] ?? ''), 0);

    const roadmapHtml = renderMarkdownPage(
      'Roadmap',
      '# Roadmap\n\n| Milestone | Summary | Progress | Remaining |\n| --- | --- | --- | ---: |\n| Alpha | Short summary here | `████░░░░░░` 2 / 5 (40%) | 3 open |\n',
      '../',
      { family: 'roadmap', run: '1' },
    );

    // 17 KiB: each rule shared by `:hover` and `:focus-visible` is written twice, its hover half under a fine pointer.
    expect(styleBytes(roadmapHtml)).toBeLessThanOrEqual(17 * 1024);
    expect(scriptBytes(roadmapHtml)).toBeLessThanOrEqual(12 * 1024);
    expect(bytes(roadmapHtml)).toBeLessThanOrEqual(32 * 1024);

    const lhMarkdown = '## Desktop\n\n| Page | Perf |\n| --- | ---: |\n| `/docs` | 99 |\n';

    const lhHtml = renderMarkdownPage('Lighthouse', lhMarkdown, '../', {
      family: 'lighthouse',
      history: [{ name: '1', markdown: lhMarkdown }],
    });

    expect(styleBytes(lhHtml)).toBeLessThanOrEqual(17 * 1024);
    expect(scriptBytes(lhHtml)).toBeLessThanOrEqual(12 * 1024);
    expect(bytes(lhHtml)).toBeLessThanOrEqual(32 * 1024);
  });

  it('adds visual shell polish and interactive chart/table views to custom reports without altering the raw root index', () => {
    const benchmarkHtml = renderMarkdownPage(
      'Benchmarks',
      '# Benchmarks\n\n- **Sequential mean duration**: 12.34 s\n\n## Measurements\n\n| Step | Mean |\n| --- | ---: |\n| cold | 10.00 s |\n| warm | 2.34 s |\n\n## Trend vs previous run\n\n| Step | Previous median | Current median | Δ median |\n| --- | ---: | ---: | ---: |\n| cold | 9.50 s | 10.00 s | +0.50 s (+5.3%) |\n',
      '../',
      { family: 'benchmarks', run: '42' },
    );

    expect(benchmarkHtml).toContain('data-report-shell');
    expect(benchmarkHtml).toContain('report-bench-chart');
    expect(benchmarkHtml).toContain('report-view-switch');
    expect(benchmarkHtml).toContain('report-delta-pos');
    expect(benchmarkHtml).toContain('report-kpis');
    expect(benchmarkHtml).not.toContain('<script>');

    const indexHtml = renderIndex([{ family: 'benchmarks', title: 'Benchmarks' }]);

    expect(indexHtml).not.toContain('data-report-shell');
    expect(indexHtml).not.toContain('report-kpis');
    expect(indexHtml).not.toContain('report-bench-chart');
  });
});

describe('siteBudget and budgetWarning', () => {
  it('warns with the top three contributors above 75% of the budget and stays silent below it', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fig-budget-'));

    try {
      mkdirSync(join(dir, 'ci'), { recursive: true });
      mkdirSync(join(dir, 'lighthouse'), { recursive: true });
      mkdirSync(join(dir, 'macos'), { recursive: true });
      mkdirSync(join(dir, 'load'), { recursive: true });

      writeFileSync(join(dir, 'ci', 'a.bin'), Buffer.alloc(500));
      writeFileSync(join(dir, 'lighthouse', 'b.bin'), Buffer.alloc(200));
      writeFileSync(join(dir, 'macos', 'c.bin'), Buffer.alloc(100));
      writeFileSync(join(dir, 'load', 'd.bin'), Buffer.alloc(10));

      expect(BUDGET_WARNING_RATIO).toBe(0.75);

      const safe = siteBudget(dir, 1200);

      expect(safe.warning).toBe(false);
      expect(safe.exceeded).toBe(false);
      expect(budgetWarning(safe)).toBeUndefined();

      const warn = siteBudget(dir, 1000);

      expect(warn.warnBytes).toBe(750);
      expect(warn.warning).toBe(true);
      expect(warn.exceeded).toBe(false);

      const annotation = budgetWarning(warn);

      expect(annotation).toContain('::warning::');
      expect(annotation).toContain('Top contributors: ci:');
      expect(annotation).toContain('lighthouse:');
      expect(annotation).toContain('macos:');
      expect(annotation).not.toContain('load:');

      const cli = spawnSync(
        process.execPath,
        [join(import.meta.dirname, '..', 'reports-index.ts'), 'budget', '--site', dir, '--max-bytes', '1000'],
        { encoding: 'utf8' },
      );

      expect(cli.status).toBe(0);
      expect(cli.stdout).toContain('Assembled Pages site budget:');
      expect(cli.stderr).toContain('::warning::');
      expect(cli.stderr).toContain('Top contributors: ci:');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('compact report digests', () => {
  it('emits explicit null fields and missing status when CI summary or Gitflow facts are absent', () => {
    const ciMissing = buildCiDigest({ meta: { family: 'ci', title: 'CI' } });

    expect(ciMissing.schema).toBe('digest/v1');
    expect(ciMissing.status).toBe('missing');
    expect(ciMissing.counts).toEqual({
      total: null,
      passed: null,
      failed: null,
      broken: null,
      skipped: null,
      retries: null,
    });
    expect(ciMissing.coverageLinesPct).toBeNull();
    expect(ciMissing.flakyCount).toBeNull();
    expect(ciMissing.failures).toEqual([]);
    expect(ciMissing.failuresTruncated).toBe(false);

    const gitflowMissing = buildGitflowDigest({ meta: { family: 'gitflow', title: 'Gitflow' } });

    expect(gitflowMissing.schema).toBe('digest/v1');
    expect(gitflowMissing.status).toBe('missing');
    expect(gitflowMissing.figures).toEqual({
      waitingForBatch: null,
      trainsMerged: null,
      batchesMerged: null,
      mergesAvoided: null,
      exceptions: null,
    });
    expect(gitflowMissing.latestTrain).toBeNull();
    expect(gitflowMissing.openPullRequests).toEqual([]);
  });

  it('bounds CI failures and retried entries, marks truncation, and fits within 2 KiB minified', () => {
    const meta = allureMeta({
      family: 'ci',
      title: 'CI',
      frequency: 'push',
      summary: { stats: { total: 200, passed: 185, failed: 12, broken: 3, retries: 7 }, status: 'failed' },
      coverage: { total: { lines: { pct: 99.044 } } },
      coverageHref: 'ci/coverage/',
      env: ENV,
      now: NOW,
    });

    const byId = Object.fromEntries(
      Array.from({ length: 15 }, (_, index) => [
        `fail-${String(index)}`,
        {
          id: `fail-${String(index)}`,
          name: `fails case number ${String(index)} with a descriptive test title`,
          status: index < 12 ? 'failed' : 'broken',
        },
      ]),
    );

    const retryTests = Array.from({ length: 8 }, (_, index) => `retry-${String(index)}`);

    const detail = (id: string) =>
      id.startsWith('fail-')
        ? {
            name: `fails ${id}`,
            fullName: `@figatellultimate/core:src/__tests__/sample.test.ts#suite ${id}`,
            error: { message: `AssertionError on ${id}: expected true to be false\nsecond line` },
          }
        : {
            name: `retried ${id}`,
            fullName: `@figatellultimate/cli:src/__tests__/retry.test.ts#retries ${id}`,
            retriesCount: Number(id.split('-')[1]) + 1,
          };

    const digest = buildCiDigest({
      meta,
      summary: {
        stats: { total: 200, passed: 185, failed: 12, broken: 3, retries: 7 },
        status: 'failed',
        flakyTests: ['flaky-1'],
        retryTests,
      },
      testResults: { byId },
      readDetail: detail,
    });

    const raw = serializeDigest(digest);

    expect(raw).not.toContain('\n');
    expect(Buffer.byteLength(raw, 'utf8')).toBeLessThanOrEqual(FAMILY_DIGEST_MAX_BYTES);
    expect(digest.status).toBe('failed');
    expect(digest.coverageLinesPct).toBe(99.04);
    expect(digest.flakyCount).toBe(1);
    expect(digest.failures.length).toBeLessThanOrEqual(MAX_CI_FAILURES);
    expect(digest.failuresTruncated).toBe(true);
    expect(digest.failures[0]?.suite).toBe('@figatellultimate/core:src/__tests__/sample.test.ts');
    expect(digest.failures[0]?.error).not.toContain('\n');
    expect(digest.topRetried.length).toBeLessThanOrEqual(MAX_CI_RETRIED);
    expect(digest.topRetriedTruncated).toBe(true);
    expect((digest.topRetried[0]?.retries ?? 0) >= (digest.topRetried[1]?.retries ?? 0)).toBe(true);
  });

  it('summarizes Gitflow latest train, figures, and bounded open PRs within 2 KiB minified', () => {
    const meta = markdownMeta({
      family: 'gitflow',
      title: 'Gitflow',
      frequency: 'push',
      markdown: '# Gitflow',
      env: ENV,
      now: NOW,
    });

    const openSteps = Array.from({ length: 14 }, (_, index) => ({
      number: 500 + index,
      title: `feat(tooling): open change ${String(index)} with a fairly long title`,
      kind: 'change',
      base: 'dev',
      state: 'open',
      isWaiting: false,
      lacks: index === 0 ? ['CI checks failed'] : [],
    }));

    const facts = {
      spared: 42,
      oddities: [],
      steps: [
        {
          number: 400,
          title: 'feat: passenger a',
          kind: 'change',
          base: 'dev',
          state: 'merged',
          train: 410,
          isWaiting: true,
        },
        {
          number: 401,
          title: 'fix: passenger b',
          kind: 'change',
          base: 'dev',
          state: 'merged',
          train: 410,
          isWaiting: true,
        },
        {
          number: 410,
          title: 'chore: train 2026-11-19 (1) 🚂',
          kind: 'train',
          base: 'dev',
          state: 'merged',
          mergedAt: '2026-11-19T06:00:00Z',
          commit: 'abcdef1234567890',
          files: 12,
          reviewsOnGitHub: 1,
          isWaiting: false,
        },
        { number: 390, title: 'chore: batch', kind: 'batch', base: 'main', state: 'merged', isWaiting: false },
        ...openSteps,
      ],
    };

    const digest = buildGitflowDigest({ meta, facts });
    const raw = serializeDigest(digest);

    expect(raw).not.toContain('\n');
    expect(Buffer.byteLength(raw, 'utf8')).toBeLessThanOrEqual(FAMILY_DIGEST_MAX_BYTES);
    expect(digest.status).toBe('attention');
    expect(digest.figures).toEqual({
      waitingForBatch: 2,
      trainsMerged: 1,
      batchesMerged: 1,
      mergesAvoided: 42,
      exceptions: 0,
    });
    expect(digest.latestTrain).toEqual({
      number: 410,
      title: 'chore: train 2026-11-19 (1) 🚂',
      mergedAt: '2026-11-19T06:00:00Z',
      commit: 'abcdef123456',
      files: 12,
      reviewsOnGitHub: 1,
      aboard: [400, 401],
      aboardTruncated: false,
    });
    expect(digest.openPullRequests.length).toBeLessThanOrEqual(MAX_GITFLOW_OPEN_PRS);
    expect(digest.openPullRequestsTruncated).toBe(true);

    // A massive aboard list is truncated with aboardTruncated=true before evicting open PRs.
    const bigTrainDigest = buildGitflowDigest({
      meta,
      facts: {
        spared: 200,
        oddities: [],
        steps: [
          ...Array.from({ length: 400 }, (_, index) => ({
            number: 1000 + index,
            title: `feat: passenger ${String(index)}`,
            kind: 'change',
            base: 'dev',
            state: 'merged',
            train: 9999,
            isWaiting: false,
          })),
          {
            number: 9999,
            title: 'chore: big train 🚂',
            kind: 'train',
            base: 'dev',
            state: 'merged',
            mergedAt: '2026-11-19T06:00:00Z',
            commit: 'abcdef1234567890',
            files: 40,
            reviewsOnGitHub: 1,
            isWaiting: false,
          },
          openSteps[0],
        ],
      },
    });

    expect(Buffer.byteLength(serializeDigest(bigTrainDigest), 'utf8')).toBeLessThanOrEqual(FAMILY_DIGEST_MAX_BYTES);
    expect(bigTrainDigest.latestTrain?.aboardTruncated).toBe(true);
    expect(bigTrainDigest.openPullRequests).toHaveLength(1);
  });

  it('builds root reports-digest.json across all 16 families with SLA staleness and growth signals under 4 KiB', () => {
    const reports: ReportMeta[] = [
      {
        family: 'ci',
        title: 'CI',
        frequency: 'push',
        published: '2026-11-19T06:00:00.000Z',
        counts: { passed: 100 },
        commit: { sha: '3342e8c', url: 'https://github.com/o/r/commit/3342e8c' },
        run: { number: '17', url: 'https://github.com/o/r/actions/runs/17' },
      },
      {
        family: 'gitflow',
        title: 'Gitflow',
        frequency: 'push',
        published: '2026-11-19T05:00:00.000Z',
        commit: { sha: '0000000', url: 'https://github.com/o/r/commit/0000000' },
        run: { number: '16', url: 'https://github.com/o/r/actions/runs/16' },
      },
      {
        family: 'security',
        title: 'Security',
        frequency: 'daily',
        published: '2026-11-17T00:00:00.000Z',
        counts: { passed: 10 },
      },
      {
        family: 'watch-lab',
        title: 'Watch lab',
        frequency: 'weekly',
        published: '2026-11-01T00:00:00.000Z',
        counts: { passed: 5, failed: 1 },
      },
      {
        family: 'benchmarks',
        title: 'Benchmarks',
        frequency: 'manual',
        published: '2026-10-01T00:00:00.000Z',
      },
    ];

    const index = buildReportsDigest({
      reports,
      now: NOW,
      devHead: '3342e8cc9a1b2c3d4e5f',
      growthSignals: [
        { name: 'pages-site', unit: 'MB', current: 120.5, previous: 110.0, delta: 10.5, limit: 900 },
        { name: 'packages-gzip', unit: 'KiB', current: 84.2, previous: null, delta: null, limit: null },
      ],
    });

    const raw = serializeDigest(index);

    expect(raw).not.toContain('\n');
    expect(Buffer.byteLength(raw, 'utf8')).toBeLessThanOrEqual(INDEX_DIGEST_MAX_BYTES);
    expect(index.schema).toBe('digest-index/v1');
    expect(index.devHead).toBe('3342e8c');
    expect(index.families).toHaveLength(16);

    const byFamily = new Map(index.families.map((row) => [row.family, row]));

    expect(byFamily.get('ci')).toMatchObject({ status: 'ok', stale: false, staleReason: null });
    expect(byFamily.get('gitflow')).toMatchObject({ status: 'ok', stale: true, staleReason: 'behind-dev' });
    expect(byFamily.get('security')).toMatchObject({ status: 'ok', stale: true, staleReason: 'older-than-36h' });
    expect(byFamily.get('watch-lab')).toMatchObject({ status: 'failed', stale: true, staleReason: 'older-than-8d' });
    expect(byFamily.get('benchmarks')).toMatchObject({ status: 'ok', stale: false, staleReason: null });
    expect(byFamily.get('macos')).toMatchObject({
      published: null,
      commit: null,
      status: 'missing',
      stale: true,
      staleReason: 'never-published',
    });
    expect(index.growthSignals).toHaveLength(2);

    // Blank devHead normalizes to null, 40-char commit.sha compares by 7-char prefix, and >25 families still obey cap.
    const blankHead = buildReportsDigest({
      reports: [
        {
          family: 'ci',
          title: 'CI',
          frequency: 'push',
          published: '2026-11-19T06:00:00.000Z',
          commit: { sha: '3342e8cc9a1b2c3d4e5f', url: 'https://github.com/o/r/commit/3342e8cc9a1b2c3d4e5f' },
        },
      ],
      now: NOW,
      devHead: '   ',
    });

    expect(blankHead.devHead).toBeNull();
    expect(blankHead.families.find((row) => row.family === 'ci')).toMatchObject({ stale: false, staleReason: null });

    const longShaMatch = buildReportsDigest({
      reports: [
        {
          family: 'ci',
          title: 'CI',
          frequency: 'push',
          published: '2026-11-19T06:00:00.000Z',
          commit: { sha: '3342e8cc9a1b2c3d4e5f', url: 'https://github.com/o/r/commit/3342e8cc9a1b2c3d4e5f' },
        },
      ],
      now: NOW,
      devHead: '3342e8cc9a1b2c3d4e5f',
    });

    expect(longShaMatch.families.find((row) => row.family === 'ci')).toMatchObject({ stale: false, staleReason: null });

    const oversized = buildReportsDigest({
      reports: [],
      now: NOW,
      families: Array.from({ length: 40 }, (_, index) => `family-${String(index).padStart(2, '0')}`),
    });

    expect(Buffer.byteLength(serializeDigest(oversized), 'utf8')).toBeLessThanOrEqual(INDEX_DIGEST_MAX_BYTES);
    expect(oversized.familiesTruncated).toBe(true);
  });

  it('writes ci/digest.json, gitflow/digest.json, and reports-digest.json through the CLI subcommands', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fig-digests-'));
    const script = join(import.meta.dirname, '..', 'reports-index.ts');

    try {
      const site = join(dir, 'site');
      const ciDir = join(site, 'ci');
      const gitflowAssets = join(dir, 'gitflow-assets');
      const gitflowMd = join(dir, 'gitflow.md');

      mkdirSync(ciDir, { recursive: true });
      mkdirSync(gitflowAssets, { recursive: true });
      mkdirSync(join(site, 'benchmarks', 'files'), { recursive: true });
      mkdirSync(join(site, 'packages', 'files'), { recursive: true });

      writeFileSync(
        join(ciDir, 'summary.json'),
        JSON.stringify({ stats: { total: 42, passed: 42 }, status: 'passed' }),
      );
      writeFileSync(
        join(ciDir, 'test-results.json'),
        JSON.stringify({
          byId: {
            a: { environment: 'linux-node-24' },
            b: { environment: 'linux-node-24' },
            c: { environment: 'win32-node-26' },
            d: { environment: 'default' },
            e: {},
          },
        }),
      );
      writeFileSync(join(ciDir, 'coverage-summary.json'), JSON.stringify({ total: { lines: { pct: 98.5 } } }));
      writeFileSync(gitflowMd, '# Gitflow\n');
      writeFileSync(join(gitflowAssets, 'gitflow.json'), JSON.stringify({ steps: [], oddities: [], spared: 3 }));
      writeFileSync(
        join(site, 'benchmarks', 'files', 'benchmark-history.json'),
        JSON.stringify([
          { run: '1', published: NOW.toISOString(), coldMs: 1000, nextMs: 5000 },
          { run: '2', published: NOW.toISOString(), coldMs: 1120, nextMs: 4900 },
        ]),
      );
      writeFileSync(
        join(site, 'packages', 'files', 'package-history.json'),
        JSON.stringify([{ run: '1', published: NOW.toISOString(), gzip: { core: 2048 } }]),
      );

      const env = { ...process.env, ...ENV };

      expect(
        spawnSync(
          process.execPath,
          [
            script,
            'meta',
            '--site',
            site,
            '--family',
            'ci',
            '--title',
            'CI',
            '--frequency',
            'push',
            '--report',
            ciDir,
            '--coverage',
            join(ciDir, 'coverage-summary.json'),
          ],
          { env, encoding: 'utf8' },
        ).status,
      ).toBe(0);

      expect(
        spawnSync(
          process.execPath,
          [
            script,
            'page',
            '--site',
            site,
            '--family',
            'gitflow',
            '--title',
            'Gitflow',
            '--frequency',
            'push',
            '--markdown',
            gitflowMd,
            '--dir',
            join(site, 'gitflow'),
            '--keep',
            '1',
            '--assets',
            gitflowAssets,
          ],
          { env, encoding: 'utf8' },
        ).status,
      ).toBe(0);

      expect(spawnSync(process.execPath, [script, 'index', '--site', site], { env, encoding: 'utf8' }).status).toBe(0);

      const index = readFileSync(join(site, 'index.html'), 'utf8');

      expect(index).toMatch(/42<span class="sr"> passed.*2 environments.*2 envs.*coverage 98.5%/);
      expect(renderIndex([{ family: 'ci', title: 'CI', environments: 1 }])).toMatch(/>1 environment<.*>1 env</);
      expect(renderIndex([{ family: 'ci', title: 'CI' }])).not.toContain('class="environments"');

      const ciDigest: unknown = JSON.parse(readFileSync(join(ciDir, DIGEST_FILE), 'utf8'));
      const gfDigest: unknown = JSON.parse(readFileSync(join(site, 'gitflow', DIGEST_FILE), 'utf8'));
      const rootDigest: unknown = JSON.parse(readFileSync(join(site, REPORTS_DIGEST_FILE), 'utf8'));

      expect(ciDigest).toMatchObject({ schema: 'digest/v1', family: 'ci', status: 'passed', coverageLinesPct: 98.5 });
      expect(gfDigest).toMatchObject({
        schema: 'digest/v1',
        family: 'gitflow',
        status: 'ok',
        figures: { mergesAvoided: 3 },
      });
      const rootFamilies: unknown = Reflect.get(Object(rootDigest), 'families');

      expect(Reflect.get(Object(rootDigest), 'schema')).toBe('digest-index/v1');
      expect(Array.isArray(rootFamilies)).toBe(true);
      expect(rootFamilies).toContainEqual(expect.objectContaining({ family: 'ci', digest: 'ci/digest.json' }));
      expect(rootFamilies).toContainEqual(
        expect.objectContaining({ family: 'gitflow', digest: 'gitflow/digest.json' }),
      );

      const signals = collectGrowthSignals(site, siteBudget(site));

      expect(signals.find((s) => s.name === 'benchmarks-cold')).toMatchObject({
        current: 1120,
        previous: 1000,
        delta: 120,
      });
      expect(signals.find((s) => s.name === 'packages-gzip')).toMatchObject({
        current: 2,
        previous: null,
        delta: null,
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
