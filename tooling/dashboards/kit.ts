/**
 * Unified zero-dependency dashboard shell and modular client runtime (`DashRuntime`) for all custom report dashboards.
 *
 * Key design decisions:
 *     - Every custom report (`graphs`, `benchmarks`, `load`, `lighthouse`, `example`, `roadmap`) shares one visual
 *       grammar: synced light/dark palette (`localStorage['fig-report-theme']`), 1-click cross-family switcher,
 *       translucent sticky tab bar with keyboard/hash nav, global `/` search focus, and standalone SVG export.
 *     - Shared DOM, SVG, tooltip, ring, bar, and clipboard primitives live once in `createDashRuntime` so individual
 *       tab mount functions stay small, readable, duplication-free, and well under Qlty's complexity ceiling.
 *     - Embedded JSON escapes `<`, `>`, `&`, U+2028, and U+2029 so report text can never break out of `<script>`.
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

/** Shared browser runtime passed to each modular tab mount function. */
export interface DashRuntime {
  readonly f: (obj: unknown, key: string) => unknown;
  readonly s: (val: unknown, fallback?: string) => string;
  readonly n: (val: unknown, fallback?: number) => number;
  readonly b: (val: unknown) => boolean;
  readonly arr: (val: unknown) => readonly unknown[];
  readonly el: <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => HTMLElementTagNameMap[K];
  readonly svg: (tag: string, attrs: Readonly<Record<string, string>>) => SVGElement;
  readonly tip: (ev: MouseEvent, text: string) => void;
  readonly hideTip: () => void;
  readonly exportSvg: (node: SVGElement, filename: string) => void;
  readonly copyBtn: (label: string, getText: () => string) => HTMLButtonElement;
  readonly barRow: (label: string, pct: number, valueText: string, tone?: string, markerPct?: number) => HTMLElement;
  readonly ring: (label: string, pct: number, size?: number) => HTMLElement;
  readonly arrowDefs: (svg: SVGElement, prefix: string) => void;
}

/** One modular tab mount function serialized cleanly into the dashboard page. */
type ClientMountFn = (rt: DashRuntime, data: unknown) => void;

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
  readonly clientHelpers?: readonly { readonly toString: () => string }[] | undefined;
  readonly clientFns: readonly ClientMountFn[];
  readonly extraStyle?: string | undefined;
  readonly links?: readonly { readonly label: string; readonly href: string }[] | undefined;
  readonly previousRuns?: readonly PreviousRunLink[] | undefined;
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

/** Shared CSS design system across all 6 interactive dashboards (light + dark). */
const DASHBOARD_STYLE = `
:root{color-scheme:light dark;--bg:#f4f6fb;--surface:#ffffff;--surface-alt:#eef2f7;--fg:#0f172a;--fg-soft:#334155;--muted:#64748b;--border:#cbd5e1;--border-soft:#e2e8f0;--accent:#2563eb;--accent-soft:rgba(37,99,235,.12);--accent-2:#7c3aed;--ok:#059669;--ok-soft:rgba(5,150,105,.13);--warn:#d97706;--warn-soft:rgba(217,119,6,.15);--bad:#dc2626;--bad-soft:rgba(220,38,38,.13);--g-core:#2563eb;--g-runtime:#7c3aed;--g-kit:#0891b2;--g-adapter:#d97706;--g-tooling:#059669;--mono:ui-monospace,'SF Mono',Menlo,Consolas,monospace;--sans:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--shadow:0 1px 2px rgba(15,23,42,.05),0 1px 3px rgba(15,23,42,.04);--shadow-md:0 6px 20px rgba(15,23,42,.08);--shadow-lg:0 16px 40px rgba(15,23,42,.14);--r:14px}
@media(prefers-color-scheme:dark){:root:not([data-theme='light']){--bg:#090d16;--surface:#101726;--surface-alt:#172033;--fg:#f1f5f9;--fg-soft:#cbd5e1;--muted:#94a3b8;--border:#334155;--border-soft:#1e293b;--accent:#60a5fa;--accent-soft:rgba(96,165,250,.15);--accent-2:#a78bfa;--ok:#34d399;--ok-soft:rgba(52,211,153,.14);--warn:#fbbf24;--warn-soft:rgba(251,191,36,.16);--bad:#f87171;--bad-soft:rgba(248,113,113,.15);--g-core:#60a5fa;--g-runtime:#a78bfa;--g-kit:#22d3ee;--g-adapter:#fbbf24;--g-tooling:#34d399;--shadow:0 1px 3px rgba(0,0,0,.4);--shadow-md:0 8px 24px rgba(0,0,0,.45);--shadow-lg:0 20px 48px rgba(0,0,0,.6)}}
:root[data-theme='dark']{--bg:#090d16;--surface:#101726;--surface-alt:#172033;--fg:#f1f5f9;--fg-soft:#cbd5e1;--muted:#94a3b8;--border:#334155;--border-soft:#1e293b;--accent:#60a5fa;--accent-soft:rgba(96,165,250,.15);--accent-2:#a78bfa;--ok:#34d399;--ok-soft:rgba(52,211,153,.14);--warn:#fbbf24;--warn-soft:rgba(251,191,36,.16);--bad:#f87171;--bad-soft:rgba(248,113,113,.15);--g-core:#60a5fa;--g-runtime:#a78bfa;--g-kit:#22d3ee;--g-adapter:#fbbf24;--g-tooling:#34d399;--shadow:0 1px 3px rgba(0,0,0,.4);--shadow-md:0 8px 24px rgba(0,0,0,.45);--shadow-lg:0 20px 48px rgba(0,0,0,.6)}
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
.fam-switch{padding:.28rem .6rem;border-radius:9px;border:1px solid var(--border-soft);background:var(--surface);color:var(--fg);font:600 .76rem var(--mono);cursor:pointer;box-shadow:var(--shadow)}
.fam-switch:hover{border-color:var(--accent)}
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
.ring-card{display:flex;flex-direction:column;align-items:center;gap:.35rem;padding:.9rem .5rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg)}
.ring-label{font:700 .7rem var(--mono);color:var(--muted);text-transform:uppercase;letter-spacing:.05em;text-align:center}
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

function createDashRuntime(): DashRuntime {
  const tipEl = document.getElementById('dash-tip');

  const f = (obj: unknown, key: string): unknown =>
    typeof obj === 'object' && obj !== null ? Reflect.get(obj, key) : undefined;

  const s = (val: unknown, fallback = ''): string => (typeof val === 'string' ? val : fallback);
  const n = (val: unknown, fallback = 0): number => (typeof val === 'number' && Number.isFinite(val) ? val : fallback);
  const b = (val: unknown): boolean => val === true;
  const arr = (val: unknown): readonly unknown[] => (Array.isArray(val) ? val : []);

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined && cls.length > 0) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const svg = (tag: string, attrs: Readonly<Record<string, string>>): SVGElement => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);

    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);

    return node;
  };

  const tip = (ev: MouseEvent, text: string): void => {
    if (tipEl === null) return;

    tipEl.textContent = text;
    tipEl.hidden = false;
    tipEl.style.left = `${String(Math.min(window.innerWidth - 200, Math.max(12, ev.clientX + 12)))}px`;
    tipEl.style.top = `${String(Math.min(window.innerHeight - 60, Math.max(12, ev.clientY - 12)))}px`;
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
      '--muted',
      '--border',
      '--border-soft',
      '--accent',
      '--accent-soft',
      '--accent-2',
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
    URL.revokeObjectURL(url);
  };

  const copyBtn = (label: string, getText: () => string): HTMLButtonElement => {
    const btn = el('button', 'ctl-btn', label);

    btn.type = 'button';
    btn.addEventListener('click', () => {
      void navigator.clipboard.writeText(getText()).then(() => {
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = label;
        }, 1500);
      });
    });

    return btn;
  };

  const barRow = (label: string, pct: number, valueText: string, tone?: string, markerPct?: number): HTMLElement => {
    const row = el('div', 'bar-row interactive');
    const lbl = el('span', 'bar-label', label);
    const track = el('span', 'bar-track');
    const fill = el('span', tone === undefined || tone.length === 0 ? 'bar-fill' : `bar-fill ${tone}`);

    lbl.title = label;
    fill.style.width = `${Math.min(100, Math.max(pct > 0 ? 2 : 0, pct)).toFixed(1)}%`;
    track.append(fill);

    if (markerPct !== undefined) {
      const m = el('span', 'bar-marker');

      m.style.left = `${Math.min(99, Math.max(1, markerPct)).toFixed(1)}%`;
      track.append(m);
    }

    row.append(lbl, track, el('span', 'bar-val', valueText));

    return row;
  };

  const ring = (label: string, pct: number, size = 84): HTMLElement => {
    const wrap = el('div', 'ring-card');
    const r = 34;
    const circ = 2 * Math.PI * r;
    const color = pct >= 90 ? 'var(--ok)' : pct >= 50 ? 'var(--warn)' : 'var(--bad)';
    const sNode = svg('svg', { viewBox: '0 0 88 88', width: String(size), height: String(size) });

    sNode.append(
      svg('circle', {
        cx: '44',
        cy: '44',
        r: String(r),
        fill: 'none',
        stroke: 'var(--surface-alt)',
        'stroke-width': '8',
      }),
      svg('circle', {
        cx: '44',
        cy: '44',
        r: String(r),
        fill: 'none',
        stroke: color,
        'stroke-width': '8',
        'stroke-linecap': 'round',
        'stroke-dasharray': circ.toFixed(1),
        'stroke-dashoffset': (circ * (1 - Math.max(0, Math.min(100, pct)) / 100)).toFixed(1),
        transform: 'rotate(-90 44 44)',
      }),
    );

    const t = svg('text', {
      x: '44',
      y: '49',
      'text-anchor': 'middle',
      fill: 'var(--fg)',
      'font-family': 'var(--mono)',
      'font-size': '18',
      'font-weight': '700',
    });

    t.textContent = String(Math.round(pct));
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
    ] as const) {
      const m = svg('marker', {
        id,
        viewBox: '0 0 10 10',
        refX: '9',
        refY: '5',
        markerWidth: '6',
        markerHeight: '6',
        orient: 'auto-start-reverse',
      });

      m.append(svg('path', { d: 'M0,1 L10,5 L0,9 z', fill: color }));
      defs.append(m);
    }

    node.append(defs);
  };

  return { f, s, n, b, arr, el, svg, tip, hideTip, exportSvg, copyBtn, barRow, ring, arrowDefs };
}

function initDashboardShell(): void {
  const key = 'fig-report-theme';
  const root = document.documentElement;
  const themeBtn = document.querySelector<HTMLButtonElement>('[data-dash-theme]');

  const applyTheme = (mode: 'light' | 'dark'): void => {
    root.setAttribute('data-theme', mode);

    if (themeBtn !== null) {
      themeBtn.textContent = mode === 'dark' ? 'Light' : 'Dark';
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

  const switcher = document.querySelector<HTMLSelectElement>('[data-dash-switch]');

  switcher?.addEventListener('change', () => {
    if (switcher.value.length > 0) window.location.href = switcher.value;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;

    const tag = document.activeElement?.tagName;

    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const search = document.querySelector<HTMLInputElement>('[role="tabpanel"]:not([hidden]) .search-input');

    if (search === null) return;

    event.preventDefault();
    search.focus();
    search.select();
  });
}

/**
 * Renders a complete self-contained interactive dashboard HTML document.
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
    ['graphs', 'graphs — Architecture'],
    ['benchmarks', 'benchmarks — Performance'],
    ['load', 'load — Budgets & Wire'],
    ['lighthouse', 'lighthouse — Web Vitals'],
    ['example', 'example — Acceptance'],
    ['roadmap', 'roadmap — Portfolio'],
  ] as const;

  const switcherOptions = familyChoices
    .map(
      ([fam, label]) =>
        `<option value="${escapeHtml(`${backRoot}${fam}/`)}"${fam === options.family ? ' selected' : ''}>${escapeHtml(label)}</option>`,
    )
    .join('');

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

  const helpersCode = (options.clientHelpers ?? []).map((fn) => fn.toString()).join('\n');
  const appBoot = `(()=>{const __rt=(${createDashRuntime.toString()})();const __el=document.getElementById('dash-data');if(!__el)return;const __data=JSON.parse(__el.textContent||'{}');${helpersCode}[${options.clientFns.map((fn) => fn.toString()).join(',')}].forEach((fn)=>fn(__rt,__data));})();`;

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
      <select class="fam-switch" data-dash-switch aria-label="Switch report dashboard">${switcherOptions}</select>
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
    <span>Press <code>/</code> to search · <a href="${escapeHtml(backRoot)}">Reports index</a></span>
  </footer>
</div>
<script type="application/json" id="dash-data">${safeJson(options.data)}</script>
<script data-dash-shell>(${initDashboardShell.toString()})();</script>
<script data-dash-app>${appBoot}</script>
</body>
</html>
`;
}
