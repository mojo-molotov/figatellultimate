/**
 * Dedicated interactive Load & Wire-Budget Observatory (`load/dashboard/index.html`).
 *
 * Reads `files/load-test.json` and renders tabbed views: Overview, Budgets (utilization gauges + filter/sort),
 * Build Times, Pages & Assets (raw vs gzip toggle), Wire Navigation (stacked HTML/RSC/JS/image/other chart), and
 * Pagination latency (without vs with batches).
 */
import { renderDashboardPage, type DashboardKpi } from './kit.ts';

const f = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
const n = (v: unknown, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fb);
const s = (v: unknown, fb = ''): string => (typeof v === 'string' ? v : fb);
const arr = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);
const fmtKb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} kB`;

const LOAD_STYLE = `
.stack-track{display:flex;height:.95rem;border-radius:999px;background:var(--surface-alt);overflow:hidden}
.stack-seg{height:100%;transition:width .18s}
.legend-row{display:flex;flex-wrap:wrap;gap:.55rem;margin-bottom:.85rem}
.series-pill{display:inline-flex;align-items:center;gap:.38rem;padding:.24rem .62rem;border-radius:999px;border:1px solid var(--border-soft);background:var(--bg);font:600 .74rem var(--mono);color:var(--fg);cursor:pointer}
.series-pill[aria-pressed='false']{opacity:.4}
.swatch{width:.62rem;height:.62rem;border-radius:3px}
`;

function renderLoadApp(): void {
  const dataEl = document.getElementById('dash-data');
  const tip = document.getElementById('dash-tip');

  if (dataEl === null || tip === null) return;

  const raw: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gn = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const times = gl(gf(raw, 'times')).map((t) => ({ step: gs(gf(t, 'step')), seconds: gn(gf(t, 'seconds')) }));

  const budgets = gl(gf(raw, 'budgets')).map((b) => ({
    label: gs(gf(b, 'label')),
    measured: gn(gf(b, 'measured')),
    atMost: gn(gf(b, 'atMost')),
  }));

  const pages = gl(gf(raw, 'pages')).map((p) => ({
    url: gs(gf(p, 'url')),
    htmlBytes: gn(gf(p, 'htmlBytes')),
    htmlGzipBytes: gn(gf(p, 'htmlGzipBytes')),
    scriptsBytes: gn(gf(p, 'scriptsBytes')),
    scriptsGzipBytes: gn(gf(p, 'scriptsGzipBytes')),
  }));

  const nav = gl(gf(raw, 'navigation')).map((step) => {
    const bytes = gf(step, 'bytes');

    return {
      step: gs(gf(step, 'step')),
      rscRequests: gn(gf(step, 'rscRequests')),
      HTML: gn(gf(bytes, 'HTML')),
      RSC: gn(gf(bytes, 'RSC')),
      JS: gn(gf(bytes, 'JS')),
      image: gn(gf(bytes, 'image')),
      other: gn(gf(bytes, 'other')),
    };
  });

  const pag = gf(raw, 'pagination');
  const pagDelay = gn(gf(pag, 'serverDelayMs'));

  const pagListings = gl(gf(pag, 'listings')).map((item) => {
    const wo = gf(item, 'withoutBatches');
    const wi = gf(item, 'withBatches');

    return {
      url: gs(gf(item, 'url')),
      woMed: gn(gf(wo, 'medianMs')),
      woWorst: gn(gf(wo, 'worstMs')),
      wiMed: gn(gf(wi, 'medianMs')),
      wiWorst: gn(gf(wi, 'worstMs')),
    };
  });

  const kb = (b: number): string => `${(b / 1024).toFixed(1)} kB`;

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const showTip = (ev: MouseEvent, text: string): void => {
    tip.textContent = text;
    tip.hidden = false;
    tip.style.left = `${String(ev.clientX)}px`;
    tip.style.top = `${String(ev.clientY)}px`;
  };

  const hideTip = (): void => {
    tip.hidden = true;
  };

  const overview = document.getElementById('panel-overview');

  if (overview !== null) {
    const grid = el('div', 'grid-2');
    const bCard = el('section', 'card');

    bCard.append(el('h2', undefined, 'Tightest Budgets'));

    const tight = [...budgets]
      .map((b) => ({ ...b, pct: b.atMost > 0 ? (b.measured / b.atMost) * 100 : 100 }))
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 7);

    const bList = el('div', 'bar-list');

    bList.style.marginTop = '.8rem';

    for (const b of tight) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const tone = b.measured > b.atMost ? 'bad' : b.pct >= 75 ? 'warn' : 'ok';
      const fill = el('span', `bar-fill ${tone}`);

      fill.style.width = `${Math.min(100, Math.max(2, b.pct)).toFixed(1)}%`;
      track.append(fill);
      const lbl = el('span', 'bar-label', b.label);

      lbl.title = b.label;
      row.append(lbl, track, el('span', 'bar-val', `${b.pct.toFixed(0)}%`));
      bList.append(row);
    }

    bCard.append(bList);

    const tCard = el('section', 'card');

    tCard.append(el('h2', undefined, 'Build & Command Times'));
    const maxT = Math.max(1, ...times.map((t) => t.seconds));
    const tList = el('div', 'bar-list');

    tList.style.marginTop = '.8rem';

    for (const t of [...times].sort((a, b) => b.seconds - a.seconds)) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const fill = el('span', 'bar-fill');

      fill.style.width = `${Math.max(2, (t.seconds / maxT) * 100).toFixed(1)}%`;
      track.append(fill);
      const lbl = el('span', 'bar-label', t.step);

      lbl.title = t.step;
      row.append(lbl, track, el('span', 'bar-val', `${t.seconds.toFixed(2)} s`));
      tList.append(row);
    }

    tCard.append(tList);
    grid.append(bCard, tCard);
    overview.append(grid);
  }

  const budgetsPanel = document.getElementById('panel-budgets');

  if (budgetsPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    const search = el('input', 'search-input');
    const modeSel = el('select', 'select-input');

    search.type = 'search';
    search.placeholder = 'Filter budgets...';

    for (const [val, label] of [
      ['all', 'Show: All'],
      ['tight', 'Show: Tight (≥ 75%)'],
      ['over', 'Show: Over budget'],
    ] as const) {
      const opt = el('option', undefined, label);

      opt.value = val;
      modeSel.append(opt);
    }

    controls.append(search, modeSel);
    head.append(el('h2', undefined, 'Budget Utilization'), controls);
    const body = el('div', 'bar-list');

    const drawBudgets = (): void => {
      const q = search.value.trim().toLowerCase();

      const filtered = budgets
        .map((b) => ({ ...b, pct: b.atMost > 0 ? (b.measured / b.atMost) * 100 : 100 }))
        .filter((b) => b.label.toLowerCase().includes(q))
        .filter((b) =>
          modeSel.value === 'over' ? b.measured > b.atMost : modeSel.value === 'tight' ? b.pct >= 75 : true,
        )
        .sort((a, b) => b.pct - a.pct);

      body.textContent = '';

      if (filtered.length === 0) {
        body.append(el('div', 'empty', 'No budgets match the current filter.'));

        return;
      }

      for (const b of filtered) {
        const row = el('div', 'bar-row');
        const track = el('span', 'bar-track');
        const tone = b.measured > b.atMost ? 'bad' : b.pct >= 75 ? 'warn' : 'ok';
        const fill = el('span', `bar-fill ${tone}`);

        fill.style.width = `${Math.min(100, Math.max(2, b.pct)).toFixed(1)}%`;
        track.append(fill);
        const lbl = el('span', 'bar-label', b.label);

        lbl.title = b.label;
        row.append(
          lbl,
          track,
          el('span', 'bar-val', `${b.measured.toFixed(1)} / ${b.atMost.toFixed(1)} (${b.pct.toFixed(0)}%)`),
        );
        body.append(row);
      }
    };

    search.addEventListener('input', drawBudgets);
    modeSel.addEventListener('change', drawBudgets);
    drawBudgets();
    card.append(head, body);
    budgetsPanel.append(card);
  }

  const navPanel = document.getElementById('panel-navigation');

  if (navPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');

    head.append(el('h2', undefined, 'Wire Transfer Breakdown by Step'));

    const series = [
      { key: 'HTML' as const, color: '#2563eb' },
      { key: 'RSC' as const, color: '#f47230' },
      { key: 'JS' as const, color: '#00b894' },
      { key: 'image' as const, color: '#f2a600' },
      { key: 'other' as const, color: '#94a3b8' },
    ];

    const active = new Set<'HTML' | 'RSC' | 'JS' | 'image' | 'other'>(series.map((s) => s.key));
    const legend = el('div', 'legend-row');
    const chart = el('div', 'bar-list');

    const drawNav = (): void => {
      const totals = nav.map((row) =>
        series.reduce((sum, item) => sum + (active.has(item.key) ? row[item.key] : 0), 0),
      );

      const maxTotal = Math.max(1, ...totals);

      chart.textContent = '';

      nav.forEach((step, idx) => {
        const total = totals[idx] ?? 0;
        const row = el('div', 'bar-row');
        const track = el('div', 'stack-track');

        for (const item of series) {
          if (!active.has(item.key)) continue;

          const val = step[item.key];

          if (val <= 0) continue;

          const seg = el('span', 'stack-seg');

          seg.style.width = `${((val / maxTotal) * 100).toFixed(2)}%`;
          seg.style.background = item.color;
          seg.addEventListener('mousemove', (ev) => {
            if (ev instanceof MouseEvent) showTip(ev, `${step.step} · ${item.key}: ${kb(val)}`);
          });
          seg.addEventListener('mouseleave', hideTip);
          track.append(seg);
        }

        const lbl = el('span', 'bar-label', step.step);

        lbl.title = step.step;
        row.append(lbl, track, el('span', 'bar-val', `${kb(total)} · ${String(step.rscRequests)} RSC`));
        chart.append(row);
      });
    };

    for (const item of series) {
      const btn = el('button', 'series-pill');
      const sw = el('span', 'swatch');

      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'true');
      sw.style.background = item.color;
      btn.append(sw, item.key);
      btn.addEventListener('click', () => {
        if (active.has(item.key) && active.size > 1) active.delete(item.key);
        else active.add(item.key);

        btn.setAttribute('aria-pressed', String(active.has(item.key)));
        drawNav();
      });
      legend.append(btn);
    }

    drawNav();
    card.append(head, legend, chart);
    navPanel.append(card);
  }

  const pagesPanel = document.getElementById('panel-pages');

  if (pagesPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    let gzipMode = true;
    const rawBtn = el('button', 'ctl-btn', 'Raw');
    const gzBtn = el('button', 'ctl-btn', 'Gzip');

    rawBtn.type = 'button';
    gzBtn.type = 'button';
    controls.append(gzBtn, rawBtn);
    head.append(el('h2', undefined, 'Page Payload Sizes (HTML & JS)'), controls);
    const wrap = el('div', 'table-wrap');

    const drawPages = (): void => {
      rawBtn.setAttribute('aria-pressed', String(!gzipMode));
      gzBtn.setAttribute('aria-pressed', String(gzipMode));
      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      for (const h of ['URL', 'HTML', 'Scripts', 'Total']) hrow.append(el('th', h === 'URL' ? undefined : 'num', h));

      thead.append(hrow);
      const tbody = el('tbody');

      for (const p of pages) {
        const html = gzipMode ? p.htmlGzipBytes : p.htmlBytes;
        const js = gzipMode ? p.scriptsGzipBytes : p.scriptsBytes;
        const tr = el('tr');

        tr.append(
          el('td', 'mono', p.url),
          el('td', 'num', kb(html)),
          el('td', 'num', kb(js)),
          el('td', 'num', kb(html + js)),
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.textContent = '';
      wrap.append(table);
    };

    rawBtn.addEventListener('click', () => {
      gzipMode = false;
      drawPages();
    });
    gzBtn.addEventListener('click', () => {
      gzipMode = true;
      drawPages();
    });
    drawPages();
    card.append(head, wrap);
    pagesPanel.append(card);
  }

  const pagPanel = document.getElementById('panel-pagination');

  if (pagPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, `Pagination Click Latency (${String(pagDelay)} ms server delay)`));

    if (pagListings.length === 0) {
      card.append(el('div', 'empty', 'No pagination measurements recorded.'));
    } else {
      const wrap = el('div', 'table-wrap');

      wrap.style.marginTop = '.85rem';
      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      for (const h of [
        'Listing URL',
        'No batch (med)',
        'With batch (med)',
        'No batch (worst)',
        'With batch (worst)',
        'Delta',
      ])
        hrow.append(el('th', h === 'Listing URL' ? undefined : 'num', h));

      thead.append(hrow);
      const tbody = el('tbody');

      for (const item of pagListings) {
        const diff = item.wiMed - item.woMed;
        const tr = el('tr');
        const tdDelta = el('td', 'num');

        tdDelta.append(
          el('span', `chip ${diff <= 0 ? 'chip-ok' : 'chip-bad'}`, `${diff >= 0 ? '+' : ''}${diff.toFixed(0)} ms`),
        );
        tr.append(
          el('td', 'mono', item.url),
          el('td', 'num', `${item.woMed.toFixed(0)} ms`),
          el('td', 'num', `${item.wiMed.toFixed(0)} ms`),
          el('td', 'num', `${item.woWorst.toFixed(0)} ms`),
          el('td', 'num', `${item.wiWorst.toFixed(0)} ms`),
          tdDelta,
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.append(table);
      card.append(wrap);
    }

    pagPanel.append(card);
  }
}

/** Renders the interactive Load & Wire-Budget Observatory HTML from `files/load-test.json`. */
export function renderLoadDashboard(rawJson: unknown): string {
  const posts = n(f(rawJson, 'posts'));
  const times = arr(f(rawJson, 'times'));
  const budgets = arr(f(rawJson, 'budgets'));
  const passed = budgets.filter((b) => n(f(b, 'measured')) <= n(f(b, 'atMost'))).length;
  const totalBuildSec = times.reduce<number>((sum, item) => sum + n(f(item, 'seconds')), 0);
  const searchBytes = n(f(f(rawJson, 'sizes'), 'searchIndexBytes'));
  const measuredAt = s(f(rawJson, 'measuredAt'));

  const kpis: DashboardKpi[] = [
    {
      label: 'Budgets passing',
      value: `${String(passed)} / ${String(budgets.length)}`,
      tone: passed === budgets.length ? 'ok' : 'bad',
      sub: passed === budgets.length ? 'All within limits' : 'Check Budgets tab',
    },
    { label: 'Workload size', value: `${String(posts)} posts`, sub: 'Generated per locale', tone: 'accent' },
    { label: 'Combined step time', value: `${totalBuildSec.toFixed(1)} s`, sub: `${String(times.length)} timed steps` },
    { label: 'Search index', value: fmtKb(searchBytes), sub: measuredAt.slice(0, 10) || undefined },
  ];

  return renderDashboardPage({
    family: 'load',
    title: `Load test (${String(posts)} posts)`,
    subtitle:
      'Interactive budget utilization gauges, wire transfer composition, page payloads, and pagination latency.',
    badge: 'Load observatory',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'budgets', label: 'Budgets', badge: `${String(passed)}/${String(budgets.length)}` },
      { id: 'navigation', label: 'Wire Navigation' },
      { id: 'pages', label: 'Pages & Assets' },
      { id: 'pagination', label: 'Pagination' },
    ],
    kpis,
    data: rawJson,
    extraStyle: LOAD_STYLE,
    links: [{ label: 'Raw JSON', href: '../files/load-test.json' }],
    initScript: `(${renderLoadApp.toString()})();`,
  });
}
