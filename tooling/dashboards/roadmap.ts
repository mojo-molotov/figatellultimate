/**
 * Dedicated interactive Milestone Portfolio Dashboard (`roadmap/dashboard/index.html`).
 *
 * Parses the Markdown roadmap table emitted by `tooling/roadmap.ts` into a radial overall progress ring, filterable
 * card board, horizontal milestone comparison chart, and sortable table view.
 */
import { renderDashboardPage, type DashboardKpi } from './kit.ts';

interface RoadmapMilestone {
  readonly title: string;
  readonly href?: string | undefined;
  readonly summary: string;
  readonly closed: number;
  readonly total: number;
  readonly pct: number;
  readonly remaining: number;
}

const ROADMAP_DASH_STYLE = `
.board-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(19rem,1fr));gap:.9rem}
.m-card{background:var(--bg);border:1px solid var(--border-soft);border-radius:14px;padding:1rem 1.1rem;display:flex;flex-direction:column;gap:.55rem}
.m-head{display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem}
.m-title{font-weight:700;font-size:.95rem;color:var(--fg)}
.m-summary{font-size:.82rem;color:var(--muted);line-height:1.45}
.m-meta{display:flex;justify-content:space-between;font:600 .78rem var(--mono);color:var(--muted)}
.ring-hero{display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap}
`;

/** Parses milestones from the roadmap Markdown table. */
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

function renderRoadmapApp(): void {
  const dataEl = document.getElementById('dash-data');

  if (dataEl === null) return;

  const raw: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gn = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const milestones = gl(gf(raw, 'milestones')).map((m) => ({
    title: gs(gf(m, 'title')),
    href: gs(gf(m, 'href')),
    summary: gs(gf(m, 'summary')),
    closed: gn(gf(m, 'closed')),
    total: gn(gf(m, 'total')),
    pct: gn(gf(m, 'pct')),
    remaining: gn(gf(m, 'remaining')),
  }));

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const board = document.getElementById('panel-board');

  if (board !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    const search = el('input', 'search-input');
    const statusSel = el('select', 'select-input');
    const sortSel = el('select', 'select-input');

    search.type = 'search';
    search.placeholder = 'Filter milestones...';

    for (const [v, l] of [
      ['all', 'Status: All'],
      ['active', 'Status: Active'],
      ['near', 'Status: ≥ 75%'],
      ['done', 'Status: Complete'],
      ['planned', 'Status: Not started'],
    ] as const) {
      const opt = el('option', undefined, l);

      opt.value = v;
      statusSel.append(opt);
    }

    for (const [v, l] of [
      ['progress-desc', 'Sort: Most progress'],
      ['progress-asc', 'Sort: Least progress'],
      ['remaining', 'Sort: Most remaining'],
      ['alpha', 'Sort: A → Z'],
    ] as const) {
      const opt = el('option', undefined, l);

      opt.value = v;
      sortSel.append(opt);
    }

    controls.append(search, statusSel, sortSel);
    head.append(el('h2', undefined, 'Milestone Board'), controls);
    const grid = el('div', 'board-grid');

    const draw = (): void => {
      const q = search.value.trim().toLowerCase();

      const filtered = milestones
        .filter((m) => `${m.title} ${m.summary}`.toLowerCase().includes(q))
        .filter((m) => {
          if (statusSel.value === 'done') return m.pct === 100 && m.total > 0;

          if (statusSel.value === 'near') return m.pct >= 75 && m.pct < 100;

          if (statusSel.value === 'active') return m.pct > 0 && m.pct < 100;

          if (statusSel.value === 'planned') return m.pct === 0;

          return true;
        });

      if (sortSel.value === 'progress-desc') filtered.sort((a, b) => b.pct - a.pct);
      else if (sortSel.value === 'progress-asc') filtered.sort((a, b) => a.pct - b.pct);
      else if (sortSel.value === 'remaining') filtered.sort((a, b) => b.remaining - a.remaining);
      else filtered.sort((a, b) => a.title.localeCompare(b.title));

      grid.textContent = '';

      if (filtered.length === 0) {
        grid.append(el('div', 'empty', 'No milestones match this filter.'));

        return;
      }

      for (const m of filtered) {
        const mc = el('article', 'm-card');
        const mh = el('div', 'm-head');
        const titleEl = m.href.length > 0 ? el('a', 'm-title', m.title) : el('span', 'm-title', m.title);

        if (titleEl instanceof HTMLAnchorElement) titleEl.href = m.href;

        const badgeCls =
          m.pct === 100 ? 'chip-ok' : m.pct >= 50 ? 'chip-accent' : m.pct > 0 ? 'chip-warn' : 'chip-accent';

        mh.append(titleEl, el('span', `chip ${badgeCls}`, `${String(m.pct)}%`));
        const track = el('div', 'bar-track');
        const fill = el('span', `bar-fill ${m.pct === 100 ? 'ok' : m.pct >= 50 ? '' : 'warn'}`);

        fill.style.width = `${String(Math.max(m.pct > 0 ? 3 : 0, m.pct))}%`;
        track.append(fill);
        const meta = el('div', 'm-meta');

        meta.append(
          el('span', undefined, `${String(m.closed)} / ${String(m.total)} closed`),
          el('span', undefined, `${String(m.remaining)} open`),
        );
        mc.append(mh, el('p', 'm-summary', m.summary), track, meta);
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
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Progress Comparison Across All Milestones'));
    const barList = el('div', 'bar-list');

    barList.style.marginTop = '.85rem';

    for (const m of [...milestones].sort((a, b) => b.pct - a.pct)) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const fill = el('span', `bar-fill ${m.pct === 100 ? 'ok' : m.pct >= 50 ? '' : 'warn'}`);

      fill.style.width = `${String(Math.max(m.pct > 0 ? 2 : 0, m.pct))}%`;
      track.append(fill);
      const lbl = el('span', 'bar-label', m.title);

      lbl.title = m.title;
      row.append(lbl, track, el('span', 'bar-val', `${String(m.closed)}/${String(m.total)} (${String(m.pct)}%)`));
      barList.append(row);
    }

    card.append(barList);
    compare.append(card);
  }
}

/** Renders the interactive Milestone Portfolio Dashboard HTML from roadmap Markdown. */
export function renderRoadmapDashboard(markdown: string): string {
  const milestones = parseRoadmapMilestones(markdown);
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
    subtitle: 'Filterable milestone board and side-by-side completion chart generated from GitHub milestones.',
    badge: 'Portfolio view',
    tabs: [
      { id: 'board', label: 'Board', badge: String(milestones.length) },
      { id: 'comparison', label: 'Comparison Chart' },
    ],
    kpis,
    data: { milestones },
    extraStyle: ROADMAP_DASH_STYLE,
    initScript: `(${renderRoadmapApp.toString()})();`,
  });
}
