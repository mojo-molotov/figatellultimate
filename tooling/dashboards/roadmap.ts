/**
 * Dedicated interactive Milestone Portfolio Dashboard (`roadmap/index.html`).
 *
 * Modular tabs: Overview (completion ring, status distribution bar, quick-win spotlight, largest open backlogs),
 * Board (filterable/searchable/sortable cards with expandable summaries), Comparison Chart, and click-to-sort Table.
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
.board-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(19.5rem,1fr));gap:.85rem}
.m-card{background:var(--bg);border:1px solid var(--border-soft);border-radius:13px;padding:1rem 1.1rem;display:flex;flex-direction:column;gap:.55rem}
.m-head{display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem}
.m-title{font-weight:700;font-size:.94rem;color:var(--fg)}
.m-summary{margin:0;font-size:.8rem;color:var(--muted);line-height:1.45}
.m-meta{display:flex;justify-content:space-between;font:600 .75rem var(--mono);color:var(--muted)}
.ring-hero{display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap}
.dist-bar{display:flex;height:1.15rem;border-radius:999px;overflow:hidden;background:var(--surface-alt);margin:.85rem 0}
.dist-seg{height:100%}
.dist-legend{display:flex;flex-wrap:wrap;gap:.85rem;font:600 .76rem var(--mono);color:var(--muted)}
.dist-dot{display:inline-block;width:.65rem;height:.65rem;border-radius:3px;margin-right:.35rem;vertical-align:middle}
.sum-toggle{align-self:flex-start;padding:0;border:0;background:transparent;color:var(--accent);font:600 .74rem var(--sans);cursor:pointer}
.qw-row{display:flex;justify-content:space-between;align-items:center;gap:.75rem;padding:.55rem .8rem;border-radius:10px;border:1px solid color-mix(in srgb,var(--ok) 30%,transparent);background:var(--ok-soft);margin-bottom:.45rem}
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

  hero.style.marginTop = '.85rem';
  hero.append(rt.ring('Overall', overallPct, 106));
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

  const remCard = rt.el('section', 'card');

  remCard.append(rt.el('h2', undefined, 'Largest Remaining Backlogs'));
  const remList = rt.el('div', 'bar-list');
  const topRem = [...milestones].sort((a, b) => b.remaining - a.remaining).slice(0, 7);
  const maxRem = Math.max(1, ...topRem.map((m) => m.remaining));

  remList.style.marginTop = '.85rem';

  for (const m of topRem)
    remList.append(rt.barRow(m.title, (m.remaining / maxRem) * 100, `${String(m.remaining)} open`, 'warn'));

  remCard.append(remList);
  grid.append(progCard, remCard);
  panel.append(grid);

  const almostDone = milestones
    .filter((m) => m.remaining > 0 && (m.pct >= 70 || m.remaining <= 5))
    .sort((a, b) => a.remaining - b.remaining);

  if (almostDone.length > 0) {
    const qCard = rt.el('section', 'card');

    qCard.append(rt.el('h2', undefined, 'Almost Done — Closest Milestones to Ship'));
    const box = rt.el('div');

    box.style.marginTop = '.8rem';

    for (const m of almostDone) {
      const row = rt.el('div', 'qw-row');
      const titleEl = m.href.length > 0 ? rt.el('a', 'mono', m.title) : rt.el('span', 'mono', m.title);

      if (titleEl instanceof HTMLAnchorElement) titleEl.href = m.href;

      row.append(titleEl, rt.el('span', 'chip chip-ok', `${String(m.pct)}% · only ${String(m.remaining)} open`));
      box.append(row);
    }

    qCard.append(box);
    panel.append(qCard);
  }
}

function mountRoadmapBoardCompareAndTable(rt: DashRuntime, raw: unknown): void {
  const milestones = rt.arr(rt.f(raw, 'milestones')).map((m) => ({
    title: rt.s(rt.f(m, 'title')),
    href: rt.s(rt.f(m, 'href')),
    summary: rt.s(rt.f(m, 'summary')),
    closed: rt.n(rt.f(m, 'closed')),
    total: rt.n(rt.f(m, 'total')),
    pct: rt.n(rt.f(m, 'pct')),
    remaining: rt.n(rt.f(m, 'remaining')),
  }));

  const board = document.getElementById('panel-board');

  if (board !== null) {
    const card = rt.el('section', 'card');
    const head = rt.el('div', 'card-head');
    const ctls = rt.el('div', 'controls');
    const search = rt.el('input', 'search-input');
    const statusSel = rt.el('select', 'select-input');
    const sortSel = rt.el('select', 'select-input');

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
            `chip ${m.pct === 100 ? 'chip-ok' : m.pct >= 50 ? 'chip-accent' : 'chip-warn'}`,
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
        const fill = rt.el('span', `bar-fill ${m.pct === 100 ? 'ok' : m.pct >= 50 ? '' : 'warn'}`);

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

  const compare = document.getElementById('panel-comparison');

  if (compare !== null) {
    const card = rt.el('section', 'card');

    card.append(rt.el('h2', undefined, 'Completion Comparison Across All Milestones'));
    const bl = rt.el('div', 'bar-list');

    bl.style.marginTop = '.85rem';

    for (const m of [...milestones].sort((a, b) => b.pct - a.pct))
      bl.append(
        rt.barRow(
          m.title,
          m.pct,
          `${String(m.closed)}/${String(m.total)} (${String(m.pct)}%)`,
          m.pct === 100 ? 'ok' : m.pct >= 50 ? '' : 'warn',
        ),
      );

    card.append(bl);
    compare.append(card);
  }

  const tablePanel = document.getElementById('panel-table');

  if (tablePanel !== null) {
    const card = rt.el('section', 'card');

    card.append(rt.el('h2', undefined, 'Sortable Milestone Table'));
    const wrap = rt.el('div', 'table-wrap');

    wrap.style.marginTop = '.85rem';
    let sKey: 'title' | 'pct' | 'closed' | 'remaining' = 'pct';
    let sAsc = false;

    const drawTbl = (): void => {
      const sorted = [...milestones].sort((a, b) => {
        const cmp = sKey === 'title' ? a.title.localeCompare(b.title) : a[sKey] - b[sKey];

        return sAsc ? cmp : -cmp;
      });

      const table = rt.el('table');
      const thead = rt.el('thead');
      const hr = rt.el('tr');

      for (const [lbl, k, isN] of [
        ['Milestone', 'title', false],
        ['Summary', undefined, false],
        ['Closed', 'closed', true],
        ['Open', 'remaining', true],
        ['Progress', 'pct', true],
      ] as const) {
        const th = rt.el(
          'th',
          `${isN ? 'num' : ''}${k !== undefined ? ' sortable' : ''}`.trim(),
          k === sKey ? `${lbl} ${sAsc ? '▲' : '▼'}` : lbl,
        );

        if (k !== undefined)
          th.addEventListener('click', () => {
            if (sKey === k) sAsc = !sAsc;
            else {
              sKey = k;
              sAsc = k === 'title';
            }

            drawTbl();
          });

        hr.append(th);
      }

      thead.append(hr);
      const tbody = rt.el('tbody');

      for (const m of sorted) {
        const tr = rt.el('tr');
        const tdM = rt.el('td');

        if (m.href.length > 0) {
          const a = rt.el('a', undefined, m.title);

          a.href = m.href;
          tdM.append(a);
        } else tdM.textContent = m.title;

        tr.append(
          tdM,
          rt.el('td', 'muted', m.summary),
          rt.el('td', 'num', String(m.closed)),
          rt.el('td', 'num', String(m.remaining)),
          rt.el('td', 'num', `${String(m.pct)}%`),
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
}

/** Renders the interactive Milestone Portfolio Dashboard HTML from roadmap Markdown. */
export function renderRoadmapDashboard(
  markdown: string,
  options: { readonly run?: string | undefined; readonly previousRuns?: readonly PreviousRunLink[] | undefined } = {},
): string | undefined {
  const milestones = parseRoadmapMilestones(markdown);

  if (milestones.length === 0) return undefined;

  const totalClosed = milestones.reduce((sum, m) => sum + m.closed, 0);
  const totalIssues = milestones.reduce((sum, m) => sum + m.total, 0);
  const overallPct = totalIssues > 0 ? Math.round((totalClosed / totalIssues) * 100) : 0;
  const completed = milestones.filter((m) => m.total > 0 && m.closed === m.total).length;
  const remaining = totalIssues - totalClosed;

  const kpis: DashboardKpi[] = [
    {
      label: 'Overall progress',
      value: `${String(overallPct)}%`,
      sub: `${String(totalClosed)} / ${String(totalIssues)} closed`,
      tone: 'accent',
    },
    { label: 'Completed milestones', value: `${String(completed)} / ${String(milestones.length)}`, tone: 'ok' },
    { label: 'Remaining open issues', value: String(remaining), tone: remaining === 0 ? 'ok' : 'warn' },
    { label: 'Active milestones', value: String(milestones.filter((m) => m.pct > 0 && m.pct < 100).length) },
  ];

  return renderDashboardPage({
    family: 'roadmap',
    title: 'Roadmap Portfolio',
    subtitle:
      'Overall completion ring, quick-win spotlight, filterable milestone board, comparison chart, and sortable table.',
    badge: 'Portfolio view',
    run: options.run,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'board', label: 'Board', badge: String(milestones.length) },
      { id: 'comparison', label: 'Comparison' },
      { id: 'table', label: 'Table' },
    ],
    kpis,
    data: { milestones },
    extraStyle: ROADMAP_STYLE,
    links: [{ label: 'Markdown report', href: 'markdown.html' }],
    previousRuns: options.previousRuns,
    clientFns: [mountRoadmapOverview, mountRoadmapBoardCompareAndTable],
  });
}
