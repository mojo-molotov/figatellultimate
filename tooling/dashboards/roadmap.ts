/**
 * Dedicated mobile-first Milestone Portfolio Dashboard (`roadmap/index.html`).
 *
 * Modular tabs: Overview (completion ring, status distribution bar, spacious Progress × Remaining Effort quadrant
 * scatter, closest milestones to ship), Board (filterable/searchable/sortable cards with expandable summaries),
 * Comparison Chart, and click-to-sort Table (via `rt.sortableHead` with expandable Summary previews).
 */
import { renderDashboardPage, type DashboardKpi, type DashRuntime, type PreviousRunLink } from './kit.ts';

interface RoadmapMilestone {
  readonly title: string;
  readonly href?: string | undefined;
  readonly summary: string;
  readonly closed: number;
  readonly total: number;
  readonly pct: number;
  readonly remaining: number;
}

const ROADMAP_STYLE = `
.board-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.m-card{background:var(--bg);border:1px solid var(--border-soft);border-radius:var(--r-md);padding:18px 20px;display:flex;flex-direction:column;gap:10px}
.m-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.m-title{font-weight:600;font-size:15.5px;line-height:1.35;color:var(--fg)}
.m-summary{margin:0;font-size:14px;color:var(--muted);line-height:1.55}
.m-meta{display:flex;justify-content:space-between;font:500 13px var(--mono);color:var(--muted)}
.ring-hero{display:flex;align-items:center;gap:24px;flex-wrap:wrap}
.dist-bar{display:flex;gap:3px;height:14px;border-radius:var(--r-sm);overflow:hidden;background:var(--surface-alt);margin:16px 0}
.dist-seg{height:100%}
.dist-legend{display:flex;flex-wrap:wrap;gap:12px 18px;font:500 13.5px var(--mono);color:var(--muted)}
.dist-dot{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:middle}
.sum-toggle{align-self:flex-start;padding:4px 0;border:0;background:transparent;color:var(--accent);font:500 13.5px var(--sans);cursor:pointer}
.sum-toggle:hover{text-decoration:underline}
.qw-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding:12px 16px;border-radius:var(--r-md);border:1px solid var(--border-soft);border-left:3px solid var(--ok);background:var(--bg);margin-bottom:10px;font-size:14.5px}
@media(min-width:640px){.board-grid{grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}}
`;

function parseRoadmapMilestones(markdown: string): readonly RoadmapMilestone[] {
  const milestones: RoadmapMilestone[] = [];

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line.startsWith('|')) continue;

    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());

    if (cells.length < 4 || cells[0] === 'Milestone' || cells.every((c) => /^:?-+:?$/.test(c))) continue;

    const rawTitle = cells[0] ?? '';

    if (rawTitle === 'Total' || rawTitle === '**Total**') continue;

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(rawTitle);
    const title = linkMatch?.[1] ?? rawTitle.replaceAll('**', '');
    const href = linkMatch?.[2];
    const progressMatch = /(\d+)\s*\/\s*(\d+)\s*\((\d+)%\)/.exec(cells[2] ?? '');
    const closed = Number(progressMatch?.[1] ?? 0);
    const total = Number(progressMatch?.[2] ?? 0);
    const pct = Number(progressMatch?.[3] ?? (total > 0 ? Math.round((closed / total) * 100) : 0));
    const remMatch = /(\d+)/.exec(cells[3] ?? '');
    const remaining = Number(remMatch?.[1] ?? Math.max(0, total - closed));

    milestones.push({ title, href, summary: cells[1] ?? '', closed, total, pct, remaining });
  }

  return milestones;
}

function mountRoadmapOverview(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-overview');

  if (panel === null) return;

  const milestones = rt.arr(rt.f(raw, 'milestones')).map((m) => ({
    title: rt.s(rt.f(m, 'title')),
    href: rt.s(rt.f(m, 'href')),
    closed: rt.n(rt.f(m, 'closed')),
    total: rt.n(rt.f(m, 'total')),
    pct: rt.n(rt.f(m, 'pct')),
    remaining: rt.n(rt.f(m, 'remaining')),
  }));

  const totalClosed = milestones.reduce((s, m) => s + m.closed, 0);
  const totalIssues = milestones.reduce((s, m) => s + m.total, 0);
  const overallPct = totalIssues > 0 ? Math.round((totalClosed / totalIssues) * 100) : 0;

  const grid = rt.el('div', 'grid-2');
  const progCard = rt.el('section', 'card');

  progCard.append(rt.el('h2', undefined, 'Portfolio Completion'));
  const hero = rt.el('div', 'ring-hero');

  hero.style.marginTop = '16px';
  hero.append(rt.ring('Overall', overallPct, 116, '%'));
  const detail = rt.el('div');

  detail.append(
    rt.el('div', 'mono', `${String(totalClosed)} closed of ${String(totalIssues)} total issues`),
    rt.el(
      'p',
      'card-note',
      `${String(totalIssues - totalClosed)} open issues remaining across ${String(milestones.length)} milestones.`,
    ),
  );
  hero.append(detail);

  const distBar = rt.el('div', 'dist-bar');
  const distLeg = rt.el('div', 'dist-legend');
  const totalM = Math.max(1, milestones.length);

  for (const [label, count, color] of [
    ['Complete', milestones.filter((m) => m.total > 0 && m.pct === 100).length, 'var(--ok)'],
    ['≥ 50%', milestones.filter((m) => m.pct >= 50 && m.pct < 100).length, 'var(--accent)'],
    ['< 50%', milestones.filter((m) => m.pct > 0 && m.pct < 50).length, 'var(--warn)'],
    ['Planned', milestones.filter((m) => m.pct === 0).length, 'var(--border)'],
  ] as const) {
    if (count > 0) {
      const seg = rt.el('span', 'dist-seg');

      seg.style.width = `${((count / totalM) * 100).toFixed(2)}%`;
      seg.style.background = color;
      distBar.append(seg);
    }

    const item = rt.el('span');
    const dot = rt.el('span', 'dist-dot');

    dot.style.background = color;
    item.append(dot, `${label}: ${String(count)}`);
    distLeg.append(item);
  }

  progCard.append(hero, distBar, distLeg);

  const quadCard = rt.el('section', 'card');

  quadCard.append(
    rt.el('h2', undefined, 'Progress vs Remaining Effort'),
    rt.el('p', 'card-note', 'Bottom-right = closest quick wins · Dot size = total issues · Tap a dot to open.'),
  );
  const w = 640;
  const h = 310;
  const padL = 52;
  const padR = 28;
  const padT = 26;
  const padB = 40;
  const maxRem = Math.max(5, ...milestones.map((m) => m.remaining));
  const maxTot = Math.max(1, ...milestones.map((m) => m.total));
  const svgWrap = rt.el('div', 'chart-scroll');

  svgWrap.style.marginTop = '14px';

  const svg = rt.svg('svg', {
    viewBox: `0 0 ${String(w)} ${String(h)}`,
    class: 'svg-chart',
    style: 'min-width:460px',
  });

  const midX = padL + (w - padL - padR) * 0.5;
  const midY = padT + (h - padT - padB) * 0.5;

  svg.append(
    rt.svg('line', {
      x1: midX.toFixed(1),
      x2: midX.toFixed(1),
      y1: String(padT),
      y2: String(h - padB),
      stroke: 'var(--border)',
      'stroke-dasharray': '4 4',
    }),
    rt.svg('line', {
      x1: String(padL),
      x2: String(w - padR),
      y1: midY.toFixed(1),
      y2: midY.toFixed(1),
      stroke: 'var(--border)',
      'stroke-dasharray': '4 4',
    }),
  );

  for (const [tx, ty, txt, anchor] of [
    [padL + 8, padT + 14, 'Heavy lift', 'start'],
    [w - padR - 8, midY + 18, 'Quick wins', 'end'],
    [padL, h - 10, '0%', 'start'],
    [midX, h - 10, '50%', 'middle'],
    [w - padR, h - 10, '100%', 'end'],
    [padL - 10, padT + 4, String(maxRem), 'end'],
    [padL - 10, h - padB, '0', 'end'],
  ] as const) {
    const t = rt.svg('text', {
      x: String(tx),
      y: String(ty),
      'text-anchor': anchor,
      fill: 'var(--muted)',
      'font-size': '12.5',
      'font-family': 'var(--mono)',
    });

    t.textContent = txt;
    svg.append(t);
  }

  for (const m of milestones) {
    const cx = padL + (m.pct / 100) * (w - padL - padR);
    const cy = padT + (1 - m.remaining / maxRem) * (h - padT - padB);
    const r = 6 + (m.total / maxTot) * 8;

    const fill =
      m.pct === 100 && m.total > 0
        ? 'var(--ok)'
        : m.remaining > 0 && (m.pct >= 65 || m.remaining <= 5)
          ? 'var(--accent)'
          : 'var(--ink-bar)';

    const dot = rt.svg('circle', {
      cx: cx.toFixed(1),
      cy: cy.toFixed(1),
      r: r.toFixed(1),
      fill,
      'fill-opacity': '0.86',
      stroke: 'var(--surface)',
      'stroke-width': '2',
      style: m.href.length > 0 ? 'cursor:pointer' : 'cursor:default',
    });

    dot.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${m.title}\n${String(m.closed)} / ${String(m.total)} closed (${String(m.pct)}%) · ${String(m.remaining)} open`,
        );
    });
    dot.addEventListener('mouseleave', rt.hideTip);

    if (m.href.length > 0)
      dot.addEventListener('click', () => {
        window.open(m.href, '_blank', 'noopener');
      });

    svg.append(dot);
  }

  svgWrap.append(svg);
  quadCard.append(svgWrap);
  grid.append(progCard, quadCard);
  panel.append(grid);

  const almostDone = milestones
    .filter((m) => m.remaining > 0 && (m.pct >= 70 || m.remaining <= 5))
    .sort((a, b) => a.remaining - b.remaining);

  if (almostDone.length > 0) {
    const qCard = rt.el('section', 'card');

    qCard.append(rt.el('h2', undefined, 'Almost Done — Closest Milestones to Ship'));
    const box = rt.el('div');

    box.style.marginTop = '16px';

    for (const m of almostDone) {
      const row = rt.el('div', 'qw-row');
      const titleEl = m.href.length > 0 ? rt.el('a', 'mono', m.title) : rt.el('span', 'mono', m.title);

      if (titleEl instanceof HTMLAnchorElement) titleEl.href = m.href;

      row.append(titleEl, rt.el('span', 'chip chip-ok', `${String(m.pct)}% · ${String(m.remaining)} open`));
      box.append(row);
    }

    qCard.append(box);
    panel.append(qCard);
  }
}

function mountRoadmapBoard(rt: DashRuntime, raw: unknown): void {
  const board = document.getElementById('panel-board');

  if (board === null) return;

  const milestones = rt.arr(rt.f(raw, 'milestones')).map((m) => ({
    title: rt.s(rt.f(m, 'title')),
    href: rt.s(rt.f(m, 'href')),
    summary: rt.s(rt.f(m, 'summary')),
    closed: rt.n(rt.f(m, 'closed')),
    total: rt.n(rt.f(m, 'total')),
    pct: rt.n(rt.f(m, 'pct')),
    remaining: rt.n(rt.f(m, 'remaining')),
  }));

  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const ctls = rt.el('div', 'controls');
  const search = rt.el('input', 'search-input');
  const statusSel = rt.el('select', 'select-input');

  statusSel.setAttribute('aria-label', 'Filter milestones by status');
  const sortSel = rt.el('select', 'select-input');

  sortSel.setAttribute('aria-label', 'Sort milestones');

  search.type = 'search';
  search.placeholder = 'Filter milestones (/)...';

  for (const [v, l] of [
    ['all', 'Status: All'],
    ['active', 'Active'],
    ['near', '≥ 75%'],
    ['done', 'Complete'],
    ['planned', 'Not started'],
  ] as const) {
    const opt = rt.el('option', undefined, l);

    opt.value = v;
    statusSel.append(opt);
  }

  for (const [v, l] of [
    ['progress-desc', 'Sort: Most progress'],
    ['progress-asc', 'Sort: Least progress'],
    ['remaining', 'Sort: Most remaining'],
    ['alpha', 'Sort: A → Z'],
  ] as const) {
    const opt = rt.el('option', undefined, l);

    opt.value = v;
    sortSel.append(opt);
  }

  ctls.append(search, statusSel, sortSel);
  head.append(rt.el('h2', undefined, 'Milestone Board'), ctls);
  const grid = rt.el('div', 'board-grid');

  const draw = (): void => {
    const q = search.value.trim().toLowerCase();

    const list = milestones
      .filter((m) => `${m.title} ${m.summary}`.toLowerCase().includes(q))
      .filter((m) =>
        statusSel.value === 'done'
          ? m.pct === 100 && m.total > 0
          : statusSel.value === 'near'
            ? m.pct >= 75 && m.pct < 100
            : statusSel.value === 'active'
              ? m.pct > 0 && m.pct < 100
              : statusSel.value === 'planned'
                ? m.pct === 0
                : true,
      );

    if (sortSel.value === 'progress-desc') list.sort((a, b) => b.pct - a.pct);
    else if (sortSel.value === 'progress-asc') list.sort((a, b) => a.pct - b.pct);
    else if (sortSel.value === 'remaining') list.sort((a, b) => b.remaining - a.remaining);
    else list.sort((a, b) => a.title.localeCompare(b.title));

    grid.textContent = '';

    if (list.length === 0) {
      grid.append(rt.el('div', 'empty', 'No milestones match this filter.'));

      return;
    }

    for (const m of list) {
      const mc = rt.el('article', 'm-card');
      const mh = rt.el('div', 'm-head');
      const tEl = m.href.length > 0 ? rt.el('a', 'm-title', m.title) : rt.el('span', 'm-title', m.title);

      if (tEl instanceof HTMLAnchorElement) tEl.href = m.href;

      mh.append(
        tEl,
        rt.el(
          'span',
          `chip ${m.pct === 100 ? 'chip-ok' : m.pct >= 50 ? 'chip-accent' : 'chip-neutral'}`,
          `${String(m.pct)}%`,
        ),
      );
      mc.append(mh);

      if (m.summary.length > 72) {
        const sumP = rt.el('p', 'm-summary', `${m.summary.slice(0, 70)}…`);
        const tog = rt.el('button', 'sum-toggle', 'View more');
        let open = false;

        tog.type = 'button';
        tog.addEventListener('click', () => {
          open = !open;
          sumP.textContent = open ? m.summary : `${m.summary.slice(0, 70)}…`;
          tog.textContent = open ? 'Show less' : 'View more';
        });
        mc.append(sumP, tog);
      } else mc.append(rt.el('p', 'm-summary', m.summary));

      const track = rt.el('div', 'bar-track');
      const fill = rt.el('span', `bar-fill ${m.pct === 100 ? 'ok' : m.pct >= 50 ? 'accent' : ''}`);

      fill.style.width = `${String(Math.max(m.pct > 0 ? 3 : 0, m.pct))}%`;
      track.append(fill);
      const meta = rt.el('div', 'm-meta');

      meta.append(
        rt.el('span', undefined, `${String(m.closed)} / ${String(m.total)} closed`),
        rt.el('span', undefined, `${String(m.remaining)} open`),
      );
      mc.append(track, meta);
      grid.append(mc);
    }
  };

  search.addEventListener('input', draw);
  statusSel.addEventListener('change', draw);
  sortSel.addEventListener('change', draw);
  draw();
  card.append(head, grid);
  board.append(card);
}

function mountRoadmapCompare(rt: DashRuntime, raw: unknown): void {
  const compare = document.getElementById('panel-comparison');

  if (compare === null) return;

  const milestones = rt.arr(rt.f(raw, 'milestones')).map((m) => ({
    title: rt.s(rt.f(m, 'title')),
    closed: rt.n(rt.f(m, 'closed')),
    total: rt.n(rt.f(m, 'total')),
    pct: rt.n(rt.f(m, 'pct')),
  }));

  const card = rt.el('section', 'card');

  card.append(rt.el('h2', undefined, 'Completion Comparison Across All Milestones'));
  const bl = rt.el('div', 'bar-list');

  bl.style.marginTop = '16px';

  for (const m of [...milestones].sort((a, b) => b.pct - a.pct))
    bl.append(
      rt.barRow(
        m.title,
        m.pct,
        `${String(m.closed)}/${String(m.total)} (${String(m.pct)}%)`,
        m.pct === 100 ? 'ok' : m.pct >= 50 ? 'accent' : '',
      ),
    );

  card.append(bl);
  compare.append(card);
}

function mountRoadmapTable(rt: DashRuntime, raw: unknown): void {
  const tablePanel = document.getElementById('panel-table');

  if (tablePanel === null) return;

  const milestones = rt.arr(rt.f(raw, 'milestones')).map((m) => ({
    title: rt.s(rt.f(m, 'title')),
    href: rt.s(rt.f(m, 'href')),
    summary: rt.s(rt.f(m, 'summary')),
    closed: rt.n(rt.f(m, 'closed')),
    total: rt.n(rt.f(m, 'total')),
    pct: rt.n(rt.f(m, 'pct')),
    remaining: rt.n(rt.f(m, 'remaining')),
  }));

  const card = rt.el('section', 'card');

  card.append(rt.el('h2', undefined, 'Sortable Milestone Table'));
  const wrap = rt.el('div', 'table-wrap');

  wrap.style.marginTop = '16px';
  let sKey = 'pct';
  let sAsc = false;

  const cols = [
    { label: 'Milestone', key: 'title' },
    { label: 'Summary' },
    { label: 'Progress', key: 'pct', num: true },
    { label: 'Remaining', key: 'remaining', num: true },
  ] as const;

  const drawTbl = (): void => {
    const sorted = [...milestones].sort((a, b) => {
      const cmp =
        sKey === 'title'
          ? a.title.localeCompare(b.title)
          : sKey === 'remaining'
            ? a.remaining - b.remaining
            : a.pct - b.pct;

      return sAsc ? cmp : -cmp;
    });

    const table = rt.el('table');

    const thead = rt.sortableHead(cols, sKey, sAsc, (key) => {
      if (sKey === key) sAsc = !sAsc;
      else {
        sKey = key;
        sAsc = key === 'title';
      }

      drawTbl();
    });

    const tbody = rt.el('tbody');

    for (const m of sorted) {
      const tr = rt.el('tr');
      const tdM = rt.el('td');

      if (m.href.length > 0) {
        const a = rt.el('a', undefined, m.title);

        a.href = m.href;
        tdM.append(a);
      } else tdM.textContent = m.title;

      const tdS = rt.el('td', 'muted');

      if (m.summary.length > 72) {
        const span = rt.el('span', undefined, `${m.summary.slice(0, 70)}… `);
        const tog = rt.el('button', 'sum-toggle', '(view more)');
        let open = false;

        tog.type = 'button';
        tog.addEventListener('click', () => {
          open = !open;
          span.textContent = open ? `${m.summary} ` : `${m.summary.slice(0, 70)}… `;
          tog.textContent = open ? '(show less)' : '(view more)';
        });
        tdS.append(span, tog);
      } else tdS.textContent = m.summary;

      tr.append(
        tdM,
        tdS,
        rt.el('td', 'num', `${String(m.closed)} / ${String(m.total)} (${String(m.pct)}%)`),
        rt.el('td', 'num', `${String(m.remaining)} open`),
      );
      tbody.append(tr);
    }

    table.append(thead, tbody);
    wrap.textContent = '';
    wrap.append(table);
  };

  drawTbl();
  card.append(wrap);
  tablePanel.append(card);
}

/** Renders the interactive Milestone Portfolio Dashboard HTML from roadmap Markdown. */
export function renderRoadmapDashboard(
  markdown: string,
  options: {
    readonly run?: string | undefined;
    readonly backRoot?: string | undefined;
    readonly previousRuns?: readonly PreviousRunLink[] | undefined;
  } = {},
): string | undefined {
  const milestones = parseRoadmapMilestones(markdown);

  if (milestones.length === 0) return undefined;

  const totalClosed = milestones.reduce((sum, m) => sum + m.closed, 0);
  const totalIssues = milestones.reduce((sum, m) => sum + m.total, 0);
  const overallPct = totalIssues > 0 ? Math.round((totalClosed / totalIssues) * 100) : 0;
  const completed = milestones.filter((m) => m.total > 0 && m.closed === m.total).length;
  const remaining = totalIssues - totalClosed;

  const closest = milestones
    .filter((m) => m.remaining > 0 && m.closed > 0)
    .sort((a, b) => a.remaining - b.remaining || b.pct - a.pct)[0];

  const kpis: DashboardKpi[] = [
    {
      label: 'Overall progress',
      tab: 'comparison',
      value: `${String(overallPct)}%`,
      sub: `${String(totalClosed)} / ${String(totalIssues)} closed`,
    },
    {
      label: 'Completed milestones',
      tab: 'table',
      value: `${String(completed)} / ${String(milestones.length)}`,
      tone: 'ok',
    },
    {
      label: 'Remaining open issues',
      tab: 'board',
      value: String(remaining),
      tone: remaining === 0 ? 'ok' : 'neutral',
    },
    {
      label: 'Active milestones',
      tab: 'board',
      value: String(milestones.filter((m) => m.pct > 0 && m.pct < 100).length),
    },
  ];

  return renderDashboardPage({
    family: 'roadmap',
    title: 'Roadmap Portfolio',
    subtitle:
      closest === undefined
        ? 'Track milestones and open issues.'
        : `Closest to completion · ${closest.title} has ${String(closest.remaining)} open ${closest.remaining === 1 ? 'issue' : 'issues'}.`,
    run: options.run,
    backRoot: options.backRoot,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'board', label: 'Board', badge: String(milestones.length) },
      { id: 'comparison', label: 'Comparison' },
      { id: 'table', label: 'Table' },
    ],
    kpis,
    data: { milestones },
    extraStyle: ROADMAP_STYLE,
    previousRuns: options.previousRuns,
    clientFns: [mountRoadmapOverview, mountRoadmapBoard, mountRoadmapCompare, mountRoadmapTable],
  });
}
