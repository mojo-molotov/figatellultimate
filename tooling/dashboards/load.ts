/**
 * Dedicated mobile-first Load & Wire-Budget Observatory (`load/index.html`).
 *
 * Modular tabs: Overview (tightest budgets, build times, generated sizes & runner telemetry), Budgets (clickable risk
 * summary strip, category buttons, 100% ceiling marker, sort & search), Downloads (interactive stacked series
 * chart), Pages (stacked HTML + JS chart, Raw, Gzip or Brotli, + table), and Pagination (Scandola two-series
 * paired latency bars + spacious labeled click-burst sparklines).
 */
import {
  arr,
  type DashboardKpi,
  type DashboardRun,
  type DashRuntime,
  f,
  num,
  renderDashboardPage,
  runOf,
  str,
} from './kit.ts';
import { BROTLI_LABEL } from '../sizes.ts';

const fmtKb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KiB`;

const LOAD_STYLE = `
.stack-track{grid-column:1/-1;order:3;display:flex;height:14px;border-radius:var(--r-sm);background:var(--surface-alt);overflow:hidden}
.stack-seg{height:100%}
.legend-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.series-btn{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 12px;border-radius:var(--r-md);border:1px solid var(--border-soft);background:var(--bg);font:500 13.5px var(--mono);color:var(--fg);cursor:pointer}
.series-btn[aria-pressed='false']{opacity:.38}
.swatch{width:10px;height:10px;border-radius:2px}
.pag-card{padding:18px 20px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);margin-bottom:16px}
.ctl-btn[hidden]{display:none}
.card h2+.ctl-btn,.ctl-btn:not([hidden])+.bar-list{margin-top:12px}
.stat-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:16px}
.stat-tile{padding:14px 16px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);display:grid;gap:4px}
.risk-strip{display:flex;gap:10px;margin-bottom:16px}
.risk-tile{display:flex;justify-content:space-between;align-items:center;min-height:48px;padding:10px 16px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);color:var(--fg);font:500 14px var(--sans);cursor:pointer;text-align:left}
.risk-tile:hover{border-color:var(--border);background:var(--surface-alt)}
.risk-tile[aria-pressed='true']{border-color:var(--fg);background:var(--surface-alt)}
@media(min-width:640px){.stat-grid{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.risk-strip .button-row{width:100%}.risk-strip .risk-tile{flex:1 0 auto}}
@media(min-width:760px){.stack-track{grid-column:auto;order:0}}
`;

function mountLoadOverview(rt: DashRuntime, raw: unknown): void {
  const overview = document.getElementById('panel-overview');

  if (overview === null) return;

  const times = rt
    .arr(rt.f(raw, 'times'))
    .map((t) => ({ step: rt.s(rt.f(t, 'step')), seconds: rt.n(rt.f(t, 'seconds')) }));

  const budgets = rt.arr(rt.f(raw, 'budgets')).map((b) => ({
    label: rt.s(rt.f(b, 'label')).replace('(kB)', '(KiB)'),
    measured: rt.n(rt.f(b, 'measured')),
    atMost: rt.n(rt.f(b, 'atMost')),
  }));

  const grid = rt.el('div', 'grid-2');
  const bCard = rt.el('section', 'card');

  bCard.append(rt.el('h2', undefined, 'Closest to their limit'));
  const bList = rt.el('div', 'bar-list');

  bList.style.marginTop = '16px';

  for (const b of budgets
    .map((x) => ({ ...x, pct: x.atMost > 0 ? (x.measured / x.atMost) * 100 : 100 }))
    .sort((a, b2) => b2.pct - a.pct)
    .slice(0, 7)) {
    const row = rt.barRow(
      b.label,
      b.pct,
      `${b.pct.toFixed(0)}%`,
      b.measured > b.atMost ? 'bad' : b.pct >= 75 ? 'warn' : 'ok',
    );

    row.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(ev, `${b.label}\nMeasured: ${b.measured.toFixed(1)} / Limit: ${b.atMost.toFixed(1)}`);
    });
    row.addEventListener('mouseleave', rt.hideTip);
    bList.append(row);
  }

  bCard.append(bList);

  const tCard = rt.el('section', 'card');

  tCard.id = 'load-times';
  tCard.append(rt.el('h2', undefined, 'Build and command times'));
  const maxT = Math.max(1, ...times.map((t) => t.seconds));
  const tList = rt.el('div', 'bar-list');

  tList.style.marginTop = '16px';

  for (const t of [...times].sort((a, b) => b.seconds - a.seconds))
    tList.append(
      rt.barRow(
        t.step,
        (t.seconds / maxT) * 100,
        `${t.seconds.toFixed(2)} s`,
        t.step.includes('build') ? 'accent' : '',
      ),
    );

  tCard.append(tList);
  grid.append(bCard, tCard);
  overview.append(grid);

  const sizes = rt.f(raw, 'sizes');
  const env = rt.f(raw, 'environment');
  const shell = rt.f(raw, 'shell');
  const transitions = rt.f(raw, 'transitions');

  if (shell !== undefined || transitions !== undefined) {
    const kib = (bytes: unknown): string => `${(rt.n(bytes) / 1024).toFixed(1)} KiB`;
    const card = rt.el('section', 'card');
    const tiles = rt.el('div', 'stat-grid');

    card.append(
      rt.el('h2', undefined, 'First load and page changes'),
      rt.el(
        'p',
        'card-note',
        'The shell is downloaded once, with the first page. Each page change downloads the rest.',
      ),
    );

    const items: [string, string][] = [
      ...(shell === undefined
        ? []
        : ([
            [
              'Shell, scripts of every page (gzip)',
              `${kib(rt.f(rt.f(shell, 'scripts'), 'gzip'))}, ${String(rt.n(rt.f(shell, 'files')))} files`,
            ],
          ] satisfies [string, string][])),
      ...(transitions === undefined
        ? []
        : ([
            ['A page change, median', kib(rt.f(transitions, 'medianBytes'))],
            ['Its JavaScript alone, median', kib(rt.f(transitions, 'medianScriptBytes'))],
            [
              `The heaviest: ${rt.s(rt.f(rt.f(transitions, 'heaviest'), 'step'))}`,
              kib(rt.f(rt.f(transitions, 'heaviest'), 'bytes')),
            ],
          ] satisfies [string, string][])),
    ];

    for (const [label, value] of items) {
      const tile = rt.el('div', 'stat-tile');

      tile.append(rt.el('div', 'kpi-label', label), rt.el('div', 'mono', value));
      tiles.append(tile);
    }

    card.append(tiles);
    overview.append(card);
  }

  if (sizes !== undefined || env !== undefined) {
    const tele = rt.el('section', 'card');

    tele.append(rt.el('h2', undefined, 'Generated site and machine'));
    const sg = rt.el('div', 'stat-grid');

    const items: [string, string][] = [
      ['Blog files', rt.n(rt.f(sizes, 'blogFiles')).toLocaleString()],
      ['Typed getter calls', rt.n(rt.f(sizes, 'typedGetterCalls')).toLocaleString()],
      ['Generated bytes', `${(rt.n(rt.f(sizes, 'generatedBytes')) / (1024 * 1024)).toFixed(1)} MiB`],
      [
        'Client script files',
        `${String(rt.n(rt.f(rt.f(sizes, 'clientScripts'), 'files')))} (${(rt.n(rt.f(rt.f(sizes, 'clientScripts'), 'bytes')) / 1024).toFixed(0)} KiB)`,
      ],
      ['Runner CPU', rt.s(rt.f(env, 'cpuModel'), 'n/a')],
      ['Runtime', `${rt.s(rt.f(env, 'platform'))}, ${rt.s(rt.f(env, 'nodeVersion'))}`],
    ];

    for (const [k, v] of items) {
      const tile = rt.el('div', 'stat-tile');

      tile.append(rt.el('div', 'kpi-label', k), rt.el('div', 'mono', v));
      sg.append(tile);
    }

    tele.append(sg);
    overview.append(tele);
  }
}

function mountLoadBudgets(rt: DashRuntime, raw: unknown): void {
  const budgetsPanel = document.getElementById('panel-budgets');

  if (budgetsPanel === null) return;

  const budgets = rt.arr(rt.f(raw, 'budgets')).map((b) => ({
    label: rt.s(rt.f(b, 'label')).replace('(kB)', '(KiB)'),
    measured: rt.n(rt.f(b, 'measured')),
    atMost: rt.n(rt.f(b, 'atMost')),
  }));

  const catOf = (label: string): string => {
    const l = label.toLowerCase();

    if (l.includes('js gzip')) return 'JS';

    if (l.includes('html gzip')) return 'HTML';

    if (l.includes('(s)') || l.includes('build') || l.includes('typecheck')) return 'Build';

    if (l.includes('navigation') || l.includes('click') || l.includes('rsc') || l.includes('pagination'))
      return 'Navigation';

    return 'Other';
  };

  const card = rt.el('section', 'card');

  card.id = 'load-budgets';
  const head = rt.el('div', 'card-head');
  const controls = rt.el('div', 'controls');
  const search = rt.search('Filter budgets');
  const sortSel = rt.el('select', 'select-input');

  for (const [v, l] of [
    ['tightest', 'Sort: Tightest'],
    ['headroom', 'Sort: Most headroom'],
    ['alpha', 'Sort: Name'],
  ] as const) {
    const opt = rt.el('option', undefined, l);

    opt.value = v;
    sortSel.append(opt);
  }

  controls.append(search, rt.labeled(sortSel, 'Sort budgets'));
  head.append(rt.el('h2', undefined, 'Budgets used'), controls);

  const enriched = budgets.map((b) => ({
    ...b,
    cat: catOf(b.label),
    pct: b.atMost > 0 ? (b.measured / b.atMost) * 100 : 100,
  }));

  const overCount = enriched.filter((b) => b.measured > b.atMost).length;
  const tightCount = enriched.filter((b) => b.measured <= b.atMost && b.pct >= 75).length;
  const safeCount = enriched.length - overCount - tightCount;

  let riskMode: 'all' | 'over' | 'tight' | 'safe' = 'all';
  const riskStrip = rt.el('div', 'risk-strip');

  const riskBtns = (
    [
      ['over', 'Over budget', overCount, 'bad'],
      ['tight', 'Tight (75–100%)', tightCount, 'warn'],
      ['safe', 'Safe (< 75%)', safeCount, 'ok'],
    ] as const
  ).map(([mode, label, count, tone]) => {
    const btn = rt.el('button', 'risk-tile');

    btn.type = 'button';
    btn.dataset['risk'] = mode;
    btn.setAttribute('aria-pressed', 'false');
    btn.append(rt.el('span', undefined, label), rt.el('span', `chip chip-${tone}`, String(count)));
    btn.addEventListener('click', () => {
      riskMode = riskMode === mode ? 'all' : mode;
      draw();
    });
    riskStrip.append(btn);

    return btn;
  });

  const cats = ['All', 'Build', 'HTML', 'JS', 'Navigation', 'Other'];
  let activeCat = 'All';
  const catBar = rt.el('div', 'legend-row');

  const catBtns = cats.map((c) => {
    const b = rt.el('button', 'ctl-btn', c);

    b.type = 'button';
    b.dataset['cat'] = c;
    catBar.append(b);

    return b;
  });

  const body = rt.el('div', 'bar-list');

  const draw = (): void => {
    for (const b of riskBtns) b.setAttribute('aria-pressed', String(b.dataset['risk'] === riskMode));

    for (const b of catBtns) b.setAttribute('aria-pressed', String(b.dataset['cat'] === activeCat));

    const q = search.value.trim().toLowerCase();

    const filtered = enriched
      .filter((b) => (activeCat === 'All' || b.cat === activeCat) && b.label.toLowerCase().includes(q))
      .filter((b) =>
        riskMode === 'over'
          ? b.measured > b.atMost
          : riskMode === 'tight'
            ? b.measured <= b.atMost && b.pct >= 75
            : riskMode === 'safe'
              ? b.measured <= b.atMost && b.pct < 75
              : true,
      );

    if (sortSel.value === 'tightest') filtered.sort((a, b) => b.pct - a.pct);
    else if (sortSel.value === 'headroom') filtered.sort((a, b) => a.pct - b.pct);
    else filtered.sort((a, b) => a.label.localeCompare(b.label));

    body.textContent = '';

    if (filtered.length === 0) {
      body.append(rt.el('div', 'empty', 'No budgets match the current filter.'));

      return;
    }

    for (const b of filtered)
      body.append(
        rt.barRow(
          b.label,
          (b.pct / 110) * 100,
          `${b.measured.toFixed(1)} / ${b.atMost.toFixed(1)} (${b.pct.toFixed(0)}%)`,
          b.measured > b.atMost ? 'bad' : b.pct >= 75 ? 'warn' : 'ok',
          (100 / 110) * 100,
        ),
      );
  };

  for (const b of catBtns)
    b.addEventListener('click', () => {
      activeCat = b.dataset['cat'] ?? 'All';
      draw();
    });

  search.addEventListener('input', draw);
  sortSel.addEventListener('change', draw);
  draw();
  card.append(
    head,
    riskStrip,
    catBar,
    body,
    rt.el('p', 'card-note', 'Select a group to filter the list. The vertical line marks the limit.'),
  );
  budgetsPanel.append(card);
}

function mountLoadNav(rt: DashRuntime, raw: unknown): void {
  const kb = (b: number): string => `${(b / 1024).toFixed(1)} KiB`;

  const nav = rt.arr(rt.f(raw, 'navigation')).map((step) => {
    const bytes = rt.f(step, 'bytes');

    return {
      step: rt.s(rt.f(step, 'step')),
      rscRequests: rt.n(rt.f(step, 'rscRequests')),
      HTML: rt.n(rt.f(bytes, 'HTML')),
      RSC: rt.n(rt.f(bytes, 'RSC')),
      JS: rt.n(rt.f(bytes, 'JS')),
      image: rt.n(rt.f(bytes, 'image')),
      other: rt.n(rt.f(bytes, 'other')),
    };
  });

  const navPanel = document.getElementById('panel-navigation');

  if (navPanel !== null) {
    const card = rt.el('section', 'card');

    card.append(rt.el('h2', undefined, 'Data downloaded at each step'));

    const series = [
      { key: 'HTML' as const, color: 'var(--g-core)' },
      { key: 'RSC' as const, color: 'var(--g-adapter)' },
      { key: 'JS' as const, color: 'var(--accent)' },
      { key: 'image' as const, color: 'var(--g-kit)' },
      { key: 'other' as const, color: 'var(--border)' },
    ];

    const active = new Set(series.map((s) => s.key));
    const legend = rt.el('div', 'legend-row');

    legend.style.marginTop = '16px';
    const chart = rt.el('div', 'bar-list');

    const drawNav = (): void => {
      const totals = nav.map((r) => series.reduce((sum, it) => sum + (active.has(it.key) ? r[it.key] : 0), 0));
      const maxT = Math.max(1, ...totals);

      chart.textContent = '';
      nav.forEach((step, idx) => {
        const row = rt.el('div', 'bar-row');
        const track = rt.el('div', 'stack-track');

        for (const it of series) {
          if (!active.has(it.key) || step[it.key] <= 0) continue;

          const seg = rt.el('span', 'stack-seg');

          seg.style.width = `${((step[it.key] / maxT) * 100).toFixed(2)}%`;
          seg.style.background = it.color;
          seg.addEventListener('mousemove', (ev) => {
            if (ev instanceof MouseEvent) rt.tip(ev, `${step.step}, ${it.key}: ${kb(step[it.key])}`);
          });
          seg.addEventListener('mouseleave', rt.hideTip);
          track.append(seg);
        }

        row.append(
          rt.el('span', 'bar-label', step.step),
          track,
          rt.el('span', 'bar-val', `${kb(totals[idx] ?? 0)}, ${String(step.rscRequests)} RSC`),
        );
        chart.append(row);
      });
    };

    for (const it of series) {
      const btn = rt.el('button', 'series-btn');
      const sw = rt.el('span', 'swatch');

      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'true');
      sw.style.background = it.color;
      btn.append(sw, it.key);
      btn.addEventListener('click', () => {
        if (active.has(it.key) && active.size > 1) active.delete(it.key);
        else active.add(it.key);

        btn.setAttribute('aria-pressed', String(active.has(it.key)));
        drawNav();
      });
      legend.append(btn);
    }

    drawNav();
    card.append(legend, chart);
    navPanel.append(card);
  }
}

function mountLoadPages(rt: DashRuntime, raw: unknown): void {
  const kb = (b: number): string => `${(b / 1024).toFixed(1)} KiB`;

  const pages = rt.arr(rt.f(raw, 'pages')).map((p) => ({
    url: rt.s(rt.f(p, 'url')),
    html: rt.f(p, 'html'),
    scripts: rt.f(p, 'scripts'),
    own: rt.f(p, 'ownScripts'),
  }));

  const pagesPanel = document.getElementById('panel-pages');

  if (pagesPanel !== null) {
    const card = rt.el('section', 'card');
    const head = rt.el('div', 'card-head');
    const ctls = rt.el('div', 'controls');
    let mode = 'gzip';

    const modes = [
      ['raw', 'Raw'],
      ['gzip', 'Gzip'],
      ['brotli', rt.s(rt.f(raw, 'brotliLabel'))],
    ] as const;

    const buttons = modes.map(([key, label]) => {
      const button = rt.el('button', 'ctl-btn', label);

      button.type = 'button';
      button.addEventListener('click', () => {
        mode = key;
        drawPages();
      });

      return { key, button };
    });

    ctls.append(...buttons.map(({ button }) => button));
    head.append(rt.el('h2', undefined, 'Page sizes (HTML and JavaScript)'), ctls);
    const chartBox = rt.el('div', 'bar-list');
    const wrap = rt.el('div', 'table-wrap');

    wrap.style.marginTop = '20px';

    const drawPages = (): void => {
      for (const { key, button } of buttons) button.setAttribute('aria-pressed', String(key === mode));

      const shown = pages.map((p) => ({
        url: p.url,
        h: rt.n(rt.f(p.html, mode)),
        j: rt.n(rt.f(p.scripts, mode)),
        // Not measured: said so, never shown as zero.
        cells: [[p.html], [p.scripts], [p.own], [p.html, p.scripts]].map((parts) => {
          const sizes = parts.map((part) => rt.f(part, mode));

          return sizes.includes(undefined) ? 'n/a' : kb(sizes.reduce<number>((total, size) => total + rt.n(size), 0));
        }),
      }));

      const maxTot = Math.max(1, ...shown.map(({ h, j }) => h + j));

      chartBox.textContent = '';

      for (const { url, h, j } of shown) {
        const row = rt.el('div', 'bar-row');
        const track = rt.el('div', 'stack-track');
        const sH = rt.el('span', 'stack-seg');
        const sJ = rt.el('span', 'stack-seg');

        sH.style.width = `${((h / maxTot) * 100).toFixed(2)}%`;
        sH.style.background = 'var(--ink-bar)';
        sJ.style.width = `${((j / maxTot) * 100).toFixed(2)}%`;
        sJ.style.background = 'var(--accent)';
        track.append(sH, sJ);
        track.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent) rt.tip(ev, `${url}\nHTML: ${kb(h)}, JS: ${kb(j)}`);
        });
        track.addEventListener('mouseleave', rt.hideTip);
        row.append(rt.el('span', 'bar-label', url), track, rt.el('span', 'bar-val', kb(h + j)));
        chartBox.append(row);
      }

      const table = rt.el('table');
      const thead = rt.el('thead');
      const hr = rt.el('tr');

      for (const h of ['URL', 'HTML', 'Scripts', 'Without the shell', 'Total'])
        hr.append(rt.el('th', h === 'URL' ? undefined : 'num', h));

      thead.append(hr);
      const tbody = rt.el('tbody');

      for (const { url, cells } of shown) {
        const tr = rt.el('tr');

        tr.append(rt.el('td', 'mono', url), ...cells.map((cell) => rt.el('td', 'num', cell)));
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.textContent = '';
      wrap.append(table);
    };

    drawPages();
    card.append(
      head,
      chartBox,
      rt.legend([
        { color: 'var(--ink-bar)', label: 'HTML' },
        { color: 'var(--accent)', label: 'Client JavaScript' },
      ]),
      wrap,
    );
    pagesPanel.append(card);
  }
}

function mountLoadPagination(rt: DashRuntime, raw: unknown): void {
  const pag = rt.f(raw, 'pagination');
  const pagPanel = document.getElementById('panel-pagination');

  if (pagPanel !== null) {
    const listings = rt.arr(rt.f(pag, 'listings')).map((item) => {
      const wo = rt.f(item, 'withoutBatches');
      const wi = rt.f(item, 'withBatches');

      return {
        url: rt.s(rt.f(item, 'url')),
        woMed: rt.n(rt.f(wo, 'medianMs')),
        woWorst: rt.n(rt.f(wo, 'worstMs')),
        wiMed: rt.n(rt.f(wi, 'medianMs')),
        wiWorst: rt.n(rt.f(wi, 'worstMs')),
        woClicks: rt.arr(rt.f(wo, 'clicksMs')).map((v) => rt.n(v)),
        wiClicks: rt.arr(rt.f(wi, 'clicksMs')).map((v) => rt.n(v)),
      };
    });

    const card = rt.el('section', 'card');

    card.append(
      rt.el(
        'h2',
        undefined,
        `Time of a pagination click (${String(rt.n(rt.f(pag, 'serverDelayMs')))} ms server delay)`,
      ),
      rt.legend([
        { color: 'var(--ink-bar)', label: 'Without batches (median)' },
        { color: 'var(--accent)', label: 'With batches (median)' },
        { color: 'var(--fg)', label: 'Worst click', shape: 'line' },
      ]),
    );

    if (listings.length === 0) {
      card.append(rt.el('div', 'empty', 'No pagination measurements recorded.'));
    } else {
      const maxMs = Math.max(1, ...listings.flatMap((l) => [l.woWorst, l.wiWorst, ...l.woClicks, ...l.wiClicks]));

      for (const item of listings) {
        const pc = rt.el('div', 'pag-card');
        const diff = item.wiMed - item.woMed;
        const ph = rt.el('div', 'card-head');

        ph.style.marginBottom = '12px';
        ph.append(
          rt.el('span', 'mono', item.url),
          rt.el(
            'span',
            `chip ${diff <= 0 ? 'chip-ok' : 'chip-bad'}`,
            `Median Δ ${diff >= 0 ? '+' : ''}${diff.toFixed(0)} ms`,
          ),
        );
        const bars = rt.el('div', 'bar-list');

        bars.append(
          rt.barRow(
            'Without batches',
            (item.woMed / maxMs) * 100,
            `med ${item.woMed.toFixed(0)} ms, worst ${item.woWorst.toFixed(0)} ms`,
            '',
            (item.woWorst / maxMs) * 100,
          ),
          rt.barRow(
            'With batches',
            (item.wiMed / maxMs) * 100,
            `med ${item.wiMed.toFixed(0)} ms, worst ${item.wiWorst.toFixed(0)} ms`,
            'accent',
            (item.wiWorst / maxMs) * 100,
          ),
        );
        pc.append(ph, bars);

        const clicksLen = Math.max(item.woClicks.length, item.wiClicks.length);

        if (clicksLen > 1) {
          const sw = 640;
          const sh = 136;
          const padL = 56;
          const padR = 20;
          const padT = 16;
          const padB = 28;
          const wrap = rt.el('div', 'chart-scroll');

          wrap.style.marginTop = '14px';

          const svg = rt.svg('svg', {
            viewBox: `0 0 ${String(sw)} ${String(sh)}`,
            class: 'svg-chart',
            style: 'min-width:460px;max-width:680px',
          });

          for (const [val, y] of [
            [maxMs, padT],
            [maxMs / 2, padT + (sh - padT - padB) / 2],
            [0, sh - padB],
          ] as const) {
            svg.append(
              rt.svg('line', {
                x1: String(padL),
                x2: String(sw - padR),
                y1: y.toFixed(1),
                y2: y.toFixed(1),
                stroke: 'var(--border-soft)',
              }),
            );

            const lbl = rt.svg('text', {
              x: String(padL - 8),
              y: (y + 4).toFixed(1),
              'text-anchor': 'end',
              fill: 'var(--muted)',
              'font-size': '11.5',
              'font-family': 'var(--mono)',
            });

            lbl.textContent = `${String(Math.round(val))} ms`;
            svg.append(lbl);
          }

          const plot = (vals: readonly number[], color: string, name: string): void => {
            const pts = vals.map(
              (v, i) =>
                [
                  padL + (i / Math.max(1, vals.length - 1)) * (sw - padL - padR),
                  sh - padB - (v / maxMs) * (sh - padT - padB),
                ] as const,
            );

            rt.plotSeries(
              svg,
              pts,
              color,
              (idx) => `${name}, Click #${String(idx + 1)}: ${(vals[idx] ?? 0).toFixed(0)} ms`,
            );
          };

          plot(item.woClicks, 'var(--ink-bar)', 'Without batches');
          plot(item.wiClicks, 'var(--accent)', 'With batches');
          wrap.append(svg);
          pc.append(wrap);
        }

        card.append(pc);
      }
    }

    pagPanel.append(card);
  }
}

/** Renders the interactive Load & Wire-Budget Observatory HTML from `files/load-test.json`. */
export function renderLoadDashboard(rawJson: unknown, options: DashboardRun = {}): string | undefined {
  const times = arr(f(rawJson, 'times'));
  const budgets = arr(f(rawJson, 'budgets'));

  if (times.length === 0 && budgets.length === 0) return undefined;

  const posts = num(f(rawJson, 'posts'));
  const passed = budgets.filter((b) => num(f(b, 'measured')) <= num(f(b, 'atMost'))).length;

  const tight = budgets.filter((b) => {
    const limit = num(f(b, 'atMost'));
    const measured = num(f(b, 'measured'));

    return limit > 0 && measured >= 0.95 * limit && measured <= limit;
  }).length;

  const totalBuildSec = times.reduce<number>((sum, item) => sum + num(f(item, 'seconds')), 0);
  const searchBytes = num(f(f(rawJson, 'sizes'), 'searchIndexBytes'));
  const env = f(rawJson, 'environment');
  const envChip = env === undefined ? undefined : `${str(f(env, 'platform'))}, ${str(f(env, 'nodeVersion'))}`;

  const kpis: DashboardKpi[] = [
    {
      label: 'Budgets passing',
      tab: 'budgets',
      target: 'load-budgets',
      targetLabel: 'Budgets used',
      value: budgets.length === 0 ? 'n/a' : `${String(passed)} / ${String(budgets.length)}`,
      tone: budgets.length === 0 ? 'neutral' : passed === budgets.length ? 'ok' : 'bad',
      sub: budgets.length === 0 ? 'No data' : passed === budgets.length ? 'All within limits' : 'See the Budgets tab',
    },
    { label: 'Workload size', value: `${String(posts)} posts`, sub: 'Generated per locale' },
    {
      label: 'Combined step time',
      tab: 'overview',
      target: 'load-times',
      targetLabel: 'Build and command times',
      value: times.length > 0 ? `${totalBuildSec.toFixed(1)} s` : 'n/a',
      sub: envChip,
    },
    {
      label: 'Search index',
      value: searchBytes > 0 ? fmtKb(searchBytes) : 'n/a',
      sub: str(f(rawJson, 'measuredAt')).slice(0, 10) || undefined,
    },
  ];

  return renderDashboardPage({
    family: 'load',
    title: `Load test (${String(posts)} posts)`,
    subtitle:
      budgets.length === 0
        ? 'No budget measurements available.'
        : `${String(budgets.length - passed)} over budget, ${String(tight)} within 5% of the limit. Review the tightest budgets first.`,
    ...runOf(options),
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'budgets', label: 'Budgets', badge: `${String(passed)}/${String(budgets.length)}` },
      { id: 'navigation', label: 'Downloads' },
      { id: 'pages', label: 'Pages' },
      { id: 'pagination', label: 'Pagination' },
    ],
    kpis,
    data: { ...(typeof rawJson === 'object' ? rawJson : {}), brotliLabel: BROTLI_LABEL },
    extraStyle: LOAD_STYLE,
    clientFns: [mountLoadOverview, mountLoadBudgets, mountLoadNav, mountLoadPages, mountLoadPagination],
  });
}
