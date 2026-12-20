/**
 * Dedicated interactive Performance & Profiling Studio for `benchmarks` (`benchmarks/dashboard/index.html`).
 *
 * Reads `files/benchmark.json` and renders tabbed views: Overview (Duration vs Peak Memory scatter + bottlenecks),
 * Duration & Spread (Min–Median–Max whisker range plot + sortable table), Memory, Caches, and V8 Flame Graphs.
 */
import { renderDashboardPage, type DashboardKpi } from './kit.ts';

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

interface BenchDashboardData {
  readonly title: string;
  readonly steps: readonly BenchStep[];
  readonly caches: readonly BenchCache[];
  readonly profiles: readonly BenchProfile[];
  readonly posts?: number | undefined;
}

const field = (obj: unknown, key: string): unknown =>
  typeof obj === 'object' && obj !== null ? Reflect.get(obj, key) : undefined;

const num = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const str = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);

const arr = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : []);

const fmtSec = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
const fmtMib = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;

const BENCH_EXTRA_STYLE = `
.scatter-wrap{position:relative}
.scatter-dot{cursor:pointer;transition:r .12s,opacity .12s}
.scatter-dot:hover{opacity:1}
.whisker-row{display:grid;grid-template-columns:minmax(9rem,16rem) minmax(0,1fr) 8.5rem;align-items:center;gap:.75rem;padding:.45rem 0;border-bottom:1px solid var(--border-soft);font-size:.82rem}
.whisker-row:last-child{border-bottom:0}
.whisker-track{position:relative;height:1.45rem;background:var(--surface-alt);border-radius:8px}
.whisker-line{position:absolute;top:50%;height:2px;background:var(--muted);transform:translateY(-50%);border-radius:999px}
.whisker-box{position:absolute;top:25%;height:50%;background:color-mix(in srgb,var(--accent) 45%,transparent);border:1.5px solid var(--accent);border-radius:4px}
.whisker-med{position:absolute;top:15%;height:70%;width:2.5px;background:var(--accent-2);transform:translateX(-50%);border-radius:999px}
.profile-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(17rem,1fr));gap:.8rem}
.profile-card{display:flex;flex-direction:column;gap:.4rem;padding:.95rem 1.05rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);transition:border-color .15s,transform .15s}
.profile-card:hover{border-color:var(--accent);transform:translateY(-1px);text-decoration:none}
.profile-title{font:700 .88rem var(--mono);color:var(--fg)}
@media(max-width:680px){.whisker-row{grid-template-columns:minmax(0,1fr) auto}.whisker-track{grid-column:1/-1}}
`;

function renderBenchApp(): void {
  const dataEl = document.getElementById('dash-data');
  const tip = document.getElementById('dash-tip');

  if (dataEl === null || tip === null) return;

  const parsed: unknown = JSON.parse(dataEl.textContent);
  const f = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const s = (v: unknown): string => (typeof v === 'string' ? v : '');
  const list = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const steps = list(f(parsed, 'steps')).map((raw) => ({
    label: s(f(raw, 'label')),
    runs: n(f(raw, 'runs')),
    meanMs: n(f(raw, 'meanMs')),
    medianMs: n(f(raw, 'medianMs')),
    stddevMs: n(f(raw, 'stddevMs')),
    cvPct: n(f(raw, 'cvPct')),
    iqrMs: n(f(raw, 'iqrMs')),
    minMs: n(f(raw, 'minMs')),
    maxMs: n(f(raw, 'maxMs')),
    peakBytes: n(f(raw, 'peakBytes')),
    memoryLabel: s(f(raw, 'memoryLabel')),
  }));

  const caches = list(f(parsed, 'caches')).map((raw) => ({
    name: s(f(raw, 'name')),
    path: s(f(raw, 'path')),
    bytes: n(f(raw, 'bytes')),
    files: n(f(raw, 'files')),
  }));

  const profiles = list(f(parsed, 'profiles')).map((raw) => ({
    label: s(f(raw, 'label')),
    kind: s(f(raw, 'kind')),
    path: s(f(raw, 'path')),
  }));

  const fmtS = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
  const fmtM = (b: number): string => `${(b / (1024 * 1024)).toFixed(1)} MiB`;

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

  const svgEl = (tag: string, attrs: Readonly<Record<string, string>>): SVGElement => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);

    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);

    return node;
  };

  const overview = document.getElementById('panel-overview');

  if (overview !== null) {
    const grid = el('div', 'grid-2');
    const scatterCard = el('section', 'card');
    const scatterHead = el('div', 'card-head');

    scatterHead.append(el('h2', undefined, 'Duration vs Peak Memory'));
    scatterHead.append(el('span', 'muted', `${String(steps.length)} measured steps`));
    scatterCard.append(scatterHead);

    const w = 560;
    const h = 300;
    const padL = 56;
    const padR = 24;
    const padT = 18;
    const padB = 38;
    const maxDur = Math.max(1, ...steps.map((x) => x.medianMs));
    const maxMem = Math.max(1, ...steps.map((x) => x.peakBytes));
    const svg = svgEl('svg', { viewBox: `0 0 ${String(w)} ${String(h)}`, class: 'svg-chart' });

    for (let i = 0; i <= 4; i += 1) {
      const y = padT + ((h - padT - padB) * i) / 4;
      const memVal = maxMem * (1 - i / 4);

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

      t.textContent = `${(memVal / (1024 * 1024)).toFixed(0)}M`;
      svg.append(t);
    }

    for (let i = 0; i <= 4; i += 1) {
      const x = padL + ((w - padL - padR) * i) / 4;
      const durVal = (maxDur * i) / 4;

      const t = svgEl('text', {
        x: String(x),
        y: String(h - 14),
        'text-anchor': 'middle',
        fill: 'var(--muted)',
        'font-size': '10',
        'font-family': 'var(--mono)',
      });

      t.textContent = fmtS(durVal);
      svg.append(t);
    }

    for (const step of steps) {
      const cx = padL + (step.medianMs / maxDur) * (w - padL - padR);
      const cy = padT + (1 - step.peakBytes / maxMem) * (h - padT - padB);
      const r = String(Math.max(6, Math.min(13, 5 + step.cvPct * 0.4)));

      const dot = svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r,
        fill: step.cvPct > 5 ? 'var(--warn)' : 'var(--accent)',
        'fill-opacity': '0.82',
        stroke: 'var(--surface)',
        'stroke-width': '2',
        class: 'scatter-dot',
      });

      dot.addEventListener('mousemove', (ev) => {
        if (ev instanceof MouseEvent)
          showTip(
            ev,
            `${step.label}\nMedian: ${fmtS(step.medianMs)} · Peak: ${fmtM(step.peakBytes)} · CV: ${step.cvPct.toFixed(1)}%`,
          );
      });
      dot.addEventListener('mouseleave', hideTip);
      svg.append(dot);
    }

    scatterCard.append(
      scatterHead,
      svg,
      el('p', 'card-note', 'Dot radius reflects run variance (CV%). Amber marks CV > 5%.'),
    );

    const botCard = el('section', 'card');
    const botHead = el('div', 'card-head');

    botHead.append(el('h2', undefined, 'Slowest Steps (median)'));
    const barList = el('div', 'bar-list');
    const topSteps = [...steps].sort((a, b) => b.medianMs - a.medianMs).slice(0, 8);

    for (const step of topSteps) {
      const row = el('div', 'bar-row');
      const label = el('span', 'bar-label', step.label);
      const track = el('span', 'bar-track');
      const fill = el('span', 'bar-fill');

      label.title = step.label;
      fill.style.width = `${Math.max(2, (step.medianMs / maxDur) * 100).toFixed(1)}%`;
      track.append(fill);
      row.append(label, track, el('span', 'bar-val', fmtS(step.medianMs)));
      barList.append(row);
    }

    botCard.append(botHead, barList);
    grid.append(scatterCard, botCard);
    overview.append(grid);
  }

  const durationPanel = document.getElementById('panel-duration');

  if (durationPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    const search = el('input', 'search-input');
    const sortSel = el('select', 'select-input');

    search.type = 'search';
    search.placeholder = 'Filter steps...';

    for (const [val, label] of [
      ['order', 'Sort: Canonical order'],
      ['slow', 'Sort: Slowest first'],
      ['fast', 'Sort: Fastest first'],
      ['spread', 'Sort: Highest CV%'],
    ] as const) {
      const opt = el('option', undefined, label);

      opt.value = val;
      sortSel.append(opt);
    }

    controls.append(search, sortSel);
    head.append(el('h2', undefined, 'Min – Median – Max Spread'), controls);

    const whiskerBox = el('div');
    const tableWrap = el('div', 'table-wrap');

    tableWrap.style.marginTop = '1rem';

    const renderDuration = (): void => {
      const q = search.value.trim().toLowerCase();
      const sorted = steps.filter((step) => step.label.toLowerCase().includes(q));

      if (sortSel.value === 'slow') sorted.sort((a, b) => b.medianMs - a.medianMs);
      else if (sortSel.value === 'fast') sorted.sort((a, b) => a.medianMs - b.medianMs);
      else if (sortSel.value === 'spread') sorted.sort((a, b) => b.cvPct - a.cvPct);

      const max = Math.max(1, ...sorted.map((x) => x.maxMs));

      whiskerBox.textContent = '';

      for (const step of sorted) {
        const row = el('div', 'whisker-row');
        const track = el('div', 'whisker-track');
        const line = el('span', 'whisker-line');
        const box = el('span', 'whisker-box');
        const med = el('span', 'whisker-med');
        const leftPct = (step.minMs / max) * 100;
        const rightPct = (step.maxMs / max) * 100;
        const halfIqr = step.iqrMs / 2;
        const boxL = Math.max(leftPct, ((step.medianMs - halfIqr) / max) * 100);
        const boxR = Math.min(rightPct, ((step.medianMs + halfIqr) / max) * 100);

        line.style.left = `${leftPct.toFixed(1)}%`;
        line.style.width = `${Math.max(1, rightPct - leftPct).toFixed(1)}%`;
        box.style.left = `${boxL.toFixed(1)}%`;
        box.style.width = `${Math.max(1.2, boxR - boxL).toFixed(1)}%`;
        med.style.left = `${((step.medianMs / max) * 100).toFixed(1)}%`;
        track.append(line, box, med);
        track.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent)
            showTip(
              ev,
              `${step.label}\nMin: ${fmtS(step.minMs)} · Med: ${fmtS(step.medianMs)} · Max: ${fmtS(step.maxMs)} (IQR ${fmtS(step.iqrMs)})`,
            );
        });
        track.addEventListener('mouseleave', hideTip);
        const lbl = el('span', 'bar-label', step.label);

        lbl.title = step.label;
        row.append(lbl, track, el('span', 'bar-val', `${fmtS(step.medianMs)} · ${step.cvPct.toFixed(1)}%`));
        whiskerBox.append(row);
      }

      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      for (const h of ['Step', 'Runs', 'Mean', 'Median', 'IQR', 'Min – Max', 'CV%']) {
        const th = el('th', h === 'Step' ? undefined : 'num', h);

        hrow.append(th);
      }

      thead.append(hrow);
      const tbody = el('tbody');

      for (const step of sorted) {
        const tr = el('tr');

        tr.append(
          el('td', 'mono', step.label),
          el('td', 'num', String(step.runs)),
          el('td', 'num', fmtS(step.meanMs)),
          el('td', 'num', fmtS(step.medianMs)),
          el('td', 'num', fmtS(step.iqrMs)),
          el('td', 'num', `${fmtS(step.minMs)} – ${fmtS(step.maxMs)}`),
          el('td', 'num', `${step.cvPct.toFixed(1)}%`),
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      tableWrap.textContent = '';
      tableWrap.append(table);
    };

    search.addEventListener('input', renderDuration);
    sortSel.addEventListener('change', renderDuration);
    renderDuration();
    card.append(head, whiskerBox, tableWrap);
    durationPanel.append(card);
  }

  const memPanel = document.getElementById('panel-memory');

  if (memPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Peak Memory Footprint by Step'));
    const barList = el('div', 'bar-list');
    const byMem = [...steps].sort((a, b) => b.peakBytes - a.peakBytes);
    const maxM = Math.max(1, ...byMem.map((x) => x.peakBytes));

    barList.style.marginTop = '.85rem';

    for (const step of byMem) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const fill = el('span', 'bar-fill');

      fill.style.width = `${Math.max(2, (step.peakBytes / maxM) * 100).toFixed(1)}%`;
      track.append(fill);
      const lbl = el('span', 'bar-label', step.label);

      lbl.title = step.label;
      row.append(lbl, track, el('span', 'bar-val', `${fmtM(step.peakBytes)} (${step.memoryLabel})`));
      barList.append(row);
    }

    card.append(barList);
    memPanel.append(card);
  }

  const cachePanel = document.getElementById('panel-caches');

  if (cachePanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Build Cache Footprint'));

    if (caches.length === 0) {
      card.append(el('div', 'empty', 'No cache measurements recorded in this benchmark run.'));
    } else {
      const maxB = Math.max(1, ...caches.map((c) => c.bytes));
      const barList = el('div', 'bar-list');

      barList.style.marginTop = '.85rem';

      for (const cache of [...caches].sort((a, b) => b.bytes - a.bytes)) {
        const row = el('div', 'bar-row');
        const track = el('span', 'bar-track');
        const fill = el('span', 'bar-fill ok');

        fill.style.width = `${Math.max(2, (cache.bytes / maxB) * 100).toFixed(1)}%`;
        track.append(fill);
        const lbl = el('span', 'bar-label', `${cache.name} (${cache.path})`);

        lbl.title = cache.path;
        row.append(lbl, track, el('span', 'bar-val', `${fmtM(cache.bytes)} · ${String(cache.files)} files`));
        barList.append(row);
      }

      card.append(barList);
    }

    cachePanel.append(card);
  }

  const profPanel = document.getElementById('panel-profiles');

  if (profPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Interactive V8 Flame Graphs (Speedscope)'));

    if (profiles.length === 0) {
      card.append(el('div', 'empty', 'No V8 profiles captured in this run.'));
    } else {
      const grid = el('div', 'profile-grid');

      grid.style.marginTop = '.85rem';

      for (const prof of profiles) {
        const a = el('a', 'profile-card');

        a.href = `../files/speedscope/index.html#profileURL=${encodeURIComponent(`../${prof.path}`)}&title=${encodeURIComponent(`${prof.label} (${prof.kind})`)}`;
        a.append(
          el('span', `chip ${prof.kind === 'cpu' ? 'chip-accent' : 'chip-warn'}`, prof.kind.toUpperCase()),
          el('span', 'profile-title', prof.label),
          el('span', 'muted', 'Open in Speedscope →'),
        );
        grid.append(a);
      }

      card.append(grid);
    }

    profPanel.append(card);
  }
}

/** Parses `files/benchmark.json` payload into the Benchmarks interactive dashboard HTML. */
export function renderBenchmarksDashboard(rawJson: unknown): string {
  const rawMeasurements = arr(field(rawJson, 'measurements'));

  const steps: BenchStep[] = rawMeasurements.map((item) => {
    const timing = field(item, 'timing');
    const cgroup = field(item, 'peakCgroupBytes');
    const footprint = field(item, 'peakFootprintBytes');
    const pss = field(item, 'peakPssBytes');
    const peakBytes = num(cgroup ?? footprint ?? pss ?? field(item, 'peakRssBytes'));

    const memoryLabel =
      cgroup !== undefined ? 'cgroup' : footprint !== undefined ? 'footprint' : pss !== undefined ? 'PSS' : 'RSS';

    return {
      label: str(field(item, 'label'), 'step'),
      runs: num(field(timing, 'runs'), 1),
      meanMs: num(field(item, 'durationMs')),
      medianMs: num(field(timing, 'medianMs'), num(field(item, 'durationMs'))),
      stddevMs: num(field(timing, 'stddevMs')),
      cvPct: num(field(timing, 'cvPct')),
      iqrMs: num(field(timing, 'iqrMs')),
      minMs: num(field(timing, 'minMs'), num(field(item, 'durationMs'))),
      maxMs: num(field(timing, 'maxMs'), num(field(item, 'durationMs'))),
      peakBytes,
      memoryLabel,
    };
  });

  const caches: BenchCache[] = arr(field(rawJson, 'caches')).map((item) => ({
    name: str(field(item, 'name')),
    path: str(field(item, 'path')),
    bytes: num(field(item, 'bytes')),
    files: num(field(item, 'files')),
  }));

  const profiles: BenchProfile[] = arr(field(rawJson, 'profiles')).map((item) => ({
    label: str(field(item, 'label')),
    kind: str(field(item, 'kind'), 'cpu'),
    path: str(field(item, 'path')),
  }));

  const totalMs = steps.reduce((sum, step) => sum + step.meanMs, 0);
  const slowest = [...steps].sort((a, b) => b.medianMs - a.medianMs)[0];
  const peakMem = Math.max(0, ...steps.map((step) => step.peakBytes));
  const totalCache = caches.reduce((sum, cache) => sum + cache.bytes, 0);
  const title = str(field(rawJson, 'title'), 'Benchmarks');
  const posts = num(field(field(rawJson, 'workload'), 'posts'));

  const kpis: DashboardKpi[] = [
    {
      label: 'Total sequential mean',
      value: fmtSec(totalMs),
      sub: `${String(steps.length)} measured steps`,
      tone: 'accent',
    },
    {
      label: 'Slowest step (median)',
      value: slowest === undefined ? '—' : fmtSec(slowest.medianMs),
      sub: slowest?.label,
    },
    { label: 'Peak memory', value: fmtMib(peakMem), sub: 'Highest step peak', tone: 'warn' },
    {
      label: 'V8 profiles',
      value: String(profiles.length),
      sub: `${String(profiles.filter((p) => p.kind === 'cpu').length)} CPU · ${String(profiles.filter((p) => p.kind === 'heap').length)} heap`,
    },
    ...(caches.length > 0
      ? [
          {
            label: 'Cache footprint',
            value: fmtMib(totalCache),
            sub: `${String(caches.length)} tracked caches`,
            tone: 'ok' as const,
          },
        ]
      : []),
  ];

  const data: BenchDashboardData = {
    title,
    steps,
    caches,
    profiles,
    posts: posts > 0 ? posts : undefined,
  };

  return renderDashboardPage({
    family: 'benchmarks',
    title,
    subtitle:
      posts > 0
        ? `Interactive duration, spread, memory, cache, and V8 profile explorer for a ${String(posts)}-post workload.`
        : 'Interactive duration, spread, memory, cache, and V8 profile explorer.',
    badge: 'Performance studio',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'duration', label: 'Duration & Spread', badge: String(steps.length) },
      { id: 'memory', label: 'Memory' },
      { id: 'caches', label: 'Caches', badge: String(caches.length) },
      { id: 'profiles', label: 'Flame Graphs', badge: String(profiles.length) },
    ],
    kpis,
    data,
    extraStyle: BENCH_EXTRA_STYLE,
    links: [
      { label: 'Raw JSON', href: '../files/benchmark.json' },
      { label: 'Legacy overview', href: '../files/report/' },
    ],
    initScript: `(${renderBenchApp.toString()})();`,
  });
}
