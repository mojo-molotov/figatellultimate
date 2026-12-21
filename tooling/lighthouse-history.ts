/**
 * Lighthouse's history, drawn as static inline SVG from the Markdown scores kept beside every published run.
 *
 *     runs/<number>/report.md ──> the scores table of one mode ──> one bar per page and metric ──> inline SVG
 *
 * Key design decisions:
 *     - The kept reports are the source: no live API or additional artifact is needed at reading time. A small script
 *       turns each bar's exact value into the same kind of floating tooltip as the benchmark charts on a computer.
 *     - Every metric of the table has its own chart, since scores, times, layout shift and image bytes have different
 *       scales. A failed audit's dashes leave no bar, while its run stays on the horizontal axis.
 *     - Bars, grouped by run, one per page. A line through the few kept runs hides pages that share a value. Each
 *       bar's tooltip carries the run and the exact value. A measured zero keeps a short mark, so it stays visible.
 *
 * Invariants, checked by `__tests__/reports-index.test.ts`:
 *     - Only the requested mode's scores are drawn.
 *     - Missing measurements produce no bar and every text is escaped.
 *     - Pages that share a value keep separate bars.
 *
 * Limitations:
 *     - Only the runs kept by the publication are drawn; changing a report's table headings stops its new bars.
 */
const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A kept Lighthouse report: its run number and its Markdown. */
export interface LighthouseHistoryReport {
  readonly name: string;
  readonly markdown: string;
}

/** The history grid and its series, in the reader's light or dark theme. */
export const LIGHTHOUSE_HISTORY_STYLE = `
.report-history { margin-top: 2rem; }
.history-legend { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; margin: 0.8rem 0 1rem; }
.history-legend-item { display: inline-flex; align-items: center; gap: 0.4rem; min-width: 0; color: var(--muted); font-size: 0.76rem; }
.history-legend-item code { overflow-wrap: anywhere; }
.history-swatch { width: 0.75rem; height: 0.75rem; border-radius: 3px; flex: none; background: var(--series); }
.history-charts { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2rem; }
.history-chart { min-width: 0; }
.history-chart figcaption { border-top: 0; border-bottom: 1px solid var(--border-soft); font-weight: 700; }
.history-chart svg { display: block; width: 100%; height: auto; max-height: 22rem; padding: 0.4rem; }
.history-data { border-top: 1px solid var(--border-soft); padding: 0.4rem 0.75rem 0.65rem; font-size: 0.8rem; }
.history-data > summary { cursor: pointer; color: var(--muted); font-weight: 600; padding: 0.2rem 0; }
.history-data .scroll { margin: 0.45rem 0 0; }
.history-rule { stroke: var(--border-soft); stroke-width: 1; }
.history-tick { fill: var(--muted); font-size: 10px; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.history-bar { fill: var(--series); }
.history-tooltip { position: fixed; z-index: 10; width: max-content; max-width: calc(100vw - 1.5rem); padding: 0.4rem 0.65rem; border-radius: 6px; background: var(--fg); color: var(--surface); font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.78rem; font-weight: 600; overflow-wrap: anywhere; pointer-events: none; transform: translate(-50%, calc(-100% - 12px)); }
.history-tooltip[hidden] { display: none; }
.history-series-0 { --series: #2563eb; }
.history-series-1 { --series: #7c3aed; }
.history-series-2 { --series: #059669; }
.history-series-3 { --series: #d97706; }
.history-series-4 { --series: #db2777; }
.history-series-5 { --series: #0891b2; }
.history-series-6 { --series: #dc2626; }
.history-series-7 { --series: #65a30d; }
.history-series-8 { --series: #4f46e5; }
.history-series-9 { --series: #475569; }
.history-series-10 { --series: #a21caf; }
.history-series-11 { --series: #0f766e; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) .history-series-0 { --series: #6f8fff; }
  :root:not([data-theme='light']) .history-series-1 { --series: #b969e0; }
  :root:not([data-theme='light']) .history-series-2 { --series: #3cb44b; }
  :root:not([data-theme='light']) .history-series-3 { --series: #ffe119; }
  :root:not([data-theme='light']) .history-series-4 { --series: #c05a6a; }
  :root:not([data-theme='light']) .history-series-5 { --series: #42d4f4; }
  :root:not([data-theme='light']) .history-series-6 { --series: #f58231; }
  :root:not([data-theme='light']) .history-series-7 { --series: #b5b56b; }
  :root:not([data-theme='light']) .history-series-8 { --series: #dcbeff; }
  :root:not([data-theme='light']) .history-series-9 { --series: #ffd8b1; }
  :root:not([data-theme='light']) .history-series-10 { --series: #469990; }
  :root:not([data-theme='light']) .history-series-11 { --series: #aaffc3; }
}
:root[data-theme='dark'] .history-series-0 { --series: #6f8fff; }
:root[data-theme='dark'] .history-series-1 { --series: #b969e0; }
:root[data-theme='dark'] .history-series-2 { --series: #3cb44b; }
:root[data-theme='dark'] .history-series-3 { --series: #ffe119; }
:root[data-theme='dark'] .history-series-4 { --series: #c05a6a; }
:root[data-theme='dark'] .history-series-5 { --series: #42d4f4; }
:root[data-theme='dark'] .history-series-6 { --series: #f58231; }
:root[data-theme='dark'] .history-series-7 { --series: #b5b56b; }
:root[data-theme='dark'] .history-series-8 { --series: #dcbeff; }
:root[data-theme='dark'] .history-series-9 { --series: #ffd8b1; }
:root[data-theme='dark'] .history-series-10 { --series: #469990; }
:root[data-theme='dark'] .history-series-11 { --series: #aaffc3; }
`;

/** The exact value of a bar, in a floating tooltip on devices with a precise hover pointer. */
export function lighthouseHistoryTooltips(root: Document): void {
  const hoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const bars = [...root.querySelectorAll<SVGRectElement>('.history-bar[data-tooltip]')];

  if (bars.length === 0) return;

  const tooltip = root.createElement('div');

  tooltip.className = 'history-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  root.body.append(tooltip);

  for (const bar of bars) {
    bar.addEventListener('pointerenter', (event) => {
      if (!hoverPointer.matches) return;

      tooltip.textContent = bar.getAttribute('data-tooltip') ?? '';
      tooltip.hidden = false;

      const bounds = tooltip.getBoundingClientRect();
      const halfWidth = bounds.width / 2;

      tooltip.style.left = `${String(Math.min(window.innerWidth - halfWidth - 12, Math.max(halfWidth + 12, event.clientX)))}px`;
      tooltip.style.top = `${String(Math.max(bounds.height + 12, event.clientY))}px`;
    });
    bar.addEventListener('pointerleave', () => {
      tooltip.hidden = true;
    });
  }
}

/** The tooltip handler, serialized into pages that draw a history. */
export const LIGHTHOUSE_HISTORY_TOOLTIPS = `<script>(${lighthouseHistoryTooltips.toString()})(document);</script>`;

interface Metric {
  readonly key: string;
  readonly direction: 'higher' | 'lower';
  readonly maximum?: number | undefined;
  readonly unit?: string | undefined;
  readonly decimals?: number | undefined;
}

const METRICS: readonly Metric[] = [
  { key: 'Perf', direction: 'higher', maximum: 100 },
  { key: 'A11y', direction: 'higher', maximum: 100 },
  { key: 'BP', direction: 'higher', maximum: 100 },
  { key: 'SEO', direction: 'higher', maximum: 100 },
  { key: 'FCP', direction: 'lower', unit: 's', decimals: 1 },
  { key: 'LCP', direction: 'lower', unit: 's', decimals: 1 },
  { key: 'TBT', direction: 'lower', unit: 'ms', decimals: 0 },
  { key: 'CLS', direction: 'lower', unit: '', decimals: 4 },
  { key: 'imgWasted', direction: 'lower', unit: 'KiB', decimals: 0 },
] as const;

interface Sample {
  readonly run: string;
  readonly page: string;
  readonly metric: Metric;
  readonly value: number;
}

const cells = (line: string): string[] =>
  line
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

function samplesOf(report: LighthouseHistoryReport, mode: 'desktop' | 'mobile'): Sample[] {
  const lines = report.markdown.split(/\r?\n/);
  const heading = `## ${mode === 'desktop' ? 'Desktop' : 'Mobile'}`;
  const section = lines.findIndex((line) => line === heading);

  if (section === -1) return [];

  const nextSection = lines.findIndex((line, index) => index > section && line.startsWith('## '));
  const sectionLines = lines.slice(section + 1, nextSection === -1 ? lines.length : nextSection);
  const headerOffset = sectionLines.findIndex((line) => line.startsWith('| Page |'));

  if (headerOffset === -1) return [];

  const columns = cells(sectionLines[headerOffset] ?? '');
  const pageColumn = columns.indexOf('Page');
  const samples: Sample[] = [];

  for (const line of sectionLines.slice(headerOffset + 2)) {
    if (!line.startsWith('|')) break;

    const values = cells(line);
    const page = (values[pageColumn] ?? '').replaceAll('`', '');

    if (page === '') continue;

    for (const metric of METRICS) {
      const raw = (values[columns.indexOf(metric.key)] ?? '').replaceAll(/\s/g, '');

      if (!/\d/.test(raw)) continue;

      const value = Number(raw.replaceAll(/[^\d.-]/g, ''));

      if (Number.isFinite(value)) samples.push({ run: report.name, page, metric, value });
    }
  }

  return samples;
}

function formatted(sample: Sample): string {
  const { decimals = 0, unit = '' } = sample.metric;
  const value = sample.value.toFixed(decimals);

  return unit === '' ? value : `${value} ${unit}`;
}

function chart(
  samples: readonly Sample[],
  runs: readonly string[],
  metric: Metric,
  tablePages?: readonly string[],
): string {
  const measured = samples.filter((sample) => sample.metric.key === metric.key);

  if (measured.length === 0) return '';

  const pages = [...new Set(measured.map((sample) => sample.page))].sort();
  const maximum = metric.maximum ?? (Math.max(...measured.map((sample) => sample.value)) || 1);
  const width = 480;
  const height = 220;
  const left = 46;
  const right = 12;
  const top = 14;
  const bottom = 38;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const groupWidth = plotWidth / runs.length;
  const barGap = 4;

  const barWidth = Math.min(
    28,
    (Math.max(groupWidth - 14, pages.length) - barGap * Math.max(pages.length - 1, 0)) / pages.length,
  );

  const barsWidth = pages.length * barWidth + Math.max(pages.length - 1, 0) * barGap;
  const px = (value: number): string => value.toFixed(1);

  const groupCenter = (run: string): number => left + (runs.indexOf(run) + 0.5) * groupWidth;

  const barX = (run: string, pageIndex: number): number =>
    groupCenter(run) - barsWidth / 2 + pageIndex * (barWidth + barGap);

  // A zero shares the baseline with a missing audit; the short mark keeps the measured one visible.
  const barHeight = (value: number): number => (value === 0 ? 2 : (value / maximum) * plotHeight);

  const barY = (value: number): number => top + plotHeight - barHeight(value);
  const label = `${metric.key} (${metric.direction} is better)`;
  const marks: string[] = [];

  for (const tick of [0, 0.5, 1]) {
    const value = maximum * tick;
    const y = top + plotHeight - (value / maximum) * plotHeight;

    marks.push(
      `<line class="history-rule" x1="${String(left)}" x2="${String(width - right)}" y1="${px(y)}" y2="${px(y)}"/><text class="history-tick" x="${String(left - 8)}" y="${px(y + 4)}" text-anchor="end">${escape(formatted({ run: '', page: '', metric, value }))}</text>`,
    );
  }

  for (const run of runs) {
    marks.push(
      `<text class="history-tick" x="${px(groupCenter(run))}" y="${String(height - 12)}" text-anchor="middle">#${escape(run)}</text>`,
    );
  }

  for (const [index, page] of pages.entries()) {
    const series = `history-series-${String(index)}`;

    const points = measured
      .filter((sample) => sample.page === page)
      .sort((a, b) => runs.indexOf(a.run) - runs.indexOf(b.run));

    for (const sample of points) {
      const titleText = `#${sample.run}, ${page}, ${metric.key}: ${formatted(sample)}`;

      marks.push(
        `<rect class="history-bar ${series}" x="${px(barX(sample.run, index))}" y="${px(barY(sample.value))}" width="${px(barWidth)}" height="${px(barHeight(sample.value))}" rx="2" data-tooltip="${escape(titleText)}"></rect>`,
      );
    }
  }

  const valueByRunAndPage = new Map(measured.map((sample) => [`${sample.run}\0${sample.page}`, sample]));
  const rowsForTable = tablePages ?? pages;
  const headerCells = ['<th>Page</th>', ...runs.map((run) => `<th class="num">#${escape(run)}</th>`)].join('');

  const bodyRows = rowsForTable
    .map((page) => {
      const cells = runs
        .map((run) => {
          const sample = valueByRunAndPage.get(`${run}\0${page}`);

          return `<td class="num">${sample === undefined ? 'n/a' : escape(formatted(sample))}</td>`;
        })
        .join('');

      return `<tr><td><code>${escape(page)}</code></td>${cells}</tr>`;
    })
    .join('');

  const table = `<details class="history-data"><summary>Data table</summary><div class="scroll"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div></details>`;

  return `<figure class="history-chart"><figcaption>${escape(label)}</figcaption><svg viewBox="0 0 ${String(width)} ${String(height)}" role="img" aria-label="${escape(label)} by page across Lighthouse runs">${marks.join('')}</svg>${table}</figure>`;
}

/**
 * Draws the requested mode's metrics across the kept Lighthouse runs.
 *
 * @param reports - The runs and their Markdown, sorted here from oldest to newest.
 * @param mode - The section to draw: desktop or mobile.
 * @returns The history section, or nothing when no measurement is available.
 *
 * @example
 * renderLighthouseHistory([{ name: '31', markdown }], 'desktop');
 */
export function renderLighthouseHistory(
  reports: readonly LighthouseHistoryReport[],
  mode: 'desktop' | 'mobile',
): string {
  const ordered = [...reports].sort((a, b) => Number(a.name) - Number(b.name));
  const runs = ordered.map((report) => report.name);
  const samples = ordered.flatMap((report) => samplesOf(report, mode));
  const pages = [...new Set(samples.map((sample) => sample.page))].sort();
  const charts = METRICS.map((metric) => chart(samples, runs, metric, pages)).filter((html) => html !== '');

  if (charts.length === 0) return '';

  const legend = pages
    .map(
      (page, index) =>
        `<span class="history-legend-item history-series-${String(index)}"><span class="history-swatch" aria-hidden="true"></span><code>${escape(page)}</code></span>`,
    )
    .join('');

  return `<details class="report-history plain-disclosure" aria-label="${mode} history" open><summary><span>History</span></summary><p class="muted">One bar per page, grouped by run. Each bar names its run and exact value.</p><div class="history-legend">${legend}</div><div class="history-charts">${charts.join('')}</div></details>`;
}
