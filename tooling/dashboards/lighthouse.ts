/**
 * Dedicated interactive Core Web Vitals & Audit Observatory (`lighthouse/index.html`).
 *
 * Parses `### Scores` and `### Non-perfect audits` from the Lighthouse Markdown report into radial Desktop/Mobile score
 * rings, grouped root-cause findings, a Desktop vs Mobile comparison chart, and a click-to-sort vitals heatmap matrix.
 */
import { renderDashboardPage, type DashboardKpi, type PreviousRunLink } from './kit.ts';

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
  readonly htmlHref?: string | undefined;
  readonly jsonHref?: string | undefined;
}

interface LighthouseFinding {
  readonly mode: 'desktop' | 'mobile';
  readonly page: string;
  readonly category: string;
  readonly audit: string;
  readonly score: number;
  readonly finding: string;
}

const LH_STYLE = `
.rings{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.7rem}
@media(max-width:600px){.rings{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ring-card{display:flex;flex-direction:column;align-items:center;gap:.35rem;padding:.9rem .5rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg)}
.ring-label{font:700 .7rem var(--mono);color:var(--muted);text-transform:uppercase;letter-spacing:.05em;text-align:center}
.cell-ok{background:var(--ok-soft);color:var(--ok);font-weight:700}
.cell-warn{background:var(--warn-soft);color:var(--warn);font-weight:700}
.cell-bad{background:var(--bad-soft);color:var(--bad);font-weight:700}
.alert-row{display:flex;justify-content:space-between;align-items:center;gap:.75rem;flex-wrap:wrap;padding:.65rem .88rem;border-radius:10px;border:1px solid color-mix(in srgb,var(--bad) 32%,transparent);background:var(--bad-soft);margin-bottom:.52rem}
.cause-card{padding:.9rem 1rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);margin-bottom:.65rem}
`;

const parseScore = (raw: string): number | null => {
  const n = Number(raw.trim());

  return Number.isFinite(n) && raw.trim() !== '' && raw.trim() !== '—' && raw.trim() !== '-' ? n : null;
};

const stripTicks = (raw: string): string => raw.trim().replace(/^`|`$/g, '');

function parseMarkdownLink(cell: string, pattern: RegExp): string | undefined {
  return pattern.exec(cell)?.[1];
}

function parseLighthouseReport(markdown: string): {
  readonly rows: readonly LighthouseRow[];
  readonly findings: readonly LighthouseFinding[];
} {
  const rows: LighthouseRow[] = [];
  const findings: LighthouseFinding[] = [];
  let mode: 'desktop' | 'mobile' | undefined;
  let section: 'scores' | 'findings' | 'other' = 'other';

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (/^##\s+Desktop\b/i.test(line)) {
      mode = 'desktop';
      section = 'other';
      continue;
    }

    if (/^##\s+Mobile\b/i.test(line)) {
      mode = 'mobile';
      section = 'other';
      continue;
    }

    if (/^###\s+/.test(line)) {
      if (/^###\s+Scores\b/i.test(line)) section = 'scores';
      else if (/^###\s+Non-perfect audits\b/i.test(line)) section = 'findings';
      else section = 'other';

      continue;
    }

    if (mode === undefined || section === 'other' || !line.startsWith('|')) continue;

    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());

    if (cells.length === 0 || cells.every((c) => /^:?-+:?$/.test(c))) continue;

    if (section === 'scores' && cells.length >= 11 && cells[0] !== 'Page') {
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
        htmlHref: parseMarkdownLink(cells[11] ?? '', /\[HTML\]\(([^)]+)\)/),
        jsonHref: parseMarkdownLink(cells[11] ?? '', /\[JSON\]\(([^)]+)\)/),
      });
    } else if (section === 'findings' && cells.length >= 5 && cells[0] !== 'Page') {
      findings.push({
        mode,
        page: stripTicks(cells[0] ?? ''),
        category: cells[1] ?? '',
        audit: cells[2] ?? '',
        score: parseScore(cells[3] ?? '') ?? 0,
        finding: cells[4] ?? '',
      });
    }
  }

  return { rows, findings };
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
    htmlHref: gs(gf(r, 'htmlHref')),
    jsonHref: gs(gf(r, 'jsonHref')),
  }));

  const findings = gl(gf(parsed, 'findings')).map((x) => ({
    mode: gs(gf(x, 'mode')),
    page: gs(gf(x, 'page')),
    category: gs(gf(x, 'category')),
    audit: gs(gf(x, 'audit')),
    score: gn(gf(x, 'score')) ?? 0,
    finding: gs(gf(x, 'finding')),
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
    svg.setAttribute('width', '84');
    svg.setAttribute('height', '84');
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

  // --- OVERVIEW ---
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
      .filter((r) => (r.perf ?? 100) < 90 || (r.a11y ?? 100) < 90 || (r.bp ?? 100) < 90)
      .sort((a, b) => (a.perf ?? 100) - (b.perf ?? 100));

    if (issues.length > 0) {
      const alertCard = el('section', 'card');

      alertCard.append(el('h2', undefined, 'Priority Alerts (Perf / A11y / BP < 90)'));
      const box = el('div');

      box.style.marginTop = '.8rem';

      for (const r of issues) {
        const div = el('div', 'alert-row');

        div.append(
          el('span', 'mono', `[${r.mode}] ${r.page}`),
          el('span', 'chip chip-bad', `Perf ${String(r.perf ?? '—')} · CLS ${r.cls} · SEO ${String(r.seo ?? '—')}`),
        );
        box.append(div);
      }

      alertCard.append(box);
      overview.append(alertCard);
    }
  }

  // --- SORTABLE VITALS MATRIX ---
  const matrix = document.getElementById('panel-matrix');

  if (matrix !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    const search = el('input', 'search-input');
    const modeSel = el('select', 'select-input');
    const lowBtn = el('button', 'ctl-btn', 'Only < 90');

    search.type = 'search';
    search.placeholder = 'Filter pages...';
    lowBtn.type = 'button';

    for (const [v, l] of [
      ['all', 'Mode: Both'],
      ['desktop', 'Mode: Desktop'],
      ['mobile', 'Mode: Mobile'],
    ] as const) {
      const opt = el('option', undefined, l);

      opt.value = v;
      modeSel.append(opt);
    }

    controls.append(search, modeSel, lowBtn);
    head.append(el('h2', undefined, 'Core Web Vitals Matrix'), controls);
    const wrap = el('div', 'table-wrap');
    let onlyLow = false;
    let sortKey: 'page' | 'perf' | 'a11y' | 'bp' | 'seo' | 'cls' = 'perf';
    let sortAsc = true;

    const draw = (): void => {
      lowBtn.setAttribute('aria-pressed', String(onlyLow));
      const q = search.value.trim().toLowerCase();

      const filtered = rows
        .filter((r) => modeSel.value === 'all' || r.mode === modeSel.value)
        .filter((r) => r.page.toLowerCase().includes(q))
        .filter((r) =>
          !onlyLow ? true : (r.perf ?? 100) < 90 || (r.a11y ?? 100) < 90 || (r.bp ?? 100) < 90 || (r.seo ?? 100) < 90,
        );

      filtered.sort((a, b) => {
        const av =
          sortKey === 'page' ? a.page : sortKey === 'cls' ? Number.parseFloat(a.cls) || 0 : (a[sortKey] ?? 999);

        const bv =
          sortKey === 'page' ? b.page : sortKey === 'cls' ? Number.parseFloat(b.cls) || 0 : (b[sortKey] ?? 999);

        const cmp = typeof av === 'string' && typeof bv === 'string' ? av.localeCompare(bv) : Number(av) - Number(bv);

        return sortAsc ? cmp : -cmp;
      });

      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      const cols: readonly (readonly [string, typeof sortKey | undefined, boolean])[] = [
        ['Mode', undefined, false],
        ['Page', 'page', false],
        ['Perf', 'perf', true],
        ['A11y', 'a11y', true],
        ['BP', 'bp', true],
        ['SEO', 'seo', true],
        ['FCP', undefined, true],
        ['LCP', undefined, true],
        ['TBT', undefined, true],
        ['CLS', 'cls', true],
        ['Report', undefined, false],
      ];

      for (const [label, key, isNum] of cols) {
        const th = el(
          'th',
          `${isNum ? 'num' : ''}${key !== undefined ? ' sortable' : ''}`.trim(),
          key === sortKey ? `${label} ${sortAsc ? '▲' : '▼'}` : label,
        );

        if (key !== undefined) {
          th.addEventListener('click', () => {
            if (sortKey === key) sortAsc = !sortAsc;
            else {
              sortKey = key;
              sortAsc = key === 'page';
            }

            draw();
          });
        }

        hrow.append(th);
      }

      thead.append(hrow);
      const tbody = el('tbody');

      for (const r of filtered) {
        const tr = el('tr');
        const tdLinks = el('td');

        if (r.htmlHref.length > 0) {
          const a = el('a', undefined, 'HTML');

          a.href = r.htmlHref;
          tdLinks.append(a);
        }

        if (r.jsonHref.length > 0) {
          if (tdLinks.childNodes.length > 0) tdLinks.append(' · ');

          const a = el('a', undefined, 'JSON');

          a.href = r.jsonHref;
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
          el('td', 'mono', r.mode),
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
    modeSel.addEventListener('change', draw);
    lowBtn.addEventListener('click', () => {
      onlyLow = !onlyLow;
      draw();
    });
    draw();
    card.append(head, wrap);
    matrix.append(card);
  }

  // --- GROUPED NON-PERFECT FINDINGS ---
  const findPanel = document.getElementById('panel-findings');

  if (findPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Root-Cause Findings (grouped by audit)'));

    if (findings.length === 0) {
      card.append(el('div', 'empty', 'No non-perfect audits recorded.'));
    } else {
      const grouped = new Map<string, { category: string; score: number; items: typeof findings }>();

      for (const f of findings) {
        const prev = grouped.get(f.audit) ?? { category: f.category, score: f.score, items: [] };

        prev.score = Math.min(prev.score, f.score);
        prev.items.push(f);
        grouped.set(f.audit, prev);
      }

      const box = el('div');

      box.style.marginTop = '.85rem';

      for (const [audit, group] of [...grouped.entries()].sort(
        (a, b) => a[1].score - b[1].score || b[1].items.length - a[1].items.length,
      )) {
        const c = el('div', 'cause-card');
        const ch = el('div', 'card-head');

        ch.style.marginBottom = '.4rem';
        ch.append(
          el('strong', undefined, audit),
          el(
            'span',
            `chip ${group.score < 50 ? 'chip-bad' : 'chip-warn'}`,
            `${group.category} · ${String(group.items.length)} hit(s) · min score ${String(group.score)}`,
          ),
        );

        const pagesList = el(
          'div',
          'muted',
          group.items
            .map((x) => `[${x.mode}] ${x.page} (${x.finding})`)
            .slice(0, 8)
            .join(' · '),
        );

        c.append(ch, pagesList);
        box.append(c);
      }

      card.append(box);
    }

    findPanel.append(card);
  }
}

/** Renders the interactive Core Web Vitals & Audit Observatory HTML from Lighthouse report Markdown. */
export function renderLighthouseDashboard(
  markdown: string,
  options: { readonly run?: string | undefined; readonly previousRuns?: readonly PreviousRunLink[] | undefined } = {},
): string | undefined {
  const { rows, findings } = parseLighthouseReport(markdown);

  if (rows.length === 0) return undefined;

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
      sub: 'Desktop & mobile',
    },
    { label: 'Avg Accessibility', value: String(Math.round(avgA11y)), tone: avgA11y >= 90 ? 'ok' : 'warn' },
    { label: 'Audited pages', value: String(pagesCount), sub: `${String(rows.length)} total runs`, tone: 'accent' },
    {
      label: 'Perf < 90 alerts',
      value: String(below90),
      tone: below90 === 0 ? 'ok' : 'bad',
      sub: `${String(findings.length)} total findings`,
    },
  ];

  return renderDashboardPage({
    family: 'lighthouse',
    title: 'Lighthouse Core Web Vitals',
    subtitle:
      'Desktop & Mobile score rings, root-cause findings grouped by audit, and a sortable vitals heatmap matrix.',
    badge: 'Audit observatory',
    run: options.run,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'matrix', label: 'Vitals Matrix', badge: String(rows.length) },
      { id: 'findings', label: 'Findings', badge: String(findings.length) },
    ],
    kpis,
    data: { rows, findings },
    extraStyle: LH_STYLE,
    links: [{ label: 'Markdown report', href: 'markdown.html' }],
    previousRuns: options.previousRuns,
    initScript: `(${renderLighthouseApp.toString()})();`,
  });
}
