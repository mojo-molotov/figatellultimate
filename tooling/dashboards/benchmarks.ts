/**
 * Dedicated interactive Performance & Profiling Studio (`benchmarks/index.html`).
 *
 * Modular tabs: Overview (Duration vs Peak Memory scatter with Log/Linear + Focus zoom + SVG export, CPU parallelism),
 * Duration & Spread (Min–IQR–Median–Max whisker plot with individual hyperfine run dots `timesMs` + Step A vs B
 * comparator + full table), Attribution & Savings (baseline, workers, caches, runner hardware), Memory, Flame Graphs.
 */
import {
  arr,
  f,
  num,
  renderDashboardPage,
  str,
  type DashboardKpi,
  type DashRuntime,
  type PreviousRunLink,
} from './kit.ts';

const fmtSec = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
const fmtMib = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;

const BENCH_STYLE = `
.whisker-row{display:grid;grid-template-columns:minmax(10rem,18rem) minmax(0,1fr) 9rem;align-items:center;gap:.75rem;padding:.42rem 0;border-bottom:1px solid var(--border-soft);font-size:.8rem}
.whisker-row:last-child{border-bottom:0}
.whisker-track{position:relative;height:1.45rem;background:var(--surface-alt);border-radius:8px}
.whisker-line{position:absolute;top:50%;height:2px;background:var(--muted);transform:translateY(-50%);border-radius:999px}
.whisker-box{position:absolute;top:24%;height:52%;background:var(--accent-soft);border:1.5px solid var(--accent);border-radius:4px}
.whisker-med{position:absolute;top:14%;height:72%;width:2.5px;background:var(--accent-2);transform:translateX(-50%);border-radius:999px}
.whisker-dot{position:absolute;top:50%;width:6px;height:6px;border-radius:999px;background:var(--fg);opacity:.65;transform:translate(-50%,-50%)}
.insight-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:.85rem}
.insight-card{padding:1rem 1.15rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);display:flex;flex-direction:column;gap:.35rem}
.insight-val{font:700 1.45rem var(--mono)}
.cmp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:.75rem;margin-top:.85rem}
.profile-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(17rem,1fr));gap:.75rem}
.profile-card{display:flex;flex-direction:column;gap:.38rem;padding:.95rem 1.05rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg)}
.profile-card:hover{border-color:var(--accent);text-decoration:none}
.profile-title{font:700 .85rem var(--mono);color:var(--fg)}
@media(max-width:720px){.whisker-row{grid-template-columns:minmax(0,1fr) auto}.whisker-track{grid-column:1/-1}}
`;

function mountBenchOverview(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-overview');

  if (panel === null) return;

  const steps = rt.arr(rt.f(raw, 'steps')).map((x) => ({
    label: rt.s(rt.f(x, 'label')),
    meanMs: rt.n(rt.f(x, 'meanMs')),
    medianMs: rt.n(rt.f(x, 'medianMs')),
    cvPct: rt.n(rt.f(x, 'cvPct')),
    cpuMs: rt.n(rt.f(x, 'cpuMs')),
    peakBytes: rt.n(rt.f(x, 'peakBytes')),
    memLabel: rt.s(rt.f(x, 'memoryLabel')),
  }));

  const fmtS = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
  const fmtM = (b: number): string => `${(b / (1024 * 1024)).toFixed(1)} MiB`;

  const grid = rt.el('div', 'grid-2');
  const sCard = rt.el('section', 'card');
  const sHead = rt.el('div', 'card-head');
  const sCtls = rt.el('div', 'controls');
  let logScale = false;
  let hideNext = false;
  let latestSvg: SVGElement | undefined;
  const logBtn = rt.el('button', 'ctl-btn', 'Log scale');
  const zoomBtn = rt.el('button', 'ctl-btn', 'Focus figatellultimate');
  const expBtn = rt.el('button', 'ctl-btn', 'Export SVG');

  for (const b of [logBtn, zoomBtn, expBtn]) b.type = 'button';

  sCtls.append(logBtn, zoomBtn, expBtn);
  sHead.append(rt.el('h2', undefined, 'Duration vs Peak Memory'), sCtls);
  const svgWrap = rt.el('div');

  const drawScatter = (): void => {
    const sub = hideNext ? steps.filter((s) => !/^next build/i.test(s.label)) : steps;
    const w = 560;
    const h = 300;
    const padL = 56;
    const padR = 24;
    const padT = 18;
    const padB = 38;
    const mapX = (v: number): number => (logScale ? Math.log10(Math.max(500, v)) : v);
    const mapY = (v: number): number => (logScale ? Math.log10(Math.max(100 * 1024 * 1024, v)) : v);
    const xs = sub.map((s) => mapX(s.medianMs));
    const ys = sub.map((s) => mapY(s.peakBytes));
    const minX = logScale ? Math.min(...xs) : 0;
    const maxX = Math.max(minX + 0.1, ...xs);
    const minY = logScale ? Math.min(...ys) : 0;
    const maxY = Math.max(minY + 0.1, ...ys);
    const svg = rt.svg('svg', { viewBox: `0 0 ${String(w)} ${String(h)}`, class: 'svg-chart' });

    for (let i = 0; i <= 4; i += 1) {
      const y = padT + ((h - padT - padB) * i) / 4;
      const val = minY + (maxY - minY) * (1 - i / 4);
      const bytes = logScale ? 10 ** val : val;

      svg.append(
        rt.svg('line', {
          x1: String(padL),
          x2: String(w - padR),
          y1: String(y),
          y2: String(y),
          stroke: 'var(--border-soft)',
        }),
      );

      const t = rt.svg('text', {
        x: String(padL - 8),
        y: String(y + 4),
        'text-anchor': 'end',
        fill: 'var(--muted)',
        'font-size': '10',
        'font-family': 'var(--mono)',
      });

      t.textContent = `${(bytes / (1024 * 1024)).toFixed(0)}M`;
      svg.append(t);

      const x = padL + ((w - padL - padR) * i) / 4;
      const xVal = minX + ((maxX - minX) * i) / 4;

      const tx = rt.svg('text', {
        x: String(x),
        y: String(h - 14),
        'text-anchor': 'middle',
        fill: 'var(--muted)',
        'font-size': '10',
        'font-family': 'var(--mono)',
      });

      tx.textContent = fmtS(logScale ? 10 ** xVal : xVal);
      svg.append(tx);
    }

    for (const s of sub) {
      const cx = padL + ((mapX(s.medianMs) - minX) / (maxX - minX)) * (w - padL - padR);
      const cy = padT + (1 - (mapY(s.peakBytes) - minY) / (maxY - minY)) * (h - padT - padB);

      const dot = rt.svg('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: String(Math.max(6, Math.min(13, 5 + s.cvPct * 0.45))),
        fill: s.cvPct > 5 ? 'var(--warn)' : /^next build/i.test(s.label) ? 'var(--accent-2)' : 'var(--accent)',
        'fill-opacity': '0.86',
        stroke: 'var(--surface)',
        'stroke-width': '2',
        style: 'cursor:pointer',
      });

      dot.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent)
          rt.tip(
            ev,
            `${s.label}\nMedian: ${fmtS(s.medianMs)} · Mean: ${fmtS(s.meanMs)}\nPeak: ${fmtM(s.peakBytes)} (${s.memLabel}) · CV: ${s.cvPct.toFixed(1)}%`,
          );
      });
      dot.addEventListener('mouseleave', rt.hideTip);
      svg.append(dot);
    }

    latestSvg = svg;
    logBtn.setAttribute('aria-pressed', String(logScale));
    zoomBtn.setAttribute('aria-pressed', String(hideNext));
    svgWrap.textContent = '';
    svgWrap.append(svg);
  };

  logBtn.addEventListener('click', () => {
    logScale = !logScale;
    drawScatter();
  });
  zoomBtn.addEventListener('click', () => {
    hideNext = !hideNext;
    drawScatter();
  });
  expBtn.addEventListener('click', () => {
    if (latestSvg !== undefined) rt.exportSvg(latestSvg, 'benchmarks-scatter.svg');
  });
  drawScatter();
  sCard.append(
    sHead,
    svgWrap,
    rt.el('p', 'card-note', 'Purple = next build · Blue = figatellultimate/tools · Amber = CV > 5%.'),
  );

  const cpuCard = rt.el('section', 'card');

  cpuCard.append(rt.el('h2', undefined, 'Parallelism & CPU Efficiency'));
  const barList = rt.el('div', 'bar-list');

  barList.style.marginTop = '.85rem';

  const cpuSteps = steps
    .filter((s) => s.cpuMs > 0 && s.medianMs > 0)
    .map((s) => ({ ...s, ratio: s.cpuMs / s.medianMs }));

  const maxR = Math.max(1, ...cpuSteps.map((s) => s.ratio));

  for (const s of [...cpuSteps].sort((a, b) => b.ratio - a.ratio).slice(0, 9)) {
    const row = rt.barRow(s.label, (s.ratio / maxR) * 100, `${s.ratio.toFixed(2)}×`, s.ratio >= 2 ? 'ok' : '');

    row.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${s.label}\nCPU: ${fmtS(s.cpuMs)} · Wall median: ${fmtS(s.medianMs)} · Parallelism: ${s.ratio.toFixed(2)}×`,
        );
    });
    row.addEventListener('mouseleave', rt.hideTip);
    barList.append(row);
  }

  cpuCard.append(
    barList,
    rt.el('p', 'card-note', 'Effective cores used (CPU time ÷ wall median). Higher = better worker utilization.'),
  );
  grid.append(sCard, cpuCard);
  panel.append(grid);
}

function mountBenchDuration(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-duration');

  if (panel === null) return;

  const steps = rt.arr(rt.f(raw, 'steps')).map((x) => ({
    label: rt.s(rt.f(x, 'label')),
    runs: rt.n(rt.f(x, 'runs')),
    meanMs: rt.n(rt.f(x, 'meanMs')),
    medianMs: rt.n(rt.f(x, 'medianMs')),
    cvPct: rt.n(rt.f(x, 'cvPct')),
    iqrMs: rt.n(rt.f(x, 'iqrMs')),
    minMs: rt.n(rt.f(x, 'minMs')),
    maxMs: rt.n(rt.f(x, 'maxMs')),
    cpuMs: rt.n(rt.f(x, 'cpuMs')),
    peakBytes: rt.n(rt.f(x, 'peakBytes')),
    timesMs: rt.arr(rt.f(x, 'timesMs')).map((v) => rt.n(v)),
  }));

  const fmtS = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
  const fmtM = (b: number): string => `${(b / (1024 * 1024)).toFixed(1)} MiB`;

  // Interactive Step A vs Step B comparator.
  if (steps.length >= 2) {
    const cmpCard = rt.el('section', 'card');
    const cmpHead = rt.el('div', 'card-head');
    const cmpCtls = rt.el('div', 'controls');
    const selA = rt.el('select', 'select-input');
    const selB = rt.el('select', 'select-input');

    steps.forEach((s, i) => {
      const oA = rt.el('option', undefined, s.label);
      const oB = rt.el('option', undefined, s.label);

      oA.value = String(i);
      oB.value = String(i);
      selA.append(oA);
      selB.append(oB);
    });
    selA.value = '0';
    selB.value = String(Math.min(1, steps.length - 1));
    cmpCtls.append(selA, rt.el('span', 'muted', 'vs'), selB);
    cmpHead.append(rt.el('h2', undefined, 'Step Comparator'), cmpCtls);
    const cmpGrid = rt.el('div', 'cmp-grid');

    const drawCmp = (): void => {
      const a = steps[Number(selA.value)];
      const b = steps[Number(selB.value)];

      if (a === undefined || b === undefined) return;

      const ratio = b.medianMs > 0 ? a.medianMs / b.medianMs : 0;
      const dMs = a.medianMs - b.medianMs;
      const dMem = a.peakBytes - b.peakBytes;

      cmpGrid.textContent = '';

      for (const [lbl, val, sub, tone] of [
        [
          'Speed ratio (A ÷ B)',
          `${ratio.toFixed(2)}×`,
          ratio < 1 ? 'A is faster' : ratio > 1 ? 'B is faster' : 'Identical',
          ratio <= 1 ? 'ok' : 'warn',
        ],
        [
          'Median delta (A − B)',
          `${dMs >= 0 ? '+' : '−'}${fmtS(Math.abs(dMs))}`,
          `${fmtS(a.medianMs)} vs ${fmtS(b.medianMs)}`,
          dMs <= 0 ? 'ok' : 'bad',
        ],
        [
          'Peak memory delta',
          `${dMem >= 0 ? '+' : '−'}${fmtM(Math.abs(dMem))}`,
          `${fmtM(a.peakBytes)} vs ${fmtM(b.peakBytes)}`,
          dMem <= 0 ? 'ok' : 'warn',
        ],
      ] as const) {
        const box = rt.el('div', 'insight-card');

        box.append(
          rt.el('div', 'kpi-label', lbl),
          rt.el('div', 'insight-val', val),
          rt.el('span', `chip chip-${tone}`, sub),
        );
        cmpGrid.append(box);
      }
    };

    selA.addEventListener('change', drawCmp);
    selB.addEventListener('change', drawCmp);
    drawCmp();
    cmpCard.append(cmpHead, cmpGrid);
    panel.append(cmpCard);
  }

  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const ctls = rt.el('div', 'controls');
  const search = rt.el('input', 'search-input');
  const sortSel = rt.el('select', 'select-input');
  let hideNext = false;
  const zoomBtn = rt.el('button', 'ctl-btn', 'Hide next build');

  search.type = 'search';
  search.placeholder = 'Filter steps (/)...';
  zoomBtn.type = 'button';

  for (const [v, l] of [
    ['order', 'Sort: Canonical'],
    ['slow', 'Sort: Slowest'],
    ['fast', 'Sort: Fastest'],
    ['spread', 'Sort: Highest CV%'],
  ] as const) {
    const opt = rt.el('option', undefined, l);

    opt.value = v;
    sortSel.append(opt);
  }

  ctls.append(search, sortSel, zoomBtn);
  head.append(rt.el('h2', undefined, 'Min – IQR – Median – Max Spread (with individual run dots)'), ctls);
  const whiskerBox = rt.el('div');
  const tableWrap = rt.el('div', 'table-wrap');

  tableWrap.style.marginTop = '1rem';

  const draw = (): void => {
    const q = search.value.trim().toLowerCase();

    const sorted = steps.filter(
      (s) => (!hideNext || !/^next build/i.test(s.label)) && s.label.toLowerCase().includes(q),
    );

    if (sortSel.value === 'slow') sorted.sort((a, b) => b.medianMs - a.medianMs);
    else if (sortSel.value === 'fast') sorted.sort((a, b) => a.medianMs - b.medianMs);
    else if (sortSel.value === 'spread') sorted.sort((a, b) => b.cvPct - a.cvPct);

    const max = Math.max(1, ...sorted.map((x) => x.maxMs));

    whiskerBox.textContent = '';

    for (const s of sorted) {
      const row = rt.el('div', 'whisker-row');
      const track = rt.el('div', 'whisker-track');
      const line = rt.el('span', 'whisker-line');
      const box = rt.el('span', 'whisker-box');
      const med = rt.el('span', 'whisker-med');
      const lp = (s.minMs / max) * 100;
      const rp = (s.maxMs / max) * 100;
      const bl = Math.max(lp, ((s.medianMs - s.iqrMs / 2) / max) * 100);
      const br = Math.min(rp, ((s.medianMs + s.iqrMs / 2) / max) * 100);

      line.style.left = `${lp.toFixed(1)}%`;
      line.style.width = `${Math.max(1, rp - lp).toFixed(1)}%`;
      box.style.left = `${bl.toFixed(1)}%`;
      box.style.width = `${Math.max(1.2, br - bl).toFixed(1)}%`;
      med.style.left = `${((s.medianMs / max) * 100).toFixed(1)}%`;
      track.append(line, box, med);

      for (const runMs of s.timesMs) {
        const dot = rt.el('span', 'whisker-dot');

        dot.style.left = `${((runMs / max) * 100).toFixed(1)}%`;
        track.append(dot);
      }

      track.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent)
          rt.tip(
            ev,
            `${s.label}\nMin: ${fmtS(s.minMs)} · Med: ${fmtS(s.medianMs)} · Max: ${fmtS(s.maxMs)}\nRuns (${String(s.runs)}): ${s.timesMs.map(fmtS).join(', ')}`,
          );
      });
      track.addEventListener('mouseleave', rt.hideTip);
      const lbl = rt.el('span', 'bar-label', s.label);

      lbl.title = s.label;
      row.append(lbl, track, rt.el('span', 'bar-val', `${fmtS(s.medianMs)} · ${s.cvPct.toFixed(1)}%`));
      whiskerBox.append(row);
    }

    const table = rt.el('table');
    const thead = rt.el('thead');
    const hr = rt.el('tr');

    for (const h of ['Step', 'Runs', 'Mean', 'Median', 'IQR', 'Min – Max', 'CV%', 'Peak Mem'])
      hr.append(rt.el('th', h === 'Step' ? undefined : 'num', h));

    thead.append(hr);
    const tbody = rt.el('tbody');

    for (const s of sorted) {
      const tr = rt.el('tr');

      tr.append(
        rt.el('td', 'mono', s.label),
        rt.el('td', 'num', String(s.runs)),
        rt.el('td', 'num', fmtS(s.meanMs)),
        rt.el('td', 'num', fmtS(s.medianMs)),
        rt.el('td', 'num', fmtS(s.iqrMs)),
        rt.el('td', 'num', `${fmtS(s.minMs)} – ${fmtS(s.maxMs)}`),
        rt.el('td', 'num', `${s.cvPct.toFixed(1)}%`),
        rt.el('td', 'num', fmtM(s.peakBytes)),
      );
      tbody.append(tr);
    }

    table.append(thead, tbody);
    tableWrap.textContent = '';
    tableWrap.append(table);
    zoomBtn.setAttribute('aria-pressed', String(hideNext));
  };

  search.addEventListener('input', draw);
  sortSel.addEventListener('change', draw);
  zoomBtn.addEventListener('click', () => {
    hideNext = !hideNext;
    draw();
  });
  draw();
  card.append(head, whiskerBox, tableWrap);
  panel.append(card);
}

function mountBenchAttributionAndRest(rt: DashRuntime, raw: unknown): void {
  const steps = rt.arr(rt.f(raw, 'steps')).map((x) => ({
    label: rt.s(rt.f(x, 'label')),
    medianMs: rt.n(rt.f(x, 'medianMs')),
    stddevMs: rt.n(rt.f(x, 'stddevMs')),
    peakBytes: rt.n(rt.f(x, 'peakBytes')),
    memoryLabel: rt.s(rt.f(x, 'memoryLabel')),
  }));

  const caches = rt.arr(rt.f(raw, 'caches')).map((x) => ({
    name: rt.s(rt.f(x, 'name')),
    path: rt.s(rt.f(x, 'path')),
    bytes: rt.n(rt.f(x, 'bytes')),
    files: rt.n(rt.f(x, 'files')),
  }));

  const envs = rt.arr(rt.f(raw, 'envs')).map((x) => ({
    shard: rt.s(rt.f(x, 'shard')),
    cpu: rt.s(rt.f(x, 'cpu')),
    cores: rt.n(rt.f(x, 'cores')),
    ramGb: rt.n(rt.f(x, 'ramGb')),
    node: rt.s(rt.f(x, 'node')),
  }));

  const profiles = rt.arr(rt.f(raw, 'profiles')).map((x) => ({
    label: rt.s(rt.f(x, 'label')),
    kind: rt.s(rt.f(x, 'kind')),
    path: rt.s(rt.f(x, 'path')),
  }));

  const bRaw = rt.f(raw, 'baseline');
  const fmtS = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
  const fmtM = (b: number): string => `${(b / (1024 * 1024)).toFixed(1)} MiB`;

  const attrPanel = document.getElementById('panel-attribution');

  if (attrPanel !== null) {
    const grid = rt.el('div', 'insight-grid');
    const byLbl = (l: string) => steps.find((s) => s.label === l);
    const cold = byLbl('figatellultimate build');
    const noW = byLbl('figatellultimate build (--no-workers)');
    const warm = byLbl('figatellultimate build (warm, no-op)');
    const nextB = byLbl('next build');

    if (nextB !== undefined && typeof bRaw === 'object' && bRaw !== null) {
      const bMed = rt.n(rt.f(bRaw, 'medianMs'));
      const diff = nextB.medianMs - bMed;
      const spread = nextB.stddevMs + rt.n(rt.f(bRaw, 'stddevMs'));
      const noisy = Math.abs(diff) <= spread;
      const c = rt.el('div', 'insight-card');

      c.append(
        rt.el('div', 'kpi-label', 'Wrapper attribution (next build vs baseline)'),
        rt.el('div', 'insight-val', `${diff >= 0 ? '+' : '−'}${fmtS(Math.abs(diff))}`),
        rt.el(
          'span',
          `chip ${noisy ? 'chip-warn' : diff <= 0 ? 'chip-ok' : 'chip-bad'}`,
          noisy ? `Within noise (±${fmtS(spread)})` : `${((diff / Math.max(1, bMed)) * 100).toFixed(1)}%`,
        ),
        rt.el('div', 'muted', `${fmtS(nextB.medianMs)} with vs ${fmtS(bMed)} baseline`),
      );
      grid.append(c);
    }

    if (cold !== undefined && noW !== undefined) {
      const saved = noW.medianMs - cold.medianMs;
      const c = rt.el('div', 'insight-card');

      c.append(
        rt.el('div', 'kpi-label', 'Workers speedup'),
        rt.el('div', 'insight-val', `${saved >= 0 ? '−' : '+'}${fmtS(Math.abs(saved))}`),
        rt.el(
          'span',
          `chip ${saved >= 0 ? 'chip-ok' : 'chip-bad'}`,
          `${((saved / Math.max(1, noW.medianMs)) * 100).toFixed(1)}% faster`,
        ),
        rt.el('div', 'muted', `${fmtS(cold.medianMs)} vs ${fmtS(noW.medianMs)}`),
      );
      grid.append(c);
    }

    if (cold !== undefined && warm !== undefined) {
      const saved = cold.medianMs - warm.medianMs;
      const c = rt.el('div', 'insight-card');

      c.append(
        rt.el('div', 'kpi-label', 'Warm cache speedup'),
        rt.el('div', 'insight-val', `${(cold.medianMs / Math.max(1, warm.medianMs)).toFixed(1)}×`),
        rt.el('span', 'chip chip-ok', `${((saved / Math.max(1, cold.medianMs)) * 100).toFixed(1)}% saved`),
        rt.el('div', 'muted', `${fmtS(warm.medianMs)} warm vs ${fmtS(cold.medianMs)} cold`),
      );
      grid.append(c);
    }

    const card = rt.el('section', 'card');

    card.append(rt.el('h2', undefined, 'Key Attribution & Cache Savings'));
    grid.style.marginTop = '.85rem';
    card.append(grid);
    attrPanel.append(card);

    if (caches.length > 0) {
      const cc = rt.el('section', 'card');

      cc.append(rt.el('h2', undefined, 'Tracked Build Cache Footprint'));
      const maxB = Math.max(1, ...caches.map((c) => c.bytes));
      const bl = rt.el('div', 'bar-list');

      bl.style.marginTop = '.85rem';

      for (const c of [...caches].sort((a, b) => b.bytes - a.bytes))
        bl.append(
          rt.barRow(
            `${c.name} (${c.path})`,
            (c.bytes / maxB) * 100,
            `${fmtM(c.bytes)} · ${String(c.files)} files`,
            'ok',
          ),
        );

      cc.append(bl);
      attrPanel.append(cc);
    }

    if (envs.length > 0) {
      const ec = rt.el('section', 'card');
      const cpus = new Set(envs.map((e) => e.cpu));
      const eh = rt.el('div', 'card-head');

      eh.append(
        rt.el('h2', undefined, 'Runner Hardware & Shard Environments'),
        rt.el(
          'span',
          `chip ${cpus.size > 1 ? 'chip-warn' : 'chip-ok'}`,
          cpus.size > 1 ? `${String(cpus.size)} distinct CPUs across shards` : 'Identical hardware',
        ),
      );
      const wrap = rt.el('div', 'table-wrap');
      const table = rt.el('table');
      const thead = rt.el('thead');
      const hr = rt.el('tr');

      for (const h of ['Shard', 'CPU Model', 'Cores', 'RAM', 'Node'])
        hr.append(rt.el('th', h === 'Cores' || h === 'RAM' ? 'num' : undefined, h));

      thead.append(hr);
      const tbody = rt.el('tbody');

      for (const e of envs) {
        const tr = rt.el('tr');

        tr.append(
          rt.el('td', 'mono', e.shard),
          rt.el('td', undefined, e.cpu),
          rt.el('td', 'num', String(e.cores)),
          rt.el('td', 'num', `${e.ramGb.toFixed(1)} GB`),
          rt.el('td', 'mono', e.node),
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.append(table);
      ec.append(eh, wrap);
      attrPanel.append(ec);
    }
  }

  const memPanel = document.getElementById('panel-memory');

  if (memPanel !== null) {
    const card = rt.el('section', 'card');

    card.append(rt.el('h2', undefined, 'Peak Memory Footprint by Step'));
    const byM = [...steps].sort((a, b) => b.peakBytes - a.peakBytes);
    const maxM = Math.max(1, ...byM.map((x) => x.peakBytes));
    const bl = rt.el('div', 'bar-list');

    bl.style.marginTop = '.85rem';

    for (const s of byM)
      bl.append(
        rt.barRow(
          s.label,
          (s.peakBytes / maxM) * 100,
          `${fmtM(s.peakBytes)} (${s.memoryLabel})`,
          /^next build/i.test(s.label) ? 'warn' : '',
        ),
      );

    card.append(bl);
    memPanel.append(card);
  }

  const profPanel = document.getElementById('panel-profiles');

  if (profPanel !== null) {
    const card = rt.el('section', 'card');
    const head = rt.el('div', 'card-head');
    const ctls = rt.el('div', 'controls');
    let kindFilter = 'all';

    const btns = (['all', 'cpu', 'heap'] as const).map((k) => {
      const b = rt.el('button', 'ctl-btn', k === 'all' ? 'All' : k.toUpperCase());

      b.type = 'button';
      b.dataset['kind'] = k;
      ctls.append(b);

      return b;
    });

    head.append(rt.el('h2', undefined, 'Interactive V8 Flame Graphs (Speedscope)'), ctls);
    const grid = rt.el('div', 'profile-grid');

    const drawProfs = (): void => {
      for (const b of btns) b.setAttribute('aria-pressed', String(b.dataset['kind'] === kindFilter));

      grid.textContent = '';

      for (const p of profiles.filter((x) => kindFilter === 'all' || x.kind === kindFilter)) {
        const a = rt.el('a', 'profile-card');

        a.href = `files/speedscope/index.html#profileURL=${encodeURIComponent(`../${p.path}`)}&title=${encodeURIComponent(`${p.label} (${p.kind})`)}`;
        a.append(
          rt.el('span', `chip ${p.kind === 'cpu' ? 'chip-accent' : 'chip-warn'}`, p.kind.toUpperCase()),
          rt.el('span', 'profile-title', p.label),
          rt.el('span', 'muted', 'Open in Speedscope →'),
        );
        grid.append(a);
      }
    };

    for (const b of btns)
      b.addEventListener('click', () => {
        kindFilter = b.dataset['kind'] ?? 'all';
        drawProfs();
      });

    drawProfs();
    card.append(head, grid);
    profPanel.append(card);
  }
}

/** Parses `files/benchmark.json` into the Performance & Profiling Studio HTML. */
export function renderBenchmarksDashboard(
  rawJson: unknown,
  options: { readonly run?: string | undefined; readonly previousRuns?: readonly PreviousRunLink[] | undefined } = {},
): string | undefined {
  const rawMeasurements = arr(f(rawJson, 'measurements'));

  if (rawMeasurements.length === 0) return undefined;

  const steps = rawMeasurements.map((item) => {
    const timing = f(item, 'timing');
    const cgroup = f(item, 'peakCgroupBytes');
    const footprint = f(item, 'peakFootprintBytes');
    const pss = f(item, 'peakPssBytes');
    const peakBytes = num(cgroup ?? footprint ?? pss ?? f(item, 'peakRssBytes'));

    const memoryLabel =
      cgroup !== undefined ? 'cgroup' : footprint !== undefined ? 'footprint' : pss !== undefined ? 'PSS' : 'RSS';

    return {
      label: str(f(item, 'label'), 'step'),
      runs: num(f(timing, 'runs'), 1),
      meanMs: num(f(item, 'durationMs')),
      medianMs: num(f(timing, 'medianMs'), num(f(item, 'durationMs'))),
      stddevMs: num(f(timing, 'stddevMs')),
      cvPct: num(f(timing, 'cvPct')),
      iqrMs: num(f(timing, 'iqrMs')),
      minMs: num(f(timing, 'minMs'), num(f(item, 'durationMs'))),
      maxMs: num(f(timing, 'maxMs'), num(f(item, 'durationMs'))),
      timesMs: arr(f(timing, 'timesMs')).map((v) => num(v)),
      cpuMs: num(f(f(item, 'cpuPerRun'), 'median')),
      peakBytes,
      memoryLabel,
    };
  });

  const bRaw = f(rawJson, 'baseline');

  const baseline =
    typeof bRaw === 'object' && bRaw !== null
      ? {
          label: str(f(bRaw, 'label'), 'baseline'),
          medianMs: num(f(f(bRaw, 'timing'), 'medianMs'), num(f(bRaw, 'durationMs'))),
          stddevMs: num(f(f(bRaw, 'timing'), 'stddevMs')),
          peakBytes: num(f(bRaw, 'peakCgroupBytes') ?? f(bRaw, 'peakPssBytes') ?? f(bRaw, 'peakRssBytes')),
        }
      : undefined;

  const caches = arr(f(rawJson, 'caches')).map((item) => ({
    name: str(f(item, 'name')),
    path: str(f(item, 'path')),
    bytes: num(f(item, 'bytes')),
    files: num(f(item, 'files')),
  }));

  const envObj = f(rawJson, 'environments');

  const envs =
    typeof envObj === 'object' && envObj !== null
      ? Object.entries(envObj).map(([shard, val]) => ({
          shard,
          cpu: str(f(val, 'cpuModel'), 'unknown'),
          cores: num(f(val, 'cpuCores')),
          ramGb: num(f(val, 'totalMemoryBytes')) / 1024 ** 3,
          node: str(f(val, 'nodeVersion')),
        }))
      : [];

  const profiles = arr(f(rawJson, 'profiles')).map((item) => ({
    label: str(f(item, 'label')),
    kind: str(f(item, 'kind'), 'cpu'),
    path: str(f(item, 'path')),
  }));

  const totalMs = steps.reduce((sum, s) => sum + s.meanMs, 0);
  const figCold = steps.find((s) => s.label === 'figatellultimate build');
  const peakMem = Math.max(0, ...steps.map((s) => s.peakBytes));
  const title = str(f(rawJson, 'title'), 'Benchmarks');
  const posts = num(f(f(rawJson, 'workload'), 'posts'));

  const kpis: DashboardKpi[] = [
    { label: 'Total sequential mean', value: fmtSec(totalMs), sub: `${String(steps.length)} steps`, tone: 'accent' },
    {
      label: 'figatellultimate build',
      value: figCold === undefined ? '—' : fmtSec(figCold.medianMs),
      sub: 'Cold median',
      tone: 'ok',
    },
    { label: 'Peak memory', value: fmtMib(peakMem), sub: 'Highest step peak', tone: 'warn' },
    {
      label: 'V8 profiles',
      value: String(profiles.length),
      sub: `${String(profiles.filter((p) => p.kind === 'cpu').length)} CPU · ${String(profiles.filter((p) => p.kind === 'heap').length)} heap`,
    },
  ];

  return renderDashboardPage({
    family: 'benchmarks',
    title,
    subtitle:
      posts > 0
        ? `Performance studio for ${String(posts)} posts/locale — run dots, step comparator, log/linear scatter, worker speedup, hardware drift, and Speedscope flame graphs.`
        : 'Performance studio — run dots, step comparator, scatter, attribution, memory, and Speedscope flame graphs.',
    badge: 'Performance studio',
    run: options.run,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'duration', label: 'Duration & Spread', badge: String(steps.length) },
      { id: 'attribution', label: 'Attribution & Savings' },
      { id: 'memory', label: 'Memory' },
      { id: 'profiles', label: 'Flame Graphs', badge: String(profiles.length) },
    ],
    kpis,
    data: { steps, baseline, caches, envs, profiles },
    extraStyle: BENCH_STYLE,
    links: [
      { label: 'Raw JSON', href: 'files/benchmark.json' },
      { label: 'Legacy overview', href: 'files/report/' },
      { label: 'Markdown report', href: 'markdown.html' },
    ],
    previousRuns: options.previousRuns,
    clientFns: [mountBenchOverview, mountBenchDuration, mountBenchAttributionAndRest],
  });
}
