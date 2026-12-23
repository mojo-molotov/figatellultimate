/**
 * The load test's report: its measurements as JSON, and the page and the charts drawn from them.
 *
 *     load-test.ts ──> LoadMeasurements ──┬──> files/load-test.json   the raw measurements
 *                                         ├──> files/*.svg            one chart per subject
 *                                         ├──> load-report.md         the published page: tables, charts, links
 *                                         └──> load-summary.md        the job's summary: the tables alone
 *
 * Key design decisions:
 *     - the JSON is the source, the tables and the charts are drawn from it, so that they cannot disagree; its sizes
 *       are in bytes and its times in milliseconds or seconds, as each name says, never rounded;
 *     - the charts are SVG files rather than a script: the reports' page renders Markdown and runs no script. Each one
 *       follows the reader's light or dark theme by itself, and the table under it gives its values as text;
 *     - the first load is told from what follows it: the shell is the scripts every measured page loads, fetched once
 *       and kept by the browser, and a transition is a step that changes page after it. A total per page would count
 *       the shell again at each one, which no visitor pays. Seven pages stand for the site: a script they all load may
 *       still be missing from another.
 *
 * Invariants, checked by `__tests__/load-report.test.ts`:
 *     - A page's scripts are the shell's and its own, none counted twice.
 *     - The first load and the steps that stay on their page are no transition.
 *
 * Limitations: a measurement a run did not take (a missing file) is `Infinity` in memory, so that its budget fails, and
 * `null` in the JSON, which has no infinity.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { BenchmarkEnvironment } from './benchmarks/report.ts';
import { BROTLI_LABEL, sizesOf, type Sizes } from './sizes.ts';

/** The time from a click on next to the new page of the list, over a burst of clicks. */
interface ClickTimes {
  readonly medianMs: number;
  readonly worstMs: number;
  readonly clicksMs: readonly number[];
}

/** Everything the load test measures. */
export interface LoadMeasurements {
  /** When the run ended, ISO 8601. */
  readonly measuredAt: string;
  /** The generated posts, per locale. */
  readonly posts: number;
  readonly environment: BenchmarkEnvironment;
  readonly times: readonly { readonly step: string; readonly seconds: number }[];
  readonly sizes: {
    readonly typedGetterCalls: number;
    readonly blogFiles: number;
    readonly generatedBytes: number;
    readonly clientScripts: { readonly files: number; readonly bytes: number };
    readonly searchIndexBytes: number;
  };
  readonly pages: readonly {
    readonly url: string;
    readonly html: Sizes;
    readonly scripts: Sizes;
    /** Those the shell does not hold. */
    readonly ownScripts: Sizes;
  }[];
  /** The scripts every page above loads. */
  readonly shell: { readonly files: number; readonly scripts: Sizes };
  /** The bytes on the wire of each step, empty when the navigation was skipped. */
  readonly navigation: readonly {
    readonly step: string;
    /** A page opened from nothing, a page reached from another, or a change of the page shown. */
    readonly kind: 'load' | 'transition' | 'in place';
    readonly rscRequests: number;
    readonly bytes: Readonly<Record<TransferKind, number>>;
  }[];
  readonly pagination?:
    | {
        readonly serverDelayMs: number;
        readonly listings: readonly {
          readonly url: string;
          readonly withoutBatches: ClickTimes;
          readonly withBatches: ClickTimes;
        }[];
      }
    | undefined;
  readonly budgets: readonly { readonly label: string; readonly measured: number; readonly atMost: number }[];
}

/** What a request brought. */
type TransferKind = 'HTML' | 'RSC' | 'JS' | 'image' | 'other';

const KINDS = ['HTML', 'RSC', 'JS', 'image', 'other'] as const satisfies readonly TransferKind[];

const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} kB`;
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

/**
 * Tells the scripts every page loads from those of each page.
 *
 * @param pages - Each page's scripts, by address then by file. One without any was not built: it says nothing of the
 *   shell.
 * @returns The shell, and each page's own scripts, weighed.
 *
 * @example
 * weighScripts(new Map([['/', new Map([['main.js', main]])]])).shell.files; // 1
 */
export function weighScripts(pages: ReadonlyMap<string, ReadonlyMap<string, Buffer | string>>): {
  readonly shell: LoadMeasurements['shell'];
  readonly own: ReadonlyMap<string, Sizes>;
} {
  const [first = new Map<string, Buffer | string>(), ...others] = [...pages.values()].filter(({ size }) => size > 0);
  const shared = new Map([...first].filter(([file]) => others.every((scripts) => scripts.has(file))));

  return {
    shell: { files: shared.size, scripts: sizesOf([...shared.values()]) },
    own: new Map(
      [...pages].map(([url, scripts]) => [
        url,
        sizesOf([...scripts].filter(([file]) => !shared.has(file)).map(([, content]) => content)),
      ]),
    ),
  };
}

/** What changing page costs once the first one is loaded, in bytes on the wire. */
interface Transitions {
  readonly count: number;
  readonly medianBytes: number;
  readonly medianScriptBytes: number;
  readonly heaviest: { readonly step: string; readonly bytes: number };
}

const median = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length / 2;

  return ((sorted[Math.ceil(middle) - 1] ?? 0) + (sorted[Math.floor(middle)] ?? 0)) / 2;
};

/** The transitions of a navigation, `undefined` when it has none. */
function transitionsOf(navigation: LoadMeasurements['navigation']): Transitions | undefined {
  const steps = navigation
    .filter(({ kind }) => kind === 'transition')
    .map(({ step, bytes }) => ({ step, bytes: sum(Object.values(bytes)), scripts: bytes.JS }));

  const [heaviest] = [...steps].sort((a, b) => b.bytes - a.bytes);

  return heaviest === undefined
    ? undefined
    : {
        count: steps.length,
        medianBytes: median(steps.map(({ bytes }) => bytes)),
        medianScriptBytes: median(steps.map(({ scripts }) => scripts)),
        heaviest: { step: heaviest.step, bytes: heaviest.bytes },
      };
}

// --- Charts ------------------------------------------------------------------------------------------------------

/** A horizontal bar: its parts, each colored by its series, and the one value written at its tip. */
interface Bar {
  readonly parts: readonly { readonly series: number; readonly value: number }[];
  readonly text: string;
  readonly over?: boolean | undefined;
}

interface Chart {
  readonly title: string;
  /** Named in a legend when there are several. */
  readonly series: readonly string[];
  readonly rows: readonly { readonly label: string; readonly bars: readonly Bar[] }[];
  readonly tick: (value: number) => string;
  readonly limit?: { readonly value: number; readonly text: string } | undefined;
}

const WIDTH = 960;
const BAR = 16;
const GAP = 2;
/** The width of a character of the labels' 13 px font, rounded up: an SVG file cannot measure its text. */
const CHARACTER = 7.2;

const STYLE = `
:root { color-scheme: light dark; --ink: #0f172a; --muted: #475569; --grid: #e2e8f0; --s0: #257de0; --s1: #f47230; --s2: #00b894; --s3: #f2a600; --s4: #ee7fac; --over: #dc2626; }
@media (prefers-color-scheme: dark) { :root { --ink: #e2e8f0; --muted: #94a3b8; --grid: #252b3b; --s0: #338ced; --s1: #e76624; --s2: #00a888; --s3: #d28e05; --s4: #e24d8b; --over: #f87171; } }
text { font: 13px ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; fill: var(--ink); }
.muted { fill: var(--muted); font-size: 12px; }
.grid { stroke: var(--grid); }
.limit { stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 6 4; }
.s0 { fill: var(--s0); } .s1 { fill: var(--s1); } .s2 { fill: var(--s2); } .s3 { fill: var(--s3); } .s4 { fill: var(--s4); } .over { fill: var(--over); }
`;

const escape = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** A step of 1, 2 or 5 times a power of ten that cuts the axis in at most five. */
function tickStep(maximum: number): number {
  const power = 10 ** Math.floor(Math.log10(maximum / 5));

  return ([1, 2, 5].find((factor) => maximum / (factor * power) <= 5) ?? 10) * power;
}

/** A bar's part: square at the baseline, its far end rounded when it is the bar's tip. */
function partPath(x: number, y: number, width: number, isTip: boolean): string {
  const radius = isTip ? Math.min(4, width) : 0;
  const straight = (width - radius).toFixed(1);

  return `M${x.toFixed(1)} ${String(y)}h${straight}q${String(radius)} 0 ${String(radius)} ${String(radius)}v${String(BAR - 2 * radius)}q0 ${String(radius)} ${String(-radius)} ${String(radius)}h-${straight}z`;
}

/**
 * Draws a horizontal bar chart as a standalone SVG file, in the reader's light or dark theme.
 *
 * @param chart - The rows, their bars and the series' names.
 * @returns The SVG document.
 */
function renderChart(chart: Chart): string {
  const left = Math.ceil(Math.max(...chart.rows.map(({ label }) => label.length)) * CHARACTER) + 16;
  const widestText = Math.max(...chart.rows.flatMap(({ bars }) => bars.map(({ text }) => text.length)));
  const plot = WIDTH - left - Math.ceil(widestText * CHARACTER) - 24;

  const finite = chart.rows
    .flatMap(({ bars }) => bars.map(({ parts }) => sum(parts.map(({ value }) => value))))
    .filter(Number.isFinite);

  const maximum = Math.max(...finite, chart.limit?.value ?? 0) || 1;
  const step = tickStep(maximum);
  const x = (value: number): number => left + (Math.min(value, maximum) / maximum) * plot;
  const hasLegend = chart.series.length > 1;
  const top = (hasLegend ? 32 : 8) + (chart.limit === undefined ? 0 : 20);
  const marks: string[] = [];
  let y = top + 8;

  for (const { label, bars } of chart.rows) {
    const height = bars.length * BAR + (bars.length - 1) * GAP;

    marks.push(
      `<text x="${String(left - 12)}" y="${String(y + height / 2)}" text-anchor="end" dominant-baseline="central">${escape(label)}</text>`,
    );

    for (const { parts, text, over } of bars) {
      const shown = parts.filter(({ value }) => value > 0);
      let before = 0;

      for (const [index, { series, value }] of shown.entries()) {
        const isTip = index === shown.length - 1;
        const start = x(before);

        before += value;
        // Two parts that touch are set apart by a gap of the background, taken from the first.
        const width = Math.max(x(before) - start - (isTip ? 0 : GAP), 1);

        marks.push(
          `<path class="${over === true ? 'over' : `s${String(series)}`}" d="${partPath(start, y, width, isTip)}"/>`,
        );
      }

      // Written past the limit's line when it would cross it.
      const line = chart.limit === undefined ? 0 : x(chart.limit.value);
      const end = x(before) + 8;
      const textX = end < line + 8 && end + text.length * CHARACTER > line ? line + 8 : end;

      marks.push(
        `<text x="${textX.toFixed(1)}" y="${String(y + BAR / 2)}" dominant-baseline="central">${escape(text)}</text>`,
      );
      y += BAR + GAP;
    }

    y += 12;
  }

  const bottom = y;

  const grid = Array.from({ length: Math.floor(maximum / step) + 1 }, (_, index) => index * step).map(
    (value) =>
      `<line class="grid" x1="${x(value).toFixed(1)}" x2="${x(value).toFixed(1)}" y1="${String(top)}" y2="${String(bottom)}"/><text class="muted" x="${x(value).toFixed(1)}" y="${String(bottom + 18)}" text-anchor="middle">${escape(chart.tick(value))}</text>`,
  );

  let legendX = left;

  const legend = (hasLegend ? chart.series : []).map((name, index) => {
    const entry = `<rect class="s${String(index)}" x="${String(legendX)}" y="6" width="12" height="12" rx="3"/><text x="${String(legendX + 18)}" y="12" dominant-baseline="central">${escape(name)}</text>`;

    legendX += 18 + Math.ceil(name.length * CHARACTER) + 20;

    return entry;
  });

  const limit =
    chart.limit === undefined
      ? ''
      : `<line class="limit" x1="${x(chart.limit.value).toFixed(1)}" x2="${x(chart.limit.value).toFixed(1)}" y1="${String(top - 4)}" y2="${String(bottom)}"/><text class="muted" x="${x(chart.limit.value).toFixed(1)}" y="${String(top - 12)}" text-anchor="middle">${escape(chart.limit.text)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(WIDTH)} ${String(bottom + 28)}" role="img"><title>${escape(chart.title)}</title><style>${STYLE}</style>
${[...grid, ...legend, ...marks, limit].join('\n')}
</svg>
`;
}

/** The report's charts by file name, those with nothing to show left out. */
function chartsOf({ times, navigation, pagination, budgets }: LoadMeasurements): ReadonlyMap<string, Chart> {
  const plain = (value: number, text: string, series = 0): Bar => ({ parts: [{ series, value }], text });
  const ms = (value: number): string => `${value.toFixed(0)} ms`;

  const charts: readonly (readonly [string, Chart])[] = [
    [
      'times.svg',
      {
        title: 'Time of each step',
        series: ['Time'],
        rows: times.map(({ step, seconds }) => ({ label: step, bars: [plain(seconds, `${seconds.toFixed(1)} s`)] })),
        tick: (value) => `${String(Number(value.toPrecision(3)))} s`,
      },
    ],
    [
      'navigation.svg',
      {
        title: 'Bytes on the wire, step by step',
        series: ['HTML', 'RSC', 'JS', 'Images', 'Other'],
        rows: navigation.map(({ step, bytes }) => ({
          label: step,
          bars: [
            {
              parts: KINDS.map((kind, series) => ({ series, value: bytes[kind] / 1024 })),
              text: kb(sum(Object.values(bytes))),
            },
          ],
        })),
        tick: (value) => `${String(Number(value.toPrecision(3)))} kB`,
      },
    ],
    [
      'pagination.svg',
      {
        title: 'Time from a click on next to the new page',
        series: ['Without batches', 'With batches'],
        rows: (pagination?.listings ?? []).flatMap(({ url, withoutBatches, withBatches }) =>
          (['medianMs', 'worstMs'] as const).map((key) => ({
            label: `${url}, ${key === 'medianMs' ? 'median' : 'worst'}`,
            bars: [
              plain(withoutBatches[key], ms(withoutBatches[key])),
              plain(withBatches[key], ms(withBatches[key]), 1),
            ],
          })),
        ),
        tick: ms,
      },
    ],
    [
      'budgets.svg',
      {
        title: 'Share of each budget used',
        series: ['Used'],
        rows: budgets.map(({ label, measured, atMost }) => {
          const used = (measured / atMost) * 100;
          // Never rounded across the limit: 99.7 % is within the budget, 100.2 % is over it.
          const share = used > 100 ? Math.ceil(used) : Math.floor(used);

          return {
            label,
            bars: [
              { ...plain(share, Number.isFinite(share) ? `${String(share)} %` : 'not measured'), over: share > 100 },
            ],
          };
        }),
        tick: (value) => `${String(value)} %`,
        limit: { value: 100, text: 'budget, 100 %' },
      },
    ],
  ];

  return new Map(charts.filter(([, { rows }]) => rows.length > 0));
}

// --- Markdown ----------------------------------------------------------------------------------------------------

/** The report as Markdown: with its charts and its links to the files beside it, or the tables alone. */
function renderMarkdown(measurements: LoadMeasurements, charts: ReadonlyMap<string, Chart>): string {
  const { posts, environment, times, sizes, pages, shell, navigation, pagination, budgets } = measurements;
  const transitions = transitionsOf(navigation);

  const chart = (file: string, detail: string): readonly string[] => {
    const title = charts.get(file)?.title;

    return title === undefined ? [] : [`![${title}: ${detail}](files/${file})`, ''];
  };

  return [
    `# Load test: ${String(posts)} generated posts per locale`,
    '',
    `- **Runner**: ${environment.cpuModel} (${String(environment.cpuCores)} cores, Node ${environment.nodeVersion}, ${environment.platform})`,
    ...(charts.size === 0 ? [] : ['- [Raw measurements](files/load-test.json)']),
    '',
    '## Budgets',
    '',
    ...chart('budgets.svg', 'past the dashed line, a budget is exceeded'),
    '| Budget | Measured | At most | |',
    '|---|---|---|---|',
    ...budgets.map(
      ({ label, measured, atMost }) =>
        `| ${label} | ${measured.toFixed(1)} | ${String(atMost)} | ${measured > atMost ? '✖' : '✓'} |`,
    ),
    '',
    '## Times',
    '',
    ...chart('times.svg', 'on one machine, the same run'),
    '| Step | Time |',
    '|---|---|',
    ...times.map(({ step, seconds }) => `| ${step} | ${seconds.toFixed(1)} s |`),
    '',
    '## Sizes',
    '',
    `- Strictly typed getter calls typechecked: ${String(sizes.typedGetterCalls)} (\`getBlogPost\`, a literal query per generated post and locale)`,
    `- Content: ${String(sizes.blogFiles)} blog files`,
    `- \`.figatellultimate/\`: ${kb(sizes.generatedBytes)}`,
    `- All client JavaScript (\`.next/static\`): ${String(sizes.clientScripts.files)} files, ${kb(sizes.clientScripts.bytes)}`,
    `- Search index (\`public/pagefind\`): ${kb(sizes.searchIndexBytes)}`,
    `- Shell, the scripts every page below loads, fetched once and kept: ${String(shell.files)} files, ${kb(shell.scripts.gzip)} gzip`,
    '',
    `| Page | HTML | HTML gzip | HTML ${BROTLI_LABEL} | JS loaded by the page | JS gzip | JS ${BROTLI_LABEL} | JS gzip, the shell aside |`,
    '|---|---|---|---|---|---|---|---|',
    ...pages.map(
      ({ url, html, scripts, ownScripts }) =>
        `| \`${url}\` | ${[html.raw, html.gzip, html.brotli, scripts.raw, scripts.gzip, scripts.brotli, ownScripts.gzip].map(kb).join(' | ')} |`,
    ),
    ...(navigation.length === 0
      ? []
      : [
          '',
          '## Navigation in Chromium (bytes on the wire, per step, prefetches included)',
          '',
          ...chart('navigation.svg', 'what each kind of file weighs in it'),
          ...(transitions === undefined
            ? []
            : [
                `Changing page after the first load (${String(transitions.count)} times): ${kb(transitions.medianBytes)} at the median. Their JavaScript alone: ${kb(transitions.medianScriptBytes)} at the median. The heaviest: ${transitions.heaviest.step}, ${kb(transitions.heaviest.bytes)}.`,
                '',
              ]),
          '| Step | HTML | RSC | JS | images | other | total |',
          '|---|---|---|---|---|---|---|',
          ...navigation.map(
            ({ step, rscRequests, bytes }) =>
              `| ${step} | ${kb(bytes.HTML)} | ${kb(bytes.RSC)} (${String(rscRequests)}) | ${kb(bytes.JS)} | ${kb(bytes.image)} | ${kb(bytes.other)} | **${kb(sum(Object.values(bytes)))}** |`,
          ),
        ]),
    ...(pagination === undefined
      ? []
      : [
          '',
          `## Pagination, the server ${String(pagination.serverDelayMs)} ms away (a burst of clicks on next)`,
          '',
          ...chart('pagination.svg', 'with the listing’s batches and without them'),
          '| Listing | Without batches: median | worst | With batches: median | worst |',
          '|---|---|---|---|---|',
          ...pagination.listings.map(
            ({ url, withoutBatches, withBatches }) =>
              `| \`${url}\` | ${withoutBatches.medianMs.toFixed(0)} ms | ${withoutBatches.worstMs.toFixed(0)} ms | **${withBatches.medianMs.toFixed(0)} ms** | **${withBatches.worstMs.toFixed(0)} ms** |`,
          ),
        ]),
    '',
  ].join('\n');
}

/**
 * Writes the load test's report: the page and the job's summary in Markdown, the counts the reports' index shows, and,
 * under `files/`, the raw measurements and the charts.
 *
 * @param directory - The report's folder, created when missing.
 * @param measurements - What the run measured.
 * @returns The summary's text, for the terminal.
 *
 * @example
 * console.log(writeLoadReport('.tmp/load-500/load-report', measurements));
 */
export function writeLoadReport(directory: string, measurements: LoadMeasurements): string {
  const files = join(directory, 'files');
  const charts = chartsOf(measurements);
  const summary = renderMarkdown(measurements, new Map());
  const failed = measurements.budgets.filter(({ measured, atMost }) => measured > atMost).length;

  mkdirSync(files, { recursive: true });
  writeFileSync(
    join(files, 'load-test.json'),
    `${JSON.stringify({ ...measurements, transitions: transitionsOf(measurements.navigation) }, null, 2)}\n`,
  );

  for (const [name, chart] of charts) writeFileSync(join(files, name), renderChart(chart));

  writeFileSync(join(directory, 'load-report.md'), renderMarkdown(measurements, charts));
  writeFileSync(join(directory, 'load-summary.md'), summary);
  writeFileSync(
    join(directory, 'results.json'),
    JSON.stringify({ passed: measurements.budgets.length - failed, failed, skipped: 0 }),
  );

  return summary;
}
