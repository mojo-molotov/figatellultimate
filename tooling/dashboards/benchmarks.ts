/**
 * Dedicated mobile-first Performance & Profiling Studio (`benchmarks/index.html`).
 *
 * Modular tabs: Overview (Time by tool bar, airy Duration vs Peak Memory scatter with Log/Linear + Focus zoom
 * + SVG export, CPU parallelism), Duration (Step A vs B comparator, mobile-first Min–IQR–Median–Max whisker
 * plot with numbered hyperfine run dots `timesMs`, full table), Speedups (baseline, workers, caches,
 * runner hardware), Memory, and Speedscope Flame graphs.
 */
import type { Snapshot } from './benchmark-history.ts';
import {
  arr,
  type DashboardKpi,
  type DashboardRun,
  type DashRuntime,
  f,
  fluid,
  num,
  renderDashboardPage,
  runOf,
  str,
} from './kit.ts';
import { openZoomDialog } from './zoom-dialog.ts';

const fmtSec = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
const fmtMib = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;

const BENCH_STYLE = `
.trend-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}
.trend-grid .card{padding:${fluid(16, 22)}}
.trend-stat{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0}
.trend-stat strong{font-size:clamp(20px,2vw,26px);letter-spacing:-.04em}
.trend-context{color:var(--fg-soft);font-size:14px}
#panel-trends .table-wrap{margin-top:16px}
#panel-trends tr:nth-child(2){background:var(--accent-soft)}
#panel-trends td:nth-child(2){white-space:nowrap}
#panel-trends td:nth-last-child(-n+2){min-width:190px}
.trend-axis{display:flex;justify-content:space-between;color:var(--muted);font:500 13px var(--mono)}
.share-bar{display:flex;gap:3px;height:20px;border-radius:var(--r-sm);overflow:hidden;background:var(--surface-alt);margin:16px 0 14px}
.share-seg{height:100%;min-width:4px;cursor:default}
.share-legend{display:flex;flex-wrap:wrap;gap:12px 20px;font:500 13.5px var(--mono);color:var(--fg-soft)}
.share-dot{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:8px;vertical-align:middle}
.whisker-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:10px 14px;padding:14px 0;border-bottom:1px solid var(--border-soft);font-size:14px}
.whisker-row:last-child{border-bottom:0}
.whisker-track{grid-column:1/-1;order:3;position:relative;height:36px;background:var(--surface-alt);border-radius:var(--r-sm)}
.whisker-line{position:absolute;top:50%;height:2px;background:var(--muted);transform:translateY(-50%)}
.whisker-box{position:absolute;top:22%;height:56%;background:var(--accent-soft);border:1.5px solid var(--accent);border-radius:3px}
.whisker-med{position:absolute;top:10%;height:80%;width:2.5px;background:var(--accent);transform:translateX(-50%)}
.whisker-dot{position:absolute;top:50%;width:9px;height:9px;border-radius:50%;background:var(--accent);border:2px solid var(--bg);box-shadow:0 0 0 1px var(--fg);opacity:1;transform:translate(-50%,-50%);cursor:pointer}
.insight-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
.insight-card .chip{white-space:normal;overflow-wrap:anywhere;max-width:100%}
.insight-card{padding:18px 20px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.insight-val{font:600 26px var(--mono);font-variant-numeric:tabular-nums}
.cmp-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:16px}
.profile-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
.profile-grid>*{min-width:0}
.profile-card>*{max-width:100%;overflow-wrap:anywhere}
.whisker-open{padding:4px 10px;line-height:1}
.whisker-large{height:120px}
.whisker-large .whisker-dot{width:14px;height:14px;padding:0}
.whisker-large .whisker-dot:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.whisker-scale{position:relative;height:40px;margin-top:8px;font-size:12px;color:var(--muted)}
.whisker-scale>span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}
.whisker-scale>span:nth-child(2){top:18px}
.zoom-dialog{width:min(1100px,calc(100vw - 24px));max-width:none;padding:0;border:1px solid var(--border);border-radius:var(--r-lg);background:var(--surface);color:var(--fg)}
.zoom-dialog::backdrop{background:color-mix(in srgb,var(--bg) 70%,transparent)}
.zoom-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--border-soft)}
.zoom-head h2{flex:1 1 12em;min-width:0;margin:0;font-size:15px;overflow-wrap:break-word}
.zoom-level{min-width:4ch;text-align:center;font-size:13px}
.zoom-head [aria-disabled="true"]{opacity:.45;cursor:default}
.zoom-stage{overflow-x:auto;overscroll-behavior:contain;padding:40px 56px 16px}
.zoom-canvas{min-width:100%}
.zoom-readout{margin:0;padding:10px 16px 16px;font:500 13px var(--mono)}
.profile-card{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:16px 18px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg)}
.profile-card:hover{border-color:var(--accent);text-decoration:none}
.profile-title{font:600 14.5px var(--mono);color:var(--fg)}
@media(min-width:640px){.insight-grid,.cmp-grid,.profile-grid{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}}
@media(min-width:760px){.whisker-row{grid-template-columns:minmax(220px,310px) minmax(0,1fr) 156px auto;gap:16px}.whisker-track{grid-column:auto;order:0}}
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

  const totalMean = Math.max(
    1,
    steps.reduce((acc, s) => acc + s.meanMs, 0),
  );

  const buckets = [
    { label: 'figatellultimate', color: 'var(--accent)', ms: 0, count: 0 },
    { label: 'next build', color: 'var(--fg)', ms: 0, count: 0 },
    { label: 'typecheck', color: 'var(--ink-bar)', ms: 0, count: 0 },
    { label: 'other steps', color: 'var(--border)', ms: 0, count: 0 },
  ];

  for (const s of steps) {
    const l = s.label.toLowerCase();

    const target = l.includes('figatell')
      ? buckets[0]
      : l.includes('next build')
        ? buckets[1]
        : l.includes('typecheck') || l.includes('tsc')
          ? buckets[2]
          : buckets[3];

    if (target !== undefined) {
      target.ms += s.meanMs;
      target.count += 1;
    }
  }

  const shareCard = rt.el('section', 'card');

  shareCard.id = 'benchmarks-time-by-tool';

  shareCard.append(
    rt.el('h2', undefined, 'Time by tool'),
    rt.el('p', 'card-note', 'Mean time of each tool, as a share of all the steps run one after the other.'),
  );
  const shareBar = rt.el('div', 'share-bar');
  const shareLegend = rt.el('div', 'share-legend');

  for (const b of buckets) {
    if (b.ms <= 0) continue;

    const pct = (b.ms / totalMean) * 100;
    const seg = rt.el('span', 'share-seg');

    seg.style.width = `${pct.toFixed(2)}%`;
    seg.style.background = b.color;
    seg.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(ev, `${b.label}\n${fmtS(b.ms)} (${pct.toFixed(1)}%) across ${String(b.count)} step(s)`);
    });
    seg.addEventListener('mouseleave', rt.hideTip);
    shareBar.append(seg);

    const leg = rt.el('span');
    const dot = rt.el('span', 'share-dot');

    dot.style.background = b.color;
    leg.append(dot, `${b.label} ${pct.toFixed(0)}% (${fmtS(b.ms)})`);
    shareLegend.append(leg);
  }

  shareCard.append(shareBar, shareLegend);
  panel.append(shareCard);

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
  sHead.append(rt.el('h2', undefined, 'Duration and peak memory'), sCtls);
  const svgWrap = rt.el('div', 'chart-scroll');

  const drawScatter = (): void => {
    const sub = hideNext ? steps.filter((s) => !/^next build/i.test(s.label)) : steps;
    const w = 680;
    const h = 380;
    const padL = 72;
    const padR = 32;
    const padT = 26;
    const padB = 46;
    const mapX = (v: number): number => (logScale ? Math.log10(Math.max(500, v)) : v);
    const mapY = (v: number): number => (logScale ? Math.log10(Math.max(100 * 1024 * 1024, v)) : v);
    const xs = sub.map((s) => mapX(s.medianMs));
    const ys = sub.map((s) => mapY(s.peakBytes));
    const minX = logScale ? Math.min(...xs) : 0;
    const maxX = Math.max(minX + 0.1, ...xs);
    const minY = logScale ? Math.min(...ys) : 0;
    const maxY = Math.max(minY + 0.1, ...ys);

    const svg = rt.svg('svg', {
      viewBox: `0 0 ${String(w)} ${String(h)}`,
      class: 'svg-chart',
      style: 'min-width:520px',
    });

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
        x: String(padL - 10),
        y: String(y + 4),
        'text-anchor': 'end',
        fill: 'var(--muted)',
        'font-size': '12.5',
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
        'font-size': '12.5',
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
        r: String(Math.max(7, Math.min(14, 6 + s.cvPct * 0.45))),
        fill: s.cvPct > 5 ? 'var(--warn)' : /^next build/i.test(s.label) ? 'var(--fg)' : 'var(--accent)',
        'fill-opacity': '0.88',
        stroke: 'var(--surface)',
        'stroke-width': '2',
        style: 'cursor:pointer',
      });

      dot.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent)
          rt.tip(
            ev,
            `${s.label}\nMedian: ${fmtS(s.medianMs)}, Mean: ${fmtS(s.meanMs)}\nPeak: ${fmtM(s.peakBytes)} (${s.memLabel}), CV: ${s.cvPct.toFixed(1)}%`,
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
    rt.legend([
      { color: 'var(--accent)', label: 'figatellultimate and its tools', shape: 'dot' },
      { color: 'var(--fg)', label: 'next build', shape: 'dot' },
      { color: 'var(--warn)', label: 'Unsteady: runs vary by more than 5%', shape: 'dot' },
    ]),
  );

  const cpuCard = rt.el('section', 'card');

  cpuCard.append(rt.el('h2', undefined, 'CPU cores used'));
  const barList = rt.el('div', 'bar-list');

  barList.style.marginTop = '16px';

  const cpuSteps = steps
    .filter((s) => s.cpuMs > 0 && s.medianMs > 0)
    .map((s) => ({ ...s, ratio: s.cpuMs / s.medianMs }));

  const maxR = Math.max(1, ...cpuSteps.map((s) => s.ratio));

  for (const s of [...cpuSteps].sort((a, b) => b.ratio - a.ratio).slice(0, 9)) {
    const row = rt.barRow(
      s.label,
      (s.ratio / maxR) * 100,
      `${s.ratio.toFixed(2)}×`,
      s.ratio >= 2 ? 'ok' : s.label.includes('figatell') ? 'accent' : '',
    );

    row.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${s.label}\nCPU: ${fmtS(s.cpuMs)}, Wall median: ${fmtS(s.medianMs)}, Parallelism: ${s.ratio.toFixed(2)}×`,
        );
    });
    row.addEventListener('mouseleave', rt.hideTip);
    barList.append(row);
  }

  cpuCard.append(
    barList,
    rt.el('p', 'card-note', 'CPU time divided by the median duration. More cores means more work done in parallel.'),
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
    cmpCtls.append(
      rt.labeled(selA, 'Benchmark step A'),
      rt.el('span', 'muted', 'against'),
      rt.labeled(selB, 'Benchmark step B'),
    );
    cmpHead.append(rt.el('h2', undefined, 'Compare two steps'), cmpCtls);
    const cmpGrid = rt.el('div', 'cmp-grid');

    const drawCmp = (): void => {
      const a = steps[Number(selA.value)];
      const b = steps[Number(selB.value)];

      if (a === undefined || b === undefined) return;

      const ratio = b.medianMs > 0 && a.medianMs > 0 ? a.medianMs / b.medianMs : undefined;
      const overlapping = a.minMs <= b.maxMs && b.minMs <= a.maxMs;
      const memoryAvailable = a.peakBytes > 0 && b.peakBytes > 0;
      const dMs = a.medianMs - b.medianMs;
      const dMem = a.peakBytes - b.peakBytes;

      cmpGrid.textContent = '';

      for (const [lbl, val, sub, tone] of [
        [
          'Median ratio (A ÷ B)',
          ratio === undefined ? 'n/a' : `${ratio.toFixed(2)}×`,
          ratio === undefined
            ? 'Timing unavailable'
            : overlapping
              ? 'Their ranges overlap'
              : ratio < 1
                ? 'A is faster'
                : 'B is faster',
          'neutral',
        ],
        [
          'Median difference (A − B)',
          ratio === undefined ? 'n/a' : `${dMs >= 0 ? '+' : '−'}${fmtS(Math.abs(dMs))}`,
          ratio === undefined ? 'Timing unavailable' : `${fmtS(a.medianMs)} against ${fmtS(b.medianMs)}`,
          'neutral',
        ],
        [
          'Peak memory difference',
          memoryAvailable ? `${dMem >= 0 ? '+' : '−'}${fmtM(Math.abs(dMem))}` : 'n/a',
          memoryAvailable ? `${fmtM(a.peakBytes)} against ${fmtM(b.peakBytes)}` : 'Memory unavailable',
          'neutral',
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
    cmpCard.append(cmpHead);

    if (rt.b(rt.f(raw, 'mixedRunners')))
      cmpCard.append(
        rt.el(
          'p',
          'card-note',
          'The shards ran on different machines, listed in the Speedups tab: compare times within one shard only.',
        ),
      );

    cmpCard.append(cmpGrid);
    panel.append(cmpCard);
  }

  const card = rt.el('section', 'card');

  card.id = 'benchmarks-variation';
  const head = rt.el('div', 'card-head');
  const ctls = rt.el('div', 'controls');
  const search = rt.search('Filter steps');
  const sortSel = rt.el('select', 'select-input');

  let hideNext = false;
  const zoomBtn = rt.el('button', 'ctl-btn', 'Hide next build');

  zoomBtn.type = 'button';

  for (const [v, l] of [
    ['order', 'Sort: Default'],
    ['slow', 'Sort: Slowest'],
    ['fast', 'Sort: Fastest'],
    ['spread', 'Sort: Most variable'],
  ] as const) {
    const opt = rt.el('option', undefined, l);

    opt.value = v;
    sortSel.append(opt);
  }

  ctls.append(search, rt.labeled(sortSel, 'Sort benchmark steps'), zoomBtn);
  head.append(rt.el('h2', undefined, 'Variation between runs'), ctls);
  const whiskerBox = rt.el('div');
  const tableWrap = rt.el('div', 'table-wrap');

  tableWrap.style.marginTop = '20px';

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

    // One gauge: its whisker, its interquartile box, its median and a dot per run, placed by `at` (a time to a percent
    // of the track). Enlarged in the zoom dialog, it spans the step's own range, and every dot is a button that says
    // its run in the readout, as a tooltip would sit under the dialog.
    const drawTrack = (s: (typeof steps)[number], at: (ms: number) => number, readout?: HTMLElement): HTMLElement => {
      const track = rt.el('div', readout === undefined ? 'whisker-track' : 'whisker-track whisker-large');
      const line = rt.el('span', 'whisker-line');
      const box = rt.el('span', 'whisker-box');
      const med = rt.el('span', 'whisker-med');
      const lp = at(s.minMs);
      const rp = at(s.maxMs);
      const bl = Math.max(lp, at(s.medianMs - s.iqrMs / 2));
      const br = Math.min(rp, at(s.medianMs + s.iqrMs / 2));

      line.style.left = `${lp.toFixed(1)}%`;
      line.style.width = `${Math.max(1, rp - lp).toFixed(1)}%`;
      box.style.left = `${bl.toFixed(1)}%`;
      box.style.width = `${Math.max(1.4, br - bl).toFixed(1)}%`;
      med.style.left = `${at(s.medianMs).toFixed(1)}%`;
      track.append(line, box, med);

      const placedDots = s.timesMs.map((runMs, idx) => ({ runMs, idx, pct: at(runMs) })).sort((a, b) => a.pct - b.pct);

      const offsets = readout === undefined ? [0, -8, 8, -13, 13] : [0, -18, 18, -32, 32];
      let clusterCount = 0;
      let lastPct = -Infinity;

      for (const { runMs, idx, pct } of placedDots) {
        if (pct - lastPct < 2.2) clusterCount += 1;
        else clusterCount = 0;

        lastPct = pct;
        const offsetY = offsets[clusterCount % offsets.length] ?? 0;
        const text = `Run #${String(idx + 1)}: ${fmtS(runMs)}`;
        const dot = rt.el(readout === undefined ? 'span' : 'button', 'whisker-dot');

        dot.style.left = `${pct.toFixed(1)}%`;

        if (offsetY !== 0) dot.style.top = `calc(50% + ${String(offsetY)}px)`;

        if (readout === undefined) {
          dot.addEventListener('mousemove', (ev) => {
            ev.stopPropagation();

            if (ev instanceof MouseEvent) rt.tip(ev, `${s.label}\n${text}`);
          });
          dot.addEventListener('mouseleave', rt.hideTip);
        } else {
          const say = (): void => {
            readout.textContent = text;
          };

          dot.setAttribute('type', 'button');
          dot.setAttribute('aria-label', text);
          dot.addEventListener('pointerenter', say);
          dot.addEventListener('focus', say);
        }

        track.append(dot);
      }

      return track;
    };

    for (const s of sorted) {
      const row = rt.el('div', 'whisker-row');
      const track = drawTrack(s, (ms) => (ms / max) * 100);
      const numbered = s.timesMs.map((v, i) => `#${String(i + 1)}: ${fmtS(v)}`).join(', ');

      track.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent)
          rt.tip(
            ev,
            `${s.label}\nMinimum: ${fmtS(s.minMs)}, Median: ${fmtS(s.medianMs)}, Maximum: ${fmtS(s.maxMs)}\nRuns (${String(s.runs)}): ${numbered}`,
          );
      });
      track.addEventListener('mouseleave', rt.hideTip);
      const lbl = rt.el('span', 'bar-label', s.label);

      if (!rt.mobile.matches) lbl.title = s.label;

      const enlarge = rt.el('button', 'ctl-btn whisker-open', '⤢');

      enlarge.type = 'button';
      enlarge.setAttribute('aria-label', `Enlarge the spread of ${s.label}`);
      enlarge.addEventListener('click', () => {
        openZoomDialog({
          title: s.label,
          opener: enlarge,
          build: (canvas, readout) => {
            const scale = rt.el('div', 'whisker-scale mono');
            const pad = Math.max((s.maxMs - s.minMs) * 0.12, s.medianMs * 0.005, 1);
            const lo = Math.max(0, s.minMs - pad);
            const at = (ms: number): number => ((ms - lo) / (s.maxMs + pad - lo)) * 100;

            for (const [label, ms] of [
              ['Minimum', s.minMs],
              ['Median', s.medianMs],
              ['Maximum', s.maxMs],
            ] as const) {
              const mark = rt.el('span', undefined, `${label}: ${fmtS(ms)}`);

              mark.style.left = `${at(ms).toFixed(1)}%`;
              scale.append(mark);
            }

            canvas.append(drawTrack(s, at, readout), scale);
            readout.textContent = `${String(s.runs)} runs: point at a dot, or Tab to it, to read its time.`;
          },
        });
      });
      row.append(lbl, track, rt.el('span', 'bar-val', `${fmtS(s.medianMs)}, ${s.cvPct.toFixed(1)}%`), enlarge);
      whiskerBox.append(row);
    }

    const table = rt.el('table');
    const thead = rt.el('thead');
    const hr = rt.el('tr');

    for (const [short, full] of [
      ['Step'],
      ['Runs'],
      ['Mean'],
      ['Median'],
      ['IQR', 'Interquartile Range'],
      ['Minimum – Maximum'],
      ['CV%', 'Coefficient of Variation, in percent'],
      ['Peak Memory'],
    ] as const) {
      const th = rt.el('th', short === 'Step' ? undefined : 'num', short);

      th.scope = 'col';

      if (full !== undefined) th.setAttribute('aria-label', `${short}, ${full}`);

      hr.append(th);
    }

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

function mountBenchAttribution(rt: DashRuntime, raw: unknown): void {
  const attrPanel = document.getElementById('panel-attribution');

  if (attrPanel === null) return;

  const steps = rt.arr(rt.f(raw, 'steps')).map((x) => ({
    label: rt.s(rt.f(x, 'label')),
    medianMs: rt.n(rt.f(x, 'medianMs')),
    stddevMs: rt.n(rt.f(x, 'stddevMs')),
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

  const bRaw = rt.f(raw, 'baseline');
  const fmtS = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
  const fmtM = (b: number): string => `${(b / (1024 * 1024)).toFixed(1)} MiB`;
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
      rt.el('div', 'kpi-label', 'Wrapper overhead (next build with and without it)'),
      rt.el('div', 'insight-val', `${diff >= 0 ? '+' : '−'}${fmtS(Math.abs(diff))}`),
      rt.el(
        'span',
        `chip ${noisy ? 'chip-neutral' : diff <= 0 ? 'chip-ok' : 'chip-bad'}`,
        noisy ? `Within spread (±${fmtS(spread)})` : `${((diff / Math.max(1, bMed)) * 100).toFixed(1)}%`,
      ),
      rt.el('div', 'muted', `${fmtS(nextB.medianMs)} with it, ${fmtS(bMed)} without`),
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
        `${((Math.abs(saved) / Math.max(1, noW.medianMs)) * 100).toFixed(1)}% ${saved >= 0 ? 'less' : 'more'} time`,
      ),
      rt.el('div', 'muted', `${fmtS(cold.medianMs)} against ${fmtS(noW.medianMs)}`),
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
      rt.el('div', 'muted', `${fmtS(warm.medianMs)} warm, ${fmtS(cold.medianMs)} cold`),
    );
    grid.append(c);
  }

  const card = rt.el('section', 'card');

  card.append(rt.el('h2', undefined, 'Speedups and overhead'));
  grid.style.marginTop = '16px';
  card.append(grid);
  attrPanel.append(card);

  if (caches.length > 0) {
    const cc = rt.el('section', 'card');

    cc.append(rt.el('h2', undefined, 'Build cache size'));
    const maxB = Math.max(1, ...caches.map((c) => c.bytes));
    const bl = rt.el('div', 'bar-list');

    bl.style.marginTop = '16px';

    for (const c of [...caches].sort((a, b) => b.bytes - a.bytes))
      bl.append(
        rt.barRow(`${c.name} (${c.path})`, (c.bytes / maxB) * 100, `${fmtM(c.bytes)}, ${String(c.files)} files`, 'ok'),
      );

    cc.append(bl);
    attrPanel.append(cc);
  }

  if (envs.length > 0) {
    const ec = rt.el('section', 'card');
    const cpus = new Set(envs.map((e) => e.cpu));
    const eh = rt.el('div', 'card-head');

    eh.append(
      rt.el('h2', undefined, 'Machines used'),
      rt.el(
        'span',
        `chip ${cpus.size > 1 ? 'chip-warn' : 'chip-ok'}`,
        cpus.size > 1 ? `${String(cpus.size)} distinct CPUs across shards` : 'Same reported CPU model',
      ),
    );
    const wrap = rt.el('div', 'table-wrap');
    const table = rt.el('table');
    const thead = rt.el('thead');
    const hr = rt.el('tr');

    for (const h of ['Shard', 'CPU model', 'Cores', 'RAM', 'Node'])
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

function mountBenchMemoryAndProfiles(rt: DashRuntime, raw: unknown): void {
  const steps = rt.arr(rt.f(raw, 'steps')).map((x) => ({
    label: rt.s(rt.f(x, 'label')),
    peakBytes: rt.n(rt.f(x, 'peakBytes')),
    memoryLabel: rt.s(rt.f(x, 'memoryLabel')),
  }));

  const profiles = rt.arr(rt.f(raw, 'profiles')).map((x) => ({
    label: rt.s(rt.f(x, 'label')),
    kind: rt.s(rt.f(x, 'kind')),
    path: rt.s(rt.f(x, 'path')),
  }));

  const fmtM = (b: number): string => `${(b / (1024 * 1024)).toFixed(1)} MiB`;
  const memPanel = document.getElementById('panel-memory');

  if (memPanel !== null) {
    const card = rt.el('section', 'card');

    card.id = 'benchmarks-memory';
    card.append(rt.el('h2', undefined, 'Peak memory by step'));
    const byM = [...steps].sort((a, b) => b.peakBytes - a.peakBytes);
    const maxM = Math.max(1, ...byM.map((x) => x.peakBytes));
    const bl = rt.el('div', 'bar-list');

    bl.style.marginTop = '16px';

    for (const s of byM)
      bl.append(
        rt.barRow(
          s.label,
          (s.peakBytes / maxM) * 100,
          `${fmtM(s.peakBytes)} (${s.memoryLabel})`,
          /^next build/i.test(s.label) ? 'accent' : '',
        ),
      );

    card.append(bl);
    memPanel.append(card);
  }

  const profPanel = document.getElementById('panel-profiles');

  if (profPanel !== null) {
    const card = rt.el('section', 'card');

    card.id = 'benchmarks-profiles';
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

    head.append(rt.el('h2', undefined, 'Flame graphs'), ctls);
    const grid = rt.el('div', 'profile-grid');

    const drawProfs = (): void => {
      for (const b of btns) b.setAttribute('aria-pressed', String(b.dataset['kind'] === kindFilter));

      grid.textContent = '';

      const seenPaths = new Set<string>();

      const visible = profiles.filter((x) => {
        if (kindFilter !== 'all' && x.kind !== kindFilter) return false;

        if (seenPaths.has(x.path)) return false;

        seenPaths.add(x.path);

        return true;
      });

      const labelCounts = new Map<string, number>();

      for (const p of visible) {
        const key = `${p.kind}:${p.label}`;

        labelCounts.set(key, (labelCounts.get(key) ?? 0) + 1);
      }

      for (const p of visible) {
        const shortPath = p.path.replace(/^profiles\//, '');
        const isDup = (labelCounts.get(`${p.kind}:${p.label}`) ?? 0) > 1;
        const speedscopeTitle = isDup ? `${p.label}: ${shortPath} (${p.kind})` : `${p.label} (${p.kind})`;
        const a = rt.el('a', 'profile-card');

        a.href = `files/speedscope/index.html#profileURL=${encodeURIComponent(`../${p.path}`)}&title=${encodeURIComponent(speedscopeTitle)}`;
        a.append(
          rt.el('span', `chip ${p.kind === 'cpu' ? 'chip-accent' : 'chip-neutral'}`, p.kind.toUpperCase()),
          rt.el('span', 'profile-title', p.label),
          rt.el('span', 'muted mono', shortPath),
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

function mountBenchTrends(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-trends');

  if (panel === null) return;

  const runs = rt.arr(rt.f(raw, 'history'));
  const current = runs.find((row) => rt.f(row, 'run') === rt.f(raw, 'run')) ?? runs.at(-1);
  const posts = rt.n(rt.f(current, 'posts'));

  const matching = runs.filter(
    (row) => posts > 0 && rt.f(row, 'posts') === posts && Number(rt.f(row, 'run')) <= Number(rt.f(current, 'run')),
  );

  const grid = rt.el('div', 'trend-grid');

  const metrics = [
    ['coldMs', 'Cold build median', 1000, 's'],
    ['nextMs', 'Next build median', 1000, 's'],
    ['peakBytes', 'Peak memory', 1048576, 'MiB'],
  ] as const;

  const format = (value: unknown, scale: number, unit: string): string =>
    typeof value === 'number' ? `${(value / scale).toFixed(scale === 1000 ? 2 : 1)} ${unit}` : 'n/a';

  for (const [key, label, scale, unit] of metrics) {
    const values = matching.map((row) => rt.n(rt.f(row, key), -1));
    const previous = matching.at(-2);
    const runners = key === 'peakBytes' ? ['pipeline', 'next'] : [key === 'coldMs' ? 'pipeline' : 'next'];

    const comparable = runners.every(
      (shard) => rt.s(rt.f(current, shard)) !== '' && rt.f(previous, shard) === rt.f(current, shard),
    );

    const last = values.at(-1) ?? -1;
    const before = values.at(-2) ?? -1;
    const card = rt.el('section', 'card');

    card.id = `benchmarks-trend-${key}`;
    const header = rt.el('div', 'trend-stat');

    header.append(rt.el('strong', 'mono', format(rt.f(current, key), scale, unit)));

    if (previous !== undefined && !comparable) {
      header.append(rt.el('span', 'chip chip-neutral', 'Runner changed or unknown'));
    } else if (before > 0 && last >= 0) {
      const delta = (last / before - 1) * 100;
      const change = rt.el('span', 'chip chip-neutral', `${delta > 0 ? '+' : ''}${delta.toFixed(1)}%`);

      header.append(change);
    }

    card.append(rt.el('h2', undefined, label), header);
    grid.append(card);

    const observed = values.filter((v) => v >= 0);

    if (observed.length < 2) {
      card.append(rt.el('p', 'card-note', 'No comparable runs yet.'));
      continue;
    }

    const max = Math.max(...observed);
    const min = Math.min(...observed);
    const span = Math.max(max - min, max * 0.1, 1);
    const center = (max + min) / 2;
    // The y axis names its three lines' values, on a left margin the runs' axis below starts after.
    const svg = rt.svg('svg', { viewBox: '0 0 370 114', class: 'svg-chart', 'aria-hidden': 'true' });

    const points = values.map(
      (value, i) =>
        [70 + (290 * i) / (values.length - 1), value < 0 ? Number.NaN : 57 - (84 * (value - center)) / span] as const,
    );

    for (const [y, value] of [
      [15, center + span / 2],
      [57, center],
      [99, center - span / 2],
    ] as const) {
      const tick = rt.svg('text', {
        x: '62',
        y: String(y + 4),
        'text-anchor': 'end',
        'font-size': '11',
        fill: 'var(--muted)',
        class: 'trend-tick',
      });

      tick.textContent = format(value, scale, unit);
      svg.append(
        rt.svg('line', { x1: '70', x2: '360', y1: String(y), y2: String(y), stroke: 'var(--border-soft)' }),
        tick,
      );
    }

    const axis = rt.el('div', 'trend-axis');

    axis.style.paddingLeft = `${((70 / 370) * 100).toFixed(1)}%`;

    for (const row of [matching[0], current]) axis.append(rt.el('span', undefined, `#${rt.s(rt.f(row, 'run'))}`));

    rt.plotSeries(
      svg,
      points,
      'var(--accent)',
      (i) => `#${rt.s(rt.f(matching[i], 'run'))}, ${format(values[i], scale, unit)}`,
    );
    card.append(
      svg,
      axis,
      rt.el('div', 'card-note', `Range ${format(min, scale, unit)} – ${format(max, scale, unit)}`),
    );
  }

  const table = rt.el('table');
  const headings = rt.el('tr');
  const wrap = rt.el('div', 'table-wrap');

  for (const col of [
    'Run',
    'Date (UTC)',
    'Posts / locale',
    ...metrics.map(([, label]) => label),
    'Pipeline runner',
    'Next runner',
  ])
    headings.append(rt.el('th', undefined, col));

  table.append(headings);

  for (const row of [...runs].reverse()) {
    const tr = rt.el('tr');

    tr.append(
      rt.el('td', 'mono', `#${rt.s(rt.f(row, 'run'))}`),
      rt.el('td', 'mono', rt.s(rt.f(row, 'published')).slice(0, 10)),
      rt.el('td', 'num', String(rt.n(rt.f(row, 'posts')) || 'n/a')),
    );

    for (const [key, , scale, unit] of metrics) tr.append(rt.el('td', 'num', format(rt.f(row, key), scale, unit)));

    for (const shard of ['pipeline', 'next']) tr.append(rt.el('td', undefined, rt.s(rt.f(row, shard)) || 'n/a'));

    table.append(tr);
  }

  wrap.append(table);
  const archive = rt.el('section', 'card');

  archive.append(
    rt.el('h2', undefined, 'Run history'),
    rt.el('p', 'card-note', 'The last 10 runs at most. Profiles and raw samples are kept for the latest one only.'),
    wrap,
  );
  panel.append(
    rt.el(
      'p',
      'trend-context',
      `Showing ${String(matching.length)} runs with ${String(posts)} posts per locale, oldest first. Deltas compare the last two runs only when CPU, core count and Node version match.`,
    ),
    grid,
    archive,
  );
}

/** Parses `files/benchmark.json` into the Performance & Profiling Studio HTML. */
export function renderBenchmarksDashboard(
  rawJson: unknown,
  options: DashboardRun & {
    readonly history?: readonly Snapshot[];
  } = {},
): string | undefined {
  const history = options.history ?? [];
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
  const mixedRunners = new Set(envs.map((e) => [e.cpu, e.cores, e.node].join('|'))).size > 1;
  const slowest = steps.reduce((a, b) => (a.meanMs >= b.meanMs ? a : b));

  const kpis: DashboardKpi[] = [
    {
      label: 'Time of all steps',
      tab: 'duration',
      target: 'benchmarks-variation',
      targetLabel: 'Variation between runs',
      value: totalMs > 0 ? fmtSec(totalMs) : 'n/a',
      sub: `${String(steps.length)} steps`,
    },
    {
      label: 'figatellultimate build',
      tab: history.length >= 2 ? 'trends' : 'duration',
      target: history.length >= 2 ? 'benchmarks-trend-coldMs' : 'benchmarks-variation',
      targetLabel: history.length >= 2 ? 'Cold build median' : 'Variation between runs',
      value: figCold === undefined || figCold.medianMs <= 0 ? 'n/a' : fmtSec(figCold.medianMs),
      sub: 'Cold median',
    },
    {
      label: 'Peak memory',
      tab: 'memory',
      target: 'benchmarks-memory',
      targetLabel: 'Peak memory by step',
      value: peakMem > 0 ? fmtMib(peakMem) : 'n/a',
      sub: 'Highest of all steps',
    },
    {
      label: 'V8 profiles',
      tab: 'profiles',
      target: 'benchmarks-profiles',
      targetLabel: 'Flame graphs',
      value: String(profiles.length),
      sub: `${String(profiles.filter((p) => p.kind === 'cpu').length)} CPU, ${String(profiles.filter((p) => p.kind === 'heap').length)} heap`,
    },
  ];

  return renderDashboardPage({
    family: 'benchmarks',
    title,
    subtitle:
      totalMs > 0
        ? `${slowest.label} takes ${String(Math.round((100 * slowest.meanMs) / totalMs))}% of the total time.${mixedRunners ? ' The shards ran on different machines.' : ''}`
        : 'Step timing unavailable.',
    ...runOf(options),
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'duration', label: 'Duration', badge: String(steps.length) },
      { id: 'attribution', label: 'Speedups' },
      { id: 'memory', label: 'Memory' },
      ...(history.length >= 2 ? [{ id: 'trends', label: 'Trends', badge: String(history.length) }] : []),
      { id: 'profiles', label: 'Flame graphs', badge: String(profiles.length) },
    ],
    kpis,
    data: { steps, baseline, caches, envs, profiles, history, mixedRunners, run: options.run },
    extraStyle: BENCH_STYLE,
    links: [...(history.length >= 2 ? [{ label: 'History JSON', href: 'files/benchmark-history.json' }] : [])],
    clientHelpers: [openZoomDialog],
    clientFns: [
      mountBenchOverview,
      mountBenchDuration,
      mountBenchAttribution,
      mountBenchMemoryAndProfiles,
      mountBenchTrends,
    ],
  });
}
