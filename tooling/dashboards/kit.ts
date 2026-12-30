/**
 * Unified mobile-first, zero-dependency dashboard shell and modular client runtime (`DashRuntime`) for all custom
 * report dashboards.
 *
 * Visual direction (`unslop` × `figatellultimate` Scandola editorial palette, mobile-first):
 *     - Grounded in `@figatellultimate/themes/palette-scandola.css`: warm stone paper (`#f7f7f6`) and near-black ink
 *       (`#141312`) with Corsican terracotta (`#b33814`) in light mode; warm charcoal (`#131110`) and parchment
 *       (`#f3ede4`) with apricot (`#f08c54`) in dark mode — synced via `localStorage['fig-report-theme']`.
 *     - Mobile-first progressive layout (a phone's, then a layout change at `640px`, `760px` and `1024px`),
 *       comfortable 42–46px touch targets, generous breathing room, and readable 15–16px body / 13.5–14px data
 *       typography on phone and desktop.
 *     - Sizes are fluid: a margin or a padding is a `fluid(min, max)`, one `clamp()` between a phone and a wide screen,
 *       never a value per breakpoint, which jumps at each (from 639 to 640px a card lost 44px of width, and its
 *       controls their line). A media query changes the layout only. After fluid-tailwind (MIT), without its Tailwind
 *       plugin.
 *     - Shared DOM, SVG, tooltip, sortable-header, ring, stacked bar, polyline, and clipboard helpers live once in
 *       `createDashRuntime` so individual tab functions stay compact, duplication-free, and under Qlty's ceiling.
 *
 * Written for every screen: no em dash and no middle dot on a page (the producers write colons, commas, `n/a`, and a
 * change of their text means resetting the report branches, never parsing the old format); legends drawn by
 * `rt.legend`, a mark in its color beside each meaning; hover styles moved under a fine pointer by `hoverOnly`; the
 * search hint inside the input it describes, never between two controls.
 *
 * A sorted column is said, not only drawn (WCAG 2.2, 4.1.2 and 4.1.3): `aria-sort` on its header; the order and what
 * the button does next in its description; the new order in a status, which VoiceOver on macOS needs. Rejected: the
 * order in the button's name, read again with every cell of the column.
 *
 * The data a page embeds is also its `data.json`, linked by the page: an agent or a script reads the figures without
 * parsing HTML. Rejected: one more file written by each producer, which could say something else than the page.
 *
 * Invariants, checked by `tooling/__tests__/dashboards.test.ts`:
 *     - Every dashboard links its `data.json`, which holds what the page draws.
 *     - The page of an older run leads to the latest one; the latest run's own page, whatever its address, does not.
 *     - No rendered dashboard holds an em dash, a middle dot, or a `:hover` rule outside the fine-pointer media query.
 *     - The page's, the cards' and the figures' paddings are fluid: no breakpoint gives them a fixed one.
 *     - A sortable header says its order and the next one, and a sort keeps the focus on its button.
 *     - `hoverOnly` keeps every rule, in its order: a hover rule never moves past a state rule it used to precede.
 */

import { REPORT_FOOTER_STYLE, REPORT_GITHUB_LINK } from './footer.ts';

interface DashboardTab {
  readonly id: string;
  readonly label: string;
  readonly badge?: string | undefined;
}

export interface DashboardKpi {
  readonly tab?: string | undefined;
  /** Element ID inside `tab` holding this figure. Omit when the figure has no block of its own. */
  readonly target?: string | undefined;
  /** Human-readable name of the target block, announced in the card's accessible name. */
  readonly targetLabel?: string | undefined;
  readonly label: string;
  readonly value: string;
  readonly sub?: string | undefined;
  readonly tone?: 'neutral' | 'ok' | 'warn' | 'bad' | 'accent' | undefined;
}

interface PreviousRunLink {
  readonly name: string;
  /** Whether its page has its data beside it: a run drawn from its Markdown has none. */
  readonly hasData?: boolean | undefined;
  readonly published?: string | undefined;
}

interface SortableColumn {
  readonly label: string;
  /** What an acronym stands for (`LCP`), said after it by a screen reader. */
  readonly full?: string | undefined;
  readonly key?: string | undefined;
  readonly num?: boolean | undefined;
}

/** Shared browser runtime passed to each modular tab mount function. */
export interface DashRuntime {
  readonly f: (obj: unknown, key: string) => unknown;
  readonly s: (val: unknown, fallback?: string) => string;
  readonly n: (val: unknown, fallback?: number) => number;
  readonly b: (val: unknown) => boolean;
  readonly arr: (val: unknown) => readonly unknown[];
  readonly el: <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => HTMLElementTagNameMap[K];
  readonly svg: (tag: string, attrs: Readonly<Record<string, string>>) => SVGElement;
  readonly mobile: MediaQueryList;
  readonly labeled: (input: HTMLSelectElement, name: string) => HTMLLabelElement;
  readonly search: (label: string) => HTMLInputElement;
  readonly tip: (ev: MouseEvent, text: string) => void;
  readonly hideTip: () => void;
  readonly exportSvg: (node: SVGElement, filename: string) => void;
  readonly copyBtn: (label: string, getText: () => string) => HTMLButtonElement;
  /**
   * A chart's legend: each item's mark drawn in its color beside its meaning, chips in a row on a desktop, one per
   * line on a phone. `shape` is the mark: a square (default), a dot, a line or a dashed line.
   */
  readonly legend: (
    items: readonly {
      readonly color: string;
      readonly label: string;
      readonly shape?: 'square' | 'dot' | 'line' | 'dash';
    }[],
  ) => HTMLElement;
  readonly barRow: (label: string, pct: number, valueText: string, tone?: string, markerPct?: number) => HTMLElement;
  readonly ring: (label: string, pct: number, size?: number, suffix?: string) => HTMLElement;
  readonly arrowDefs: (svg: SVGElement, prefix: string) => void;
  /**
   * The head of a table sorted by its columns, built once: it keeps the order and calls `onSort` with the new one, and
   * the caller redraws the rows only, so the focus stays on the button. Numbers start from the highest, text from A.
   */
  readonly sortableHead: (
    cols: readonly SortableColumn[],
    start: { readonly key: string; readonly asc: boolean },
    onSort: (key: string, asc: boolean) => void,
  ) => HTMLTableSectionElement;
  readonly plotSeries: (
    node: SVGElement,
    pts: readonly (readonly [number, number])[],
    color: string,
    onTip: (idx: number) => string,
  ) => void;
}

type ClientMountFn = (rt: DashRuntime, data: unknown) => void;

/** The run a dashboard shows, and its place among the published ones. */
export interface DashboardRun {
  readonly run?: string | undefined;
  readonly backRoot?: string | undefined;
  readonly previousRuns?: readonly PreviousRunLink[] | undefined;
  /** The newest run's number, given to the page of an older one only: it then says so, and leads there. */
  readonly latestRun?: string | undefined;
  /** When the run was published, in ISO 8601. */
  readonly published?: string | undefined;
}

/**
 * What a dashboard hands to its page of the run it shows. Each one listed these fields by hand, and a new one reached
 * the page of those that thought of it alone.
 *
 * @param options - The dashboard's options.
 * @returns Its run, nothing else of them.
 *
 * @example
 * renderDashboardPage({ family: 'load', ...runOf(options), … });
 */
export function runOf({ run, backRoot, previousRuns, latestRun, published }: DashboardRun): DashboardRun {
  return { run, backRoot, previousRuns, latestRun, published };
}

export interface DashboardPageOptions extends DashboardRun {
  readonly family: string;
  readonly title: string;
  readonly subtitle: string;
  readonly tabs: readonly DashboardTab[];
  readonly kpis: readonly DashboardKpi[];
  readonly data: unknown;
  readonly clientHelpers?: readonly { readonly toString: () => string }[] | undefined;
  readonly clientFns: readonly ClientMountFn[];
  readonly extraStyle?: string | undefined;
  readonly links?: readonly { readonly label: string; readonly href: string }[] | undefined;
  readonly externalScripts?: readonly { readonly src: string; readonly integrity: string }[] | undefined;
  /** What the page says instead of its figures and tabs when it has no report: plain text, then where to go. */
  readonly notice?:
    | {
        readonly heading: string;
        readonly text: string;
        readonly action: { readonly label: string; readonly href: string };
        readonly command: string;
      }
    | undefined;
}

/**
 * A count and its noun, `1 cycle` or `3 cycles`. A dashboard whose page needs it too lists it in its `clientHelpers`.
 *
 * @param count - How many.
 * @param noun - The noun of one; an `s` is added for any other count.
 * @returns The text.
 *
 * @example
 * counted(1, 'cycle'); // '1 cycle'
 */
export function counted(count: number, noun: string): string {
  return `${String(count)} ${noun}${count === 1 ? '' : 's'}`;
}

/** Server-side safe JSON property helpers shared across all dashboard modules. */
export const f = (obj: unknown, key: string): unknown =>
  typeof obj === 'object' && obj !== null ? Reflect.get(obj, key) : undefined;

export const num = (val: unknown, fb = 0): number => (typeof val === 'number' && Number.isFinite(val) ? val : fb);
export const str = (val: unknown, fb = ''): string => (typeof val === 'string' ? val : fb);
export const arr = (val: unknown): readonly unknown[] => (Array.isArray(val) ? val : []);

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

/** Safely serializes arbitrary JSON for embedding inside a `<script type="application/json">` tag. */
export const safeJson = (value: unknown): string =>
  JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');

const MOBILE_QUERY = '(max-width:639px), (hover:none), (pointer:coarse)';

/** Where hover styles apply: a mouse or a trackpad, never a touch screen, whose taps would leave them stuck on. */
const POINTER_HOVER = '(hover:hover) and (pointer:fine)';

/**
 * A run's date as the reports show it, minutes and zone: `2026-12-21 02:48 (UTC)`.
 *
 * @param iso - An ISO-8601 timestamp, or `undefined`.
 * @returns The date in UTC, or `-` when it is missing or unreadable.
 * @example
 * runDate('2026-12-21T02:48:31.000Z'); // '2026-12-21 02:48 (UTC)'
 */
export function runDate(iso: string | undefined): string {
  const time = iso === undefined ? Number.NaN : Date.parse(iso);

  if (Number.isNaN(time)) return '-';

  const utc = new Date(time).toISOString();

  return `${utc.slice(0, 10)} ${utc.slice(11, 16)} (UTC)`;
}

/** Splits a CSS selector list on its top-level commas, those inside `:is(…)` or `:not(…)` kept. */
function selectorsOf(prelude: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < prelude.length; i++) {
    const ch = prelude[i];

    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(prelude.slice(start, i).trim());
      start = i + 1;
    }
  }

  parts.push(prelude.slice(start).trim());

  return parts.filter((part) => part !== '');
}

/**
 * A stylesheet whose `:hover` selectors only apply under a fine pointer: each rule naming one is split, its other
 * selectors (`:focus-visible`) kept as they were and its hover selectors wrapped in a media query at the same place,
 * so that no hover style ever shows on a phone and the cascade's order stays the stylesheet's (a selected item keeps
 * its look when hovered). Consecutive hover rules share one media query, to keep the page small.
 *
 * @param stylesheet - A stylesheet; its comments are dropped.
 * @returns The same rules in the same order, every `:hover` selector inside `@media (hover:hover) and (pointer:fine)`.
 */
export function hoverOnly(stylesheet: string): string {
  const css = stylesheet.replaceAll(/\/\*[\s\S]*?\*\//g, '');
  // Hover rules waiting for the next other rule: written before it, in one media query.
  let hovers = '';
  let out = '';
  let i = 0;

  const flush = (): void => {
    if (hovers !== '') out += `@media ${POINTER_HOVER}{${hovers}}`;

    hovers = '';
  };

  while (i < css.length) {
    const open = css.indexOf('{', i);

    if (open === -1) {
      flush();
      out += css.slice(i);
      break;
    }

    let depth = 1;
    let close = open + 1;

    while (close < css.length && depth > 0) {
      if (css[close] === '{') depth++;
      else if (css[close] === '}') depth--;

      close++;
    }

    const prelude = css.slice(i, open);
    const body = css.slice(open + 1, close - 1);
    const lead = /^\s*/.exec(prelude)?.[0] ?? '';
    const selector = prelude.trim();

    if (selector.startsWith('@') || !selector.includes(':hover')) {
      flush();
      out +=
        /^@(?:media|supports|container|layer)\b/.test(selector) && body.includes(':hover')
          ? `${prelude}{${hoverOnly(body)}}`
          : css.slice(i, close);
    } else {
      const all = selectorsOf(selector);
      const rest = all.filter((item) => !item.includes(':hover'));

      if (rest.length > 0) {
        flush();
        out += `${lead}${rest.join(',')}{${body}}`;
      }

      hovers += `${all.filter((item) => item.includes(':hover')).join(',')}{${body.replaceAll(/\s*([:;,])\s*/g, '$1').trim()}}`;
    }

    i = close;
  }

  flush();

  return out;
}

/** The gauges' colors by tone, in each theme: the reports' index shows a gauge's value in the same ones. */
export const GAUGE_COLORS = {
  light: { ok: '#1b6b45', warn: '#864b0f', bad: '#b42318' },
  dark: { ok: '#5bb98b', warn: '#e5a94c', bad: '#f07167' },
} as const;

/**
 * A size that grows with the screen: `min` up to 640px wide, `max` from 1280px, and a straight line between the two.
 *
 * @param min - The size on a phone, in pixels.
 * @param max - The size on a wide screen, in pixels.
 * @returns The CSS `clamp()`.
 * @example
 * fluid(16, 40); // 'clamp(16px, calc(-8px + 3.75vw), 40px)'
 */
export function fluid(min: number, max: number): string {
  const slope = (max - min) / (1280 - 640);
  const start = Number((min - slope * 640).toFixed(3));

  return `clamp(${String(min)}px, calc(${String(start)}px + ${String(Number((slope * 100).toFixed(4)))}vw), ${String(max)}px)`;
}

/** Shared mobile-first CSS design system: Scandola warm stone/terracotta, generous scale, readable type. */
const DASHBOARD_STYLE = `
:root{color-scheme:light dark;--bg:#f7f7f6;--surface:#ffffff;--surface-alt:#ececeb;--fg:#141312;--fg-soft:#3a3835;--muted:#635f5a;--border:#d4d2ce;--border-soft:#e5e3df;--accent:#b33814;--accent-fg:#ffffff;--accent-soft:rgba(179,56,20,.10);--ink-bar:#45423e;--ok:${GAUGE_COLORS.light.ok};--ok-soft:rgba(27,107,69,.11);--warn:${GAUGE_COLORS.light.warn};--warn-soft:rgba(154,91,19,.12);--bad:${GAUGE_COLORS.light.bad};--bad-soft:rgba(180,35,24,.10);--g-core:#141312;--g-runtime:#57534e;--g-kit:#2f6b4f;--g-adapter:#9a5b13;--g-tooling:#b33814;--mono:ui-monospace,'SF Mono',Menlo,Consolas,monospace;--sans:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--r-lg:10px;--r-md:6px;--r-sm:4px;--gutter:16px}
@media(prefers-color-scheme:dark){:root:not([data-theme='light']){--bg:#131110;--surface:#1d1a17;--surface-alt:#26221e;--fg:#f3ede4;--fg-soft:#d5cbbd;--muted:#a69b8c;--border:#38322c;--border-soft:#2a2520;--accent:#f08c54;--accent-fg:#131110;--accent-soft:rgba(240,140,84,.14);--ink-bar:#a39889;--ok:${GAUGE_COLORS.dark.ok};--ok-soft:rgba(91,185,139,.13);--warn:${GAUGE_COLORS.dark.warn};--warn-soft:rgba(229,169,76,.14);--bad:${GAUGE_COLORS.dark.bad};--bad-soft:rgba(240,113,103,.14);--g-core:#f3ede4;--g-runtime:#b2a696;--g-kit:#5bb98b;--g-adapter:#e5a94c;--g-tooling:#f08c54}}
:root[data-theme='dark']{--bg:#131110;--surface:#1d1a17;--surface-alt:#26221e;--fg:#f3ede4;--fg-soft:#d5cbbd;--muted:#a69b8c;--border:#38322c;--border-soft:#2a2520;--accent:#f08c54;--accent-fg:#131110;--accent-soft:rgba(240,140,84,.14);--ink-bar:#a39889;--ok:${GAUGE_COLORS.dark.ok};--ok-soft:rgba(91,185,139,.13);--warn:${GAUGE_COLORS.dark.warn};--warn-soft:rgba(229,169,76,.14);--bad:${GAUGE_COLORS.dark.bad};--bad-soft:rgba(240,113,103,.14);--g-core:#f3ede4;--g-runtime:#b2a696;--g-kit:#5bb98b;--g-adapter:#e5a94c;--g-tooling:#f08c54}
*{box-sizing:border-box}
body{-webkit-text-size-adjust:100%;text-size-adjust:100%;margin:0;background:var(--bg);color:var(--fg);font:400 15px/1.6 var(--sans);-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
button,input,select{font-family:inherit}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.shell{max-width:1440px;margin:0 auto;padding:${fluid(16, 32)} ${fluid(16, 40)} ${fluid(64, 88)}}
.topbar{display:flex;flex-direction:column;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--border-soft);margin-bottom:20px}
.crumbs{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap;font:500 14px var(--mono);color:var(--muted)}
.crumbs>a,.crumbs>span{display:inline-flex;align-items:center;min-height:40px}
.crumbs a{font:inherit;white-space:nowrap;color:var(--fg-soft)}
.crumbs a:hover{color:var(--fg);text-decoration:underline}
.report-field,.select-field{display:grid;gap:4px;min-width:0;max-width:100%;font:500 13px var(--sans);color:var(--fg-soft)}
.select-field{flex:1 1 160px}
.controls:has(>.select-field){align-items:flex-end}
.fam-switch{min-height:40px;padding:0 12px;border-radius:var(--r-md);border:1px solid var(--border-soft);background:var(--surface);color:var(--fg);font:500 14px var(--mono);cursor:pointer}
.fam-switch:hover{border-color:var(--border)}
.run-tag{font:500 13px var(--mono);color:var(--muted);padding-left:4px}
.top-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.pill-link,.theme-btn,.ctl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--surface);color:var(--fg-soft);font:500 13.5px var(--sans);cursor:pointer;white-space:nowrap}
.pill-link:hover,.theme-btn:hover,.ctl-btn:hover{color:var(--fg);border-color:var(--border);background:var(--surface-alt);text-decoration:none}
.ctl-btn:disabled,.ctl-btn[aria-disabled="true"]{opacity:.55;cursor:default}
.ctl-btn[aria-pressed='true']{background:var(--fg);border-color:var(--fg);color:var(--bg)}
.older-run{min-height:44px;color:var(--warn);background:var(--warn-soft);font-size:14px;line-height:1.4}.older-run strong{white-space:nowrap;text-decoration:underline;text-underline-offset:3px}
.older-bar{display:none;padding:11px 16px;border-bottom:1px solid var(--warn);text-align:center}.older-bar:focus-visible{outline-offset:-4px}
.older-line{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;text-align:center;gap:2px 12px;margin-bottom:14px;padding:8px 12px;border:1px solid var(--warn);border-radius:var(--r-md)}
.hero{margin-bottom:20px}
.hero h1{margin:0;font:600 clamp(24px,4vw,34px)/1.18 var(--sans);letter-spacing:-.022em;color:var(--fg)}
.hero-date{margin:6px 0 0;color:var(--muted);font:500 13px/1.5 var(--mono)}
.hero-sub{margin:8px 0 0;color:var(--fg-soft);font-size:15px;line-height:1.55;max-width:82ch;overflow-wrap:anywhere}
.kpi{position:relative;text-align:left;border:0;color:inherit}
a.kpi{cursor:pointer;text-decoration:none}
a.kpi:hover,a.kpi:focus-visible{background:var(--surface-alt);outline-offset:-3px}
a.kpi .kpi-label{display:flex;justify-content:space-between;align-items:flex-start;gap:6px}
.kpi-arrow{font:500 16px/1 var(--sans);color:var(--muted)}
a.kpi:hover .kpi-arrow,a.kpi:focus-visible .kpi-arrow{color:var(--accent)}
.card[id],.empty[id]{scroll-margin-top:68px}
[tabindex='-1']:focus{outline:none}
[tabindex='-1']:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.kpi-value,.kpi-sub{display:block;overflow-wrap:anywhere}
.sortable button{padding:0;background:transparent;color:inherit;font:inherit;border:0;cursor:pointer}
.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:var(--border-soft);border:1px solid var(--border-soft);border-radius:var(--r-lg);margin-bottom:24px;overflow:hidden}
.kpi{padding:${fluid(14, 20)} ${fluid(14, 22)};background:var(--surface);display:flex;flex-direction:column;align-items:stretch}
.kpi:last-child:nth-child(odd){grid-column:1/-1}
.kpi-label{display:block;font:500 13px/1.35 var(--sans);color:var(--muted)}
.kpi-value{margin-top:6px;font:600 clamp(22px,3vw,28px)/1.15 var(--mono);font-variant-numeric:tabular-nums;color:var(--fg)}
.kpi[data-tone='ok'] .kpi-value{color:var(--ok)}.kpi[data-tone='warn'] .kpi-value{color:var(--warn)}.kpi[data-tone='bad'] .kpi-value{color:var(--bad)}.kpi[data-tone='accent'] .kpi-value{color:var(--accent)}
.kpi-sub{margin-top:4px;font:400 13px/1.35 var(--sans);color:var(--muted)}
.tabs-place{display:block;height:0}
.tab-row{display:contents}
.tabs{position:sticky;top:0;z-index:30;display:flex;gap:4px;overflow:visible;background:var(--bg);border-bottom:1px solid var(--border-soft);margin:0 -16px 24px;padding:4px 0 0;border-inline:16px solid var(--bg)}
.tab{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:10px 14px 12px;border:0;border-bottom:2.5px solid transparent;background:transparent;color:var(--muted);font:500 14.5px var(--sans);cursor:pointer;white-space:nowrap}
.tab:focus-visible{outline-offset:-3px}
.tab:hover{color:var(--fg)}
.tab[aria-selected='true']{color:var(--fg);border-bottom-color:var(--accent);font-weight:600}
.tab-badge{font:500 12px var(--mono);color:var(--muted);font-variant-numeric:tabular-nums}
.tab[aria-selected='true'] .tab-badge{color:var(--accent)}
.panel{scroll-margin-top:60px}.panel[hidden]{display:none}
.grid-2{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;margin-bottom:24px}
.card{background:var(--surface);border:1px solid var(--border-soft);border-radius:var(--r-lg);padding:${fluid(16, 28)} ${fluid(16, 32)};margin-bottom:24px;min-width:0}
.notice>*,.card.notice>h2{margin:0 0 16px}.notice>pre{margin:0;padding:12px 14px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--surface-alt);font:13.5px var(--mono);overflow-x:auto}
.card-head{display:flex;flex-direction:column;align-items:stretch;gap:var(--gutter);margin-bottom:var(--gutter)}
.card h2{margin:0;font:600 18px/1.3 var(--sans);color:var(--fg)}
.card-note{margin:6px 0 0;font-size:14px;line-height:1.5;color:var(--muted)}
.legend{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;padding:0;list-style:none}
.legend-item{display:inline-flex;align-items:center;gap:8px;min-height:28px;padding:2px 10px;border:1px solid var(--border-soft);border-radius:999px;font-size:13px;line-height:1.35;color:var(--fg-soft)}
.legend-mark{flex:none;width:12px;height:12px;border-radius:3px;background:var(--mark)}
.legend-mark.dot{border-radius:999px}
.legend-mark.line{height:3px;width:18px;border-radius:2px}
.legend-mark.dash{height:0;width:18px;border-top:2px dashed var(--mark);background:none;border-radius:0}
@media(max-width:639px){.legend{flex-direction:column;align-items:flex-start;gap:6px}}
.controls{display:flex;align-items:center;gap:var(--gutter);flex-wrap:wrap}
.search-field{position:relative;display:inline-flex;align-items:center;min-width:0;flex:1 1 160px;max-width:100%}
.search-field>.search-input{padding-right:40px}
.search-input,.select-input{min-height:40px;padding:0 12px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);color:var(--fg);font:400 14px var(--sans);min-width:0;flex:1 1 160px;max-width:100%}
.search-field>:is(.search-input,.select-input){flex:1 1 auto;min-width:0}
.search-info{position:absolute;right:9px;top:50%;transform:translateY(-50%);display:inline-flex;flex:none;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:1px solid var(--border);border-radius:999px;background:var(--surface);color:var(--muted);font:italic 600 12px/1 Georgia,serif;cursor:help}
.search-info:hover,.search-info:focus-visible{color:var(--fg);border-color:var(--accent)}
.card-head>.search-input,.card-head>.search-field,.card-head>.select-field{flex:none}
:is(h2,h3,h4)+.table-wrap{margin-top:14px}
.table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--border-soft);border-radius:var(--r-md)}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{white-space:nowrap;padding:12px 14px;text-align:left;border-bottom:1px solid var(--border-soft);vertical-align:middle}
th{background:var(--surface-alt);font:600 13px var(--sans);color:var(--muted);white-space:nowrap;user-select:none}
th.num,td.num{text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
th.sortable{cursor:pointer}
th.num{font-family:var(--sans)}
td.addr{min-width:calc(20ch + 28px);max-width:44ch;white-space:normal;overflow-wrap:anywhere}
.spoken{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
th.sortable:hover{color:var(--fg)}
tbody tr:last-child td{border-bottom:0}
tbody tr:hover{background:var(--surface-alt)}
.mono{font-family:var(--mono);font-variant-numeric:tabular-nums}
.muted{color:var(--muted)}
.chip{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:var(--r-sm);font:500 12.5px var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.chip-ok{background:var(--ok-soft);color:var(--ok)}
.chip-warn{background:var(--warn-soft);color:var(--warn)}
.chip-bad{background:var(--bad-soft);color:var(--bad)}
.chip-accent{background:var(--accent-soft);color:var(--accent)}
.chip-neutral{background:var(--surface-alt);color:var(--fg-soft)}
.bar-list{display:grid;gap:14px}
.bar-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 14px;font-size:14px}
.bar-row.interactive{padding:6px 8px;margin:0 -8px;border-radius:var(--r-md)}
.bar-row.interactive:hover{background:var(--surface-alt)}
.bar-label{overflow-wrap:anywhere;font:500 13.5px/1.4 var(--mono);color:var(--fg-soft)}
.bar-row>:is(.bar-track,.stack-track,.gz-track){flex-basis:100%}
.bar-track{order:3;height:10px;border-radius:var(--r-sm);background:var(--surface-alt);overflow:hidden;position:relative}
.bar-fill{display:block;height:100%;border-radius:var(--r-sm);background:var(--ink-bar)}
.bar-fill.accent{background:var(--accent)}.bar-fill.ok{background:var(--ok)}.bar-fill.warn{background:var(--warn)}.bar-fill.bad{background:var(--bad)}
.bar-val{font:600 13.5px var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--fg);text-align:right}
.bar-marker{position:absolute;top:0;bottom:0;width:2px;background:var(--fg);opacity:.65}
.ring-card{display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px 12px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg)}
.ring-label{font:500 13.5px var(--sans);color:var(--muted);text-align:center}
.svg-chart{display:block;width:100%;height:auto}
.chart-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:6px}
.tip{position:fixed;z-index:80;pointer-events:none;max-width:min(360px,calc(100vw - 24px));overflow-wrap:anywhere;padding:10px 14px;border-radius:var(--r-md);background:var(--fg);color:var(--bg);font:500 13px/1.5 var(--mono);white-space:pre-line}
.tip[hidden]{display:none}
.empty{padding:36px 20px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:var(--r-md);font-size:15px}
.runs-list{display:grid;gap:var(--gutter)}
.run-row{display:flex;justify-content:space-between;align-items:center;min-height:46px;padding:10px 16px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);font:500 14px var(--mono);color:var(--fg)}
@media(max-width:639px){.runs-list{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.run-row{flex-direction:column;justify-content:center;gap:2px;padding:12px 18px;text-align:center}.run-row>*{white-space:nowrap}}
.run-row:hover{border-color:var(--border);background:var(--surface-alt);text-decoration:none}
.foot{margin-top:40px;padding-top:20px;border-top:1px solid var(--border-soft);color:var(--muted);font-size:13.5px;flex-wrap:wrap}
.foot-actions{display:flex;align-items:center;gap:12px;margin-left:auto}
@media(max-width:639px){.topbar{flex-flow:row wrap;align-items:center;justify-content:space-between;gap:6px;padding-bottom:10px;margin-bottom:14px}.top-actions{gap:6px}.crumbs{font-size:12px;gap:5px}.fam-switch,.top-actions>*{font-size:12px;padding:0 7px}.run-tag{font-size:12px;padding:0}.hero-sub{font-size:14px}.kpis{margin-bottom:14px}.tabs{margin-bottom:16px}.hero{margin-bottom:16px}.kpi-value{font-size:clamp(18px,5.6vw,22px)}.bar-val{white-space:normal;overflow-wrap:anywhere}}
.topbar{position:relative;padding-right:82px;align-items:flex-start}
.topbar .theme-btn{position:absolute;right:0;bottom:16px}
@media(max-width:639px){.topbar{align-items:flex-end}.topbar .theme-btn{bottom:10px}}
.crumbs{min-height:40px}
.fam-switch{max-width:100%;min-width:0}
@media(forced-colors:none){
  .fam-switch,.select-input{
    -webkit-appearance:none;appearance:none;padding-right:34px;
    background-image:linear-gradient(45deg,transparent 39%,var(--fg-soft) 40% 60%,transparent 61%),linear-gradient(135deg,transparent 39%,var(--fg-soft) 40% 60%,transparent 61%);
    background-size:6px 6px;background-position:right 17px center,right 11px center;background-repeat:no-repeat
  }
}
.controls{max-width:100%;min-width:0}
.controls:has(.more-toggle:not([hidden])){width:100%}
.button-row{display:flex;flex:1 1 auto;align-items:center;gap:inherit;min-width:0;max-width:100%}
.button-row>button,.more-list button{white-space:nowrap;flex:none}
.more-toggle{flex:none;width:40px;min-width:40px;margin-left:auto;padding:0;font-size:21px;align-self:center}
.more-toggle[hidden]{display:none}
.more-list{position:fixed;inset:auto;margin:0;padding:6px;max-width:calc(100vw - 24px);max-height:50dvh;overflow:auto;background:var(--surface);color:var(--fg);border:1px solid var(--border);border-radius:var(--r-md);box-shadow:0 6px 24px #0002}
.more-list:popover-open{display:grid;gap:6px}
.more-list button{justify-content:flex-start}
.tabs>.more-list{max-height:none;overflow:visible}
@media(max-height:500px) and (min-width:540px){.tabs>.more-list:popover-open{grid-template-columns:repeat(2,auto)}}
@media${MOBILE_QUERY}{
.tip,.search-info{display:none}
.topbar{padding-right:46px}
.theme-btn{width:40px;font-size:0;gap:0}
.theme-btn::before{content:'☾';font:22px/1 var(--sans)}
[data-theme='dark'] .theme-btn::before{content:'☀︎'}
}
@media(forced-colors:active){.tabs{border-inline-color:Canvas}.tab[aria-selected='true']{border-bottom-color:Highlight}.ctl-btn[aria-pressed='true']{border:2px solid Highlight}.bar-track{outline:1px solid CanvasText}.bar-fill{background:Highlight;forced-color-adjust:none}}
@media(min-width:640px){.older-bar{display:block}.older-line{display:none}.topbar{flex-direction:row;align-items:flex-end;justify-content:space-between}.tabs{margin:0 0 24px;border-inline:0}.card-head{flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap}.card-head>.controls{justify-content:flex-end}.card-head>.controls:has(>.search-field):has(>.select-field):not(:has(>.button-row,>button)){flex:1 1 560px;max-width:720px;margin-left:auto}.search-field,.select-field{flex:0 1 auto;min-width:170px}.search-field>:is(.search-input,.select-input){min-width:142px}.search-input{flex:0 1 auto;min-width:170px}.card-head>.controls:has(>.search-field):has(>.select-field):not(:has(>.button-row,>button))>:is(.search-field,.select-field){flex:1 1 160px;min-width:0}}
@media(min-width:640px) and (max-width:719px){.card-head>.controls:has(>.search-field):has(>.select-field):not(:has(>.button-row,>button))>.select-field{flex:1 1 auto}.card-head>.controls:has(>.search-field):not(:has(>.button-row,>button))>.select-field>.select-input{field-sizing:content}}
@media(min-width:760px){.kpis{grid-template-columns:repeat(auto-fit,minmax(162px,1fr))}.kpi:last-child:nth-child(odd){grid-column:auto}
  .bar-list{grid-template-columns:minmax(0,38%) minmax(60px,1fr) fit-content(40%);column-gap:16px}
  .bar-list>*{grid-column:1/-1}
  .bar-row{display:grid;grid-template-columns:subgrid;gap:16px}
  .bar-row .bar-val{white-space:normal;overflow-wrap:anywhere}
  .bar-label{white-space:normal}.bar-track{order:0}}
@media(min-width:1024px){body{font-size:16px}.card h2{font-size:19px}.grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:639px),(hover:none),(pointer:coarse){.search-field>.search-input{padding-right:12px}}
@media print{
  :root,:root[data-theme]{color-scheme:light;--bg:white;--surface:white;--surface-alt:#eee;--fg:black;--fg-soft:#222;--muted:#444;--border-soft:#ccc;--accent:#932c10;--ok:#165b37;--warn:#794500;--bad:#991b1b}
  body{print-color-adjust:exact;font-size:11pt}
  .shell{padding:0}.tabs{position:static;margin:0;padding:0}
  .tab[aria-selected='false'],.theme-btn,.top-actions,.controls,.search-field,.search-input,.search-info,.select-field,.select-input,.foot,.tip,.pan-hint,.ctl-btn,.pill-link,.layer-bar{display:none!important}
  .hero-sub{display:none}.kpis{grid-template-columns:repeat(auto-fit,minmax(110px,1fr))}.kpi,.card{padding:10px}
  .kpi-value{font-size:14pt}.grid-2{display:block}
  .table-wrap,.chart-scroll,.svg-canvas,.svg-canvas.compact{overflow:visible;max-height:none}
  table{font-size:9pt;table-layout:fixed}th,td,th.num,td.num{white-space:normal;overflow-wrap:anywhere;padding:4px}
  svg.svg-chart,.chart-scroll svg{min-width:0!important;width:100%!important;height:auto!important}
  tr,.bar-row,.ring-card,.svg-chart{break-inside:avoid}.card-head,h2,h3{break-after:avoid}
}
`;

function createDashRuntime(mobile: MediaQueryList): DashRuntime {
  const tipEl = document.getElementById('dash-tip');
  let sortStatus: HTMLElement | undefined;
  let sortHints = 0;

  const f = (obj: unknown, key: string): unknown =>
    typeof obj === 'object' && obj !== null ? Reflect.get(obj, key) : undefined;

  const s = (val: unknown, fallback = ''): string => (typeof val === 'string' ? val : fallback);
  const n = (val: unknown, fallback = 0): number => (typeof val === 'number' && Number.isFinite(val) ? val : fallback);
  const b = (val: unknown): boolean => val === true;
  const arr = (val: unknown): readonly unknown[] => (Array.isArray(val) ? val : []);

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined && cls.length > 0) node.className = cls;

    // Let keyboard users pan wide data tables and charts with the arrow keys.
    if (cls === 'table-wrap' || cls === 'chart-scroll' || cls === 'svg-canvas') node.tabIndex = 0;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const svg = (tag: string, attrs: Readonly<Record<string, string>>): SVGElement => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);

    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);

    return node;
  };

  const labeled = (input: HTMLSelectElement, name: string): HTMLLabelElement => {
    const label = el('label', 'select-field', name);

    label.append(input);

    return label;
  };

  const search = (label: string): HTMLInputElement => {
    const input = el('input', 'search-input');

    input.type = 'search';
    input.setAttribute('aria-label', label);
    input.placeholder = `${label}...`;

    return input;
  };

  const tip = (ev: MouseEvent, text: string): void => {
    if (tipEl === null || mobile.matches) return;

    tipEl.textContent = text;
    tipEl.hidden = false;
    const width = tipEl.offsetWidth || 220;
    const height = tipEl.offsetHeight || 48;
    const x = Math.min(window.innerWidth - width - 12, Math.max(12, ev.clientX + 14));
    const above = ev.clientY - height - 18;
    const y = above >= 12 ? above : Math.min(window.innerHeight - height - 12, ev.clientY + 20);

    tipEl.style.left = `${String(x)}px`;
    tipEl.style.top = `${String(Math.max(12, y))}px`;
  };

  const hideTip = (): void => {
    if (tipEl !== null) tipEl.hidden = true;
  };

  const exportSvg = (node: SVGElement, filename: string): void => {
    const clone = node.cloneNode(true);

    if (!(clone instanceof SVGElement)) return;

    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const style = getComputedStyle(document.documentElement);

    const vars = [
      '--bg',
      '--surface',
      '--surface-alt',
      '--fg',
      '--fg-soft',
      '--muted',
      '--border',
      '--border-soft',
      '--accent',
      '--accent-fg',
      '--accent-soft',
      '--ink-bar',
      '--ok',
      '--ok-soft',
      '--warn',
      '--warn-soft',
      '--bad',
      '--bad-soft',
      '--g-core',
      '--g-runtime',
      '--g-kit',
      '--g-adapter',
      '--g-tooling',
      '--mono',
    ]
      .map((name) => `${name}:${style.getPropertyValue(name).trim()}`)
      .join(';');

    const styleTag = svg('style', {});

    styleTag.textContent = `:root{${vars}}svg{background:var(--bg);font-family:var(--mono)}`;
    clone.prepend(styleTag);
    const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');

    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    // Some browsers (Safari) read the blob after the click returns: revoking it at once can save nothing.
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  const copyBtn = (label: string, getText: () => string): HTMLButtonElement => {
    const btn = el('button', 'ctl-btn', label);

    btn.type = 'button';
    btn.addEventListener('click', () => {
      void navigator.clipboard.writeText(getText()).then(() => {
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = label;
        }, 1400);
      });
    });

    return btn;
  };

  const legend: DashRuntime['legend'] = (items) => {
    const list = el('ul', 'legend');

    for (const item of items) {
      const entry = el('li', 'legend-item');

      const mark = el(
        'span',
        `legend-mark${item.shape === undefined || item.shape === 'square' ? '' : ` ${item.shape}`}`,
      );

      mark.style.setProperty('--mark', item.color);
      mark.setAttribute('aria-hidden', 'true');
      entry.append(mark, item.label);
      list.append(entry);
    }

    return list;
  };

  const barRow = (label: string, pct: number, valueText: string, tone?: string, markerPct?: number): HTMLElement => {
    const row = el('div', 'bar-row interactive');
    const lbl = el('span', 'bar-label', label);
    const track = el('span', 'bar-track');
    const fill = el('span', tone === undefined || tone.length === 0 ? 'bar-fill' : `bar-fill ${tone}`);

    if (!mobile.matches) lbl.title = label;

    fill.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(1)}%`;
    track.append(fill);

    if (markerPct !== undefined) {
      const m = el('span', 'bar-marker');

      m.style.left = `${Math.min(99, Math.max(1, markerPct)).toFixed(1)}%`;
      track.append(m);
    }

    row.append(lbl, track, el('span', 'bar-val', valueText));

    return row;
  };

  const ring = (label: string, pct: number, size = 96, suffix = ''): HTMLElement => {
    const wrap = el('div', 'ring-card');
    const r = 38;
    const circ = 2 * Math.PI * r;
    const color = `var(--${gaugeTone(pct)})`;
    const sNode = svg('svg', { viewBox: '0 0 96 96', width: String(size), height: String(size) });

    sNode.append(
      svg('circle', {
        cx: '48',
        cy: '48',
        r: String(r),
        fill: 'none',
        stroke: 'var(--surface-alt)',
        'stroke-width': '6',
      }),
      svg('circle', {
        cx: '48',
        cy: '48',
        r: String(r),
        fill: 'none',
        stroke: color,
        'stroke-width': '6',
        'stroke-linecap': 'round',
        'stroke-dasharray': circ.toFixed(1),
        'stroke-dashoffset': (circ * (1 - Math.max(0, Math.min(100, pct)) / 100)).toFixed(1),
        transform: 'rotate(-90 48 48)',
      }),
    );

    const t = svg('text', {
      x: '48',
      y: '55',
      'text-anchor': 'middle',
      fill: 'var(--fg)',
      'font-family': 'var(--mono)',
      'font-size': '20',
      'font-weight': '600',
    });

    t.textContent = `${String(Math.round(pct))}${suffix}`;
    sNode.append(t);
    wrap.append(sNode, el('span', 'ring-label', label));

    return wrap;
  };

  const arrowDefs = (node: SVGElement, prefix: string): void => {
    const defs = svg('defs', {});

    for (const [id, color] of [
      [`${prefix}-muted`, 'var(--border)'],
      [`${prefix}-out`, 'var(--ok)'],
      [`${prefix}-in`, 'var(--warn)'],
      [`${prefix}-path`, 'var(--accent)'],
    ] as const) {
      const m = svg('marker', {
        id,
        viewBox: '0 0 10 10',
        refX: '9',
        refY: '5',
        markerWidth: '6.5',
        markerHeight: '6.5',
        orient: 'auto-start-reverse',
      });

      m.append(svg('path', { d: 'M0,1 L10,5 L0,9 z', fill: color }));
      defs.append(m);
    }

    node.append(defs);
  };

  const sortableHead = (
    cols: readonly SortableColumn[],
    start: { readonly key: string; readonly asc: boolean },
    onSort: (key: string, asc: boolean) => void,
  ): HTMLTableSectionElement => {
    const thead = el('thead');
    const hr = el('tr');
    let { key: sorted, asc } = start;

    const wayOf = (num: boolean, up: boolean): string =>
      num ? `in ${up ? 'ascending' : 'descending'} order` : up ? 'alphabetically' : 'in reverse alphabetical order';

    // In the page before the first sort: a live region added with its text is not read.
    if (sortStatus === undefined) {
      sortStatus = el('p', 'spoken');
      sortStatus.setAttribute('role', 'status');
      document.body.append(sortStatus);
    }

    const status = sortStatus;
    const updates: (() => void)[] = [];

    for (const col of cols) {
      const { key, label } = col;
      const num = col.num === true;
      const th = el('th', `${num ? 'num' : ''}${key !== undefined ? ' sortable' : ''}`.trim(), label);

      th.scope = 'col';
      hr.append(th);

      if (key === undefined) {
        if (col.full !== undefined) th.setAttribute('aria-label', `${label}, ${col.full}`);

        continue;
      }

      const button = el('button', undefined, label);
      const arrow = el('span');
      const hint = el('span');
      // Numbers start from the highest, text from A.
      const nextOf = (): boolean => (sorted === key ? !asc : !num);

      sortHints += 1;
      hint.id = `sort-hint-${String(sortHints)}`;
      hint.hidden = true;
      arrow.setAttribute('aria-hidden', 'true');
      button.type = 'button';
      button.setAttribute('aria-describedby', hint.id);

      // Begins with what is shown, so that a person who speaks to the page can name the button they see.
      if (col.full !== undefined) button.setAttribute('aria-label', `${label}, ${col.full}`);

      button.append(arrow);
      th.replaceChildren(button, hint);

      updates.push(() => {
        const active = sorted === key;

        if (active) th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
        else th.removeAttribute('aria-sort');

        arrow.textContent = active ? (asc ? ' ▲' : ' ▼') : '';
        hint.textContent = `${active ? `Sorted ${wayOf(num, asc)}` : 'Not sorted'}. Activate to sort ${wayOf(num, nextOf())}.`;
      });

      th.addEventListener('click', () => {
        asc = nextOf();
        sorted = key;

        for (const update of updates) update();

        onSort(key, asc);
        status.textContent = `Sorted by ${col.full ?? label}, ${wayOf(num, asc)}.`;
      });
    }

    for (const update of updates) update();

    thead.append(hr);

    return thead;
  };

  const plotSeries = (
    node: SVGElement,
    pts: readonly (readonly [number, number])[],
    color: string,
    onTip: (idx: number) => string,
  ): void => {
    // A missing value breaks the line. Keep isolated observations visible as dots.
    const segment: string[] = [];

    const drawSegment = (): void => {
      if (segment.length >= 2)
        node.append(svg('polyline', { points: segment.join(' '), fill: 'none', stroke: color, 'stroke-width': '2.4' }));

      segment.length = 0;
    };

    for (const [x, y] of pts) {
      if (Number.isFinite(y)) segment.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      else drawSegment();
    }

    drawSegment();
    pts.forEach((p, idx) => {
      if (!Number.isFinite(p[1])) return;

      const dot = svg('circle', {
        cx: p[0].toFixed(1),
        cy: p[1].toFixed(1),
        r: '4.6',
        fill: color,
        stroke: 'var(--surface)',
        'stroke-width': '1.5',
        style: 'cursor:pointer',
      });

      dot.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent) tip(ev, onTip(idx));
      });
      dot.addEventListener('mouseleave', hideTip);
      node.append(dot);
    });
  };

  return {
    f,
    s,
    n,
    b,
    arr,
    el,
    svg,
    mobile,
    labeled,
    search,
    tip,
    hideTip,
    exportSvg,
    copyBtn,
    legend,
    barRow,
    ring,
    arrowDefs,
    sortableHead,
    plotSeries,
  };
}

// Keep the original buttons and handlers when moving them between the row and its popover.
function initDashboardRows(): void {
  for (const group of document.querySelectorAll<HTMLElement>('.tabs,.controls,.layer-bar,.legend-row,.risk-strip')) {
    const buttons = [...group.querySelectorAll<HTMLButtonElement>(':scope > button, :scope > .tab-row > button')];
    const first = buttons[0];

    if (!first || buttons.length < 2) continue;

    if (!('popover' in HTMLElement.prototype)) {
      group.style.flexWrap = 'wrap';
      continue;
    }

    const isTabs = group.classList.contains('tabs');
    const row = isTabs ? group : document.createElement('div');

    if (!isTabs) {
      row.className = 'button-row';
      first.before(row);
      row.append(...buttons);
    }

    const more = document.createElement('button');
    const list = document.createElement('div');

    more.type = 'button';
    more.className = 'ctl-btn more-toggle';
    more.textContent = '+';
    more.setAttribute('aria-label', isTabs ? 'More tabs' : 'More options');
    list.className = 'more-list';
    list.popover = 'auto';
    more.popoverTargetElement = list;
    row.append(more, list);

    // A list of tabs holds tabs alone: the toggle stays beside it, and the tabs that do not fit get a list of theirs.
    const tabRow = group.querySelector(':scope > .tab-row');

    if (isTabs) {
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', 'More tabs');
    }

    const fit = (): void => {
      if (!row.clientWidth) return;

      const focused = document.activeElement;

      if (list.matches(':popover-open')) list.hidePopover();

      // The toggle changes the width of its parent. Always measure the same uncollapsed row first.
      more.hidden = true;

      if (tabRow === null) for (const button of buttons) row.insertBefore(button, more);
      else tabRow.append(...buttons);

      if (row.scrollWidth > row.clientWidth) {
        more.hidden = false;
        const active = buttons.find((b) => b.matches('[aria-selected=true],[aria-pressed=true]'));

        for (const button of [...buttons].reverse()) {
          if (button === active) continue;

          list.prepend(button);

          if (row.scrollWidth <= row.clientWidth) break;
        }

        if (row.scrollWidth > row.clientWidth && active) list.prepend(active);
      }

      if (focused instanceof HTMLButtonElement && buttons.includes(focused))
        (list.contains(focused) ? more : focused).focus({ preventScroll: true });
    };

    list.addEventListener('beforetoggle', (event) => {
      if (event.newState !== 'open') return;

      const rect = more.getBoundingClientRect();
      const right = rect.left > window.innerWidth / 2;

      list.style.left = right ? 'auto' : String(rect.left) + 'px';
      list.style.right = right ? String(window.innerWidth - rect.right) + 'px' : 'auto';
      list.style.maxWidth = String((right ? rect.right : window.innerWidth - rect.left) - 12) + 'px';
      const above = rect.bottom > window.innerHeight / 2;

      list.style.top = above ? 'auto' : String(rect.bottom + 4) + 'px';
      list.style.bottom = above ? String(window.innerHeight - rect.top + 4) + 'px' : 'auto';

      for (const button of buttons) if (list.contains(button)) button.tabIndex = 0;
    });

    if (isTabs)
      list.addEventListener('toggle', () => {
        if (!list.matches(':popover-open')) return;

        const bounds = list.getBoundingClientRect();

        list.style.bottom = 'auto';
        list.style.top = String(Math.max(8, Math.min(bounds.top, window.innerHeight - bounds.height - 8))) + 'px';
      });

    window.addEventListener('dash:tab', () => {
      if (isTabs || row.clientWidth) fit();
    });

    if (!isTabs)
      row.addEventListener('click', (event) => {
        if (event.target !== more) fit();
      });

    fit();
    let lastWidth = row.clientWidth;

    new ResizeObserver(() => {
      if (row.clientWidth === lastWidth) return;

      lastWidth = row.clientWidth;
      requestAnimationFrame(fit);
    }).observe(row);
  }
}

/**
 * The tone of a percentage, shared by the gauges and the reports' index, so that both show one color for one value.
 *
 * @param pct - The percentage, from 0 to 100.
 * @returns The token's name: `ok` from 90, `warn` from 50, `bad` below.
 * @example
 * gaugeTone(72); // 'warn'
 */
export function gaugeTone(pct: number): 'ok' | 'warn' | 'bad' {
  return pct >= 90 ? 'ok' : pct >= 50 ? 'warn' : 'bad';
}

/**
 * Where a tab switch scrolls: back up to where the tab bar sits in the page, when the reader is below it (the bar
 * then stuck to the top of the screen); nowhere when the bar is in its place. Never down.
 *
 * @param scrollY - The page's scroll position, in pixels.
 * @param barTop - Where the tab bar sits in the page when it is not stuck, in pixels from the top.
 * @returns The scroll position to go to, never below `scrollY`; `undefined` to stay.
 * @example
 * tabScrollTarget(2400, 380); // 380: the bar was stuck, the new tab is read from its top
 * tabScrollTarget(120, 380); // undefined: the bar is in its place
 */
export function tabScrollTarget(scrollY: number, barTop: number): number | undefined {
  const target = Math.max(0, Math.round(barTop));

  return target < Math.round(scrollY) ? target : undefined;
}

function initDashboardShell(mobile: MediaQueryList): void {
  const tipEl = document.getElementById('dash-tip');
  const SEARCH_TIP = 'Press / to focus this input field';

  const showSearchTip = (anchor: HTMLElement): void => {
    if (tipEl === null || mobile.matches) return;

    tipEl.textContent = anchor.getAttribute('aria-label');
    tipEl.hidden = false;
    const rect = anchor.getBoundingClientRect();
    const width = tipEl.offsetWidth || 180;
    const height = tipEl.offsetHeight || 36;
    const x = Math.min(window.innerWidth - width - 12, Math.max(12, rect.left + rect.width / 2 - width / 2));
    const above = rect.top - height - 8;
    const y = above >= 12 ? above : Math.min(window.innerHeight - height - 12, rect.bottom + 8);

    tipEl.style.left = `${String(x)}px`;
    tipEl.style.top = `${String(Math.max(12, y))}px`;
  };

  const hideSearchTip = (): void => {
    if (tipEl !== null) tipEl.hidden = true;
  };

  /**
   * Its field is wide enough for the whole placeholder and the hint (the wrapper's ch, at 15px, is wider than the
   * input's, at 14px), never wider than its row. The minimum goes on the field, a width along every axis (a flex
   * basis would set its height in a column), and not on the input, whose percentage would fall back to its default
   * size inside a field sized by its content.
   */
  const sizeField = (input: HTMLInputElement): void => {
    // Named here, where it is sized: a field a tab mounts later is decorated before any other pass.
    input.placeholder = `${input.getAttribute('aria-label') ?? ''}...`;
    const field = input.parentElement;

    if (field?.classList.contains('search-field') === true)
      field.style.minWidth = `min(100%, calc(${String(input.placeholder.length)}ch + ${mobile.matches ? '28px' : '56px'}))`;
  };

  const decorateSearchInputs = (): void => {
    for (const input of document.querySelectorAll<HTMLInputElement>('.search-input')) {
      const parent = input.parentElement;

      if (
        parent === null ||
        parent.classList.contains('search-field') ||
        parent.querySelector(':scope > .search-field')
      )
        continue;

      const wrap = document.createElement('span');

      wrap.className = 'search-field';
      const info = document.createElement('button');

      info.type = 'button';
      info.className = 'search-info';
      info.textContent = 'i';
      info.setAttribute('aria-label', SEARCH_TIP);
      info.addEventListener('mouseenter', () => {
        showSearchTip(info);
      });
      info.addEventListener('focus', () => {
        showSearchTip(info);
      });
      info.addEventListener('mouseleave', hideSearchTip);
      info.addEventListener('blur', hideSearchTip);

      // Inside the input it describes, on its right: never between two controls.
      input.before(wrap);
      wrap.append(input, info);
      sizeField(input);
    }
  };

  const updateInputs = (): void => {
    for (const input of document.querySelectorAll<HTMLInputElement>('.search-input')) {
      sizeField(input);
    }

    for (const node of document.querySelectorAll<HTMLElement>('[title],[data-tooltip]')) {
      if (mobile.matches && node.title) {
        node.dataset['tooltip'] = node.title;
        node.removeAttribute('title');
      } else if (!mobile.matches && node.dataset['tooltip']) node.title = node.dataset['tooltip'];
    }

    if (mobile.matches) hideSearchTip();
  };

  mobile.addEventListener('change', updateInputs);
  const mainEl = document.getElementById('dash-main');

  if (mainEl !== null) {
    new MutationObserver(() => {
      decorateSearchInputs();
    }).observe(mainEl, { childList: true, subtree: true });
  }

  decorateSearchInputs();
  updateInputs();

  const key = 'fig-report-theme';
  const root = document.documentElement;
  const themeBtn = document.querySelector<HTMLButtonElement>('[data-dash-theme]');

  const applyTheme = (mode: 'light' | 'dark'): void => {
    root.setAttribute('data-theme', mode);

    if (themeBtn !== null) {
      themeBtn.textContent = mode === 'dark' ? 'Light' : 'Dark';
      themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }

    window.dispatchEvent(new CustomEvent('dash:theme', { detail: mode }));
  };

  let stored: string | null;

  try {
    stored = window.localStorage.getItem(key);
  } catch {
    stored = null;
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  applyTheme(stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light');

  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

    try {
      window.localStorage.setItem(key, next);
    } catch {
      // Storage may be blocked in strict browsing modes.
    }

    applyTheme(next);
  });

  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];

  let appliedHash = '';

  const setHash = (fragment: string, mode: 'none' | 'replace' | 'push'): void => {
    if (mode === 'none') return;

    appliedHash = fragment;
    const next = `#${fragment}`;

    if (window.location.hash === next) return;

    try {
      if (mode === 'push') window.history.pushState(null, '', next);
      else window.history.replaceState(null, '', next);
    } catch {
      // Ignore history restrictions on file:// URLs.
    }
  };

  // `up`: a switch from the tabs, which goes back up to the tab's top only from below it, never down. `reveal`: a
  // control elsewhere on the page (`dash:goto`), which brings the bar to the top of the screen.
  const activate = (
    id: string,
    focusTab = false,
    scroll: 'none' | 'up' | 'reveal' = 'none',
    historyMode: 'none' | 'replace' | 'push' = 'replace',
  ): void => {
    // Read before the panels change: a shorter tab would already have pulled the page up.
    const fromY = window.scrollY;

    for (const tab of tabs) {
      const selected = tab.dataset['tab'] === id;

      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }

    for (const panel of panels) panel.hidden = panel.id !== `panel-${id}`;

    setHash(id, historyMode);

    window.dispatchEvent(new CustomEvent('dash:tab', { detail: id }));

    // A bar stuck to the top is already in view, so `scrollIntoView` would leave the reader at the old tab's depth:
    // the empty mark written just before the bar never sticks, so it gives the bar's place in the page.
    // Rendered with the HTML, it sits above anything a dashboard inserts before the bar (Example's matrix bar).
    const place = document.querySelector<HTMLElement>('.tabs-place');

    if (scroll !== 'none' && place !== null) {
      const top = place.getBoundingClientRect().top + window.scrollY;
      const target = scroll === 'up' ? tabScrollTarget(fromY, top) : Math.max(0, Math.round(top));

      if (target !== undefined) window.scrollTo({ top: target, behavior: 'instant' });
    }

    if (focusTab) tabs.find((tab) => tab.dataset['tab'] === id)?.focus({ preventScroll: true });
  };

  const jumpToTarget = (tabId: string, targetId: string, historyMode: 'none' | 'replace' | 'push' = 'push'): void => {
    activate(tabId, false, 'none', 'none');
    setHash(targetId, historyMode);

    const target = document.getElementById(targetId);

    if (target === null) return;

    const tabsBar = document.querySelector<HTMLElement>('.tabs');
    const clearance = (tabsBar?.getBoundingClientRect().height ?? 0) + 12;
    const top = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - clearance));

    window.scrollTo({ top, behavior: 'instant' });

    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;

    target.focus({ preventScroll: true });
  };

  for (const kpi of document.querySelectorAll<HTMLAnchorElement>('a.kpi[data-view][data-target]'))
    kpi.addEventListener('click', (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;

      const view = kpi.dataset['view'];
      const target = kpi.dataset['target'];

      if (view === undefined || target === undefined) return;

      event.preventDefault();
      jumpToTarget(view, target, 'push');
    });

  window.addEventListener('dash:goto', (ev) => {
    if (ev instanceof CustomEvent && typeof ev.detail === 'string') activate(ev.detail, false, 'reveal', 'push');
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      const id = tab.dataset['tab'];

      if (id !== undefined) activate(id, false, 'up', 'push');
    });

    tab.addEventListener('keydown', (event) => {
      let target: number | undefined;

      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = tabs.length - 1;

      if (target === undefined) return;

      event.preventDefault();
      const nextId = tabs[target]?.dataset['tab'];

      if (nextId !== undefined) activate(nextId, true, 'up', 'replace');
    });
  });

  const followHash = (fromHistory = false): void => {
    const hash = window.location.hash.slice(1);
    const firstId = tabs[0]?.dataset['tab'];

    if (hash.length > 0 && tabs.some((tab) => tab.dataset['tab'] === hash)) {
      appliedHash = hash;
      activate(hash, false, fromHistory ? 'up' : 'none', 'none');

      return;
    }

    if (hash.length > 0) {
      const target = document.getElementById(hash);
      const panel = target?.closest<HTMLElement>('[role="tabpanel"]');
      const tabId = panel?.id.startsWith('panel-') ? panel.id.slice(6) : undefined;

      if (tabId !== undefined && tabs.some((tab) => tab.dataset['tab'] === tabId)) {
        appliedHash = hash;
        jumpToTarget(tabId, hash, 'none');

        return;
      }
    }

    if (firstId !== undefined) {
      activate(firstId, false, 'none', hash.length === 0 ? 'replace' : 'none');
      appliedHash = window.location.hash.slice(1);
    }
  };

  const onHistoryNav = (): void => {
    if (window.location.hash.slice(1) === appliedHash) return;

    followHash(true);
  };

  followHash(false);
  window.addEventListener('hashchange', onHistoryNav);
  window.addEventListener('popstate', onHistoryNav);
  window.addEventListener('dash:ready', () => {
    const hash = window.location.hash.slice(1);

    if (hash.length > 0 && !tabs.some((tab) => tab.dataset['tab'] === hash)) followHash(false);
  });

  const switcher = document.querySelector<HTMLSelectElement>('[data-dash-switch]');

  switcher?.addEventListener('change', () => {
    const raw = switcher.value;

    if (raw.length === 0) return;

    const target = new URL(raw, window.location.href);

    if (target.origin === window.location.origin) window.location.href = target.href;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hideSearchTip();

      return;
    }

    if (mobile.matches || event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;

    const tag = document.activeElement?.tagName;

    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const search = document.querySelector<HTMLInputElement>('[role="tabpanel"]:not([hidden]) .search-input');

    if (search === null) return;

    event.preventDefault();
    search.focus();
    search.select();
  });
}

const noticeHtml = ({ heading, text, action, command }: NonNullable<DashboardPageOptions['notice']>): string =>
  `<section class="card notice"><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(text)}</p><p><a class="pill-link" href="${escapeHtml(action.href)}">${escapeHtml(action.label)}</a></p><p>Or from a terminal:</p><pre tabindex="0">${escapeHtml(command)}</pre></section>`;

/**
 * The way back to the latest run, on the page of an older one: a bar across the top of a wide screen, a line under the
 * breadcrumb on a phone, where a bar would push the report's name down. Only one of the two is displayed, so a screen
 * reader meets it once.
 */
const olderRunHtml = (place: 'bar' | 'line', { run, latestRun }: DashboardRun): string =>
  run === undefined || latestRun === undefined
    ? ''
    : `<a class="older-run older-${place}" href="../../"><span>This is not the latest run.</span> <strong>Open the latest report<span aria-hidden="true"> →</span></strong></a>`;

/** The file beside each dashboard's page, holding what the page embeds. */
export const DATA_FILE = 'data.json';

const DATA_OPENING = '<script type="application/json" id="dash-data">';

/**
 * What a dashboard embeds, as the text of its `data.json`: read back from the page, so the two cannot differ.
 *
 * @param html - A page of `renderDashboardPage`.
 * @returns The JSON text, ended by a line break.
 * @throws When the page embeds no data: it is not a dashboard.
 *
 * @example
 * writeFileSync('load/data.json', dashboardData(html));
 */
export function dashboardData(html: string): string {
  const embedded = html.split(DATA_OPENING)[1]?.split('</script>')[0];

  if (embedded === undefined) throw new Error('This page is not a dashboard: it embeds no data.');

  return `${JSON.stringify(JSON.parse(embedded))}\n`;
}

/**
 * Renders a complete self-contained mobile-first interactive dashboard HTML document.
 *
 * @param options - Dashboard metadata, tabs, KPIs, embedded JSON data, and modular client mount functions.
 * @returns Complete HTML document string.
 */
export function renderDashboardPage(options: DashboardPageOptions): string {
  const backRoot = options.backRoot ?? '../';
  const prevRuns = options.previousRuns ?? [];

  const allTabs: DashboardTab[] =
    prevRuns.length === 0
      ? [...options.tabs]
      : [...options.tabs, { id: 'runs', label: 'Runs', badge: String(prevRuns.length) }];

  const familyChoices = [
    ['arch-graphs', 'arch-graphs'],
    ['benchmarks', 'benchmarks'],
    ['load', 'load'],
    ['lighthouse', 'lighthouse'],
    ['example', 'example'],
    ['ocarina', 'ocarina'],
    ['gitflow', 'gitflow'],
    ['packages', 'packages'],
    ['roadmap', 'roadmap'],
    ['scaffolding', 'scaffolding'],
  ] as const;

  const switcherOptions = familyChoices
    .map(
      ([fam, label]) =>
        `<option value="${escapeHtml(`${backRoot}${fam}/`)}"${fam === options.family ? ' selected' : ''}>${escapeHtml(label)}</option>`,
    )
    .join('');

  const published = {
    family: options.family,
    title: options.title,
    run: options.run,
    latestRun: options.latestRun,
    published: options.published,
    summary: options.subtitle,
    figures: options.kpis.map(({ label, value, sub }) => ({ label, value, detail: sub })),
    notice: options.notice,
    previousRuns: prevRuns.map(({ hasData, ...run }) => ({
      ...run,
      data: hasData === true ? `runs/${run.name}/${DATA_FILE}` : undefined,
    })),
    data: options.data,
  };

  const navLinks = [{ label: 'Raw JSON', href: DATA_FILE }, ...(options.links ?? [])]
    .map((item) => `<a class="pill-link" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`)
    .join('');

  const kpiHtml = options.kpis
    .map((kpi) => {
      const targetTab = kpi.target === undefined ? undefined : allTabs.find((tab) => tab.id === kpi.tab);
      const tone = escapeHtml(kpi.tone ?? 'neutral');
      const arrow = targetTab === undefined ? '' : '<span aria-hidden="true" class="kpi-arrow">↓</span>';
      const destination = targetTab === undefined ? '' : (kpi.targetLabel ?? targetTab.label);
      const srDest = targetTab === undefined ? '' : `<span class="spoken">, go to ${escapeHtml(destination)}</span>`;
      const content = `<span class="kpi-label">${escapeHtml(kpi.label)}${arrow}</span><span class="kpi-value">${escapeHtml(kpi.value)}</span>${kpi.sub === undefined ? '' : `<span class="kpi-sub">${escapeHtml(kpi.sub)}</span>`}${srDest}`;

      return targetTab === undefined || kpi.target === undefined
        ? `<div class="kpi" data-tone="${tone}">${content}</div>`
        : `<a class="kpi" href="#${escapeHtml(kpi.target)}" data-tone="${tone}" data-view="${escapeHtml(targetTab.id)}" data-target="${escapeHtml(kpi.target)}">${content}</a>`;
    })
    .join('');

  const tabButtons = allTabs
    .map(
      (tab, index) =>
        `<button type="button" role="tab" id="tab-${escapeHtml(tab.id)}" data-tab="${escapeHtml(tab.id)}" aria-selected="${String(index === 0)}" aria-controls="panel-${escapeHtml(tab.id)}" tabindex="${index === 0 ? '0' : '-1'}" class="tab">${escapeHtml(tab.label)}${tab.badge === undefined ? '' : `<span class="tab-badge">${escapeHtml(tab.badge)}</span>`}</button>`,
    )
    .join('');

  const runsContent =
    prevRuns.length === 0
      ? ''
      : `<section class="card"><div class="card-head"><h2>Previous runs</h2></div><div class="runs-list">${prevRuns
          .map(
            (r) =>
              `<a class="run-row" href="runs/${escapeHtml(r.name)}/"><span>#${escapeHtml(r.name)}</span><span class="muted">${escapeHtml(runDate(r.published))}</span></a>`,
          )
          .join('')}</div></section>`;

  const tabPanels = allTabs
    .map(
      (tab, index) =>
        `<section role="tabpanel" id="panel-${escapeHtml(tab.id)}" aria-labelledby="tab-${escapeHtml(tab.id)}" class="panel"${index === 0 ? '' : ' hidden'}>${tab.id === 'runs' ? runsContent : ''}</section>`,
    )
    .join('');

  const externalScriptTags = (options.externalScripts ?? [])
    .map(
      (sc) =>
        `<script defer src="${escapeHtml(sc.src)}" integrity="${escapeHtml(sc.integrity)}" crossorigin="anonymous"></script>`,
    )
    .join('\n');

  // The parser can paint empty panels while the embedded data is still arriving. Keep layout measurable during
  // mounting, then reveal at interactive, before deferred scripts (Mermaid) and even if mounting threw.
  const firstPaint =
    options.notice === undefined
      ? `<script>
document.body.style.visibility = 'hidden';
document.addEventListener('readystatechange', () => document.body.style.removeProperty('visibility'), { once: true });
</script>`
      : '';

  const helpersCode = (options.clientHelpers ?? []).map((fn) => fn.toString()).join('\n');
  const appBoot = `(()=>{${gaugeTone.toString()}const __rt=(${createDashRuntime.toString()})(matchMedia('${MOBILE_QUERY}'));const __el=document.getElementById('dash-data');if(!__el)return;const __data=JSON.parse(__el.textContent||'{}').data;${helpersCode}[${options.clientFns.map((fn) => fn.toString()).join(',')}].forEach((fn)=>fn(__rt,__data));})();`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(options.run === undefined ? options.title : `#${options.run} ${options.title}`)}</title>
<link rel="alternate" type="application/json" href="${DATA_FILE}">
<style>${hoverOnly(`${REPORT_FOOTER_STYLE}${DASHBOARD_STYLE}${options.extraStyle ?? ''}`)}</style>
${externalScriptTags}
</head>
<body>
${firstPaint}
${olderRunHtml('bar', options)}
<div class="shell">
  <header class="topbar">
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="${escapeHtml(backRoot)}">All reports</a>
      <span aria-hidden="true">/</span>
      <label class="report-field">Switch report<select class="fam-switch" data-dash-switch>${switcherOptions}</select></label>
      ${options.run === undefined ? '' : `<span class="run-tag">#${escapeHtml(options.run)}</span>`}
    </nav>
    <div class="top-actions">
      ${navLinks}
    </div>
    <button type="button" class="theme-btn" data-dash-theme>Dark</button>
  </header>
  ${olderRunHtml('line', options)}
  <main>
  <section class="hero">
    <h1>${escapeHtml(options.title)}</h1>
    <p class="hero-sub">${escapeHtml(options.subtitle)}</p>
    ${options.published === undefined ? '' : `<p class="hero-date">Run of <time datetime="${escapeHtml(options.published)}">${escapeHtml(runDate(options.published))}</time></p>`}
  </section>
  ${
    options.notice === undefined
      ? `<section class="kpis" aria-label="Key metrics">${kpiHtml}</section>
  <span class="tabs-place" aria-hidden="true"></span>
  <nav class="tabs" aria-label="Views"><div class="tab-row" role="tablist" aria-label="Views">${tabButtons}</div></nav>
  <div id="dash-main">${tabPanels}</div>`
      : `<div id="dash-main">${noticeHtml(options.notice)}</div>`
  }
  <div class="tip" id="dash-tip" hidden></div>
  </main>
  <footer class="foot">
    <span>figatellultimate / ${escapeHtml(options.family)}</span>
    <div class="foot-actions">
      <span><a href="${escapeHtml(backRoot)}">Reports index</a></span>
      ${REPORT_GITHUB_LINK}
    </div>
  </footer>
</div>
${DATA_OPENING}${safeJson(published)}</script>
<script data-dash-shell>${tabScrollTarget.toString()}(${initDashboardShell.toString()})(matchMedia('${MOBILE_QUERY}'));</script>
<script data-dash-app>${appBoot}(${initDashboardRows.toString()})();window.dispatchEvent(new CustomEvent('dash:ready'));</script>
</body>
</html>
`;
}
