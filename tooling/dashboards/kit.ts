/**
 * Unified zero-dependency dashboard shell and client runtime for all custom report dashboards.
 *
 * Every custom report (`graphs`, `benchmarks`, `load`, `lighthouse`, `example`, `roadmap`) shares this exact visual
 * grammar: cohesive light/dark palette synced with `localStorage['fig-report-theme']`, clean breadcrumb header (no
 * Markdown anchor bars), translucent sticky tab bar with keyboard/hash navigation, uniform KPI cards, viewport-safe
 * tooltips, and reusable SVG/table styling.
 *
 * Security:
 *     - Embedded JSON escapes `<`, `>`, `&`, U+2028, and U+2029 so report text can never break out of `<script>`.
 *     - Client scripts are typed functions serialized via `.toString()` (consistent with `report-theme.ts` and
 *       `report-shell.ts`), keeping Semgrep clean and eliminating raw HTML concatenation inside `reports-index.ts`.
 */

interface DashboardTab {
  readonly id: string;
  readonly label: string;
  readonly badge?: string | undefined;
}

export interface DashboardKpi {
  readonly label: string;
  readonly value: string;
  readonly sub?: string | undefined;
  readonly tone?: 'neutral' | 'ok' | 'warn' | 'bad' | 'accent' | undefined;
}

export interface PreviousRunLink {
  readonly name: string;
  readonly published?: string | undefined;
}

export interface DashboardPageOptions {
  readonly family: string;
  readonly title: string;
  readonly subtitle: string;
  readonly badge?: string | undefined;
  readonly run?: string | undefined;
  readonly backRoot?: string | undefined;
  readonly tabs: readonly DashboardTab[];
  readonly kpis: readonly DashboardKpi[];
  readonly data: unknown;
  readonly initScript: string;
  readonly extraStyle?: string | undefined;
  readonly links?: readonly { readonly label: string; readonly href: string }[] | undefined;
  readonly previousRuns?: readonly PreviousRunLink[] | undefined;
}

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

/** Shared CSS design system across all 6 interactive dashboards (light + dark). */
const DASHBOARD_STYLE = `
:root{color-scheme:light dark;--bg:#f4f6fb;--surface:#ffffff;--surface-alt:#eef2f7;--surface-hover:#e8edf5;--fg:#0f172a;--fg-soft:#334155;--muted:#64748b;--border:#cbd5e1;--border-soft:#e2e8f0;--accent:#2563eb;--accent-soft:rgba(37,99,235,.12);--accent-2:#7c3aed;--ok:#059669;--ok-soft:rgba(5,150,105,.13);--warn:#d97706;--warn-soft:rgba(217,119,6,.15);--bad:#dc2626;--bad-soft:rgba(220,38,38,.13);--g-core:#2563eb;--g-runtime:#7c3aed;--g-kit:#0891b2;--g-adapter:#d97706;--g-tooling:#059669;--mono:ui-monospace,'SF Mono',Menlo,Consolas,monospace;--sans:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--shadow:0 1px 2px rgba(15,23,42,.05),0 1px 3px rgba(15,23,42,.04);--shadow-md:0 6px 20px rgba(15,23,42,.08);--shadow-lg:0 16px 40px rgba(15,23,42,.14);--r:14px}
@media(prefers-color-scheme:dark){:root:not([data-theme='light']){--bg:#090d16;--surface:#101726;--surface-alt:#172033;--surface-hover:#1f2a42;--fg:#f1f5f9;--fg-soft:#cbd5e1;--muted:#94a3b8;--border:#334155;--border-soft:#1e293b;--accent:#60a5fa;--accent-soft:rgba(96,165,250,.15);--accent-2:#a78bfa;--ok:#34d399;--ok-soft:rgba(52,211,153,.14);--warn:#fbbf24;--warn-soft:rgba(251,191,36,.16);--bad:#f87171;--bad-soft:rgba(248,113,113,.15);--g-core:#60a5fa;--g-runtime:#a78bfa;--g-kit:#22d3ee;--g-adapter:#fbbf24;--g-tooling:#34d399;--shadow:0 1px 3px rgba(0,0,0,.4);--shadow-md:0 8px 24px rgba(0,0,0,.45);--shadow-lg:0 20px 48px rgba(0,0,0,.6)}}
:root[data-theme='dark']{--bg:#090d16;--surface:#101726;--surface-alt:#172033;--surface-hover:#1f2a42;--fg:#f1f5f9;--fg-soft:#cbd5e1;--muted:#94a3b8;--border:#334155;--border-soft:#1e293b;--accent:#60a5fa;--accent-soft:rgba(96,165,250,.15);--accent-2:#a78bfa;--ok:#34d399;--ok-soft:rgba(52,211,153,.14);--warn:#fbbf24;--warn-soft:rgba(251,191,36,.16);--bad:#f87171;--bad-soft:rgba(248,113,113,.15);--g-core:#60a5fa;--g-runtime:#a78bfa;--g-kit:#22d3ee;--g-adapter:#fbbf24;--g-tooling:#34d399;--shadow:0 1px 3px rgba(0,0,0,.4);--shadow-md:0 8px 24px rgba(0,0,0,.45);--shadow-lg:0 20px 48px rgba(0,0,0,.6)}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:radial-gradient(70rem 28rem at 50% -12rem,var(--accent-soft),transparent 70%),var(--bg);color:var(--fg);font:14px/1.5 var(--sans);-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
button{font-family:inherit}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.shell{max-width:1440px;margin:0 auto;padding:1.1rem 1.5rem 4rem}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:.85rem;flex-wrap:wrap;margin-bottom:1.15rem}
.crumbs{display:flex;align-items:center;gap:.45rem;font:600 .78rem var(--mono);color:var(--muted)}
.crumbs a{display:inline-flex;align-items:center;gap:.3rem;color:var(--fg-soft);padding:.3rem .65rem;border-radius:9px;border:1px solid var(--border-soft);background:var(--surface);box-shadow:var(--shadow)}
.crumbs a:hover{color:var(--accent);border-color:var(--accent);text-decoration:none}
.top-actions{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
.pill-link,.theme-btn,.ctl-btn{display:inline-flex;align-items:center;gap:.38rem;padding:.38rem .78rem;border:1px solid var(--border-soft);border-radius:999px;background:var(--surface);color:var(--fg-soft);font:600 .76rem var(--sans);cursor:pointer;box-shadow:var(--shadow)}
.pill-link:hover,.theme-btn:hover,.ctl-btn:hover{color:var(--fg);border-color:var(--accent);background:var(--surface-alt);text-decoration:none}
.ctl-btn[aria-pressed='true']{background:var(--accent);border-color:var(--accent);color:#fff}
.hero{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.15rem}
.hero-meta{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin-bottom:.42rem}
.hero-badge{display:inline-flex;align-items:center;gap:.35rem;padding:.2rem .62rem;border-radius:999px;font:700 .68rem var(--mono);text-transform:uppercase;letter-spacing:.06em;background:var(--accent-soft);color:var(--accent)}
.hero-run{display:inline-flex;align-items:center;padding:.2rem .58rem;border-radius:999px;font:600 .7rem var(--mono);border:1px solid var(--border-soft);background:var(--surface);color:var(--muted)}
.hero h1{margin:0;font-size:clamp(1.55rem,2.8vw,2.2rem);letter-spacing:-.035em;line-height:1.1}
.hero-sub{margin:.32rem 0 0;color:var(--muted);font-size:.92rem;max-width:74ch}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.8rem;margin-bottom:1.2rem}
.kpi{background:var(--surface);border:1px solid var(--border-soft);border-radius:var(--r);padding:.95rem 1.15rem;box-shadow:var(--shadow);position:relative;overflow:hidden}
.kpi::before{content:'';position:absolute;inset:0 0 auto;height:3px;background:var(--kpi-color,var(--border-soft))}
.kpi[data-tone='ok']{--kpi-color:var(--ok)}.kpi[data-tone='warn']{--kpi-color:var(--warn)}.kpi[data-tone='bad']{--kpi-color:var(--bad)}.kpi[data-tone='accent']{--kpi-color:var(--accent)}
.kpi-label{font-size:.69rem;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--muted)}
.kpi-value{margin-top:.28rem;font:700 1.6rem/1.1 var(--mono);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.kpi-sub{margin-top:.25rem;font-size:.77rem;color:var(--muted)}
.tabs{position:sticky;top:.55rem;z-index:30;display:flex;gap:.3rem;overflow-x:auto;padding:.35rem;margin:0 0 1.25rem;border:1px solid var(--border-soft);border-radius:14px;background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(12px);box-shadow:var(--shadow-md)}
.tab{flex:none;display:inline-flex;align-items:center;gap:.42rem;padding:.48rem .92rem;border:0;border-radius:10px;background:transparent;color:var(--muted);font:600 .83rem var(--sans);cursor:pointer;white-space:nowrap}
.tab:hover{color:var(--fg);background:var(--surface-alt)}
.tab[aria-selected='true']{background:var(--accent);color:#fff;box-shadow:0 2px 10px var(--accent-soft)}
.tab-badge{font:700 .69rem var(--mono);padding:.06rem .42rem;border-radius:999px;background:color-mix(in srgb,currentColor 16%,transparent)}
.panel[hidden]{display:none}
.grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,28rem),1fr));gap:1rem;margin-bottom:1rem}
.card{background:var(--surface);border:1px solid var(--border-soft);border-radius:var(--r);padding:1.15rem 1.25rem;box-shadow:var(--shadow);margin-bottom:1rem;min-width:0}
.card-head{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;margin-bottom:.85rem}
.card h2{margin:0;font-size:.98rem;font-weight:700;letter-spacing:-.015em}
.card-note{margin:.2rem 0 0;font-size:.79rem;color:var(--muted)}
.controls{display:flex;align-items:center;gap:.42rem;flex-wrap:wrap}
.search-input,.select-input{padding:.38rem .72rem;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg);color:var(--fg);font:500 .8rem var(--sans);min-width:10rem}
.table-wrap{overflow-x:auto;border:1px solid var(--border-soft);border-radius:11px}
table{width:100%;border-collapse:collapse;font-size:.81rem}
th,td{padding:.52rem .7rem;text-align:left;border-bottom:1px solid var(--border-soft);vertical-align:middle}
th{background:var(--surface-alt);font-size:.69rem;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);white-space:nowrap;user-select:none}
th.num,td.num{text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
th.sortable{cursor:pointer}
th.sortable:hover{color:var(--fg)}
tbody tr:last-child td{border-bottom:0}
tbody tr:hover{background:color-mix(in srgb,var(--accent) 6%,transparent)}
.mono{font-family:var(--mono)}
.muted{color:var(--muted)}
.chip{display:inline-flex;align-items:center;gap:.25rem;padding:.14rem .5rem;border-radius:999px;font:700 .71rem var(--mono);white-space:nowrap}
.chip-ok{background:var(--ok-soft);color:var(--ok)}
.chip-warn{background:var(--warn-soft);color:var(--warn)}
.chip-bad{background:var(--bad-soft);color:var(--bad)}
.chip-accent{background:var(--accent-soft);color:var(--accent)}
.bar-list{display:grid;gap:.58rem}
.bar-row{display:grid;grid-template-columns:minmax(10rem,18rem) minmax(0,1fr) auto;align-items:center;gap:.75rem;font-size:.81rem}
.bar-row.interactive{cursor:default;padding:.2rem .35rem;margin:0 -.35rem;border-radius:8px}
.bar-row.interactive:hover{background:var(--surface-alt)}
.bar-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--mono);font-size:.77rem;color:var(--fg-soft)}
.bar-track{height:.76rem;border-radius:999px;background:var(--surface-alt);overflow:hidden;position:relative}
.bar-fill{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--accent-2))}
.bar-fill.ok{background:var(--ok)}.bar-fill.warn{background:var(--warn)}.bar-fill.bad{background:var(--bad)}
.bar-val{font:600 .77rem var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--fg)}
.bar-marker{position:absolute;top:-2px;bottom:-2px;width:2px;background:var(--fg);opacity:.45}
.svg-chart{display:block;width:100%;height:auto}
.tip{position:fixed;z-index:80;pointer-events:none;max-width:24rem;padding:.55rem .78rem;border-radius:10px;background:var(--fg);color:var(--surface);font:600 .75rem/1.45 var(--mono);box-shadow:var(--shadow-lg);white-space:pre-line}
.tip[hidden]{display:none}
.empty{padding:2rem 1rem;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;font-size:.86rem}
.runs-list{display:grid;gap:.5rem}
.run-row{display:flex;justify-content:space-between;align-items:center;padding:.65rem .9rem;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg);font:600 .82rem var(--mono)}
.run-row:hover{border-color:var(--accent);text-decoration:none}
.foot{margin-top:2.5rem;padding-top:1rem;border-top:1px solid var(--border-soft);color:var(--muted);font-size:.77rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem}
@media(max-width:720px){.shell{padding:.8rem .85rem 3rem}.bar-row{grid-template-columns:minmax(0,1fr) auto}.bar-track{grid-column:1/-1}}
`;

function initDashboardShell(): void {
  const key = 'fig-report-theme';
  const root = document.documentElement;
  const themeBtn = document.querySelector<HTMLButtonElement>('[data-dash-theme]');

  const applyTheme = (mode: 'light' | 'dark'): void => {
    root.setAttribute('data-theme', mode);

    if (themeBtn !== null) {
      themeBtn.textContent = mode === 'dark' ? 'Light' : 'Dark';
      themeBtn.setAttribute('aria-pressed', String(mode === 'dark'));
      themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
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

  const activate = (id: string, focusTab = false): void => {
    for (const tab of tabs) {
      const selected = tab.dataset['tab'] === id;

      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;

      if (selected && focusTab) tab.focus();
    }

    for (const panel of panels) panel.hidden = panel.id !== `panel-${id}`;

    try {
      window.history.replaceState(null, '', `#${id}`);
    } catch {
      // Ignore history restrictions on file:// URLs.
    }

    window.dispatchEvent(new CustomEvent('dash:tab', { detail: id }));
  };

  window.addEventListener('dash:goto', (ev) => {
    if (ev instanceof CustomEvent && typeof ev.detail === 'string') activate(ev.detail);
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      const id = tab.dataset['tab'];

      if (id !== undefined) activate(id);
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

      if (nextId !== undefined) activate(nextId, true);
    });
  });

  const hash = window.location.hash.slice(1);
  const firstId = tabs[0]?.dataset['tab'];

  if (hash.length > 0 && tabs.some((tab) => tab.dataset['tab'] === hash)) activate(hash);
  else if (firstId !== undefined) activate(firstId);
}

/**
 * Renders a complete self-contained interactive dashboard HTML document.
 *
 * @param options - Dashboard metadata, tabs, KPIs, embedded JSON data, and serialized client renderer.
 * @returns Complete HTML document string.
 */
export function renderDashboardPage(options: DashboardPageOptions): string {
  const backRoot = options.backRoot ?? '../';
  const prevRuns = options.previousRuns ?? [];

  const allTabs: DashboardTab[] =
    prevRuns.length === 0
      ? [...options.tabs]
      : [...options.tabs, { id: 'runs', label: 'Runs', badge: String(prevRuns.length) }];

  const navLinks = (options.links ?? [])
    .map((item) => `<a class="pill-link" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`)
    .join('');

  const kpiHtml = options.kpis
    .map(
      (kpi) =>
        `<div class="kpi" data-tone="${escapeHtml(kpi.tone ?? 'neutral')}"><div class="kpi-label">${escapeHtml(kpi.label)}</div><div class="kpi-value">${escapeHtml(kpi.value)}</div>${kpi.sub === undefined ? '' : `<div class="kpi-sub">${escapeHtml(kpi.sub)}</div>`}</div>`,
    )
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
      : `<section class="card"><div class="card-head"><h2>Previous Runs</h2></div><div class="runs-list">${prevRuns
          .map(
            (r) =>
              `<a class="run-row" href="runs/${escapeHtml(r.name)}/"><span>#${escapeHtml(r.name)}</span><span class="muted">${escapeHtml(r.published === undefined ? '' : r.published.slice(0, 16).replace('T', ' '))}</span></a>`,
          )
          .join('')}</div></section>`;

  const tabPanels = allTabs
    .map(
      (tab, index) =>
        `<section role="tabpanel" id="panel-${escapeHtml(tab.id)}" aria-labelledby="tab-${escapeHtml(tab.id)}" class="panel"${index === 0 ? '' : ' hidden'}>${tab.id === 'runs' ? runsContent : ''}</section>`,
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(options.run === undefined ? options.title : `#${options.run} ${options.title}`)}</title>
<style>${DASHBOARD_STYLE}${options.extraStyle ?? ''}</style>
</head>
<body>
<div class="shell">
  <header class="topbar">
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="${escapeHtml(backRoot)}">← All reports</a>
      <span aria-hidden="true">/</span>
      <span>${escapeHtml(options.family)}</span>
    </nav>
    <div class="top-actions">
      ${navLinks}
      <button type="button" class="theme-btn" data-dash-theme aria-pressed="false">Dark</button>
    </div>
  </header>
  <section class="hero">
    <div>
      <div class="hero-meta">
        ${options.badge === undefined ? '' : `<span class="hero-badge">${escapeHtml(options.badge)}</span>`}
        ${options.run === undefined ? '' : `<span class="hero-run">Run #${escapeHtml(options.run)}</span>`}
      </div>
      <h1>${escapeHtml(options.title)}</h1>
      <p class="hero-sub">${escapeHtml(options.subtitle)}</p>
    </div>
  </section>
  <section class="kpis" aria-label="Key metrics">${kpiHtml}</section>
  <nav class="tabs" role="tablist" aria-label="Dashboard views">${tabButtons}</nav>
  <main id="dash-main">${tabPanels}</main>
  <div class="tip" id="dash-tip" hidden></div>
  <footer class="foot">
    <span>figatellultimate · ${escapeHtml(options.family)}</span>
    <span><a href="${escapeHtml(backRoot)}">Reports index</a></span>
  </footer>
</div>
<script type="application/json" id="dash-data">${safeJson(options.data)}</script>
<script data-dash-shell>(${initDashboardShell.toString()})();</script>
<script data-dash-app>${options.initScript}</script>
</body>
</html>
`;
}
