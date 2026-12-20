/**
 * Dedicated interactive Performance & Profiling Studio (`benchmarks/index.html`).
 *
 * Reads `files/benchmark.json` and renders:
 *     - Overview: Duration vs Peak Memory scatter plot (Linear/Log toggle + Exclude `next build` zoom), slowest steps
 *       with rich tooltips, and CPU parallelism ratio chart (`cpuPerRun / medianMs`).
 *     - Duration & Spread: Min–IQR–Median–Max whisker range plot (search, sort, zoom) + sortable table.
 *     - Attribution & Savings: `next build` vs baseline comparison, workers speedup, cache savings & footprint.
 *     - Memory: peak footprint by step with source badges (`cgroup`, `PSS`, `footprint`, `RSS`).
 *     - Flame Graphs: filterable Speedscope V8 CPU & heap profile launchers.
 */
import { renderDashboardPage, type DashboardKpi, type PreviousRunLink } from './kit.ts';

interface BenchStep {
  readonly label: string;
  readonly runs: number;
  readonly meanMs: number;
  readonly medianMs: number;
  readonly stddevMs: number;
  readonly cvPct: number;
  readonly iqrMs: number;
  readonly minMs: number;
  readonly maxMs: number;
  readonly cpuMs: number;
  readonly peakBytes: number;
  readonly memoryLabel: string;
}

interface BenchCache {
  readonly name: string;
  readonly path: string;
  readonly bytes: number;
  readonly files: number;
}

interface BenchProfile {
  readonly label: string;
  readonly kind: string;
  readonly path: string;
}

const f = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
const num = (v: unknown, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fb);
const str = (v: unknown, fb = ''): string => (typeof v === 'string' ? v : fb);
const arr = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);
const fmtSec = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
const fmtMib = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;

const BENCH_STYLE = `
.whisker-row{display:grid;grid-template-columns:minmax(10rem,18rem) minmax(0,1fr) 9rem;align-items:center;gap:.75rem;padding:.42rem 0;border-bottom:1px solid var(--border-soft);font-size:.8rem}
.whisker-row:last-child{border-bottom:0}
.whisker-track{position:relative;height:1.4rem;background:var(--surface-alt);border-radius:8px}
.whisker-line{position:absolute;top:50%;height:2px;background:var(--muted);transform:translateY(-50%);border-radius:999px}
.whisker-box{position:absolute;top:24%;height:52%;background:var(--accent-soft);border:1.5px solid var(--accent);border-radius:4px}
.whisker-med{position:absolute;top:14%;height:72%;width:2.5px;background:var(--accent-2);transform:translateX(-50%);border-radius:999px}
.insight-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:.85rem}
.insight-card{padding:1rem 1.15rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);display:flex;flex-direction:column;gap:.35rem}
.insight-val{font:700 1.45rem var(--mono)}
.profile-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(17rem,1fr));gap:.75rem}
.profile-card{display:flex;flex-direction:column;gap:.38rem;padding:.95rem 1.05rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg)}
.profile-card:hover{border-color:var(--accent);text-decoration:none}
.profile-title{font:700 .85rem var(--mono);color:var(--fg)}
@media(max-width:720px){.whisker-row{grid-template-columns:minmax(0,1fr) auto}.whisker-track{grid-column:1/-1}}
`;

function renderBenchApp(): void {
  const dataEl = document.getElementById('dash-data');
  const tip = document.getElementById('dash-tip');

  if (dataEl === null || tip === null) return;

  const parsed: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gn = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const steps = gl(gf(parsed, 'steps')).map((raw) => ({
    label: gs(gf(raw, 'label')),
    runs: gn(gf(raw, 'runs')),
    meanMs: gn(gf(raw, 'meanMs')),
    medianMs: gn(gf(raw, 'medianMs')),
    stddevMs: gn(gf(raw, 'stddevMs')),
    cvPct: gn(gf(raw, 'cvPct')),
    iqrMs: gn(gf(raw, 'iqrMs')),
    minMs: gn(gf(raw, 'minMs')),
    maxMs: gn(gf(raw, 'maxMs')),
    cpuMs: gn(gf(raw, 'cpuMs')),
    peakBytes: gn(gf(raw, 'peakBytes')),
    memoryLabel: gs(gf(raw, 'memoryLabel')),
  }));

  const baselineRaw = gf(parsed, 'baseline');

  const baseline =
    typeof baselineRaw === 'object' && baselineRaw !== null
      ? {
          label: gs(gf(baselineRaw, 'label')),
          medianMs: gn(gf(baselineRaw, 'medianMs')),
          stddevMs: gn(gf(baselineRaw, 'stddevMs')),
          peakBytes: gn(gf(baselineRaw, 'peakBytes')),
        }
      : undefined;

  const caches = gl(gf(parsed, 'caches')).map((raw) => ({
    name: gs(gf(raw, 'name')),
    path: gs(gf(raw, 'path')),
    bytes: gn(gf(raw, 'bytes')),
    files: gn(gf(raw, 'files')),
  }));

  const profiles = gl(gf(parsed, 'profiles')).map((raw) => ({
    label: gs(gf(raw, 'label')),
    kind: gs(gf(raw, 'kind')),
    path: gs(gf(raw, 'path')),
  }));

  const fmtS = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
  const fmtM = (b: number): string => `${(b / (1024 * 1024)).toFixed(1)} MiB`;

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
    const scatterCard = el('section', 'card');
    const sHead = el('div', 'card-head');
    const sCtls = el('div', 'controls');
    let logScale = false;
    let hideNext = false;
    const logBtn = el('button', 'ctl-btn', 'Log scale');
    const zoomBtn = el('button', 'ctl-btn', 'Focus figatellultimate');

    logBtn.type = 'button';
    zoomBtn.type = 'button';
    sCtls.append(logBtn, zoomBtn);
    sHead.append(el('h2', undefined, 'Duration vs Peak Memory'), sCtls);

    const svgWrap = el('div');

    const drawScatter = (): void => {
      const subset = hideNext ? steps.filter((s) => !/^next build/i.test(s.label)) : steps;
      const w = 560;
      const h = 300;
      const padL = 56;
      const padR = 24;
      const padT = 18;
      const padB = 38;
      const mapX = (v: number): number => (logScale ? Math.log10(Math.max(500, v)) : v);
      const mapY = (v: number): number => (logScale ? Math.log10(Math.max(100 * 1024 * 1024, v)) : v);
      const xs = subset.map((s) => mapX(s.medianMs));
      const ys = subset.map((s) => mapY(s.peakBytes));
      const minX = logScale ? Math.min(...xs) : 0;
      const maxX = Math.max(minX + 0.1, ...xs);
      const minY = logScale ? Math.min(...ys) : 0;
      const maxY = Math.max(minY + 0.1, ...ys);

      const svg = svgEl('svg', { viewBox: `0 0 ${String(w)} ${String(h)}`, class: 'svg-chart' });

      for (let i = 0; i <= 4; i += 1) {
        const y = padT + ((h - padT - padB) * i) / 4;
        const val = minY + (maxY - minY) * (1 - i / 4);
        const bytes = logScale ? 10 ** val : val;

        svg.append(
          svgEl('line', {
            x1: String(padL),
            x2: String(w - padR),
            y1: String(y),
            y2: String(y),
            stroke: 'var(--border-soft)',
          }),
        );

        const t = svgEl('text', {
          x: String(padL - 8),
          y: String(y + 4),
          'text-anchor': 'end',
          fill: 'var(--muted)',
          'font-size': '10',
          'font-family': 'var(--mono)',
        });

        t.textContent = `${(bytes / (1024 * 1024)).toFixed(0)}M`;
        svg.append(t);
      }

      for (let i = 0; i <= 4; i += 1) {
        const x = padL + ((w - padL - padR) * i) / 4;
        const val = minX + ((maxX - minX) * i) / 4;
        const ms = logScale ? 10 ** val : val;

        const t = svgEl('text', {
          x: String(x),
          y: String(h - 14),
          'text-anchor': 'middle',
          fill: 'var(--muted)',
          'font-size': '10',
          'font-family': 'var(--mono)',
        });

        t.textContent = fmtS(ms);
        svg.append(t);
      }

      for (const step of subset) {
        const cx = padL + ((mapX(step.medianMs) - minX) / (maxX - minX)) * (w - padL - padR);
        const cy = padT + (1 - (mapY(step.peakBytes) - minY) / (maxY - minY)) * (h - padT - padB);
        const r = String(Math.max(6, Math.min(13, 5 + step.cvPct * 0.45)));
        const isNext = /^next build/i.test(step.label);

        const dot = svgEl('circle', {
          cx: cx.toFixed(1),
          cy: cy.toFixed(1),
          r,
          fill: step.cvPct > 5 ? 'var(--warn)' : isNext ? 'var(--accent-2)' : 'var(--accent)',
          'fill-opacity': '0.86',
          stroke: 'var(--surface)',
          'stroke-width': '2',
          style: 'cursor:pointer',
        });

        dot.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent)
            showTip(
              ev,
              `${step.label}\nMedian: ${fmtS(step.medianMs)} · Mean: ${fmtS(step.meanMs)}\nPeak: ${fmtM(step.peakBytes)} (${step.memoryLabel}) · CV: ${step.cvPct.toFixed(1)}%`,
            );
        });
        dot.addEventListener('mouseleave', hideTip);
        svg.append(dot);
      }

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
    drawScatter();
    scatterCard.append(
      sHead,
      svgWrap,
      el(
        'p',
        'card-note',
        'Purple = next build · Blue = figatellultimate/tools · Amber = CV > 5%. Radius reflects spread.',
      ),
    );

    const botCard = el('section', 'card');

    botCard.append(el('h2', undefined, 'Parallelism & CPU Efficiency'));
    const barList = el('div', 'bar-list');

    barList.style.marginTop = '.85rem';

    const cpuSteps = steps
      .filter((s) => s.cpuMs > 0 && s.medianMs > 0)
      .map((s) => ({ ...s, ratio: s.cpuMs / s.medianMs }));

    const maxR = Math.max(1, ...cpuSteps.map((s) => s.ratio));

    for (const s of [...cpuSteps].sort((a, b) => b.ratio - a.ratio).slice(0, 9)) {
      const row = el('div', 'bar-row interactive');
      const track = el('span', 'bar-track');
      const fill = el('span', `bar-fill ${s.ratio >= 2 ? 'ok' : ''}`);

      fill.style.width = `${Math.max(4, (s.ratio / maxR) * 100).toFixed(1)}%`;
      track.append(fill);
      const lbl = el('span', 'bar-label', s.label);

      lbl.title = s.label;
      row.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent)
          showTip(
            ev,
            `${s.label}\nCPU time: ${fmtS(s.cpuMs)} · Wall median: ${fmtS(s.medianMs)}\nAvg parallelism: ${s.ratio.toFixed(2)}×`,
          );
      });
      row.addEventListener('mouseleave', hideTip);
      row.append(lbl, track, el('span', 'bar-val', `${s.ratio.toFixed(2)}×`));
      barList.append(row);
    }

    botCard.append(
      barList,
      el('p', 'card-note', 'Effective cores used (CPU time ÷ wall median). Higher = better worker utilization.'),
    );
    grid.append(scatterCard, botCard);
    overview.append(grid);
  }

  // --- DURATION & SPREAD ---
  const durPanel = document.getElementById('panel-duration');

  if (durPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const ctls = el('div', 'controls');
    const search = el('input', 'search-input');
    const sortSel = el('select', 'select-input');
    let hideNext = false;
    const zoomBtn = el('button', 'ctl-btn', 'Hide next build');

    search.type = 'search';
    search.placeholder = 'Filter steps...';
    zoomBtn.type = 'button';

    for (const [v, l] of [
      ['order', 'Sort: Canonical'],
      ['slow', 'Sort: Slowest first'],
      ['fast', 'Sort: Fastest first'],
      ['spread', 'Sort: Highest CV%'],
    ] as const) {
      const opt = el('option', undefined, l);

      opt.value = v;
      sortSel.append(opt);
    }

    ctls.append(search, sortSel, zoomBtn);
    head.append(el('h2', undefined, 'Min – IQR – Median – Max Spread'), ctls);
    const whiskerBox = el('div');
    const tableWrap = el('div', 'table-wrap');

    tableWrap.style.marginTop = '1rem';

    const drawDuration = (): void => {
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
        const row = el('div', 'whisker-row');
        const track = el('div', 'whisker-track');
        const line = el('span', 'whisker-line');
        const box = el('span', 'whisker-box');
        const med = el('span', 'whisker-med');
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
        track.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent)
            showTip(
              ev,
              `${s.label}\nMin: ${fmtS(s.minMs)} · Med: ${fmtS(s.medianMs)} · Max: ${fmtS(s.maxMs)}\nIQR: ${fmtS(s.iqrMs)} · CV: ${s.cvPct.toFixed(1)}%`,
            );
        });
        track.addEventListener('mouseleave', hideTip);
        const lbl = el('span', 'bar-label', s.label);

        lbl.title = s.label;
        row.append(lbl, track, el('span', 'bar-val', `${fmtS(s.medianMs)} · ${s.cvPct.toFixed(1)}%`));
        whiskerBox.append(row);
      }

      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      for (const h of ['Step', 'Runs', 'Mean', 'Median', 'IQR', 'Min – Max', 'CV%', 'Peak Mem'])
        hrow.append(el('th', h === 'Step' ? undefined : 'num', h));

      thead.append(hrow);
      const tbody = el('tbody');

      for (const s of sorted) {
        const tr = el('tr');

        tr.append(
          el('td', 'mono', s.label),
          el('td', 'num', String(s.runs)),
          el('td', 'num', fmtS(s.meanMs)),
          el('td', 'num', fmtS(s.medianMs)),
          el('td', 'num', fmtS(s.iqrMs)),
          el('td', 'num', `${fmtS(s.minMs)} – ${fmtS(s.maxMs)}`),
          el('td', 'num', `${s.cvPct.toFixed(1)}%`),
          el('td', 'num', fmtM(s.peakBytes)),
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      tableWrap.textContent = '';
      tableWrap.append(table);
      zoomBtn.setAttribute('aria-pressed', String(hideNext));
    };

    search.addEventListener('input', drawDuration);
    sortSel.addEventListener('change', drawDuration);
    zoomBtn.addEventListener('click', () => {
      hideNext = !hideNext;
      drawDuration();
    });
    drawDuration();
    card.append(head, whiskerBox, tableWrap);
    durPanel.append(card);
  }

  // --- ATTRIBUTION & SAVINGS ---
  const attrPanel = document.getElementById('panel-attribution');

  if (attrPanel !== null) {
    const grid = el('div', 'insight-grid');
    const findStep = (label: string) => steps.find((s) => s.label === label);
    const cold = findStep('figatellultimate build');
    const noWorkers = findStep('figatellultimate build (--no-workers)');
    const warm = findStep('figatellultimate build (warm, no-op)');
    const nextB = findStep('next build');

    if (nextB !== undefined && baseline !== undefined) {
      const diffMs = nextB.medianMs - baseline.medianMs;
      const spread = nextB.stddevMs + baseline.stddevMs;
      const noisy = Math.abs(diffMs) <= spread;
      const c = el('div', 'insight-card');

      c.append(
        el('div', 'kpi-label', 'Wrapper attribution (next build vs baseline)'),
        el('div', 'insight-val', `${diffMs >= 0 ? '+' : '−'}${fmtS(Math.abs(diffMs))}`),
        el(
          'span',
          `chip ${noisy ? 'chip-warn' : diffMs <= 0 ? 'chip-ok' : 'chip-bad'}`,
          noisy ? `Within noise (±${fmtS(spread)})` : `${((diffMs / baseline.medianMs) * 100).toFixed(1)}%`,
        ),
        el('div', 'muted', `${fmtS(nextB.medianMs)} with vs ${fmtS(baseline.medianMs)} baseline`),
      );
      grid.append(c);
    }

    if (cold !== undefined && noWorkers !== undefined) {
      const saved = noWorkers.medianMs - cold.medianMs;
      const pct = noWorkers.medianMs > 0 ? (saved / noWorkers.medianMs) * 100 : 0;
      const c = el('div', 'insight-card');

      c.append(
        el('div', 'kpi-label', 'Workers speedup (vs --no-workers)'),
        el('div', 'insight-val', `${saved >= 0 ? '−' : '+'}${fmtS(Math.abs(saved))}`),
        el('span', `chip ${saved >= 0 ? 'chip-ok' : 'chip-bad'}`, `${pct.toFixed(1)}% faster`),
        el('div', 'muted', `${fmtS(cold.medianMs)} workers vs ${fmtS(noWorkers.medianMs)} single-process`),
      );
      grid.append(c);
    }

    if (cold !== undefined && warm !== undefined) {
      const saved = cold.medianMs - warm.medianMs;
      const pct = cold.medianMs > 0 ? (saved / cold.medianMs) * 100 : 0;
      const c = el('div', 'insight-card');

      c.append(
        el('div', 'kpi-label', 'Warm cache speedup (no-op vs cold)'),
        el('div', 'insight-val', `${(cold.medianMs / Math.max(1, warm.medianMs)).toFixed(1)}×`),
        el('span', 'chip chip-ok', `${pct.toFixed(1)}% saved (${fmtS(saved)})`),
        el('div', 'muted', `${fmtS(warm.medianMs)} warm vs ${fmtS(cold.medianMs)} cold`),
      );
      grid.append(c);
    }

    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Key Attribution & Cache Savings'));
    grid.style.marginTop = '.85rem';
    card.append(grid);
    attrPanel.append(card);

    if (caches.length > 0) {
      const cacheCard = el('section', 'card');

      cacheCard.append(el('h2', undefined, 'Tracked Build Cache Footprint'));
      const maxB = Math.max(1, ...caches.map((c) => c.bytes));
      const bList = el('div', 'bar-list');

      bList.style.marginTop = '.85rem';

      for (const c of [...caches].sort((a, b) => b.bytes - a.bytes)) {
        const row = el('div', 'bar-row');
        const track = el('span', 'bar-track');
        const fill = el('span', 'bar-fill ok');

        fill.style.width = `${Math.max(2, (c.bytes / maxB) * 100).toFixed(1)}%`;
        track.append(fill);
        row.append(
          el('span', 'bar-label', `${c.name} (${c.path})`),
          track,
          el('span', 'bar-val', `${fmtM(c.bytes)} · ${String(c.files)} files`),
        );
        bList.append(row);
      }

      cacheCard.append(bList);
      attrPanel.append(cacheCard);
    }
  }

  // --- MEMORY ---
  const memPanel = document.getElementById('panel-memory');

  if (memPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Peak Memory Footprint by Step'));
    const barList = el('div', 'bar-list');
    const byMem = [...steps].sort((a, b) => b.peakBytes - a.peakBytes);
    const maxM = Math.max(1, ...byMem.map((x) => x.peakBytes));

    barList.style.marginTop = '.85rem';

    for (const s of byMem) {
      const row = el('div', 'bar-row interactive');
      const track = el('span', 'bar-track');
      const fill = el('span', `bar-fill ${/^next build/i.test(s.label) ? 'warn' : ''}`);

      fill.style.width = `${Math.max(2, (s.peakBytes / maxM) * 100).toFixed(1)}%`;
      track.append(fill);
      const lbl = el('span', 'bar-label', s.label);

      lbl.title = s.label;
      row.append(lbl, track, el('span', 'bar-val', `${fmtM(s.peakBytes)} (${s.memoryLabel})`));
      barList.append(row);
    }

    card.append(barList);
    memPanel.append(card);
  }

  // --- FLAME GRAPHS ---
  const profPanel = document.getElementById('panel-profiles');

  if (profPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const ctls = el('div', 'controls');
    let kindFilter = 'all';

    const btns = (['all', 'cpu', 'heap'] as const).map((k) => {
      const b = el('button', 'ctl-btn', k === 'all' ? 'All' : k.toUpperCase());

      b.type = 'button';
      b.dataset['kind'] = k;
      ctls.append(b);

      return b;
    });

    head.append(el('h2', undefined, 'Interactive V8 Flame Graphs (Speedscope)'), ctls);
    const grid = el('div', 'profile-grid');

    const drawProfs = (): void => {
      for (const b of btns) b.setAttribute('aria-pressed', String(b.dataset['kind'] === kindFilter));

      grid.textContent = '';
      const filtered = profiles.filter((p) => kindFilter === 'all' || p.kind === kindFilter);

      if (filtered.length === 0) {
        grid.append(el('div', 'empty', 'No profiles match this filter.'));

        return;
      }

      for (const p of filtered) {
        const a = el('a', 'profile-card');

        a.href = `files/speedscope/index.html#profileURL=${encodeURIComponent(`../${p.path}`)}&title=${encodeURIComponent(`${p.label} (${p.kind})`)}`;
        a.append(
          el('span', `chip ${p.kind === 'cpu' ? 'chip-accent' : 'chip-warn'}`, p.kind.toUpperCase()),
          el('span', 'profile-title', p.label),
          el('span', 'muted', 'Open in Speedscope →'),
        );
        grid.append(a);
      }
    };

    for (const b of btns) {
      b.addEventListener('click', () => {
        kindFilter = b.dataset['kind'] ?? 'all';
        drawProfs();
      });
    }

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

  const steps: BenchStep[] = rawMeasurements.map((item) => {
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

  const caches: BenchCache[] = arr(f(rawJson, 'caches')).map((item) => ({
    name: str(f(item, 'name')),
    path: str(f(item, 'path')),
    bytes: num(f(item, 'bytes')),
    files: num(f(item, 'files')),
  }));

  const profiles: BenchProfile[] = arr(f(rawJson, 'profiles')).map((item) => ({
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
        ? `Performance studio for ${String(posts)} posts/locale — log/linear zoom, worker speedup, attribution, memory, and Speedscope flame graphs.`
        : 'Performance studio — duration, spread, attribution, memory, and Speedscope flame graphs.',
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
    data: { steps, baseline, caches, profiles },
    extraStyle: BENCH_STYLE,
    links: [
      { label: 'Raw JSON', href: 'files/benchmark.json' },
      { label: 'Legacy overview', href: 'files/report/' },
      { label: 'Markdown report', href: 'markdown.html' },
    ],
    previousRuns: options.previousRuns,
    initScript: `(${renderBenchApp.toString()})();`,
  });
}
