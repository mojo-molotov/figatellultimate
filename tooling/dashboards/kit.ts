/**
 * Shared zero-dependency HTML/CSS/JS shell for dedicated interactive report dashboards (`<family>/dashboard/index.html`).
 *
 * Key design decisions:
 *     - Shares `localStorage['fig-report-theme']` with `report-theme.ts` so light/dark preference carries seamlessly
 *       between Markdown report pages and their dedicated dashboards.
 *     - All embedded JSON escapes `<`, `>`, `&`, U+2028, and U+2029 so untrusted report strings can never break out of
 *       `<script type="application/json">`.
 *     - All client logic is typed and serialized from functions (consistent with `roadmap.ts`, `report-shell.ts`, and
 *       `report-theme.ts`) so Semgrep flags no raw script-tag concatenation.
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

export interface DashboardPageOptions {
  readonly family: string;
  readonly title: string;
  readonly subtitle: string;
  readonly badge?: string | undefined;
  readonly tabs: readonly DashboardTab[];
  readonly kpis: readonly DashboardKpi[];
  readonly data: unknown;
  readonly initScript: string;
  readonly extraStyle?: string | undefined;
  readonly links?: readonly { readonly label: string; readonly href: string }[] | undefined;
}

/** Escapes HTML text and attribute values. */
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

/** Shared CSS for every interactive dashboard page (light + dark theme, hero KPIs, tabs, SVG charts, tables). */
const DASHBOARD_STYLE = `
:root{color-scheme:light dark;--bg:#f5f7fb;--surface:#ffffff;--surface-alt:#f1f5f9;--fg:#0f172a;--muted:#475569;--border:#cbd5e1;--border-soft:#e2e8f0;--accent:#2563eb;--accent-2:#7c3aed;--ok:#059669;--warn:#d97706;--bad:#dc2626;--mono:ui-monospace,'SF Mono',Menlo,Consolas,monospace;--sans:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--shadow:0 1px 3px rgba(15,23,42,.06),0 1px 2px rgba(15,23,42,.04);--shadow-lg:0 12px 32px rgba(15,23,42,.1)}
@media(prefers-color-scheme:dark){:root:not([data-theme='light']){--bg:#0b101b;--surface:#111827;--surface-alt:#1a2234;--fg:#e5e7eb;--muted:#94a3b8;--border:#334155;--border-soft:#1e293b;--accent:#60a5fa;--accent-2:#a78bfa;--ok:#34d399;--warn:#fbbf24;--bad:#f87171;--shadow:0 1px 3px rgba(0,0,0,.35);--shadow-lg:0 16px 40px rgba(0,0,0,.5)}}
:root[data-theme='dark']{--bg:#0b101b;--surface:#111827;--surface-alt:#1a2234;--fg:#e5e7eb;--muted:#94a3b8;--border:#334155;--border-soft:#1e293b;--accent:#60a5fa;--accent-2:#a78bfa;--ok:#34d399;--warn:#fbbf24;--bad:#f87171;--shadow:0 1px 3px rgba(0,0,0,.35);--shadow-lg:0 16px 40px rgba(0,0,0,.5)}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(65rem 30rem at 50% -12rem,color-mix(in srgb,var(--accent) 13%,transparent),transparent),var(--bg);color:var(--fg);font:14px/1.5 var(--sans);-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
.shell{max-width:1360px;margin:0 auto;padding:1.25rem 1.5rem 4rem}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.25rem}
.crumbs{display:flex;align-items:center;gap:.5rem;font:600 .8rem var(--mono);color:var(--muted)}
.crumbs a{color:var(--muted);padding:.3rem .6rem;border-radius:8px;border:1px solid var(--border-soft);background:var(--surface)}
.crumbs a:hover{color:var(--fg);border-color:var(--accent);text-decoration:none}
.top-actions{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.pill-link,.theme-btn,.ctl-btn{display:inline-flex;align-items:center;gap:.4rem;padding:.38rem .78rem;border:1px solid var(--border-soft);border-radius:999px;background:var(--surface);color:var(--fg);font:600 .78rem var(--sans);cursor:pointer;box-shadow:var(--shadow);transition:border-color .15s,background .15s}
.pill-link:hover,.theme-btn:hover,.ctl-btn:hover{border-color:var(--accent);background:var(--surface-alt);text-decoration:none}
.ctl-btn[aria-pressed='true']{background:var(--accent);border-color:var(--accent);color:#fff}
.hero{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.25rem}
.hero h1{margin:0;font-size:clamp(1.5rem,2.8vw,2.15rem);letter-spacing:-.03em;line-height:1.12}
.hero-sub{margin:.35rem 0 0;color:var(--muted);font-size:.92rem;max-width:68ch}
.hero-badge{display:inline-flex;align-items:center;gap:.35rem;padding:.24rem .65rem;border-radius:999px;font:700 .72rem var(--mono);text-transform:uppercase;letter-spacing:.05em;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);margin-bottom:.45rem}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.85rem;margin-bottom:1.35rem}
.kpi{background:var(--surface);border:1px solid var(--border-soft);border-radius:14px;padding:1rem 1.15rem;box-shadow:var(--shadow);position:relative;overflow:hidden}
.kpi::before{content:'';position:absolute;inset:0 0 auto;height:3px;background:var(--kpi-color,var(--border-soft))}
.kpi[data-tone='ok']{--kpi-color:var(--ok)}.kpi[data-tone='warn']{--kpi-color:var(--warn)}.kpi[data-tone='bad']{--kpi-color:var(--bad)}.kpi[data-tone='accent']{--kpi-color:var(--accent)}
.kpi-label{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.kpi-value{margin-top:.3rem;font:700 1.55rem/1.15 var(--mono);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.kpi-sub{margin-top:.25rem;font-size:.78rem;color:var(--muted)}
.tabs{position:sticky;top:.6rem;z-index:20;display:flex;gap:.35rem;overflow-x:auto;padding:.38rem;margin:0 0 1.35rem;border:1px solid var(--border-soft);border-radius:14px;background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(10px);box-shadow:var(--shadow)}
.tab{flex:none;display:inline-flex;align-items:center;gap:.45rem;padding:.48rem .95rem;border:0;border-radius:10px;background:transparent;color:var(--muted);font:600 .84rem var(--sans);cursor:pointer;white-space:nowrap}
.tab:hover{color:var(--fg);background:var(--surface-alt)}
.tab[aria-selected='true']{background:var(--accent);color:#fff;box-shadow:0 2px 8px color-mix(in srgb,var(--accent) 35%,transparent)}
.tab-badge{font:700 .7rem var(--mono);padding:.08rem .42rem;border-radius:999px;background:color-mix(in srgb,currentColor 16%,transparent)}
.panel[hidden]{display:none}
.grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,26rem),1fr));gap:1rem;margin-bottom:1rem}
.card{background:var(--surface);border:1px solid var(--border-soft);border-radius:14px;padding:1.15rem 1.25rem;box-shadow:var(--shadow);margin-bottom:1rem;min-width:0}
.card-head{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;margin-bottom:.85rem}
.card h2{margin:0;font-size:1rem;letter-spacing:-.01em}
.card-note{margin:.15rem 0 0;font-size:.8rem;color:var(--muted)}
.controls{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
.search-input,.select-input{padding:.38rem .72rem;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg);color:var(--fg);font:500 .82rem var(--sans);min-width:11rem}
.search-input:focus,.select-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.table-wrap{overflow-x:auto;border:1px solid var(--border-soft);border-radius:11px}
table{width:100%;border-collapse:collapse;font-size:.82rem}
th,td{padding:.55rem .72rem;text-align:left;border-bottom:1px solid var(--border-soft);vertical-align:middle}
th{background:var(--surface-alt);font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);white-space:nowrap;user-select:none}
th.num,td.num{text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
th.sortable{cursor:pointer}
th.sortable:hover{color:var(--fg)}
tbody tr:last-child td{border-bottom:0}
tbody tr:hover{background:color-mix(in srgb,var(--accent) 6%,transparent)}
.mono{font-family:var(--mono)}
.muted{color:var(--muted)}
.chip{display:inline-flex;align-items:center;gap:.25rem;padding:.14rem .5rem;border-radius:999px;font:700 .72rem var(--mono);white-space:nowrap}
.chip-ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
.chip-warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}
.chip-bad{background:color-mix(in srgb,var(--bad) 16%,transparent);color:var(--bad)}
.chip-accent{background:color-mix(in srgb,var(--accent) 15%,transparent);color:var(--accent)}
.bar-list{display:grid;gap:.62rem}
.bar-row{display:grid;grid-template-columns:minmax(9rem,16rem) minmax(0,1fr) auto;align-items:center;gap:.75rem;font-size:.82rem}
.bar-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--mono)}
.bar-track{height:.78rem;border-radius:999px;background:var(--surface-alt);overflow:hidden;position:relative}
.bar-fill{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--accent-2))}
.bar-fill.ok{background:var(--ok)}.bar-fill.warn{background:var(--warn)}.bar-fill.bad{background:var(--bad)}
.bar-val{font:600 .8rem var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.svg-chart{display:block;width:100%;height:auto}
.tip{position:fixed;z-index:50;pointer-events:none;max-width:22rem;padding:.55rem .75rem;border-radius:10px;background:var(--fg);color:var(--surface);font:600 .76rem/1.4 var(--mono);box-shadow:var(--shadow-lg);transform:translate(-50%,calc(-100% - 12px))}
.tip[hidden]{display:none}
.empty{padding:2rem 1rem;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px}
.foot{margin-top:2.5rem;padding-top:1rem;border-top:1px solid var(--border-soft);color:var(--muted);font-size:.78rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem}
@media(max-width:680px){.shell{padding:.85rem .85rem 3rem}.bar-row{grid-template-columns:minmax(0,1fr) auto}.bar-track{grid-column:1/-1}}
`;

function initDashboardShell(): void {
  const key = 'fig-report-theme';
  const root = document.documentElement;
  const themeBtn = document.querySelector<HTMLButtonElement>('[data-dash-theme]');

  const applyTheme = (mode: 'light' | 'dark'): void => {
    root.setAttribute('data-theme', mode);

    if (themeBtn !== null) {
      themeBtn.textContent = mode === 'dark' ? 'Light theme' : 'Dark theme';
      themeBtn.setAttribute('aria-pressed', String(mode === 'dark'));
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
  };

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
 * @param options - Dashboard metadata, tabs, KPI cards, JSON payload, and serialized client renderer.
 * @returns Complete HTML document string ready to write to `<family>/dashboard/index.html`.
 */
export function renderDashboardPage(options: DashboardPageOptions): string {
  const navLinks = (options.links ?? [])
    .map((item) => `<a class="pill-link" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`)
    .join('');

  const kpiHtml = options.kpis
    .map(
      (kpi) =>
        `<div class="kpi" data-tone="${escapeHtml(kpi.tone ?? 'neutral')}"><div class="kpi-label">${escapeHtml(kpi.label)}</div><div class="kpi-value">${escapeHtml(kpi.value)}</div>${kpi.sub === undefined ? '' : `<div class="kpi-sub">${escapeHtml(kpi.sub)}</div>`}</div>`,
    )
    .join('');

  const tabButtons = options.tabs
    .map(
      (tab, index) =>
        `<button type="button" role="tab" id="tab-${escapeHtml(tab.id)}" data-tab="${escapeHtml(tab.id)}" aria-selected="${String(index === 0)}" aria-controls="panel-${escapeHtml(tab.id)}" tabindex="${index === 0 ? '0' : '-1'}" class="tab">${escapeHtml(tab.label)}${tab.badge === undefined ? '' : `<span class="tab-badge">${escapeHtml(tab.badge)}</span>`}</button>`,
    )
    .join('');

  const tabPanels = options.tabs
    .map(
      (tab, index) =>
        `<section role="tabpanel" id="panel-${escapeHtml(tab.id)}" aria-labelledby="tab-${escapeHtml(tab.id)}" class="panel"${index === 0 ? '' : ' hidden'}></section>`,
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(options.title)} — Dashboard</title>
<style>${DASHBOARD_STYLE}${options.extraStyle ?? ''}</style>
</head>
<body>
<div class="shell">
  <header class="topbar">
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="../../">All reports</a>
      <span aria-hidden="true">/</span>
      <a href="../">${escapeHtml(options.family)}</a>
      <span aria-hidden="true">/</span>
      <span>dashboard</span>
    </nav>
    <div class="top-actions">
      ${navLinks}
      <button type="button" class="theme-btn" data-dash-theme aria-pressed="false">Dark theme</button>
    </div>
  </header>
  <section class="hero">
    <div>
      ${options.badge === undefined ? '' : `<div class="hero-badge">${escapeHtml(options.badge)}</div>`}
      <h1>${escapeHtml(options.title)}</h1>
      <p class="hero-sub">${escapeHtml(options.subtitle)}</p>
    </div>
  </section>
  <section class="kpis" aria-label="Key metrics">${kpiHtml}</section>
  <nav class="tabs" role="tablist" aria-label="Dashboard views">${tabButtons}</nav>
  <main id="dash-main">${tabPanels}</main>
  <div class="tip" id="dash-tip" hidden></div>
  <footer class="foot">
    <span>figatellultimate interactive dashboard · ${escapeHtml(options.family)}</span>
    <span><a href="../">Markdown report</a> · <a href="../../">Reports index</a></span>
  </footer>
</div>
<script type="application/json" id="dash-data">${safeJson(options.data)}</script>
<script data-dash-shell>(${initDashboardShell.toString()})();</script>
<script data-dash-app>${options.initScript}</script>
</body>
</html>
`;
}
