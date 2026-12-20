/**
 * Dedicated interactive Milestone Portfolio Dashboard (`roadmap/index.html`).
 *
 * Parses GitHub milestone rows from the Markdown report emitted by `tooling/roadmap.ts` into:
 *     - Overview: overall SVG completion ring, status distribution bar, and top remaining-effort chart.
 *     - Board: filterable, searchable, sortable milestone card grid with expandable summaries.
 *     - Comparison: horizontal completion bars across every milestone.
 *     - Table: click-to-sort tabular portfolio breakdown.
 */
import { renderDashboardPage, type DashboardKpi, type PreviousRunLink } from './kit.ts';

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
.board-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(19.5rem,1fr));gap:.85rem}
.m-card{background:var(--bg);border:1px solid var(--border-soft);border-radius:13px;padding:1rem 1.1rem;display:flex;flex-direction:column;gap:.55rem}
.m-head{display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem}
.m-title{font-weight:700;font-size:.94rem;color:var(--fg)}
.m-summary{margin:0;font-size:.8rem;color:var(--muted);line-height:1.45}
.m-meta{display:flex;justify-content:space-between;font:600 .75rem var(--mono);color:var(--muted)}
.ring-hero{display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap}
.dist-bar{display:flex;height:1.15rem;border-radius:999px;overflow:hidden;background:var(--surface-alt);margin:.85rem 0}
.dist-seg{height:100%}
.dist-legend{display:flex;flex-wrap:wrap;gap:.85rem;font:600 .76rem var(--mono);color:var(--muted)}
.dist-dot{display:inline-block;width:.65rem;height:.65rem;border-radius:3px;margin-right:.35rem;vertical-align:middle}
.sum-toggle{align-self:flex-start;padding:0;border:0;background:transparent;color:var(--accent);font:600 .74rem var(--sans);cursor:pointer}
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

  // --- OVERVIEW ---
  const overview = document.getElementById('panel-overview');

  if (overview !== null) {
    const totalClosed = milestones.reduce((s, m) => s + m.closed, 0);
    const totalIssues = milestones.reduce((s, m) => s + m.total, 0);
    const overallPct = totalIssues > 0 ? Math.round((totalClosed / totalIssues) * 100) : 0;

    const grid = el('div', 'grid-2');
    const progCard = el('section', 'card');

    progCard.append(el('h2', undefined, 'Portfolio Completion'));
    const hero = el('div', 'ring-hero');

    hero.style.marginTop = '.9rem';
    const r = 46;
    const circ = 2 * Math.PI * r;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    svg.setAttribute('viewBox', '0 0 116 116');
    svg.setAttribute('width', '116');
    svg.setAttribute('height', '116');
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

    bg.setAttribute('cx', '58');
    bg.setAttribute('cy', '58');
    bg.setAttribute('r', String(r));
    bg.setAttribute('fill', 'none');
    bg.setAttribute('stroke', 'var(--surface-alt)');
    bg.setAttribute('stroke-width', '11');
    const fg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

    fg.setAttribute('cx', '58');
    fg.setAttribute('cy', '58');
    fg.setAttribute('r', String(r));
    fg.setAttribute('fill', 'none');
    fg.setAttribute('stroke', 'var(--accent)');
    fg.setAttribute('stroke-width', '11');
    fg.setAttribute('stroke-linecap', 'round');
    fg.setAttribute('stroke-dasharray', circ.toFixed(1));
    fg.setAttribute('stroke-dashoffset', (circ * (1 - overallPct / 100)).toFixed(1));
    fg.setAttribute('transform', 'rotate(-90 58 58)');
    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');

    txt.setAttribute('x', '58');
    txt.setAttribute('y', '64');
    txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('fill', 'var(--fg)');
    txt.setAttribute('font-family', 'var(--mono)');
    txt.setAttribute('font-size', '22');
    txt.setAttribute('font-weight', '700');
    txt.textContent = `${String(overallPct)}%`;
    svg.append(bg, fg, txt);

    const detail = el('div');

    detail.append(
      el('div', 'mono', `${String(totalClosed)} closed of ${String(totalIssues)} total issues`),
      el(
        'p',
        'card-note',
        `${String(totalIssues - totalClosed)} open issues remaining across ${String(milestones.length)} milestones.`,
      ),
    );
    hero.append(svg, detail);

    const done = milestones.filter((m) => m.total > 0 && m.pct === 100).length;
    const high = milestones.filter((m) => m.pct >= 50 && m.pct < 100).length;
    const early = milestones.filter((m) => m.pct > 0 && m.pct < 50).length;
    const zero = milestones.filter((m) => m.pct === 0).length;
    const distBar = el('div', 'dist-bar');
    const distLeg = el('div', 'dist-legend');
    const totalM = Math.max(1, milestones.length);

    for (const [label, count, color] of [
      ['Complete', done, 'var(--ok)'],
      ['≥ 50%', high, 'var(--accent)'],
      ['< 50%', early, 'var(--warn)'],
      ['Planned', zero, 'var(--border)'],
    ] as const) {
      if (count > 0) {
        const seg = el('span', 'dist-seg');

        seg.style.width = `${((count / totalM) * 100).toFixed(2)}%`;
        seg.style.background = color;
        distBar.append(seg);
      }

      const item = el('span');
      const dot = el('span', 'dist-dot');

      dot.style.background = color;
      item.append(dot, `${label}: ${String(count)}`);
      distLeg.append(item);
    }

    progCard.append(hero, distBar, distLeg);

    const remCard = el('section', 'card');

    remCard.append(el('h2', undefined, 'Largest Remaining Backlogs'));
    const remList = el('div', 'bar-list');
    const topRem = [...milestones].sort((a, b) => b.remaining - a.remaining).slice(0, 7);
    const maxRem = Math.max(1, ...topRem.map((m) => m.remaining));

    remList.style.marginTop = '.85rem';

    for (const m of topRem) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const fill = el('span', 'bar-fill warn');

      fill.style.width = `${String(Math.max(2, Math.round((m.remaining / maxRem) * 100)))}%`;
      track.append(fill);
      const lbl = el('span', 'bar-label', m.title);

      lbl.title = m.title;
      row.append(lbl, track, el('span', 'bar-val', `${String(m.remaining)} open`));
      remList.append(row);
    }

    remCard.append(remList);
    grid.append(progCard, remCard);
    overview.append(grid);
  }

  // --- BOARD ---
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
        mc.append(mh);

        if (m.summary.length > 72) {
          const sumP = el('p', 'm-summary', `${m.summary.slice(0, 70)}…`);
          const toggle = el('button', 'sum-toggle', 'View more');
          let open = false;

          toggle.type = 'button';
          toggle.addEventListener('click', () => {
            open = !open;
            sumP.textContent = open ? m.summary : `${m.summary.slice(0, 70)}…`;
            toggle.textContent = open ? 'Show less' : 'View more';
          });
          mc.append(sumP, toggle);
        } else {
          mc.append(el('p', 'm-summary', m.summary));
        }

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

  // --- COMPARISON ---
  const compare = document.getElementById('panel-comparison');

  if (compare !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Completion Comparison Across All Milestones'));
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
      'Overall completion ring, status breakdown, filterable milestone board, and remaining-backlog comparison.',
    badge: 'Portfolio view',
    run: options.run,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'board', label: 'Board', badge: String(milestones.length) },
      { id: 'comparison', label: 'Comparison Chart' },
    ],
    kpis,
    data: { milestones },
    extraStyle: ROADMAP_DASH_STYLE,
    links: [{ label: 'Markdown report', href: 'markdown.html' }],
    previousRuns: options.previousRuns,
    initScript: `(${renderRoadmapApp.toString()})();`,
  });
}
