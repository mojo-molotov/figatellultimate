/**
 * Dedicated interactive Core Web Vitals & Audit Matrix dashboard (`lighthouse/dashboard/index.html`).
 *
 * Parses the Desktop and Mobile Markdown score tables from the Lighthouse report (plus optional kept run history)
 * into radial score rings, worst-performer callouts, searchable/sortable heatmaps, and direct links to full reports.
 */
import { renderDashboardPage, type DashboardKpi } from './kit.ts';

interface LighthouseRow {
  readonly mode: 'desktop' | 'mobile';
  readonly page: string;
  readonly perf: number | null;
  readonly a11y: number | null;
  readonly bp: number | null;
  readonly seo: number | null;
  readonly fcp: string;
  readonly lcp: string;
  readonly tbt: string;
  readonly cls: string;
  readonly imgWasted: string;
  readonly status: string;
  readonly htmlHref?: string | undefined;
  readonly jsonHref?: string | undefined;
}

const LH_STYLE = `
.rings{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.75rem}
@media(max-width:600px){.rings{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ring-card{display:flex;flex-direction:column;align-items:center;gap:.35rem;padding:.95rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg)}
.ring-label{font:700 .74rem var(--mono);color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
.cell-ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok);font-weight:700}
.cell-warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn);font-weight:700}
.cell-bad{background:color-mix(in srgb,var(--bad) 18%,transparent);color:var(--bad);font-weight:700}
.alert-row{display:flex;justify-content:space-between;align-items:center;gap:.75rem;flex-wrap:wrap;padding:.65rem .85rem;border-radius:10px;border:1px solid color-mix(in srgb,var(--bad) 35%,transparent);background:color-mix(in srgb,var(--bad) 8%,transparent);margin-bottom:.55rem}
`;

const parseScore = (raw: string): number | null => {
  const n = Number(raw.trim());

  return Number.isFinite(n) && raw.trim() !== '' && raw.trim() !== '—' && raw.trim() !== '-' ? n : null;
};

const stripTicks = (raw: string): string => raw.trim().replace(/^`|`$/g, '');

function parseMarkdownLink(cell: string, pattern: RegExp): string | undefined {
  const match = pattern.exec(cell);

  return match?.[1];
}

/** Extracts Desktop and Mobile Lighthouse score rows from the generated Markdown report. */
function parseLighthouseRows(markdown: string): readonly LighthouseRow[] {
  const rows: LighthouseRow[] = [];
  let mode: 'desktop' | 'mobile' | undefined;
  let inScores = false;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (/^##\s+Desktop\b/i.test(line)) {
      mode = 'desktop';
      inScores = false;
      continue;
    }

    if (/^##\s+Mobile\b/i.test(line)) {
      mode = 'mobile';
      inScores = false;
      continue;
    }

    if (/^###\s+/.test(line)) {
      inScores = /^###\s+Scores\b/i.test(line);
      continue;
    }

    if (mode === undefined || !inScores || !line.startsWith('|')) continue;

    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());

    if (cells.length < 11 || cells[0] === 'Page' || cells.every((c) => /^:?-+:?$/.test(c))) continue;

    rows.push({
      mode,
      page: stripTicks(cells[0] ?? ''),
      perf: parseScore(cells[1] ?? ''),
      a11y: parseScore(cells[2] ?? ''),
      bp: parseScore(cells[3] ?? ''),
      seo: parseScore(cells[4] ?? ''),
      fcp: cells[5] ?? '—',
      lcp: cells[6] ?? '—',
      tbt: cells[7] ?? '—',
      cls: cells[8] ?? '—',
      imgWasted: cells[9] ?? '—',
      status: cells[10] ?? '',
      htmlHref: parseMarkdownLink(cells[11] ?? '', /\[HTML\]\(([^)]+)\)/),
      jsonHref: parseMarkdownLink(cells[11] ?? '', /\[JSON\]\(([^)]+)\)/),
    });
  }

  return rows;
}

function renderLighthouseApp(): void {
  const dataEl = document.getElementById('dash-data');

  if (dataEl === null) return;

  const parsed: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gn = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const rows = gl(gf(parsed, 'rows')).map((r) => ({
    mode: gs(gf(r, 'mode')),
    page: gs(gf(r, 'page')),
    perf: gn(gf(r, 'perf')),
    a11y: gn(gf(r, 'a11y')),
    bp: gn(gf(r, 'bp')),
    seo: gn(gf(r, 'seo')),
    fcp: gs(gf(r, 'fcp')),
    lcp: gs(gf(r, 'lcp')),
    tbt: gs(gf(r, 'tbt')),
    cls: gs(gf(r, 'cls')),
    imgWasted: gs(gf(r, 'imgWasted')),
    status: gs(gf(r, 'status')),
    htmlHref: gs(gf(r, 'htmlHref')),
    jsonHref: gs(gf(r, 'jsonHref')),
  }));

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const scoreTone = (v: number | null): string =>
    v === null ? '' : v >= 90 ? 'cell-ok' : v >= 50 ? 'cell-warn' : 'cell-bad';

  const ringColor = (v: number): string => (v >= 90 ? 'var(--ok)' : v >= 50 ? 'var(--warn)' : 'var(--bad)');

  const drawRing = (label: string, value: number): HTMLElement => {
    const wrap = el('div', 'ring-card');
    const r = 34;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - Math.max(0, Math.min(100, value)) / 100);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    svg.setAttribute('viewBox', '0 0 88 88');
    svg.setAttribute('width', '88');
    svg.setAttribute('height', '88');
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

    bg.setAttribute('cx', '44');
    bg.setAttribute('cy', '44');
    bg.setAttribute('r', String(r));
    bg.setAttribute('fill', 'none');
    bg.setAttribute('stroke', 'var(--surface-alt)');
    bg.setAttribute('stroke-width', '8');
    const fg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

    fg.setAttribute('cx', '44');
    fg.setAttribute('cy', '44');
    fg.setAttribute('r', String(r));
    fg.setAttribute('fill', 'none');
    fg.setAttribute('stroke', ringColor(value));
    fg.setAttribute('stroke-width', '8');
    fg.setAttribute('stroke-linecap', 'round');
    fg.setAttribute('stroke-dasharray', circ.toFixed(1));
    fg.setAttribute('stroke-dashoffset', offset.toFixed(1));
    fg.setAttribute('transform', 'rotate(-90 44 44)');
    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');

    txt.setAttribute('x', '44');
    txt.setAttribute('y', '49');
    txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('fill', 'var(--fg)');
    txt.setAttribute('font-family', 'var(--mono)');
    txt.setAttribute('font-size', '18');
    txt.setAttribute('font-weight', '700');
    txt.textContent = String(Math.round(value));
    svg.append(bg, fg, txt);
    wrap.append(svg, el('span', 'ring-label', label));

    return wrap;
  };

  const avgOf = (subset: typeof rows, key: 'perf' | 'a11y' | 'bp' | 'seo'): number => {
    const nums = subset.map((r) => r[key]).filter((v): v is number => v !== null);

    return nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;
  };

  const overview = document.getElementById('panel-overview');

  if (overview !== null) {
    const grid = el('div', 'grid-2');

    for (const mode of ['desktop', 'mobile'] as const) {
      const subset = rows.filter((r) => r.mode === mode);

      if (subset.length === 0) continue;

      const card = el('section', 'card');

      card.append(
        el('h2', undefined, `${mode === 'desktop' ? 'Desktop' : 'Mobile'} Averages (${String(subset.length)} pages)`),
      );
      const rings = el('div', 'rings');

      rings.style.marginTop = '.85rem';
      rings.append(
        drawRing('Performance', avgOf(subset, 'perf')),
        drawRing('Accessibility', avgOf(subset, 'a11y')),
        drawRing('Best Practices', avgOf(subset, 'bp')),
        drawRing('SEO', avgOf(subset, 'seo')),
      );
      card.append(rings);
      grid.append(card);
    }

    overview.append(grid);

    const issues = rows
      .filter((r) => (r.perf ?? 100) < 90 || (r.a11y ?? 100) < 90 || (r.seo ?? 100) < 90)
      .sort((a, b) => (a.perf ?? 100) - (b.perf ?? 100))
      .slice(0, 6);

    if (issues.length > 0) {
      const alertCard = el('section', 'card');

      alertCard.append(el('h2', undefined, 'Pages Needing Attention (< 90)'));
      const box = el('div');

      box.style.marginTop = '.85rem';

      for (const r of issues) {
        const div = el('div', 'alert-row');

        div.append(
          el('span', 'mono', `[${r.mode}] ${r.page}`),
          el(
            'span',
            'chip chip-bad',
            `Perf ${String(r.perf ?? '—')} · A11y ${String(r.a11y ?? '—')} · SEO ${String(r.seo ?? '—')} · CLS ${r.cls}`,
          ),
        );
        box.append(div);
      }

      alertCard.append(box);
      overview.append(alertCard);
    }
  }

  const mountMatrix = (panelId: string, modeFilter?: 'desktop' | 'mobile'): void => {
    const panel = document.getElementById(panelId);

    if (panel === null) return;

    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    const search = el('input', 'search-input');
    const filterSel = el('select', 'select-input');

    search.type = 'search';
    search.placeholder = 'Filter pages...';

    for (const [val, label] of [
      ['all', 'Show: All pages'],
      ['low', 'Show: Any score < 90'],
      ['perf', 'Sort: Lowest Perf first'],
    ] as const) {
      const opt = el('option', undefined, label);

      opt.value = val;
      filterSel.append(opt);
    }

    controls.append(search, filterSel);
    head.append(
      el('h2', undefined, modeFilter === undefined ? 'All Pages Vitals Matrix' : `${modeFilter} Audit Matrix`),
      controls,
    );
    const wrap = el('div', 'table-wrap');

    const draw = (): void => {
      const q = search.value.trim().toLowerCase();

      const filtered = rows
        .filter((r) => modeFilter === undefined || r.mode === modeFilter)
        .filter((r) => r.page.toLowerCase().includes(q))
        .filter((r) =>
          filterSel.value === 'low'
            ? (r.perf ?? 100) < 90 || (r.a11y ?? 100) < 90 || (r.bp ?? 100) < 90 || (r.seo ?? 100) < 90
            : true,
        );

      if (filterSel.value === 'perf') filtered.sort((a, b) => (a.perf ?? 999) - (b.perf ?? 999));

      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      const headers =
        modeFilter === undefined
          ? ['Mode', 'Page', 'Perf', 'A11y', 'BP', 'SEO', 'FCP', 'LCP', 'TBT', 'CLS', 'Report']
          : ['Page', 'Perf', 'A11y', 'BP', 'SEO', 'FCP', 'LCP', 'TBT', 'CLS', 'Report'];

      for (const h of headers)
        hrow.append(el('th', h === 'Page' || h === 'Mode' || h === 'Report' ? undefined : 'num', h));

      thead.append(hrow);
      const tbody = el('tbody');

      for (const r of filtered) {
        const tr = el('tr');

        if (modeFilter === undefined) tr.append(el('td', 'mono', r.mode));

        const tdLinks = el('td');

        if (r.htmlHref.length > 0) {
          const a = el('a', undefined, 'HTML');

          a.href = `../${r.htmlHref}`;
          tdLinks.append(a);
        }

        if (r.jsonHref.length > 0) {
          if (tdLinks.childNodes.length > 0) tdLinks.append(' · ');

          const a = el('a', undefined, 'JSON');

          a.href = `../${r.jsonHref}`;
          tdLinks.append(a);
        }

        const clsVal = Number.parseFloat(r.cls);

        const clsClass = Number.isFinite(clsVal)
          ? clsVal <= 0.1
            ? 'num cell-ok'
            : clsVal <= 0.25
              ? 'num cell-warn'
              : 'num cell-bad'
          : 'num';

        tr.append(
          el('td', 'mono', r.page),
          el('td', `num ${scoreTone(r.perf)}`, r.perf === null ? '—' : String(r.perf)),
          el('td', `num ${scoreTone(r.a11y)}`, r.a11y === null ? '—' : String(r.a11y)),
          el('td', `num ${scoreTone(r.bp)}`, r.bp === null ? '—' : String(r.bp)),
          el('td', `num ${scoreTone(r.seo)}`, r.seo === null ? '—' : String(r.seo)),
          el('td', 'num', r.fcp),
          el('td', 'num', r.lcp),
          el('td', 'num', r.tbt),
          el('td', clsClass, r.cls),
          tdLinks,
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.textContent = '';
      wrap.append(table);
    };

    search.addEventListener('input', draw);
    filterSel.addEventListener('change', draw);
    draw();
    card.append(head, wrap);
    panel.append(card);
  };

  mountMatrix('panel-desktop', 'desktop');
  mountMatrix('panel-mobile', 'mobile');
  mountMatrix('panel-matrix');
}

/** Renders the interactive Core Web Vitals & Audit Matrix HTML from Lighthouse report Markdown. */
export function renderLighthouseDashboard(markdown: string): string {
  const rows = parseLighthouseRows(markdown);
  const perfScores = rows.map((r) => r.perf).filter((v): v is number => v !== null);
  const avgPerf = perfScores.length === 0 ? 0 : perfScores.reduce((a, b) => a + b, 0) / perfScores.length;
  const a11yScores = rows.map((r) => r.a11y).filter((v): v is number => v !== null);
  const avgA11y = a11yScores.length === 0 ? 0 : a11yScores.reduce((a, b) => a + b, 0) / a11yScores.length;
  const below90 = rows.filter((r) => (r.perf ?? 100) < 90).length;
  const pagesCount = new Set(rows.map((r) => r.page)).size;

  const kpis: DashboardKpi[] = [
    {
      label: 'Avg Performance',
      value: String(Math.round(avgPerf)),
      tone: avgPerf >= 90 ? 'ok' : 'warn',
      sub: 'Desktop & mobile combined',
    },
    { label: 'Avg Accessibility', value: String(Math.round(avgA11y)), tone: avgA11y >= 90 ? 'ok' : 'warn' },
    { label: 'Audited pages', value: String(pagesCount), sub: `${String(rows.length)} total runs`, tone: 'accent' },
    {
      label: 'Perf < 90 alerts',
      value: String(below90),
      tone: below90 === 0 ? 'ok' : 'bad',
      sub: below90 === 0 ? 'All pages green' : 'Check Overview / Matrix',
    },
  ];

  return renderDashboardPage({
    family: 'lighthouse',
    title: 'Lighthouse Core Web Vitals',
    subtitle: 'Interactive Desktop & Mobile score rings, Core Web Vitals heatmap matrix, and quick outlier triage.',
    badge: 'Audit observatory',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'desktop', label: 'Desktop', badge: String(rows.filter((r) => r.mode === 'desktop').length) },
      { id: 'mobile', label: 'Mobile', badge: String(rows.filter((r) => r.mode === 'mobile').length) },
      { id: 'matrix', label: 'Vitals Matrix', badge: String(rows.length) },
    ],
    kpis,
    data: { rows },
    extraStyle: LH_STYLE,
    initScript: `(${renderLighthouseApp.toString()})();`,
  });
}
