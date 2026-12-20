/**
 * Dedicated interactive Load & Wire-Budget Observatory (`load/index.html`).
 *
 * Reads `files/load-test.json` and renders:
 *     - Overview: tightest budgets (with 100% marker line) & build step times.
 *     - Budgets: utilization gauges with 100% reference marker, filter & sort.
 *     - Wire Navigation: interactive stacked transfer chart (toggleable series + tooltips).
 *     - Pages & Assets: stacked HTML + JS horizontal bar chart per route (`Gzip | Raw`) + payload table.
 *     - Pagination: grouped comparison bars (`withoutBatches` vs `withBatches`) + individual click burst sparklines.
 */
import { renderDashboardPage, type DashboardKpi, type PreviousRunLink } from './kit.ts';

const f = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
const n = (v: unknown, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fb);
const s = (v: unknown, fb = ''): string => (typeof v === 'string' ? v : fb);
const arr = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);
const fmtKb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} kB`;

const LOAD_STYLE = `
.stack-track{display:flex;height:.95rem;border-radius:999px;background:var(--surface-alt);overflow:hidden}
.stack-seg{height:100%}
.legend-row{display:flex;flex-wrap:wrap;gap:.48rem;margin-bottom:.85rem}
.series-pill{display:inline-flex;align-items:center;gap:.38rem;padding:.24rem .62rem;border-radius:999px;border:1px solid var(--border-soft);background:var(--bg);font:600 .73rem var(--mono);color:var(--fg);cursor:pointer}
.series-pill[aria-pressed='false']{opacity:.38}
.swatch{width:.62rem;height:.62rem;border-radius:3px}
.pag-card{padding:.9rem 1rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);margin-bottom:.75rem}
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
      woClicks: gl(gf(wo, 'clicksMs')).map(gn),
      wiClicks: gl(gf(wi, 'clicksMs')).map(gn),
    };
  });

  const kb = (b: number): string => `${(b / 1024).toFixed(1)} kB`;

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const svgEl = (tag: string, attrs: Readonly<Record<string, string>>): SVGElement => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);

    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);

    return node;
  };

  const showTip = (ev: MouseEvent, text: string): void => {
    tip.textContent = text;
    tip.hidden = false;
    tip.style.left = `${String(Math.min(window.innerWidth - 200, Math.max(12, ev.clientX + 12)))}px`;
    tip.style.top = `${String(Math.min(window.innerHeight - 60, Math.max(12, ev.clientY - 12)))}px`;
  };

  const hideTip = (): void => {
    tip.hidden = true;
  };

  // --- OVERVIEW ---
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
      const row = el('div', 'bar-row interactive');
      const track = el('span', 'bar-track');
      const tone = b.measured > b.atMost ? 'bad' : b.pct >= 75 ? 'warn' : 'ok';
      const fill = el('span', `bar-fill ${tone}`);

      fill.style.width = `${Math.min(100, Math.max(2, b.pct)).toFixed(1)}%`;
      track.append(fill);
      row.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent)
          showTip(
            ev,
            `${b.label}\nMeasured: ${b.measured.toFixed(1)} · Limit: ${b.atMost.toFixed(1)} (${b.pct.toFixed(1)}%)`,
          );
      });
      row.addEventListener('mouseleave', hideTip);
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

  // --- BUDGETS ---
  const budgetsPanel = document.getElementById('panel-budgets');

  if (budgetsPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    const search = el('input', 'search-input');
    const modeSel = el('select', 'select-input');
    const sortSel = el('select', 'select-input');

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

    for (const [val, label] of [
      ['tightest', 'Sort: Tightest'],
      ['headroom', 'Sort: Most headroom'],
      ['alpha', 'Sort: Name'],
    ] as const) {
      const opt = el('option', undefined, label);

      opt.value = val;
      sortSel.append(opt);
    }

    controls.append(search, modeSel, sortSel);
    head.append(el('h2', undefined, 'Budget Utilization'), controls);
    const body = el('div', 'bar-list');

    const drawBudgets = (): void => {
      const q = search.value.trim().toLowerCase();

      const filtered = budgets
        .map((b) => ({ ...b, pct: b.atMost > 0 ? (b.measured / b.atMost) * 100 : 100 }))
        .filter((b) => b.label.toLowerCase().includes(q))
        .filter((b) =>
          modeSel.value === 'over' ? b.measured > b.atMost : modeSel.value === 'tight' ? b.pct >= 75 : true,
        );

      if (sortSel.value === 'tightest') filtered.sort((a, b) => b.pct - a.pct);
      else if (sortSel.value === 'headroom') filtered.sort((a, b) => a.pct - b.pct);
      else filtered.sort((a, b) => a.label.localeCompare(b.label));

      body.textContent = '';

      if (filtered.length === 0) {
        body.append(el('div', 'empty', 'No budgets match the current filter.'));

        return;
      }

      for (const b of filtered) {
        const row = el('div', 'bar-row interactive');
        const track = el('span', 'bar-track');
        const tone = b.measured > b.atMost ? 'bad' : b.pct >= 75 ? 'warn' : 'ok';
        const fill = el('span', `bar-fill ${tone}`);

        fill.style.width = `${Math.min(100, Math.max(2, (b.pct / 110) * 100)).toFixed(1)}%`;
        const marker = el('span', 'bar-marker');

        marker.style.left = `${((100 / 110) * 100).toFixed(1)}%`;
        marker.title = '100% budget limit';
        track.append(fill, marker);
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
    sortSel.addEventListener('change', drawBudgets);
    drawBudgets();
    card.append(head, body, el('p', 'card-note', 'Vertical tick marks the 100% budget ceiling.'));
    budgetsPanel.append(card);
  }

  // --- WIRE NAVIGATION ---
  const navPanel = document.getElementById('panel-navigation');

  if (navPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');

    head.append(el('h2', undefined, 'Wire Transfer Breakdown by Step'));

    const series = [
      { key: 'HTML' as const, color: 'var(--g-core)' },
      { key: 'RSC' as const, color: 'var(--g-adapter)' },
      { key: 'JS' as const, color: 'var(--g-tooling)' },
      { key: 'image' as const, color: 'var(--g-runtime)' },
      { key: 'other' as const, color: 'var(--muted)' },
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
          if (!active.has(item.key) || step[item.key] <= 0) continue;

          const seg = el('span', 'stack-seg');

          seg.style.width = `${((step[item.key] / maxTotal) * 100).toFixed(2)}%`;
          seg.style.background = item.color;
          seg.addEventListener('mousemove', (ev) => {
            if (ev instanceof MouseEvent) showTip(ev, `${step.step} · ${item.key}: ${kb(step[item.key])}`);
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

  // --- PAGES & ASSETS (STACKED CHART + TABLE) ---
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
    head.append(el('h2', undefined, 'Page Payload Sizes (HTML + JS)'), controls);
    const chartBox = el('div', 'bar-list');
    const wrap = el('div', 'table-wrap');

    wrap.style.marginTop = '1rem';

    const drawPages = (): void => {
      rawBtn.setAttribute('aria-pressed', String(!gzipMode));
      gzBtn.setAttribute('aria-pressed', String(gzipMode));

      const maxTot = Math.max(
        1,
        ...pages.map((p) => (gzipMode ? p.htmlGzipBytes + p.scriptsGzipBytes : p.htmlBytes + p.scriptsBytes)),
      );

      chartBox.textContent = '';

      for (const p of pages) {
        const html = gzipMode ? p.htmlGzipBytes : p.htmlBytes;
        const js = gzipMode ? p.scriptsGzipBytes : p.scriptsBytes;
        const row = el('div', 'bar-row');
        const track = el('div', 'stack-track');
        const segH = el('span', 'stack-seg');
        const segJ = el('span', 'stack-seg');

        segH.style.width = `${((html / maxTot) * 100).toFixed(2)}%`;
        segH.style.background = 'var(--g-core)';
        segJ.style.width = `${((js / maxTot) * 100).toFixed(2)}%`;
        segJ.style.background = 'var(--g-tooling)';
        track.append(segH, segJ);
        track.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent) showTip(ev, `${p.url}\nHTML: ${kb(html)} · JS: ${kb(js)}`);
        });
        track.addEventListener('mouseleave', hideTip);
        row.append(el('span', 'bar-label', p.url), track, el('span', 'bar-val', kb(html + js)));
        chartBox.append(row);
      }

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
    card.append(head, chartBox, wrap);
    pagesPanel.append(card);
  }

  // --- PAGINATION (PAIRED BARS + CLICK SPARKLINE) ---
  const pagPanel = document.getElementById('panel-pagination');

  if (pagPanel !== null) {
    const card = el('section', 'card');

    card.append(
      el('h2', undefined, `Pagination Click Latency (${String(pagDelay)} ms server delay)`),
      el('p', 'card-note', 'Comparing burst click latency without vs with listing batches.'),
    );

    if (pagListings.length === 0) {
      card.append(el('div', 'empty', 'No pagination measurements recorded.'));
    } else {
      const box = el('div');

      box.style.marginTop = '.85rem';
      const maxMs = Math.max(1, ...pagListings.flatMap((l) => [l.woWorst, l.wiWorst, ...l.woClicks, ...l.wiClicks]));

      for (const item of pagListings) {
        const pc = el('div', 'pag-card');
        const diff = item.wiMed - item.woMed;
        const ph = el('div', 'card-head');

        ph.style.marginBottom = '.55rem';
        ph.append(
          el('span', 'mono', item.url),
          el(
            'span',
            `chip ${diff <= 0 ? 'chip-ok' : 'chip-bad'}`,
            `Median Δ ${diff >= 0 ? '+' : ''}${diff.toFixed(0)} ms`,
          ),
        );

        const bars = el('div', 'bar-list');

        for (const [label, med, worst, tone] of [
          ['Without batches', item.woMed, item.woWorst, 'warn'],
          ['With batches', item.wiMed, item.wiWorst, 'ok'],
        ] as const) {
          const row = el('div', 'bar-row');
          const track = el('span', 'bar-track');
          const fill = el('span', `bar-fill ${tone}`);

          fill.style.width = `${Math.max(2, (med / maxMs) * 100).toFixed(1)}%`;
          const worstMark = el('span', 'bar-marker');

          worstMark.style.left = `${Math.min(99, (worst / maxMs) * 100).toFixed(1)}%`;
          worstMark.title = `Worst: ${worst.toFixed(0)} ms`;
          track.append(fill, worstMark);
          row.append(
            el('span', 'bar-label', label),
            track,
            el('span', 'bar-val', `med ${med.toFixed(0)} ms · worst ${worst.toFixed(0)} ms`),
          );
          bars.append(row);
        }

        // Mini click-burst sparkline comparing raw clicks.
        const maxClicks = Math.max(item.woClicks.length, item.wiClicks.length);

        pc.append(ph, bars);

        if (maxClicks > 1) {
          const sw = 420;
          const sh = 54;

          const svg = svgEl('svg', {
            viewBox: `0 0 ${String(sw)} ${String(sh)}`,
            class: 'svg-chart',
            style: 'margin-top:.55rem;max-width:440px',
          });

          const lineOf = (vals: readonly number[], color: string): void => {
            if (vals.length < 2) return;

            const pts = vals
              .map(
                (v, i) =>
                  `${((i / (vals.length - 1)) * (sw - 16) + 8).toFixed(1)},${(sh - 8 - (v / maxMs) * (sh - 16)).toFixed(1)}`,
              )
              .join(' ');

            svg.append(
              svgEl('polyline', {
                points: pts,
                fill: 'none',
                stroke: color,
                'stroke-width': '2',
                'stroke-linecap': 'round',
              }),
            );
          };

          lineOf(item.woClicks, 'var(--warn)');
          lineOf(item.wiClicks, 'var(--ok)');
          pc.append(svg);
        }

        box.append(pc);
      }

      card.append(box);
    }

    pagPanel.append(card);
  }
}

/** Renders the interactive Load & Wire-Budget Observatory HTML from `files/load-test.json`. */
export function renderLoadDashboard(
  rawJson: unknown,
  options: { readonly run?: string | undefined; readonly previousRuns?: readonly PreviousRunLink[] | undefined } = {},
): string | undefined {
  const times = arr(f(rawJson, 'times'));
  const budgets = arr(f(rawJson, 'budgets'));

  if (times.length === 0 && budgets.length === 0) return undefined;

  const posts = n(f(rawJson, 'posts'));
  const passed = budgets.filter((b) => n(f(b, 'measured')) <= n(f(b, 'atMost'))).length;
  const totalBuildSec = times.reduce<number>((sum, item) => sum + n(f(item, 'seconds')), 0);
  const searchBytes = n(f(f(rawJson, 'sizes'), 'searchIndexBytes'));
  const env = f(rawJson, 'environment');
  const envChip = env === undefined ? undefined : `${s(f(env, 'platform'))} · ${s(f(env, 'nodeVersion'))}`;

  const kpis: DashboardKpi[] = [
    {
      label: 'Budgets passing',
      value: `${String(passed)} / ${String(budgets.length)}`,
      tone: passed === budgets.length ? 'ok' : 'bad',
      sub: passed === budgets.length ? 'All within limits' : 'Check Budgets tab',
    },
    { label: 'Workload size', value: `${String(posts)} posts`, sub: 'Generated per locale', tone: 'accent' },
    { label: 'Combined step time', value: `${totalBuildSec.toFixed(1)} s`, sub: envChip },
    { label: 'Search index', value: fmtKb(searchBytes), sub: s(f(rawJson, 'measuredAt')).slice(0, 10) || undefined },
  ];

  return renderDashboardPage({
    family: 'load',
    title: `Load test (${String(posts)} posts)`,
    subtitle:
      'Budget utilization gauges with 100% ceiling markers, stacked wire navigation, page payloads, and click-burst pagination sparklines.',
    badge: 'Load observatory',
    run: options.run,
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
    links: [
      { label: 'Raw JSON', href: 'files/load-test.json' },
      { label: 'Markdown report', href: 'markdown.html' },
    ],
    previousRuns: options.previousRuns,
    initScript: `(${renderLoadApp.toString()})();`,
  });
}
