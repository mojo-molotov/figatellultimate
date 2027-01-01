/**
 * The index of the published test reports (GitHub Pages' root), in the look of a modernized Apache directory
 * listing, and the load test's own page; the metadata each family records when it publishes.
 *
 *     a family publishes ──> its metadata (`_history/<family>.json`: date, counts, coverage, commit, run, frequency)
 *     every publication  ──> renderIndex(every family's metadata) ──> index.html
 *     a Markdown report  ──> renderMarkdownPage(report.md) ──> <family>/runs/<run>/index.html, its own page
 *                            └─> the newest, with the previous runs listed ──> <family>/index.html
 *
 *     every page's data  ──> <family>/data.json, <family>/runs/<run>/data.json, listed by reports.json at the root
 *
 *     node tooling/reports-index.ts meta --family ci --title … --frequency push --site .allure-reports
 *                                        [--report <allure report> [--coverage <coverage-summary.json>]]
 *     node tooling/reports-index.ts index --site .allure-reports
 *     node tooling/reports-index.ts page --markdown load-report.md --title … --dir load [--keep 5]
 *
 * Key design decisions:
 *     - Static: written at publication, read from what that publication has (the report's summary, GitHub Actions'
 *       variables). Rejected: the workflows' live state through GitHub's API at each visit, a network call and a
 *       rate limit for a page meant to be plain.
 *     - Each family records its own metadata: a publication only renders its family, so the index reads the others'
 *       from what they recorded; a family's line is as of its last publication. A family without any is listed by
 *       its name alone.
 *     - Apache's listing, modernized and spare: its title, columns and rules, in a fixed-width font with a dark
 *       theme; Name, Last modified, Results, Commit, Run, Frequency. Results are counts by kind, one per line, each
 *       a colored dot and a number (the kind's word kept for screen readers and as a tooltip); the CI's coverage,
 *       its share of lines linked to its report, is the last line of its results (no column for one family), and
 *       the roadmap's result is its completion, in the color its overview's gauge has; the run is its number;
 *       the frequency its shortest word (`push`, `weekly`). No size, no notes, no host: what the reader scans for.
 *     - A row's name opens with an icon saying what it opens, named for screen readers: Allure's logo (from the
 *       favicon of its reports, Apache-2.0, `assets/allure-logo.svg`) or a dashboard's, a gauge drawn with that
 *       logo's stroke and colors (`assets/dashboard-gauge.svg`), so that the two read as one set.
 *     - Over the page's color, a light tile (`assets/reports-tile.avif`, copied beside `index.html`) drifts left by
 *       exactly its width each loop, so the loop has no seam; it stands still under `prefers-reduced-motion`. Moved by
 *       a transform: `background-position` advances by whole pixels, a jerk at this speed, and repaints the page.
 *       The button under the table stops it, as on the other reports (`report-motion.ts`): the page's one script.
 *     - Markdown reports are rendered here for their subset (headings, lists, tables, code, images, links and bold),
 *       escaped, in the same look. The page's own images, alone on their lines, are figures: one is shown whole,
 *       several are a gallery, and a click enlarges them (`image-viewer.ts`). A report's results are the counts its
 *       producer gives, never read from its text, which changes with its wording.
 *       A run's page, metadata and assets are stored together; the newest run supplies the root's page and metadata.
 *     - A Markdown family keeps the number of runs its workflow gives (`keep`), each with its own page
 *       (`runs/<run number>/`), the newest at the family's root with the previous ones listed below it, linked, dated,
 *       with their results; an older run is deleted. The root links the newest run's files where they are: a copy
 *       beside its page published Lighthouse's 44 MB twice. Rejected: one page of every run, which grows without end.
 *     - A run's page titles its report and its tab with the run's number (`#17 Load test: …`): going from a previous
 *       run's page back to the newest, through `../`, changes the title the reader sees.
 *     - Lighthouse's newest page reads the kept runs' scores and draws each mode's metric history as static inline SVG:
 *       every metric has its own scale, every page its own bars in that run's group, and a failed audit leaves no bar.
 *     - Each mode's downloaded image table and the Example app's acceptance sections are disclosures, open at first.
 *       Their Markdown keeps the headings, so job summaries and local runs still show the reports in full.
 *     - The pages are signed in a `<footer>`: an `<address>` holds contact details, which the signature is not.
 *
 * Invariants, checked by `__tests__/reports-index.test.ts`:
 *     - Every text is escaped.
 *     - Preformatted report output drops blank lines at its edges and preserves the remaining whitespace.
 *     - A family without metadata is still listed.
 *     - A metadata file is read field by field.
 *     - Each mode's downloaded image table and the Example app's acceptance sections are disclosures that start open.
 */
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

import { REPORT_FOOTER_STYLE, REPORT_GITHUB_LINK } from './dashboards/footer.ts';
import {
  buildFamilyDashboard,
  DASHBOARD_FAMILIES,
  DASHBOARD_WORKFLOWS,
  missingDashboard,
  nextBenchmarkHistory,
  nextPackageHistory,
  TOOL_DASHBOARDS,
} from './dashboards/index.ts';
import { DATA_FILE, dashboardData, GAUGE_COLORS, gaugeTone, hoverOnly, runDate } from './dashboards/kit.ts';
import { graphArchive } from './dashboards/graph-snapshots.ts';
import { roadmapCompletion } from './dashboards/roadmap.ts';
import { isLighthouseImagesHeading } from './lighthouse-images.ts';
import { IMAGE_VIEWER_HTML, IMAGE_VIEWER_STYLE } from './image-viewer.ts';
import {
  buildCiDigest,
  buildGitflowDigest,
  buildReportsDigest,
  collectGrowthSignals,
  DIGEST_FILE,
  REPORTS_DIGEST_FILE,
  serializeDigest,
} from './report-digests.ts';
import { REPORT_CHART_STYLE, REPORT_SHELL_SCRIPT, REPORT_SHELL_STYLE } from './report-shell.ts';
import { motionStyle, REPORT_MOTION_LINE } from './report-motion.ts';
import { REPORT_THEME_BUTTON, REPORT_THEME_SCRIPT, REPORT_THEME_TOGGLE_STYLE } from './report-theme.ts';
import { ROADMAP_HTML, ROADMAP_STYLE } from './roadmap.ts';
import {
  LIGHTHOUSE_HISTORY_STYLE,
  LIGHTHOUSE_HISTORY_TOOLTIPS,
  renderLighthouseHistory,
  type LighthouseHistoryReport,
} from './lighthouse-history.ts';

/** The kinds of results, in the order they are listed. */
const KINDS = ['passed', 'failed', 'broken', 'skipped'] as const;

/** Results by kind; a kind absent counts none. */
export type Counts = Readonly<Partial<Record<(typeof KINDS)[number], number>>>;

/** What a family records when it publishes. */
export interface ReportMeta {
  readonly family: string;
  readonly title: string;
  /** How often it runs, in a word: `push`, `weekly`. */
  readonly frequency?: string | undefined;
  /** ISO date of the publication. */
  readonly published?: string | undefined;
  readonly counts?: Counts | undefined;
  /** Distinct runners with results in this CI run. */
  readonly environments?: number | undefined;
  /** The share of lines covered (the CI's), in percent, and where its report is. */
  readonly coverage?: { readonly lines: number; readonly href: string } | undefined;
  /** The share of the roadmap's issues closed (the roadmap's), in percent. */
  readonly completion?: number | undefined;
  readonly commit?: { readonly sha: string; readonly url: string } | undefined;
  readonly run?: { readonly number: string; readonly url: string } | undefined;
}

/** GitHub Actions' variables a publication reads. */
export type Environment = Readonly<Record<string, string | undefined>>;

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const field = (value: unknown, key: string): unknown =>
  typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;

const count = (value: unknown): number => (typeof value === 'number' ? value : 0);

const text = (value: unknown): string | undefined => (typeof value === 'string' ? value : undefined);

/** The commit and the run of the publication, from GitHub Actions' variables; none outside them. */
function contextOf(env: Environment): Pick<ReportMeta, 'commit' | 'run'> {
  const server = env['GITHUB_SERVER_URL'] ?? 'https://github.com';
  const repository = env['GITHUB_REPOSITORY'];
  const sha = env['GITHUB_SHA'];
  const id = env['GITHUB_RUN_ID'];

  if (repository === undefined || sha === undefined || id === undefined) return {};

  return {
    commit: { sha: sha.slice(0, 7), url: `${server}/${repository}/commit/${sha}` },
    run: { number: env['GITHUB_RUN_NUMBER'] ?? id, url: `${server}/${repository}/actions/runs/${id}` },
  };
}

/** Counts without their empty kinds. */
const nonEmpty = (counts: Readonly<Record<string, number>>): Counts =>
  Object.fromEntries(KINDS.flatMap((kind) => ((counts[kind] ?? 0) > 0 ? [[kind, counts[kind] ?? 0]] : [])));

function reportCounts(value: unknown): Counts {
  const counts: Record<string, number> = {};

  for (const kind of KINDS) {
    const number = field(value, kind);

    if (number === undefined) continue;

    if (typeof number !== 'number' || !Number.isSafeInteger(number) || number < 0)
      throw new Error(`Invalid report count for ${kind}`);

    counts[kind] = number;
  }

  return nonEmpty(counts);
}

const SAFE_FAMILY = /^[a-z0-9-]+$/;
const SAFE_RUN = /^\d+$/;

function assertFamily(family: string): string {
  if (!SAFE_FAMILY.test(family)) throw new Error(`Invalid report family "${family}": expected /^[a-z0-9-]+$/.`);

  return family;
}

function writeMetadata(site: string, meta: ReportMeta): void {
  const family = assertFamily(meta.family);
  const history = join(site, '_history');

  mkdirSync(history, { recursive: true });
  writeFileSync(join(history, `${family}.json`), `${JSON.stringify(meta, null, 2)}\n`);
  writeFileSync(join(history, `${family}.title`), `${meta.title}\n`);
}

/**
 * An Allure report's metadata: its counts by kind from its summary.
 *
 * @param input - The family, title and frequency, the report's `summary.json` (parsed), its coverage summary
 *   (parsed) and where its report is, GitHub Actions' variables and the publication's date.
 * @returns What the family records.
 *
 * @example
 * allureMeta({ family: 'ci', title: 'CI', frequency: 'push', summary, env: process.env, now: new Date() });
 */
export function allureMeta(input: {
  readonly family: string;
  readonly title: string;
  readonly frequency?: string | undefined;
  readonly summary: unknown;
  readonly coverage?: unknown;
  readonly coverageHref?: string | undefined;
  readonly env: Environment;
  readonly now: Date;
}): ReportMeta {
  const stats = field(input.summary, 'stats');
  const lines = field(field(field(input.coverage, 'total'), 'lines'), 'pct');

  return {
    family: input.family,
    title: input.title,
    frequency: input.frequency,
    published: input.now.toISOString(),
    counts: nonEmpty(Object.fromEntries(KINDS.map((kind) => [kind, count(field(stats, kind))]))),
    ...(typeof lines === 'number' && input.coverageHref !== undefined
      ? { coverage: { lines, href: input.coverageHref } }
      : {}),
    ...contextOf(input.env),
  };
}

/**
 * A Markdown report's metadata: the counts its producer gives, none without them.
 *
 * @param input - The family, title and frequency, the report's Markdown, its counts, GitHub Actions' variables and the
 *   date.
 * @returns What the family records.
 *
 * @example
 * markdownMeta({ family: 'load', title: 'Load test', frequency: 'weekly', markdown, counts, env: process.env, now });
 */
export function markdownMeta(input: {
  readonly family: string;
  readonly title: string;
  readonly frequency?: string | undefined;
  readonly markdown: string;
  readonly counts?: Counts | undefined;
  readonly env: Environment;
  readonly now: Date;
}): ReportMeta {
  return {
    family: input.family,
    title: input.title,
    frequency: input.frequency,
    published: input.now.toISOString(),
    counts: input.counts,
    ...(input.family === 'roadmap' ? { completion: roadmapCompletion(input.markdown) } : {}),
    ...contextOf(input.env),
  };
}

/** The list of the reports at the site's root, for a program. */
const REPORTS_FILE = 'reports.json';

/** The pages' signature, as a listing signs its server: splits onto two lines without its separator when narrow. */
const FOOTER_HTML =
  '<span class="footer-brand">figatellultimate test reports</span><span class="footer-sep" aria-hidden="true"> | </span><span class="footer-sign">Bonaparte approves</span>';

/** The index's look: Apache's listing, modernized, light and dark (kept intact for the site root). */
/** The icon opening a row's name: what it opens, named for screen readers. */
const KIND_ALLURE = '<span class="kind kind-allure" role="img" aria-label="Allure report"></span>';
const KIND_DASHBOARD = '<span class="kind kind-dashboard" role="img" aria-label="Dashboard"></span>';

/** The rows' icons and the page's drifting tile, its width the distance of one loop. */
const INDEX_ICONS_STYLE = `
/* Room for a focused link's outline, which the scrolling box cuts at its edges, the table staying where it was. */
.scroll { max-width: none; margin: 8px -4px; padding: 4px; }
.kind { display: inline-block; width: 16px; height: 16px; margin-right: 8px; vertical-align: -3px; background: center / contain no-repeat; }
html { background: var(--paper); }
body { background: transparent; }
body::before { content: ''; position: fixed; inset: 0 -600px 0 0; z-index: -1; pointer-events: none; background: url(reports-tile.avif) 0 0 / 600px 600px repeat; opacity: .07; animation: tile-drift 60s linear infinite; }
@keyframes tile-drift { to { transform: translateX(-600px); } }
@media (prefers-color-scheme: dark) { body::before { opacity: .12; } }
@media (prefers-reduced-motion: reduce) { body::before { animation: none; } }
${motionStyle(['body::before'])}
[data-report-motion] { padding: 0; border: 0; background: none; color: var(--link); font: inherit; cursor: pointer; }
[data-report-motion]:hover, [data-report-motion]:focus-visible { text-decoration: underline; }
`;

const gaugeStyle = (theme: keyof typeof GAUGE_COLORS): string =>
  Object.entries(GAUGE_COLORS[theme])
    .map(([tone, color]) => `.count.gauge-${tone}::before { color: ${color}; }`)
    .join(' ');

const INDEX_STYLE = `
:root { color-scheme: light dark; --ink: #1d1f21; --muted: #6a6f75; --rule: #c9ccd1; --link: #0b57d0; --passed: #1a7f37; --failed: #cf222e; --broken: #bc4c00; --skipped: #8c959f; --paper: #fbfbf8; }
@media (prefers-color-scheme: dark) { :root { --ink: #d7dade; --muted: #8b9097; --rule: #3a3e44; --link: #7cacf8; --passed: #3fb950; --failed: #f85149; --broken: #db6d28; --skipped: #6e7681; --paper: #16181b; } }
* { box-sizing: border-box; }
body { margin: 0; padding: 32px 16px; background: var(--paper); color: var(--ink); font: 14px/1.6 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
main { width: 100%; max-width: 1100px; margin: 0 auto; }
h1 { font-size: 20px; font-weight: 600; margin: 0 0 16px; }
h2 { font-size: 15px; margin: 28px 0 8px; }
h3 { font-size: 14px; margin: 24px 0 8px; }
h4 { font-size: 14px; margin: 20px 0 8px; }
hr { border: 0; border-top: 1px solid var(--rule); margin: 12px 0; }
a { color: var(--link); text-decoration: none; }
a:hover, a:focus-visible { text-decoration: underline; }
.scroll { position: relative; max-width: 100%; overflow-x: auto; margin: 12px 0; }
table { border-collapse: collapse; width: max-content; min-width: 100%; }
th { text-align: left; font-weight: 600; color: var(--muted); padding: 6px 24px 6px 0; border-bottom: 1px solid var(--rule); white-space: nowrap; }
td { padding: 6px 24px 6px 0; vertical-align: top; white-space: nowrap; }
.image-files td { vertical-align: middle; }
.muted { color: var(--muted); }
.count, .coverage { display: block; }
.environments { display: block; width: fit-content; padding: 0 0.55em; border: 1px solid var(--rule); border-radius: 1em; font-size: 0.9em; }
.env-short { display: none; }
@media (max-width: 64rem) {
  .env-long { display: none; }
  .env-short { display: inline; }
}
.count::before { content: '●'; margin-right: 6px; }
/* The coverage's mark: a half-filled circle, the dots' width, in grey (it is no test's status). */
.coverage::before { content: '◑'; margin-right: 6px; color: var(--muted); }
.count.passed::before { color: var(--passed); }
.count.failed::before { color: var(--failed); }
.count.broken::before { color: var(--broken); }
.count.skipped::before { color: var(--skipped); }
${gaugeStyle('light')}
@media (prefers-color-scheme: dark) { ${gaugeStyle('dark')} }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
ul { margin: 0; padding-left: 20px; }
code { font: inherit; }
.image-preview { display: block; width: 96px; height: 96px; object-fit: contain; background: var(--paper); }
details { margin: 12px 0; }
summary { cursor: pointer; font-weight: 600; }
pre { overflow-x: auto; white-space: pre-wrap; overflow-wrap: anywhere; }
footer p { flex: 1; min-width: 0; container-type: inline-size; }
footer p { margin: 0; color: var(--muted); }
.footer-brand, .footer-sign { white-space: nowrap; }
@container (max-width: 51ch) {
  .footer-sep { display: none; }
  .footer-sign { display: block; }
}
@container (max-width: 30ch) {
  .footer-brand, .footer-sign { white-space: normal; }
}
`;

/** Shared light/dark design tokens, typography, tables and callouts for every custom report page. */
export const REPORT_THEME_CSS = `
:root {
  color-scheme: light dark;
  --bg: #f8fafc;
  --surface: #ffffff;
  --surface-alt: #f1f5f9;
  --fg: #0f172a;
  --muted: #475569;
  --border: #cbd5e1;
  --border-soft: #e2e8f0;
  --link: #1d4ed8;
  --action-primary: #1d4ed8;
  --passed: #15803d;
  --failed: #dc2626;
  --broken: #c2410c;
  --skipped: #64748b;
  --warn-bg: #fef3c7;
  --warn-border: #f59e0b;
  --warn-fg: #78350f;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    --bg: #0f1117;
    --surface: #161922;
    --surface-alt: #1e2230;
    --fg: #e2e8f0;
    --muted: #94a3b8;
    --border: #334155;
    --border-soft: #252b3b;
    --link: #93c5fd;
    --action-primary: #2563eb;
    --passed: #4ade80;
    --failed: #f87171;
    --broken: #fb923c;
    --skipped: #94a3b8;
    --warn-bg: #3b2a0a;
    --warn-border: #d97706;
    --warn-fg: #fde68a;
  }
}
:root[data-theme='dark'] {
  color-scheme: dark;
  --bg: #0f1117;
  --surface: #161922;
  --surface-alt: #1e2230;
  --fg: #e2e8f0;
  --muted: #94a3b8;
  --border: #334155;
  --border-soft: #252b3b;
  --link: #93c5fd;
  --action-primary: #2563eb;
  --passed: #4ade80;
  --failed: #f87171;
  --broken: #fb923c;
  --skipped: #94a3b8;
  --warn-bg: #3b2a0a;
  --warn-border: #d97706;
  --warn-fg: #fde68a;
}
:root[data-theme='light'] {
  color-scheme: light;
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body {
  margin: 0;
  padding: 2.5rem 1.25rem 4rem;
  background: var(--bg);
  color: var(--fg);
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.55;
}
main { max-width: 1200px; min-width: 0; margin: 0 auto; }
h1 { margin: 0 0 1.25rem; font-size: clamp(1.45rem, 2.5vw, 1.9rem); letter-spacing: -0.02em; }
h2 { margin: 0 0 0.75rem; font-size: 1.25rem; letter-spacing: -0.01em; padding-bottom: 0.45rem; border-bottom: 1px solid var(--border-soft); }
h3 { margin: 0; font-size: 1.05rem; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
p, li, blockquote { overflow-wrap: break-word; }
p a, li a, p code, li code { overflow-wrap: anywhere; }
code { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.9em; padding: 0.1rem 0.35rem; border-radius: 4px; background: var(--surface-alt); }
a { color: var(--link); text-decoration: none; }
a:hover, a:focus-visible { text-decoration: underline; }
.scroll, .table-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border: 1px solid var(--border-soft);
  border-radius: 10px;
  background: var(--surface);
  margin-top: 1rem;
}
table {
  border-collapse: collapse;
  width: max-content;
  min-width: 100%;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}
thead th {
  background: var(--surface-alt);
  color: var(--muted);
  font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.75rem 1.15rem;
  text-align: left;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
tbody td {
  padding: 0.7rem 1.15rem;
  vertical-align: top;
  text-align: left;
  border-bottom: 1px solid var(--border-soft);
  white-space: nowrap;
}
thead th.num, tbody td.num { text-align: right; }
thead th.center, tbody td.center { text-align: center; }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover { background: var(--surface-alt); }
tbody td:first-child { font-weight: 500; }
.callout {
  margin: 0.75rem 0 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--warn-border);
  border-radius: 8px;
  background: var(--warn-bg);
  color: var(--warn-fg);
  font-size: 0.88rem;
}
.callout ul { margin: 0.4rem 0 0; padding-left: 1.2rem; }
.callout ul ul { margin: 0.25rem 0 0.15rem; }
.parent-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1.25rem;
  padding: 0.3rem 0.75rem;
  border: 1px solid var(--border-soft);
  border-radius: 999px;
  background: var(--surface);
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.82rem;
}
.parent-link a { font-weight: 700; }
.muted { color: var(--muted); }
@media (max-width: 720px) {
  body { padding: 1.75rem 0.85rem 3rem; }
}
`;

/** The look of Markdown report pages (benchmarks, example, lighthouse, load, scaffolding). */
const MARKDOWN_REPORT_STYLE = `${REPORT_THEME_CSS}
main > h1 ~ h1 { margin-top: 4rem; padding-top: 2rem; border-top: 2px solid var(--border); }
h2 { margin-top: 3rem; }
h3 { margin: 2rem 0 0.65rem; font-family: inherit; letter-spacing: -0.01em; }
h4 { margin: 1.5rem 0 0.5rem; font-size: 0.95rem; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
p { margin: 0.65rem 0; }
.scroll { margin: 1rem 0 1.5rem; }
.image-files td { vertical-align: middle; }
.image-preview { display: block; width: 96px; height: 96px; object-fit: contain; border-radius: 6px; border: 1px solid var(--border-soft); background: var(--surface-alt); }
figure { margin: 0; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--border-soft); border-radius: 10px; background: var(--surface); }
figure a { display: block; flex: 1; padding: 1rem; }
figure a:focus-visible { outline: 2px solid var(--link); outline-offset: -2px; }
figure:hover { border-color: var(--border); }
figure img { display: block; width: 100%; height: 100%; object-fit: contain; }
figcaption { display: flex; flex-wrap: wrap; gap: 0.15rem 0.6rem; align-items: baseline; padding: 0.7rem 1rem; border-top: 1px solid var(--border-soft); background: var(--surface-alt); }
figcaption span { color: var(--muted); font-size: 0.85rem; }
.plate, .gallery { margin: 1rem 0 2rem; }
.plate img { max-height: 80vh; }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr)); gap: 1rem; }
.gallery img { height: 18rem; }
ul {
  margin: 1rem 0 1.5rem;
  padding: 0.95rem 1.25rem 0.95rem 2.25rem;
  border: 1px solid var(--border-soft);
  border-radius: 10px;
  background: var(--surface);
}
li + li { margin-top: 0.35rem; }
.report-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 1.25rem 0 1.75rem;
}
.report-action {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.68rem 1.1rem;
  border: 1.5px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--fg);
  font-size: 0.92rem;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
  transition: border-color 140ms ease, background 140ms ease, transform 140ms ease;
}
.report-action:hover, .report-action:focus-visible {
  border-color: var(--link);
  background: var(--surface-alt);
  text-decoration: none;
  transform: translateY(-1px);
}
.report-action-primary {
  border-color: var(--action-primary);
  background: var(--action-primary);
  color: #ffffff;
}
.report-action-primary:hover, .report-action-primary:focus-visible {
  border-color: var(--action-primary);
  background: color-mix(in srgb, var(--action-primary) 88%, #000000);
  color: #ffffff;
}
.report-action-arrow { font-size: 0.95em; opacity: 0.85; }
.count, .coverage { display: block; }
.count::before { content: '●'; margin-right: 6px; }
.coverage::before { content: '◑'; margin-right: 6px; color: var(--muted); }
.count.passed::before { color: var(--passed); }
.count.failed::before { color: var(--failed); }
.count.broken::before { color: var(--broken); }
.count.skipped::before { color: var(--skipped); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
details {
  margin: 1rem 0;
  border: 1px solid var(--border-soft);
  border-radius: 10px;
  background: var(--surface);
  overflow: hidden;
}
details > summary {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
}
details > summary::-webkit-details-marker { display: none; }
details > summary::after {
  content: '';
  display: inline-block;
  width: 0.5rem;
  height: 0.5rem;
  margin-inline-end: 0.25rem;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  color: var(--muted);
  transform: rotate(45deg);
  transition: transform 160ms ease, color 160ms ease;
  flex: none;
}
details[open] > summary { border-bottom: 1px solid var(--border-soft); background: var(--surface-alt); }
details > .scroll { margin: 0; }
details[open] > summary::after { transform: rotate(225deg); }
details > summary:hover::after { color: var(--fg); }
details.plain-disclosure { border: 0; border-radius: 0; background: transparent; overflow: visible; }
details.plain-disclosure > summary { padding: 0 0 0.45rem; border-bottom: 1px solid var(--border-soft); font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 1.05rem; }
details.plain-disclosure[open] > summary { background: transparent; }
details.plain-disclosure > .scroll { margin: 1rem 0 1.5rem; }
pre {
  margin: 0;
  padding: 1rem 1.15rem;
  overflow-x: auto;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.82rem;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: var(--surface);
}
main > pre { border: 1px solid var(--border-soft); border-radius: 10px; margin: 1rem 0; }
hr { border: 0; border-top: 1px solid var(--border-soft); margin: 3.5rem 0 1rem; }
footer p { flex: 1; min-width: 0; container-type: inline-size; }
footer p { margin: 0; font-size: 0.84rem; color: var(--muted); }
.footer-brand, .footer-sign { white-space: nowrap; }
@container (max-width: 44ch) {
  .footer-sep { display: none; }
  .footer-sign { display: block; }
}
@container (max-width: 28ch) {
  .footer-brand, .footer-sign { white-space: normal; }
}
`;

const page = (title: string, body: string, footer: string, style: string, head = ''): string =>
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<style>${hoverOnly(`${style}${REPORT_FOOTER_STYLE}`)}</style>${head}
</head>
<body>
<main>
${body}
<hr>
<footer><p>${footer}</p>${REPORT_GITHUB_LINK}</footer>
</main>
</body>
</html>
`;

/** A date as a listing writes it: `2026-11-19 06:12 UTC`. */

/** Allows only `http(s)://` URLs or safe relative paths (rejecting protocol-relative `//`, `/\`, `\\`, and schemes like `javascript:`). */
export function safeHref(href: string | undefined): string | undefined {
  if (href === undefined) return undefined;

  const trimmed = href.trim();

  if (trimmed === '' || trimmed.startsWith('//') || trimmed.startsWith('/\\') || trimmed.startsWith('\\'))
    return undefined;

  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const slash = trimmed.indexOf('/');
  const colon = trimmed.indexOf(':');

  return colon !== -1 && (slash === -1 || colon < slash) ? undefined : trimmed;
}

const link = (label: string, href: string): string => {
  const safe = safeHref(href);

  return safe === undefined ? escape(label) : `<a href="${escape(safe)}">${escape(label)}</a>`;
};

const DASH = '<span class="muted">-</span>';

/**
 * A family's counts, one kind a line: a dot of its color and its number, the kind's word for screen readers; then,
 * for the CI alone, its coverage, linked to its report, and for the roadmap its completion, in its gauge's color.
 */
function countsCell(
  counts: Counts | undefined,
  coverage: ReportMeta['coverage'],
  completion?: ReportMeta['completion'],
  environments?: number,
): string {
  const lines = KINDS.flatMap((kind) => {
    const n = counts?.[kind] ?? 0;

    return n > 0
      ? [`<span class="count ${kind}" title="${String(n)} ${kind}">${String(n)}<span class="sr"> ${kind}</span></span>`]
      : [];
  });

  const covered =
    coverage === undefined
      ? []
      : [`<span class="coverage">${link(`coverage ${coverage.lines.toFixed(1)}%`, coverage.href)}</span>`];

  const completed =
    completion === undefined
      ? []
      : [
          `<span class="count gauge-${gaugeTone(completion)}" title="${String(completion)}% of the issues closed">${String(completion)}%<span class="sr"> of the issues closed</span></span>`,
        ];

  const suffix = environments === 1 ? '' : 's';
  const label = `${String(environments)} environment${suffix}`;

  const badge = environments
    ? [
        `<span class="environments"><span class="sr">${label}</span><span aria-hidden="true" class="env-long">${label}</span><span aria-hidden="true" class="env-short">${String(environments)} env${suffix}</span></span>`,
      ]
    : [];

  const all = [...lines, ...badge, ...covered, ...completed];

  return all.length === 0 ? DASH : all.join('');
}

/**
 * The index of every published report.
 *
 * @param reports - Each family's metadata (or its name alone, for a family that recorded none).
 * @returns The page `Index of /figatellultimate/`, with one row per family, sorted by name. A row gives its date, its
 *   counts by kind, its coverage last among them (the CI's), its commit, its run's number and its frequency.
 *
 * @example
 * renderIndex([{ family: 'ci', title: 'CI', frequency: 'push', counts: { passed: 8512 } }]);
 */
export function renderIndex(reports: readonly ReportMeta[]): string {
  const icon = (file: string): string =>
    `url("data:image/svg+xml,${encodeURIComponent(readFileSync(new URL(`assets/${file}`, import.meta.url), 'utf8'))}")`;

  const rows = [...reports]
    .sort((a, b) => (a.family < b.family ? -1 : a.family > b.family ? 1 : 0))
    .map(
      (report) => `<tr>
<td><a href="${escape(report.family)}/">${DASHBOARD_FAMILIES.has(report.family) ? KIND_DASHBOARD : KIND_ALLURE}${escape(report.family === 'macos' ? `${report.title}/` : `${report.family}/`)}</a></td>
<td>${escape(runDate(report.published))}</td>
<td>${countsCell(report.counts, report.coverage, report.completion, report.family === 'ci' ? report.environments : undefined)}</td>
<td>${report.commit === undefined ? DASH : link(report.commit.sha, report.commit.url)}</td>
<td>${report.run === undefined ? DASH : link(`#${report.run.number}`, report.run.url)}</td>
<td>${report.frequency === undefined ? DASH : escape(report.frequency)}</td>
</tr>`,
    );

  return page(
    'figatellultimate test reports',
    `<h1>Index of /figatellultimate/</h1>
<p>For a program: <a href="${REPORTS_FILE}">${REPORTS_FILE}</a></p>
<div class="scroll">
<table>
<thead><tr><th>Name</th><th>Last modified</th><th>Results</th><th>Commit</th><th>Run</th><th>Frequency</th></tr></thead>
<tbody>
${rows.join('\n')}
</tbody>
</table>
</div>
${REPORT_MOTION_LINE}`,
    FOOTER_HTML,
    `${INDEX_STYLE}${INDEX_ICONS_STYLE}.kind-allure { background-image: ${icon('allure-logo.svg')}; }\n.kind-dashboard { background-image: ${icon('dashboard-gauge.svg')}; }`,
    `\n<link rel="alternate" type="application/json" href="${REPORTS_FILE}">`,
  );
}

/** Inline Markdown: code spans, images, links and bold, the rest escaped. */
const inline = (text: string): string =>
  text
    .split(/(`[^`]*`|!?\[[^\]]*\]\([^)]+\))/g)
    .map((part) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 1)
        return `<code>${escape(part.slice(1, -1))}</code>`;

      const match = /^(!?)\[([^\]]*)\]\(([^)]+)\)$/.exec(part);

      if (match !== null) {
        const [, image = '', label = '', href = ''] = match;
        const safe = safeHref(href);

        if (safe !== undefined) {
          if (image === '!')
            return `<img class="image-preview" referrerpolicy="no-referrer" src="${escape(safe)}" alt="${escape(label)}" loading="lazy">`;

          return `<a href="${escape(safe)}">${escape(label)}</a>`;
        }
      }

      return escape(part).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    })
    .join('');

/** An image published with the page, alone on its line: a figure, its text as the caption; one alone takes the page's width, several a gallery. */
const IMAGE_LINE = /^!\[([^\]]*)\]\(((?![a-z][a-z\d+.-]*:|\/\/)[^)\s]+)\)$/i;

const figure = (line: string, family: string | undefined): string => {
  const [, label = '', href = ''] = IMAGE_LINE.exec(line) ?? [];
  const safe = safeHref(href);

  if (safe === undefined) return `<p>${escape(line)}</p>`;

  const [name = '', detail] = label.split(/: (.*)/s);
  const caption = `<strong>${escape(name)}</strong>${detail === undefined ? '' : ` <span>${escape(detail)}</span>`}`;
  const interactive = family === 'arch-graphs' && /^files\/[a-z\d-]+\.svg$/.test(safe) ? ' data-interactive-graph' : '';

  return `<figure><a href="${escape(safe)}"${interactive}><img src="${escape(safe)}" alt="${escape(label)}" loading="lazy"></a><figcaption>${caption}</figcaption></figure>`;
};

const cells = (line: string): string[] =>
  line
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

const columnClass = (separator: string): string => {
  const left = separator.startsWith(':');
  const right = separator.endsWith(':');

  if (left && right) return ' class="center"';

  return right ? ' class="num"' : '';
};

function tableHtml(block: readonly string[]): string {
  const [head = '', separator = '', ...body] = block;
  const headings = cells(head);
  const alignments = cells(separator).map(columnClass);
  const imageFiles = headings.includes('Preview') ? ' class="image-files"' : '';

  return `<div class="scroll"><table${imageFiles}><thead><tr>${headings
    .map((cell, column) => `<th${alignments[column] ?? ''}>${inline(cell)}</th>`)
    .join('')}</tr></thead><tbody>${body
    .map(
      (row) =>
        `<tr>${cells(row)
          .map((cell, column) => `<td${alignments[column] ?? ''}>${inline(cell)}</td>`)
          .join('')}</tr>`,
    )
    .join('')}</tbody></table></div>`;
}

/** Renders the table that follows `index`, when the next non-blank line is one, and returns the last line consumed. */
function appendFollowingTable(html: string[], lines: readonly string[], index: number): number {
  let cursor = index + 1;

  while ((lines[cursor] ?? '').trim() === '') cursor++;

  if (!(lines[cursor] ?? '').startsWith('|')) return index;

  const block: string[] = [];

  for (; cursor < lines.length && (lines[cursor] ?? '').startsWith('|'); cursor++) block.push(lines[cursor] ?? '');

  html.push(tableHtml(block));

  return cursor - 1;
}

/** A previous run of the load test, listed below the newest: its folder's name (its run number), date and budgets. */
export interface PreviousRun {
  readonly name: string;
  readonly hasData?: boolean | undefined;
  readonly published?: string | undefined;
  readonly counts?: Counts | undefined;
}

/**
 * The runs to keep, the newest first by run number, and the ones to delete.
 *
 * @param names - The runs' folder names: their run numbers.
 * @param keep - How many to keep.
 * @returns The kept ones, newest first, and the dropped ones.
 *
 * @example
 * keptRuns(['9', '12', '10'], 2); // { kept: ['12', '10'], dropped: ['9'] }
 */
export function keptRuns(names: readonly string[], keep: number): { kept: string[]; dropped: string[] } {
  const sorted = [...names].sort((a, b) => Number(b) - Number(a));

  return { kept: sorted.slice(0, keep), dropped: sorted.slice(keep) };
}

/** The previous runs, as a listing: each linked to its page, dated, with its budgets. */
const previousRuns = (runs: readonly PreviousRun[]): string =>
  runs.length === 0
    ? ''
    : `
<h2>Previous runs</h2>
<div class="scroll">
<table>
<thead><tr><th>Name</th><th>Last modified</th><th>Results</th></tr></thead>
<tbody>
${runs
  .map(
    (run) => `<tr>
<td><a href="runs/${escape(run.name)}/">#${escape(run.name)}/</a></td>
<td>${escape(runDate(run.published))}</td>
<td>${countsCell(run.counts, undefined)}</td>
</tr>`,
  )
  .join('\n')}
</tbody>
</table>
</div>`;

function preformattedText(lines: readonly string[]): string {
  const first = lines.findIndex((line) => line.trim() !== '');

  if (first === -1) return '';

  let end = lines.length;

  while (end > first && (lines[end - 1] ?? '').trim() === '') end--;

  return lines.slice(first, end).map(escape).join('\n');
}

/**
 * A Markdown report as a page of the same look: its headings, lists, tables, code spans and bold, escaped.
 *
 * @param title - The page's title.
 * @param markdown - The report.
 * @param back - The index's URL, linked as the parent directory.
 * @param options - The report family, run number, previous runs and Lighthouse history. Only the newest page lists
 * previous runs and draws the kept history.
 * @returns The page.
 *
 * @example
 * renderMarkdownPage('Load test', '# Load test\n\n- next build: 38 s\n', '../', { run: '17' });
 */
export function renderMarkdownPage(
  title: string,
  markdown: string,
  back: string,
  {
    family,
    run,
    previous = [],
    history = [],
  }: {
    readonly family?: string;
    readonly run?: string;
    readonly previous?: readonly PreviousRun[];
    readonly history?: readonly LighthouseHistoryReport[];
  } = {},
): string {
  const numbered = (text: string): string => (run === undefined || family === 'roadmap' ? text : `#${run} ${text}`);
  const html: string[] = [];
  const lines = markdown.split(/\r?\n/);
  let historyMode: 'desktop' | 'mobile' | undefined;
  let acceptanceOpen = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    const acceptance = family === 'example' && (line === '## Static acceptance' || line === '## Browser acceptance');

    if (line.startsWith('## ')) {
      if (acceptanceOpen) {
        html.push('</details>');
        acceptanceOpen = false;
      }

      if (historyMode !== undefined) html.push(renderLighthouseHistory(history, historyMode));

      historyMode = line === '## Desktop' ? 'desktop' : line === '## Mobile' ? 'mobile' : undefined;
    }

    if (line === '<details>' || line === '</details>') html.push(line);
    else if (/^<summary>([\s\S]*)<\/summary>$/.test(line)) {
      const label = /^<summary>([\s\S]*)<\/summary>$/.exec(line)?.[1] ?? '';

      html.push(`<summary>${escape(label)}</summary>`);
    } else if (/^<details><summary>([\s\S]*)<\/summary>$/.test(line)) {
      const label = /^<details><summary>([\s\S]*)<\/summary>$/.exec(line)?.[1] ?? '';

      html.push(`<details><summary>${escape(label)}</summary>`);
    } else if (/^`{3,}/.test(line)) {
      const fence = /^(`{3,})/.exec(line)?.[1] ?? '```';
      const end = lines.findIndex((candidate, index) => index > i && candidate.trim() === fence);
      const content = preformattedText(lines.slice(i + 1, end === -1 ? lines.length : end));

      html.push(`<pre>${content}</pre>`);
      i = end === -1 ? lines.length - 1 : end;
    } else if (line === '<pre>' || /^<details><summary>([\s\S]*)<\/summary><pre>$/.test(line)) {
      const match = /^<details><summary>([\s\S]*)<\/summary><pre>$/.exec(line);
      const opening = match === null ? '<pre>' : `<details><summary>${escape(match[1] ?? '')}</summary><pre>`;

      const end = lines.findIndex(
        (candidate, index) => index > i && (candidate === '</pre>' || candidate === '</pre></details>'),
      );

      const content = preformattedText(lines.slice(i + 1, end === -1 ? lines.length : end));

      html.push(`${opening}${content}${lines[end] ?? '</pre>'}`);
      i = end === -1 ? lines.length - 1 : end;
    } else if (line.startsWith('# ')) html.push(`<h1>${inline(numbered(line.slice(2)))}</h1>`);
    else if (acceptance) {
      html.push(`<details open><summary>${inline(line.slice(3))}</summary>`);
      acceptanceOpen = true;
    } else if (line.startsWith('## ')) html.push(`<h2>${inline(line.slice(3))}</h2>`);
    else if (isLighthouseImagesHeading(line)) {
      html.push(`<details class="plain-disclosure" open><summary><span>${inline(line.slice(4))}</span></summary>`);
      i = appendFollowingTable(html, lines, i);
      html.push('</details>');
    } else if (line.startsWith('### ')) html.push(`<h3>${inline(line.slice(4))}</h3>`);
    else if (line.startsWith('#### ')) html.push(`<h4>${inline(line.slice(5))}</h4>`);
    else if (line.startsWith('> ')) {
      const quote: string[] = [];

      for (; i < lines.length && (lines[i] ?? '').startsWith('> '); i++) quote.push(inline((lines[i] ?? '').slice(2)));

      i--;
      html.push(`<blockquote class="callout">${quote.join('<br>')}</blockquote>`);
    } else if (line.startsWith('- ')) {
      const rawItems: { readonly text: string; readonly children: string[] }[] = [];

      for (; i < lines.length; i++) {
        const candidate = lines[i] ?? '';

        if (candidate.startsWith('- ')) rawItems.push({ text: candidate.slice(2), children: [] });
        else if (candidate.startsWith('  - ') && rawItems.length > 0)
          rawItems.at(-1)?.children.push(candidate.slice(4));
        else break;
      }

      i--;

      const standaloneLinks = rawItems.map((item) => {
        const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(item.text.trim());
        const safe = match === null ? undefined : safeHref(match[2]);

        return match === null || safe === undefined ? undefined : { label: match[1] ?? '', href: safe };
      });

      if (standaloneLinks.every((item) => item !== undefined)) {
        html.push(
          `<div class="report-actions">${standaloneLinks
            .map(
              (item, index) =>
                `<a class="report-action${index === 0 ? ' report-action-primary' : ''}" href="${escape(item.href)}"><span>${escape(item.label)}</span><span class="report-action-arrow" aria-hidden="true">↗</span></a>`,
            )
            .join('')}</div>`,
        );
      } else {
        html.push(
          `<ul>${rawItems
            .map(
              (item) =>
                `<li>${inline(item.text)}${item.children.length === 0 ? '' : `<ul>${item.children.map((child) => `<li>${inline(child)}</li>`).join('')}</ul>`}</li>`,
            )
            .join('')}</ul>`,
        );
      }
    } else if (line.startsWith('|')) {
      const block: string[] = [];

      for (; i < lines.length && (lines[i] ?? '').startsWith('|'); i++) block.push(lines[i] ?? '');

      i--;
      html.push(tableHtml(block));
    } else if (IMAGE_LINE.test(line)) {
      const figures: string[] = [];

      for (; i < lines.length && IMAGE_LINE.test(lines[i] ?? ''); i++) figures.push(figure(lines[i] ?? '', family));

      i--;
      html.push(`<div class="${figures.length === 1 ? 'plate' : 'gallery'}">${figures.join('')}</div>`);
    } else if (line.trim() !== '') html.push(`<p>${inline(line)}</p>`);
  }

  if (acceptanceOpen) html.push('</details>');

  if (historyMode !== undefined) html.push(renderLighthouseHistory(history, historyMode));

  const viewer = html.some((block) => block.includes('<figure><a'));
  const historyTooltips = html.some((block) => block.includes('class="history-chart"'));

  const hasBenchChart = html.some(
    (block) => block.includes('<th>Step</th>') || />(?:Δ|Delta|Difference|Diff)\b/i.test(block),
  );

  const isRoadmap = family === 'roadmap';

  const safeBack = safeHref(back) ?? '../';

  return page(
    numbered(title),
    `<div class="report-topbar"><p class="parent-link"><a href="${escape(safeBack)}">../</a> <span class="muted">Parent Directory</span></p>${REPORT_THEME_BUTTON}</div>\n${html.join('\n')}${previousRuns(previous)}\n${REPORT_THEME_SCRIPT}\n${REPORT_SHELL_SCRIPT}${viewer ? `\n${IMAGE_VIEWER_HTML}` : ''}${historyTooltips ? `\n${LIGHTHOUSE_HISTORY_TOOLTIPS}` : ''}${isRoadmap ? `\n${ROADMAP_HTML}` : ''}`,
    FOOTER_HTML,
    `${MARKDOWN_REPORT_STYLE}${REPORT_THEME_TOGGLE_STYLE}${REPORT_SHELL_STYLE}${hasBenchChart ? REPORT_CHART_STYLE : ''}${historyTooltips ? LIGHTHOUSE_HISTORY_STYLE : ''}${viewer ? IMAGE_VIEWER_STYLE : ''}${isRoadmap ? ROADMAP_STYLE : ''}`,
  );
}

/**
 * A family's recorded metadata, read back field by field (a file of the site, never trusted as is), or `undefined`
 * when it has no title.
 *
 * @param recorded - The parsed `_history/<family>.json`.
 * @param family - The family it belongs to.
 * @returns The metadata, every field checked.
 */
export function metaOf(recorded: unknown, family: string): ReportMeta | undefined {
  const title = text(field(recorded, 'title'));

  if (title === undefined) return undefined;

  const recordedCounts = field(recorded, 'counts');
  const sha = text(field(field(recorded, 'commit'), 'sha'));
  const commitUrl = safeHref(text(field(field(recorded, 'commit'), 'url')));
  const number = text(field(field(recorded, 'run'), 'number'));
  const runUrl = safeHref(text(field(field(recorded, 'run'), 'url')));
  const lines = field(field(recorded, 'coverage'), 'lines');
  const environments = count(field(recorded, 'environments'));
  const completion = field(recorded, 'completion');
  const coverageHref = safeHref(text(field(field(recorded, 'coverage'), 'href')));

  const counts =
    typeof recordedCounts === 'object' && recordedCounts !== null
      ? nonEmpty(Object.fromEntries(KINDS.map((kind) => [kind, count(field(recordedCounts, kind))])))
      : undefined;

  return {
    family,
    title,
    frequency: text(field(recorded, 'frequency')),
    published: text(field(recorded, 'published')),
    counts,
    ...(family === 'ci' && Number.isSafeInteger(environments) && environments > 0 ? { environments } : {}),
    coverage: typeof lines === 'number' && coverageHref !== undefined ? { lines, href: coverageHref } : undefined,
    completion: typeof completion === 'number' && completion >= 0 && completion <= 100 ? completion : undefined,
    commit: sha === undefined || commitUrl === undefined ? undefined : { sha, url: commitUrl },
    run: number === undefined || runUrl === undefined ? undefined : { number, url: runUrl },
  };
}

/** Ratio of `maxBytes` at which `siteBudget` warns ahead of the hard Pages gate (675 MB for 900 MB). */
export const BUDGET_WARNING_RATIO = 0.75;

/** Size breakdown of an assembled Pages site, used to guard against GitHub Pages' 1 GB limit. */
export interface SiteBudget {
  readonly totalBytes: number;
  readonly totalFiles: number;
  readonly maxBytes: number;
  readonly warnBytes: number;
  readonly warning: boolean;
  readonly exceeded: boolean;
  readonly entries: readonly { readonly name: string; readonly bytes: number; readonly files: number }[];
}

function measureTree(target: string): { bytes: number; files: number } {
  const stats = statSync(target);

  if (stats.isFile()) return { bytes: stats.size, files: 1 };

  if (!stats.isDirectory()) return { bytes: 0, files: 0 };

  let bytes = 0;
  let files = 0;

  for (const entry of readdirSync(target, { withFileTypes: true })) {
    const child = join(target, entry.name);

    if (entry.isDirectory()) {
      const nested = measureTree(child);

      bytes += nested.bytes;
      files += nested.files;
    } else if (entry.isFile()) {
      bytes += statSync(child).size;
      files += 1;
    }
  }

  return { bytes, files };
}

/**
 * Measures every top-level entry of an assembled Pages site against a byte budget.
 *
 * @param site - The assembled `.site` directory.
 * @param maxBytes - Maximum allowed uncompressed size in bytes (default: 900 MB, under GitHub Pages' 1 GB limit).
 * @returns Per-entry and total byte/file counts, plus warning and exceeded flags.
 *
 * @example
 * siteBudget('.site', 900_000_000);
 */
export function siteBudget(site: string, maxBytes = 900_000_000): SiteBudget {
  const warnBytes = Math.floor(maxBytes * BUDGET_WARNING_RATIO);

  if (!existsSync(site))
    return { totalBytes: 0, totalFiles: 0, maxBytes, warnBytes, warning: false, exceeded: false, entries: [] };

  const entries = readdirSync(site)
    .map((name) => ({ name, ...measureTree(join(site, name)) }))
    .sort((a, b) => b.bytes - a.bytes || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  const totalBytes = entries.reduce((sum, entry) => sum + entry.bytes, 0);
  const totalFiles = entries.reduce((sum, entry) => sum + entry.files, 0);

  return {
    totalBytes,
    totalFiles,
    maxBytes,
    warnBytes,
    warning: totalBytes > warnBytes,
    exceeded: totalBytes > maxBytes,
    entries,
  };
}

const formatMegabytes = (bytes: number): string => `${(bytes / 1_000_000).toFixed(1)} MB`;

/**
 * Formats a GitHub Actions warning annotation when a site exceeds its warning threshold, naming the top three
 * contributors.
 *
 * @param report - Budget breakdown produced by `siteBudget`.
 * @returns The `::warning::` annotation line, or `undefined` when within the warning threshold.
 *
 * @example
 * budgetWarning(siteBudget('.site'));
 */
export function budgetWarning(report: SiteBudget): string | undefined {
  if (!report.warning) return undefined;

  const top = report.entries
    .slice(0, 3)
    .map((entry) => `${entry.name}: ${formatMegabytes(entry.bytes)}`)
    .join(', ');

  return `::warning::Assembled Pages site (${formatMegabytes(report.totalBytes)}, ${String(report.totalFiles)} files) exceeds the ${formatMegabytes(report.warnBytes)} warning threshold (75% of ${formatMegabytes(report.maxBytes)} budget). Top contributors: ${top}.`;
}

/** Every family's metadata in a site: its recorded one, else its name alone. */
function siteReports(site: string): ReportMeta[] {
  const history = join(site, '_history');

  if (!existsSync(history)) return [];

  const families = new Set(
    readdirSync(history)
      .filter((name) => name.endsWith('.title') || name.endsWith('.json'))
      .map((name) => name.replace(/\.(title|json)$/, '')),
  );

  return [...families].map((family): ReportMeta => {
    const json = join(history, `${family}.json`);
    const title = join(history, `${family}.title`);
    let recorded: unknown;

    if (existsSync(json)) {
      try {
        recorded = JSON.parse(readFileSync(json, 'utf8'));
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        process.stderr.write(`Skipping corrupt report metadata ${json}: ${message}\n`);
      }
    }

    return (
      metaOf(recorded, family) ?? { family, title: existsSync(title) ? readFileSync(title, 'utf8').trim() : family }
    );
  });
}

function runContext(runs: string, family: string, kept: readonly string[]) {
  const [newest = '', ...older] = kept;

  const readRun = (name: string): ReportMeta | undefined => {
    const recorded = join(runs, name, 'meta.json');

    return existsSync(recorded) ? metaOf(JSON.parse(readFileSync(recorded, 'utf8')), family) : undefined;
  };

  const previous = older.map((name): PreviousRun => {
    const meta = readRun(name);

    return {
      name,
      hasData: existsSync(join(runs, name, DATA_FILE)),
      published: meta?.published,
      counts: meta?.counts,
    };
  });

  const history: readonly LighthouseHistoryReport[] =
    family === 'lighthouse'
      ? kept.map((name) => ({ name, markdown: readFileSync(join(runs, name, 'report.md'), 'utf8') }))
      : [];

  return { newest, previous, history, readRun, latest: newest ? readRun(newest) : undefined };
}

/** A run's Markdown read from its family's root, where its files are not: they stay in the run's own folder. */
function atRoot(markdown: string, run: string, assetsName: string): string {
  return markdown.replaceAll(`](${assetsName}/`, `](runs/${run}/${assetsName}/`);
}

// Pages assembles independently published reports. Refresh their views without touching the recorded measurements.
function refreshDashboard(site: string, { family, run, published }: ReportMeta): void {
  if (!run || !SAFE_RUN.test(run.number)) return;

  if (!['benchmarks', 'arch-graphs', 'scaffolding', 'example', 'load', 'lighthouse', 'packages'].includes(family))
    return;

  const dir = join(site, family);
  const runs = join(dir, 'runs');

  const assetsOnly = ['benchmarks', 'arch-graphs', 'packages'].includes(family);

  const names =
    !assetsOnly && existsSync(runs)
      ? readdirSync(runs).filter((name) => SAFE_RUN.test(name) && existsSync(join(runs, name, 'report.md')))
      : [];

  const { kept } = keptRuns(names, names.length);

  // Graphs and benchmarks keep only their JSON assets. Other dashboards need the matching Markdown run.
  if (!assetsOnly && kept[0] !== run.number) return;

  const { previous, history } = runContext(runs, family, kept);

  const dashboard = buildFamilyDashboard({
    family,
    run: run.number,
    published,
    markdown: kept.length ? atRoot(readFileSync(join(runs, run.number, 'report.md'), 'utf8'), run.number, 'files') : '',
    assetsDir: assetsOnly ? join(dir, 'files') : join(runs, run.number, 'files'),
    previousRuns: previous,
    history,
  });

  if (dashboard === undefined) return;

  // Publish a complete replacement on the same filesystem without writing through an existing link.
  const staging = mkdtempSync(join(dir, '.refresh-'));

  try {
    const page = join(staging, 'index.html');

    const data = join(staging, DATA_FILE);

    writeFileSync(page, dashboard, { flag: 'wx' });
    writeFileSync(data, dashboardData(dashboard), { flag: 'wx' });
    renameSync(data, join(dir, DATA_FILE));
    renameSync(page, join(dir, 'index.html'));
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

/** A report's page: its dashboard with the data beside it, or its Markdown rendered when it has none. */
function writePage(dir: string, dashboard: string | undefined, fallback: string): void {
  const data = join(dir, DATA_FILE);

  writeFileSync(join(dir, 'index.html'), dashboard ?? fallback);

  if (dashboard === undefined) rmSync(data, { force: true });
  else writeFileSync(data, dashboardData(dashboard));
}

/** What the site publishes, for a program: every report, its page, and its data when it has a `data.json`. */
function reportsList(site: string, reports: readonly ReportMeta[]): string {
  const known = new Map(reports.map((report) => [report.family, report]));

  const list = [...new Set([...known.keys(), ...DASHBOARD_FAMILIES])].sort().map((family) => ({
    ...(known.get(family) ?? { family }),
    page: `${family}/`,
    // A tool's dashboard lists its runs, each with its data, in a file of its own.
    data: [DATA_FILE, REPORTS_FILE].map((file) => `${family}/${file}`).find((file) => existsSync(join(site, file))),
  }));

  return `${JSON.stringify({ reports: list }, null, 2)}\n`;
}

/** A page for each dashboard the site has none of, never over a published one. */
function fillMissingDashboards(site: string): void {
  for (const [family, workflow] of Object.entries({ ...DASHBOARD_WORKFLOWS, ...TOOL_DASHBOARDS })) {
    const page = join(site, family, 'index.html');

    if (existsSync(page)) continue;

    mkdirSync(join(site, family), { recursive: true });
    writePage(join(site, family), missingDashboard(family, workflow), '');
  }
}

if (import.meta.main) {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      family: { type: 'string' },
      title: { type: 'string' },
      frequency: { type: 'string' },
      site: { type: 'string' },
      report: { type: 'string' },
      markdown: { type: 'string' },
      coverage: { type: 'string' },
      dir: { type: 'string' },
      keep: { type: 'string' },
      assets: { type: 'string' },
      'assets-name': { type: 'string' },
      counts: { type: 'string' },
      'max-bytes': { type: 'string' },
    },
  });

  const now = new Date();

  switch (positionals[0]) {
    case 'meta': {
      const { family = '', title = '', frequency, site = '.' } = values;
      const summaryPath = values.report === undefined ? undefined : join(values.report, 'summary.json');

      const summary: unknown =
        summaryPath !== undefined && existsSync(summaryPath)
          ? JSON.parse(readFileSync(summaryPath, 'utf8'))
          : undefined;

      const coverage = values.coverage;

      const meta = allureMeta({
        family,
        title,
        frequency,
        summary,
        ...(coverage !== undefined && existsSync(coverage)
          ? { coverage: JSON.parse(readFileSync(coverage, 'utf8')), coverageHref: `${family}/coverage/` }
          : {}),
        env: process.env,
        now,
      });

      // Allure lists every configured runner, even on a reduced matrix.
      const environments = new Set<string>();

      if (family === 'ci' && values.report !== undefined && existsSync(values.report)) {
        const resultsPath = join(values.report, 'test-results.json');
        const detailDir = join(values.report, 'data', 'test-results');

        const testResults: unknown = existsSync(resultsPath)
          ? JSON.parse(readFileSync(resultsPath, 'utf8'))
          : undefined;

        const results = field(testResults, 'byId');

        if (typeof results === 'object' && results !== null) {
          for (const result of Object.values(results)) {
            const id = text(field(result, 'environment'))?.trim();

            if (id && id !== 'default') environments.add(id);
          }
        }

        const readDetail = (id: string): unknown => {
          if (!/^[a-zA-Z0-9_-]+$/.test(id)) return undefined;

          const detailPath = join(detailDir, `${id}.json`);

          if (!existsSync(detailPath)) return undefined;

          try {
            return JSON.parse(readFileSync(detailPath, 'utf8'));
          } catch {
            return undefined;
          }
        };

        const digest = buildCiDigest({ meta, summary, testResults, readDetail });

        writeFileSync(join(values.report, DIGEST_FILE), `${serializeDigest(digest)}\n`);
      }

      writeMetadata(site, environments.size ? { ...meta, environments: environments.size } : meta);
      break;
    }

    case 'merge-counts': {
      const root = values.dir ?? '.';
      const totals: Record<string, number> = {};

      for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile() || entry.name !== 'results.json') continue;

        const counts = reportCounts(JSON.parse(readFileSync(join(entry.parentPath, entry.name), 'utf8')));

        for (const kind of KINDS) totals[kind] = (totals[kind] ?? 0) + (counts[kind] ?? 0);
      }

      process.stdout.write(`${JSON.stringify(nonEmpty(totals))}\n`);
      break;
    }

    case 'index': {
      const site = values.site ?? '.';

      const reports = siteReports(site);

      for (const report of reports) {
        try {
          refreshDashboard(site, report);
        } catch (error) {
          process.stderr.write(`Skipping dashboard refresh for ${report.family}: ${String(error)}\n`);
        }
      }

      fillMissingDashboards(site);
      writeFileSync(join(site, 'index.html'), renderIndex(reports));
      writeFileSync(join(site, REPORTS_FILE), reportsList(site, reports));

      const rawMaxBytes = Number(process.env['PAGES_MAX_BYTES'] ?? '900000000');
      const maxBytes = Number.isFinite(rawMaxBytes) && rawMaxBytes > 0 ? rawMaxBytes : 900_000_000;

      const digestIndex = buildReportsDigest({
        reports,
        now,
        devHead: process.env['GITHUB_SHA'] ?? null,
        site,
        growthSignals: collectGrowthSignals(site, siteBudget(site, maxBytes)),
      });

      writeFileSync(join(site, REPORTS_DIGEST_FILE), `${serializeDigest(digestIndex)}\n`);
      copyFileSync(new URL('assets/reports-tile.avif', import.meta.url), join(site, 'reports-tile.avif'));
      break;
    }

    case 'budget': {
      const site = values.site ?? '.';
      const maxBytes = Number(values['max-bytes'] ?? '900000000');

      if (!Number.isFinite(maxBytes) || maxBytes <= 0) throw new Error('Invalid --max-bytes value');

      const report = siteBudget(site, maxBytes);
      const warning = budgetWarning(report);

      process.stdout.write('Assembled Pages site budget:\n');

      for (const entry of report.entries) {
        process.stdout.write(`  ${entry.name}: ${formatMegabytes(entry.bytes)} (${String(entry.files)} files)\n`);
      }

      process.stdout.write(
        `  Total: ${formatMegabytes(report.totalBytes)} (${String(report.totalFiles)} files) / ${formatMegabytes(report.maxBytes)} budget\n`,
      );

      if (warning !== undefined) process.stderr.write(`${warning}\n`);

      if (report.exceeded) {
        process.stderr.write(
          `::error::Assembled Pages site (${formatMegabytes(report.totalBytes)}, ${String(report.totalFiles)} files) exceeds the ${formatMegabytes(report.maxBytes)} budget (GitHub Pages limit is 1 GB).\n`,
        );
        process.exitCode = 1;
      }

      break;
    }

    case 'page': {
      // This run's report, page and budgets under `runs/<run number>/`, the oldest runs deleted, then the newest run
      // at the root with the previous ones listed.
      const dir = resolve(values.dir ?? '.');

      // It is emptied below: a folder that holds the one the command runs from would take the repository with it.
      if (`${process.cwd()}${sep}`.startsWith(dir.endsWith(sep) ? dir : `${dir}${sep}`))
        throw new Error('page needs --dir: a folder of its own, which it empties.');

      const title = values.title ?? '';
      const family = assertFamily(values.family ?? 'run');
      const markdown = readFileSync(values.markdown ?? '', 'utf8');
      const runs = join(dir, 'runs');
      const run = process.env['GITHUB_RUN_NUMBER'] ?? '0';

      if (!SAFE_RUN.test(run)) throw new Error(`Invalid GITHUB_RUN_NUMBER "${run}": expected digits only.`);

      const own = join(runs, run);
      const assets = values.assets;
      const assetsName = values['assets-name'] ?? 'files';

      const counts =
        values.counts === undefined ? undefined : reportCounts(JSON.parse(readFileSync(values.counts, 'utf8')));

      const keep = Number(values.keep ?? '5');

      if (!Number.isSafeInteger(keep) || keep < 1)
        throw new Error(`Invalid --keep "${String(values.keep)}": expected a positive integer.`);

      const rootAssets = join(dir, assetsName);

      if (keep <= 1) {
        const meta = markdownMeta({
          family,
          title,
          frequency: values.frequency,
          markdown,
          counts,
          env: process.env,
          now,
        });

        const saveGraphs =
          family === 'arch-graphs' && assets !== undefined
            ? graphArchive(
                rootAssets,
                assets,
                meta,
                process.env['GITHUB_SHA'],
                Number(process.env['GRAPH_SNAPSHOT_LIMIT'] ?? '10'),
              )
            : undefined;

        // Keep one set of V8 profiles and a bounded scalar archive for benchmark trends.
        const snapshots =
          family === 'benchmarks' && assets !== undefined && existsSync(assets)
            ? nextBenchmarkHistory(rootAssets, assets, run, now.toISOString())
            : [];

        const weights =
          family === 'packages' && assets !== undefined
            ? nextPackageHistory(rootAssets, assets, run, now.toISOString())
            : [];

        rmSync(dir, { recursive: true, force: true });
        mkdirSync(dir, { recursive: true });

        if (assets !== undefined && existsSync(assets)) cpSync(assets, rootAssets, { recursive: true });

        if (existsSync(rootAssets)) saveGraphs?.(rootAssets);

        if (snapshots.length > 0) writeFileSync(join(rootAssets, 'benchmark-history.json'), JSON.stringify(snapshots));

        if (weights.length > 0) writeFileSync(join(rootAssets, 'package-history.json'), JSON.stringify(weights));

        const dashboardHtml = buildFamilyDashboard({
          family,
          markdown,
          run,
          published: meta.published,
          assetsDir: existsSync(rootAssets) ? rootAssets : undefined,
        });

        rmSync(join(dir, 'markdown.html'), { force: true });
        writePage(dir, dashboardHtml, renderMarkdownPage(title, markdown, '../', { family, run }));

        if (family === 'gitflow') {
          const factsPath = join(rootAssets, 'gitflow.json');
          const facts: unknown = existsSync(factsPath) ? JSON.parse(readFileSync(factsPath, 'utf8')) : undefined;
          const digest = buildGitflowDigest({ meta, facts });

          writeFileSync(join(dir, DIGEST_FILE), `${serializeDigest(digest)}\n`);
        }

        if (values.site !== undefined)
          writeMetadata(values.site, { ...meta, family, title, frequency: meta.frequency ?? values.frequency });

        break;
      }

      rmSync(own, { recursive: true, force: true });
      mkdirSync(own, { recursive: true });
      writeFileSync(join(own, 'report.md'), markdown);
      writeFileSync(
        join(own, 'meta.json'),
        `${JSON.stringify(markdownMeta({ family, title, frequency: values.frequency, markdown, counts, env: process.env, now }), null, 2)}\n`,
      );

      if (assets !== undefined && existsSync(assets)) cpSync(assets, join(own, assetsName), { recursive: true });

      const numbered = readdirSync(runs).filter((name) => /^\d+$/.test(name));
      const { kept, dropped } = keptRuns(numbered, keep);

      for (const name of dropped) rmSync(join(runs, name), { recursive: true, force: true });

      const { newest, history, latest, readRun } = runContext(runs, family, kept);

      for (const name of kept) {
        const runDir = join(runs, name);
        const runMdPath = join(runDir, 'report.md');

        if (!existsSync(runMdPath)) continue;

        const runMd = readFileSync(runMdPath, 'utf8');
        const runAssets = join(runDir, assetsName);

        const runDash = buildFamilyDashboard({
          family,
          markdown: runMd,
          run: name,
          backRoot: '../../../',
          latestRun: name === newest ? undefined : newest,
          published: readRun(name)?.published,
          assetsDir: existsSync(runAssets) ? runAssets : undefined,
        });

        rmSync(join(runDir, 'markdown.html'), { force: true });
        writePage(runDir, runDash, renderMarkdownPage(title, runMd, '../../', { family, run: name }));
      }

      // Read once their pages are drawn: which of them have their data is only known then.
      const { previous } = runContext(runs, family, kept);
      const latestAssets = join(runs, newest, assetsName);

      rmSync(rootAssets, { recursive: true, force: true });

      const newestMarkdown = atRoot(readFileSync(join(runs, newest, 'report.md'), 'utf8'), newest, assetsName);

      const dashboardHtml = buildFamilyDashboard({
        family,
        markdown: newestMarkdown,
        run: newest,
        published: latest?.published,
        previousRuns: previous,
        history,
        assetsDir: existsSync(latestAssets) ? latestAssets : undefined,
      });

      rmSync(join(dir, 'markdown.html'), { force: true });
      writePage(
        dir,
        dashboardHtml,
        renderMarkdownPage(title, newestMarkdown, '../', { family, run: newest, previous, history }),
      );

      if (family === 'gitflow' && latest !== undefined) {
        const factsPath = join(latestAssets, 'gitflow.json');
        const facts: unknown = existsSync(factsPath) ? JSON.parse(readFileSync(factsPath, 'utf8')) : undefined;
        const digest = buildGitflowDigest({ meta: latest, facts });

        writeFileSync(join(dir, DIGEST_FILE), `${serializeDigest(digest)}\n`);
      }

      if (values.site !== undefined && latest !== undefined)
        writeMetadata(values.site, { ...latest, family, title, frequency: latest.frequency ?? values.frequency });

      break;
    }

    default:
      process.stderr.write('usage: node tooling/reports-index.ts meta|index|budget|page|merge-counts [options]\n');
      process.exitCode = 2;
  }
}
