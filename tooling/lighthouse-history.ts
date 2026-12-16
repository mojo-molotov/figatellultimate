/**
 * Lighthouse's history, drawn as static inline SVG from the Markdown scores kept beside every published run.
 *
 *     runs/<number>/report.md ──> the scores table of one mode ──> one line per page and metric ──> inline SVG
 *
 * Key design decisions:
 *     - The kept reports are the source: no live API, JavaScript or additional artifact is needed at reading time.
 *     - Every metric of the table has its own chart, since scores, times, layout shift and image bytes have different
 *       scales. A failed audit's dashes leave no point, while its run stays on the horizontal axis.
 *     - Each point carries its exact value and run in its accessible title. A single measured run draws points, not a
 *       misleading line through runs that were not measured.
 *
 * Invariants, checked by `__tests__/reports-index.test.ts`:
 *     - Only the requested mode's scores are drawn.
 *     - Missing measurements produce no point and every text is escaped.
 *
 * Limitations:
 *     - Only the runs kept by the publication are drawn; changing a report's table headings stops its new points.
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
.history-charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: 1rem; }
.history-chart { min-width: 0; }
.history-chart figcaption { border-top: 0; border-bottom: 1px solid var(--border-soft); font-weight: 700; }
.history-chart svg { display: block; width: 100%; height: auto; padding: 0.4rem; }
.history-rule { stroke: var(--border-soft); stroke-width: 1; }
.history-tick { fill: var(--muted); font-size: 10px; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
polyline[class*='history-series-'] { stroke: var(--series); stroke-width: 2; }
circle[class*='history-series-'] { fill: var(--series); stroke: var(--surface); stroke-width: 1.5; }
.history-series-0 { --series: #2563eb; }
.history-series-1 { --series: #7c3aed; }
.history-series-2 { --series: #059669; }
.history-series-3 { --series: #d97706; }
.history-series-4 { --series: #db2777; }
@media (prefers-color-scheme: dark) {
  .history-series-0 { --series: #60a5fa; }
  .history-series-1 { --series: #a78bfa; }
  .history-series-2 { --series: #34d399; }
  .history-series-3 { --series: #fbbf24; }
  .history-series-4 { --series: #f472b6; }
}
`;

interface Metric {
  readonly key: string;
  readonly maximum?: number | undefined;
  readonly unit?: string | undefined;
  readonly decimals?: number | undefined;
}

const METRICS: readonly Metric[] = [
  { key: 'Perf', maximum: 100 },
  { key: 'A11y', maximum: 100 },
  { key: 'BP', maximum: 100 },
  { key: 'SEO', maximum: 100 },
  { key: 'FCP', unit: 's', decimals: 1 },
  { key: 'LCP', unit: 's', decimals: 1 },
  { key: 'TBT', unit: 'ms', decimals: 0 },
  { key: 'CLS', unit: '', decimals: 4 },
  { key: 'imgWasted', unit: 'KiB', decimals: 0 },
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
  const header = lines.findIndex((line, index) => index > section && section !== -1 && line.startsWith('| Page |'));

  if (header === -1) return [];

  const columns = cells(lines[header] ?? '');
  const pageColumn = columns.indexOf('Page');
  const samples: Sample[] = [];

  for (const line of lines.slice(header + 2)) {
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

function chart(samples: readonly Sample[], runs: readonly string[], metric: Metric, mode: string): string {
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

  const x = (run: string): number => {
    const index = runs.indexOf(run);

    return runs.length === 1 ? left + plotWidth / 2 : left + (index / (runs.length - 1)) * plotWidth;
  };

  const y = (value: number): number => top + plotHeight - (value / maximum) * plotHeight;
  const title = `history-${mode}-${metric.key}`;
  const marks: string[] = [];

  for (const tick of [0, 0.5, 1]) {
    const value = maximum * tick;

    marks.push(
      `<line class="history-rule" x1="${String(left)}" x2="${String(width - right)}" y1="${String(y(value))}" y2="${String(y(value))}"/><text class="history-tick" x="${String(left - 8)}" y="${String(y(value) + 4)}" text-anchor="end">${escape(formatted({ run: '', page: '', metric, value }))}</text>`,
    );
  }

  for (const run of runs) {
    marks.push(
      `<text class="history-tick" x="${String(x(run))}" y="${String(height - 12)}" text-anchor="middle">#${escape(run)}</text>`,
    );
  }

  pages.forEach((page, index) => {
    const points = measured
      .filter((sample) => sample.page === page)
      .sort((a, b) => runs.indexOf(a.run) - runs.indexOf(b.run));

    const series = `history-series-${String(index)}`;
    const coordinates = points.map((sample) => `${String(x(sample.run))},${String(y(sample.value))}`);

    if (coordinates.length > 1)
      marks.push(`<polyline class="${series}" points="${coordinates.join(' ')}" fill="none"/>`);

    for (const sample of points) {
      const titleText = `#${sample.run} · ${page} · ${metric.key}: ${formatted(sample)}`;

      marks.push(
        `<circle class="${series}" cx="${String(x(sample.run))}" cy="${String(y(sample.value))}" r="4"><title>${escape(titleText)}</title></circle>`,
      );
    }
  });

  return `<figure class="history-chart"><figcaption>${escape(metric.key)}</figcaption><svg viewBox="0 0 ${String(width)} ${String(height)}" role="img" aria-labelledby="${title}"><title id="${title}">${escape(metric.key)} by page across Lighthouse runs</title>${marks.join('')}</svg></figure>`;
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
  const charts = METRICS.map((metric) => chart(samples, runs, metric, mode)).filter((html) => html !== '');

  if (charts.length === 0) return '';

  const pages = [...new Set(samples.map((sample) => sample.page))].sort();

  const legend = pages
    .map(
      (page, index) =>
        `<span class="history-legend-item history-series-${String(index)}"><span class="history-swatch" aria-hidden="true"></span><code>${escape(page)}</code></span>`,
    )
    .join('');

  return `<section class="report-history" aria-label="${mode} history"><h3>History</h3><p class="muted">One line per page. Each point names its run and exact value.</p><div class="history-legend">${legend}</div><div class="history-charts">${charts.join('')}</div></section>`;
}
