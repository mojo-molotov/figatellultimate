/**
 * Dedicated mobile-first Core Web Vitals & Audit Observatory (`lighthouse/index.html`).
 *
 * Modular tabs: Overview (Desktop & Mobile large hairline rings, metric-switchable `Perf | A11y | Best Practices | SEO`
 * Desktop vs Mobile paired dumbbell chart, priority alerts), Pages (all-column click-to-sort heatmap via
 * `rt.sortableHead`), Findings (root causes grouped by audit), Images (downloaded `/_next/image` weight audit with
 * thumbnails), and Trends (spacious multi-run SVG polyline chart + bars when kept runs >= 2).
 */
import { isLighthouseImagesHeading } from '../lighthouse-images.ts';
import { type DashboardKpi, type DashboardRun, type DashRuntime, renderDashboardPage, runOf } from './kit.ts';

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

interface LighthouseImage {
  readonly mode: 'desktop' | 'mobile';
  readonly page: string;
  readonly previewSrc?: string | undefined;
  readonly file: string;
  readonly width: number;
  readonly mime: string;
  readonly kb: number;
}

const LH_STYLE = `
.rings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.cell-ok{background:var(--ok-soft);color:var(--ok);font-weight:600}
.cell-warn{background:var(--warn-soft);color:var(--warn);font-weight:600}
.cell-bad{background:var(--bad-soft);color:var(--bad);font-weight:600}
.alert-row,.cause-card{overflow-wrap:anywhere}
.alert-row .chip,.cause-card .chip{white-space:normal}
.alert-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 16px;border-radius:var(--r-md);border:1px solid var(--border-soft);border-left:3px solid var(--bad);background:var(--bg);margin-bottom:10px;font-size:14px}
.finding-mode{margin-top:12px;padding:12px;border-left:3px solid var(--fg);background:var(--surface)}
.finding-mode.mobile{border-color:var(--accent)}
.finding-mode ul{margin:4px 0 0;padding-left:18px}
@media(max-width:639px){#panel-matrix tr>:nth-child(2),#panel-images tr>:nth-child(3){font-size:12px}}
.cause-card{padding:16px 18px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);margin-bottom:12px;font-size:14px;line-height:1.55}
.thumb{width:44px;height:44px;object-fit:contain;border-radius:var(--r-sm);border:1px solid var(--border-soft);background:var(--surface-alt)}
.dumb-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 14px;padding:12px 0;border-bottom:1px solid var(--border-soft);font-size:14px}
.dumb-row:last-child{border-bottom:0}
.dumb-track{grid-column:1/-1;order:3;position:relative;container-type:inline-size;height:28px;background:var(--surface-alt);border-radius:var(--r-sm)}
.dumb-line{position:absolute;top:50%;height:2.5px;background:var(--border);transform:translateY(-50%)}
.dumb-dot{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 1px var(--surface);background:var(--fg)}
.dumb-dot.equal{overflow:hidden}
.dumb-dot.equal::after{content:"";position:absolute;inset:0 0 0 50%;background:var(--accent)}
.dumb-dot.desktop,.dumb-dot.mobile{--offset:clamp(0px,(14px - var(--separation))*7,7px);top:calc(50% - var(--offset))}
.dumb-dot.mobile{top:calc(50% + var(--offset));background:var(--accent)}
.legend-inline{display:flex;align-items:center;gap:16px;font:500 13.5px var(--mono);color:var(--muted);margin-bottom:12px}
.legend-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle}
@media(min-width:640px){.rings{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:760px){.dumb-row{grid-template-columns:minmax(220px,310px) minmax(0,1fr) 150px;gap:16px}.dumb-track{grid-column:auto;order:0}}
`;

const parseScore = (raw: string): number | null => {
  const n = Number(raw.trim());

  return Number.isFinite(n) && raw.trim() !== '' && raw.trim() !== '-' ? n : null;
};

const stripTicks = (raw: string): string => raw.trim().replace(/^`|`$/g, '');

const parseKb = (raw: string): number => {
  const m = /(\d+(?:\.\d+)?)\s*(kB|KiB|MB|MiB|B)/i.exec(raw);

  if (m === null) return 0;

  const v = Number(m[1]);
  const u = (m[2] ?? '').toLowerCase();

  return u.startsWith('m') ? v * 1024 : u === 'b' ? v / 1024 : v;
};

function parseLighthouseReport(markdown: string): {
  readonly rows: readonly LighthouseRow[];
  readonly findings: readonly LighthouseFinding[];
  readonly images: readonly LighthouseImage[];
} {
  const rows: LighthouseRow[] = [];
  const findings: LighthouseFinding[] = [];
  const images: LighthouseImage[] = [];
  let mode: 'desktop' | 'mobile' | undefined;
  let section: 'scores' | 'findings' | 'images' | 'other' = 'other';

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
      else if (isLighthouseImagesHeading(line)) section = 'images';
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
        fcp: cells[5] ?? 'n/a',
        lcp: cells[6] ?? 'n/a',
        tbt: cells[7] ?? 'n/a',
        cls: cells[8] ?? 'n/a',
        htmlHref: /\[HTML\]\(([^)]+)\)/.exec(cells[11] ?? '')?.[1],
        jsonHref: /\[JSON\]\(([^)]+)\)/.exec(cells[11] ?? '')?.[1],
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
    } else if (section === 'images' && cells.length >= 8 && cells[0] !== 'Page') {
      images.push({
        mode,
        page: stripTicks(cells[0] ?? ''),
        previewSrc: /!\[[^\]]*\]\(([^)]+)\)/.exec(cells[1] ?? '')?.[1],
        file: cells[2] ?? '',
        width: Number(cells[5] ?? 0) || 0,
        mime: cells[6] ?? '',
        kb: parseKb(cells[7] ?? ''),
      });
    }
  }

  return { rows, findings, images };
}

function mountLhOverview(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-overview');

  if (panel === null) return;

  const gn = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

  const rows = rt.arr(rt.f(raw, 'rows')).map((r) => ({
    mode: rt.s(rt.f(r, 'mode')),
    page: rt.s(rt.f(r, 'page')),
    perf: gn(rt.f(r, 'perf')),
    a11y: gn(rt.f(r, 'a11y')),
    bp: gn(rt.f(r, 'bp')),
    seo: gn(rt.f(r, 'seo')),
    htmlHref: rt.s(rt.f(r, 'htmlHref')),
  }));

  const metrics = [
    ['perf', 'Performance'],
    ['a11y', 'Accessibility'],
    ['bp', 'Best Practices'],
    ['seo', 'SEO'],
  ] as const;

  const avgOf = (sub: typeof rows, k: 'perf' | 'a11y' | 'bp' | 'seo'): number | null => {
    const ns = sub.map((r) => r[k]).filter((v): v is number => v !== null);

    return ns.length === 0 ? null : ns.reduce((a, b) => a + b, 0) / ns.length;
  };

  const grid = rt.el('div', 'grid-2');

  for (const mode of ['desktop', 'mobile'] as const) {
    const sub = rows.filter((r) => r.mode === mode);

    if (sub.length === 0) continue;

    const card = rt.el('section', 'card');

    if (grid.childElementCount === 0) card.id = 'lighthouse-averages';

    card.append(
      rt.el('h2', undefined, `${mode === 'desktop' ? 'Desktop' : 'Mobile'} averages (${String(sub.length)} pages)`),
    );
    const rings = rt.el('div', 'rings');

    rings.style.marginTop = '16px';

    for (const [key, label] of metrics) {
      const score = avgOf(sub, key);

      rings.append(score === null ? rt.el('div', 'ring-card', `${label}, No score`) : rt.ring(label, score));
    }

    card.append(rings);
    grid.append(card);
  }

  panel.append(grid);

  const pages = [...new Set(rows.map((r) => r.page))];
  const dRows = new Map(rows.filter((r) => r.mode === 'desktop').map((r) => [r.page, r]));
  const mRows = new Map(rows.filter((r) => r.mode === 'mobile').map((r) => [r.page, r]));

  if (dRows.size > 0 && mRows.size > 0) {
    const dCard = rt.el('section', 'card');
    const dh = rt.el('div', 'card-head');
    const ctls = rt.el('div', 'controls');
    let metric: 'perf' | 'a11y' | 'bp' | 'seo' = 'perf';

    const mBtns = metrics.map(([k, lbl]) => {
      const btn = rt.el('button', 'ctl-btn', lbl);

      btn.type = 'button';
      btn.dataset['metric'] = k;
      btn.addEventListener('click', () => {
        metric = k;
        drawDumb();
      });
      ctls.append(btn);

      return btn;
    });

    dh.append(rt.el('h2', undefined, 'Desktop and mobile scores'), ctls);
    const leg = rt.el('div', 'legend-inline');
    const dLeg = rt.el('span');
    const dDotL = rt.el('span', 'legend-dot');
    const mLeg = rt.el('span');
    const mDotL = rt.el('span', 'legend-dot');

    dDotL.style.background = 'var(--fg)';
    mDotL.style.background = 'var(--accent)';
    dLeg.append(dDotL, 'Desktop');
    mLeg.append(mDotL, 'Mobile');
    leg.append(dLeg, mLeg);

    const body = rt.el('div');

    const drawDumb = (): void => {
      for (const b of mBtns) b.setAttribute('aria-pressed', String(b.dataset['metric'] === metric));

      body.textContent = '';

      const pairs = pages
        .map((p) => ({ page: p, dv: dRows.get(p)?.[metric] ?? null, mv: mRows.get(p)?.[metric] ?? null }))
        .filter((x): x is { page: string; dv: number; mv: number } => x.dv !== null && x.mv !== null)
        .sort((a, b) => Math.abs(b.dv - b.mv) - Math.abs(a.dv - a.mv) || Math.min(a.dv, a.mv) - Math.min(b.dv, b.mv));

      for (const { page, dv, mv } of pairs) {
        const row = rt.el('div', 'dumb-row');
        const track = rt.el('div', 'dumb-track');
        const lo = Math.min(dv, mv);
        const hi = Math.max(dv, mv);
        const dDot = rt.el('span', dv === mv ? 'dumb-dot equal' : 'dumb-dot desktop');

        dDot.style.left = `${String(dv)}%`;

        if (dv === mv) track.append(dDot);
        else {
          const line = rt.el('span', 'dumb-line');
          const mDot = rt.el('span', 'dumb-dot mobile');

          // Stagger nearby markers vertically without changing their positions on the score axis.
          track.style.setProperty('--separation', `${String(hi - lo)}cqi`);
          line.style.left = `${String(lo)}%`;
          line.style.width = `${String(hi - lo)}%`;
          mDot.style.left = `${String(mv)}%`;
          track.append(line, dDot, mDot);
        }

        track.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent)
            rt.tip(ev, `${page}\nDesktop: ${String(dv)}, Mobile: ${String(mv)}, Gap: ${String(mv - dv)}`);
        });
        track.addEventListener('mouseleave', rt.hideTip);
        const lbl = rt.el('span', 'bar-label', page);

        if (!rt.mobile.matches) lbl.title = page;

        row.append(lbl, track, rt.el('span', 'bar-val', `D ${String(dv)}, M ${String(mv)}`));
        body.append(row);
      }
    };

    drawDumb();
    dCard.append(dh, leg, body);
    panel.append(dCard);
  }

  const issues = rows
    .filter((r) => (r.perf ?? 100) < 90 || (r.a11y ?? 100) < 90 || (r.bp ?? 100) < 90)
    .sort((a, b) => (a.perf ?? 100) - (b.perf ?? 100));

  if (issues.length > 0) {
    const alertCard = rt.el('section', 'card');

    alertCard.id = 'lighthouse-below-90';
    alertCard.append(rt.el('h2', undefined, 'Performance, accessibility or best practices below 90'));
    const box = rt.el('div');

    box.style.marginTop = '16px';

    for (const r of issues) {
      const div = rt.el('div', 'alert-row');

      div.append(
        rt.el('span', 'mono', `[${r.mode}] ${r.page}`),
        rt.el(
          'span',
          'chip chip-bad',
          `Performance ${String(r.perf ?? 'n/a')}, Accessibility ${String(r.a11y ?? 'n/a')}, Best Practices ${String(r.bp ?? 'n/a')}`,
        ),
      );

      if (/^(?:runs\/\d+\/)?files\//.test(r.htmlHref)) {
        const audit = rt.el('a', 'pill-link', 'Open audit ↗');

        audit.href = r.htmlHref;
        div.append(audit);
      }

      box.append(div);
    }

    alertCard.append(box);
    panel.prepend(alertCard);
  }
}

function mountLhMatrix(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-matrix');

  if (panel === null) return;

  const gn = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

  const rows = rt.arr(rt.f(raw, 'rows')).map((r) => ({
    mode: rt.s(rt.f(r, 'mode')),
    page: rt.s(rt.f(r, 'page')),
    perf: gn(rt.f(r, 'perf')),
    a11y: gn(rt.f(r, 'a11y')),
    bp: gn(rt.f(r, 'bp')),
    seo: gn(rt.f(r, 'seo')),
    fcp: rt.s(rt.f(r, 'fcp')),
    lcp: rt.s(rt.f(r, 'lcp')),
    tbt: rt.s(rt.f(r, 'tbt')),
    cls: rt.s(rt.f(r, 'cls')),
    htmlHref: rt.s(rt.f(r, 'htmlHref')),
    jsonHref: rt.s(rt.f(r, 'jsonHref')),
  }));

  const tone = (v: number | null): string =>
    v === null ? '' : v >= 90 ? 'cell-ok' : v >= 50 ? 'cell-warn' : 'cell-bad';

  const card = rt.el('section', 'card');

  card.id = 'lighthouse-matrix';
  const head = rt.el('div', 'card-head');
  const ctls = rt.el('div', 'controls');
  const search = rt.search('Filter pages');
  const modeSel = rt.el('select', 'select-input');

  const lowBtn = rt.el('button', 'ctl-btn', 'Only < 90');

  lowBtn.type = 'button';

  for (const [v, l] of [
    ['all', 'Mode: Both'],
    ['desktop', 'Desktop'],
    ['mobile', 'Mobile'],
  ] as const) {
    const opt = rt.el('option', undefined, l);

    opt.value = v;
    modeSel.append(opt);
  }

  ctls.append(search, rt.labeled(modeSel, 'Audit device'), lowBtn);
  head.append(rt.el('h2', undefined, 'Scores and Web Vitals by page'), ctls);
  const wrap = rt.el('div', 'table-wrap');
  let onlyLow = false;
  let sortKey = 'perf';
  let sortAsc = true;

  const cols = [
    { label: 'Mode' },
    { label: 'Page', key: 'page' },
    { label: 'Performance', key: 'perf', num: true },
    { label: 'Accessibility', key: 'a11y', num: true },
    { label: 'Best Practices', key: 'bp', num: true },
    { label: 'SEO', full: 'Search Engine Optimization', key: 'seo', num: true },
    { label: 'FCP', full: 'First Contentful Paint', key: 'fcp', num: true },
    { label: 'LCP', full: 'Largest Contentful Paint', key: 'lcp', num: true },
    { label: 'TBT', full: 'Total Blocking Time', key: 'tbt', num: true },
    { label: 'CLS', full: 'Cumulative Layout Shift', key: 'cls', num: true },
    { label: 'Report' },
  ] as const;

  const valOf = (r: (typeof rows)[number], k: string): number | string => {
    if (k === 'page') return r.page;

    if (k === 'cls' || k === 'fcp' || k === 'lcp' || k === 'tbt') {
      const value = Number.parseFloat(r[k]);

      return /[0-9\s]s$/.test(r[k]) ? value * 1000 : value;
    }

    if (k === 'a11y') return r.a11y ?? Number.NaN;

    if (k === 'bp') return r.bp ?? Number.NaN;

    if (k === 'seo') return r.seo ?? Number.NaN;

    return r.perf ?? Number.NaN;
  };

  const table = rt.el('table');
  const tbody = rt.el('tbody');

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
      const av = valOf(a, sortKey);
      const bv = valOf(b, sortKey);

      if (Number.isNaN(av)) return Number.isNaN(bv) ? 0 : 1;

      if (Number.isNaN(bv)) return -1;

      const cmp = typeof av === 'string' && typeof bv === 'string' ? av.localeCompare(bv) : Number(av) - Number(bv);

      return sortAsc ? cmp : -cmp;
    });

    tbody.textContent = '';

    for (const r of filtered) {
      const tr = rt.el('tr');
      const tdLinks = rt.el('td');

      if (/^(?:runs\/\d+\/)?files\//.test(r.htmlHref)) {
        const a = rt.el('a', undefined, 'HTML');

        a.href = r.htmlHref;
        tdLinks.append(a);
      }

      if (/^(?:runs\/\d+\/)?files\//.test(r.jsonHref)) {
        if (tdLinks.childNodes.length > 0) tdLinks.append(', ');

        const a = rt.el('a', undefined, 'JSON');

        a.href = r.jsonHref;
        tdLinks.append(a);
      }

      const clsVal = Number.parseFloat(r.cls);

      const clsCls = Number.isFinite(clsVal)
        ? clsVal <= 0.1
          ? 'num cell-ok'
          : clsVal <= 0.25
            ? 'num cell-warn'
            : 'num cell-bad'
        : 'num';

      tr.append(
        rt.el('td', 'mono', r.mode),
        rt.el('td', 'mono addr', r.page),
        rt.el('td', `num ${tone(r.perf)}`, r.perf === null ? 'n/a' : String(r.perf)),
        rt.el('td', `num ${tone(r.a11y)}`, r.a11y === null ? 'n/a' : String(r.a11y)),
        rt.el('td', `num ${tone(r.bp)}`, r.bp === null ? 'n/a' : String(r.bp)),
        rt.el('td', `num ${tone(r.seo)}`, r.seo === null ? 'n/a' : String(r.seo)),
        rt.el('td', 'num', r.fcp),
        rt.el('td', 'num', r.lcp),
        rt.el('td', 'num', r.tbt),
        rt.el('td', clsCls, r.cls),
        tdLinks,
      );
      tbody.append(tr);
    }
  };

  const thead = rt.sortableHead(cols, { key: sortKey, asc: sortAsc }, (key, asc) => {
    sortKey = key;
    sortAsc = asc;
    draw();
  });

  table.append(thead, tbody);
  wrap.append(table);
  search.addEventListener('input', draw);
  modeSel.addEventListener('change', draw);
  lowBtn.addEventListener('click', () => {
    onlyLow = !onlyLow;
    draw();
  });
  draw();
  card.append(head, wrap);
  panel.append(card);
}

function mountLhFindings(rt: DashRuntime, raw: unknown): void {
  const findPanel = document.getElementById('panel-findings');

  if (findPanel === null) return;

  const findings = rt.arr(rt.f(raw, 'findings')).map((x) => ({
    mode: rt.s(rt.f(x, 'mode')),
    page: rt.s(rt.f(x, 'page')),
    category: rt.s(rt.f(x, 'category')),
    audit: rt.s(rt.f(x, 'audit')),
    score: rt.n(rt.f(x, 'score')),
    finding: rt.s(rt.f(x, 'finding')),
  }));

  const card = rt.el('section', 'card');

  card.append(rt.el('h2', undefined, 'Findings by audit'));

  if (findings.length === 0) {
    card.append(rt.el('div', 'empty', 'No findings recorded'));
  } else {
    const grouped = new Map<string, { category: string; score: number; items: typeof findings }>();

    for (const f of findings) {
      const prev = grouped.get(f.audit) ?? { category: f.category, score: f.score, items: [] };

      prev.score = Math.min(prev.score, f.score);
      prev.items.push(f);
      grouped.set(f.audit, prev);
    }

    const box = rt.el('div');

    box.style.marginTop = '16px';

    for (const [audit, g] of [...grouped.entries()].sort(
      (a, b) => a[1].score - b[1].score || b[1].items.length - a[1].items.length,
    )) {
      const c = rt.el('div', 'cause-card');
      const ch = rt.el('div', 'card-head');

      ch.style.marginBottom = '8px';
      ch.append(
        rt.el('strong', undefined, audit),
        rt.el(
          'span',
          `chip ${g.score < 50 ? 'chip-bad' : 'chip-warn'}`,
          `${g.category}, ${String(g.items.length)} hit(s), min ${String(g.score)}`,
        ),
      );
      c.append(ch);

      for (const mode of ['desktop', 'mobile']) {
        const items = g.items.filter((item) => item.mode === mode);

        if (items.length === 0) continue;

        const section = rt.el('section', `finding-mode ${mode}`);
        const list = rt.el('ul');

        for (const item of items) list.append(rt.el('li', 'muted', `${item.page} (${item.finding})`));

        section.append(rt.el('strong', undefined, mode === 'desktop' ? 'Desktop' : 'Mobile'), list);
        c.append(section);
      }

      box.append(c);
    }

    card.append(box);
  }

  findPanel.append(card);
}

function mountLhImagesAndTrends(rt: DashRuntime, raw: unknown): void {
  const images = rt.arr(rt.f(raw, 'images')).map((x) => ({
    mode: rt.s(rt.f(x, 'mode')),
    page: rt.s(rt.f(x, 'page')),
    previewSrc: rt.s(rt.f(x, 'previewSrc')),
    file: rt.s(rt.f(x, 'file')),
    width: rt.n(rt.f(x, 'width')),
    mime: rt.s(rt.f(x, 'mime')),
    kb: rt.n(rt.f(x, 'kb')),
  }));

  const imgPanel = document.getElementById('panel-images');

  if (imgPanel !== null) {
    const card = rt.el('section', 'card');
    const head = rt.el('div', 'card-head');
    const search = rt.search('Filter images');

    head.append(rt.el('h2', undefined, 'Optimized images, heaviest first'), search);
    const wrap = rt.el('div', 'table-wrap');

    if (images.some((im) => /^https?:/.test(im.previewSrc))) {
      head.append(
        rt.el(
          'p',
          'card-note',
          'Previews load from the live site and may change. The measurements reflect the audit date.',
        ),
      );
    }

    const drawImgs = (): void => {
      const q = search.value.trim().toLowerCase();

      const filtered = images
        .filter((im) => `${im.page} ${im.file} ${im.mime}`.toLowerCase().includes(q))
        .sort((a, b) => b.kb - a.kb);

      const table = rt.el('table');
      const thead = rt.el('thead');
      const hr = rt.el('tr');

      for (const h of ['Preview', 'Mode', 'Page', 'File', 'Width', 'Format', 'Transfer'])
        hr.append(rt.el('th', h === 'Width' || h === 'Transfer' ? 'num' : undefined, h));

      thead.append(hr);
      const tbody = rt.el('tbody');

      for (const im of filtered) {
        const tr = rt.el('tr');
        const tdP = rt.el('td');

        if (im.previewSrc.length > 0) {
          const img = rt.el('img', 'thumb');

          img.alt = im.file;
          img.loading = 'lazy';
          img.referrerPolicy = 'no-referrer';
          img.src = im.previewSrc;
          tdP.append(img);
        }

        tr.append(
          tdP,
          rt.el('td', 'mono', im.mode),
          rt.el('td', 'mono addr', im.page),
          rt.el('td', 'mono addr', im.file),
          rt.el('td', 'num', `${String(im.width)} px`),
          rt.el('td', 'mono', im.mime),
          rt.el('td', 'num', `${im.kb.toFixed(1)} KiB`),
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.textContent = '';
      wrap.append(table);
    };

    search.addEventListener('input', drawImgs);
    drawImgs();
    card.append(head, wrap);
    imgPanel.append(card);
  }

  const trendsPanel = document.getElementById('panel-trends');

  const scoreText = (score: number): string => (Number.isFinite(score) ? String(Math.round(score)) : 'n/a');

  const trendRuns = rt.arr(rt.f(raw, 'trends')).map((t) => ({
    run: rt.s(rt.f(t, 'run')),
    dPerf: rt.n(rt.f(t, 'dPerf'), Number.NaN),
    mPerf: rt.n(rt.f(t, 'mPerf'), Number.NaN),
    dSeo: rt.n(rt.f(t, 'dSeo'), Number.NaN),
  }));

  if (trendsPanel !== null) {
    const card = rt.el('section', 'card');

    card.append(
      rt.el('h2', undefined, 'Performance and SEO over time'),
      rt.legend([
        { color: 'var(--fg)', label: 'Desktop performance', shape: 'line' },
        { color: 'var(--accent)', label: 'Mobile performance', shape: 'line' },
        { color: 'var(--ok)', label: 'Desktop SEO', shape: 'line' },
      ]),
    );

    if (trendRuns.length >= 2) {
      const ordered = [...trendRuns].reverse();
      const wrap = rt.el('div', 'chart-scroll');

      wrap.style.margin = '16px 0';
      card.append(wrap);

      const renderChart = (sw: number): void => {
        if (sw <= 0) return;

        const sh = 260;
        const padL = 52;
        const labelWidth = Math.max(...ordered.map((r) => (r.run.length + 1) * 8));
        const padR = Math.max(20, labelWidth / 2 + 4);
        const padT = 24;
        const padB = 42;

        const svg = rt.svg('svg', {
          viewBox: `0 0 ${String(sw)} ${String(sh)}`,
          class: 'svg-chart',
        });

        for (const tick of [0, 25, 50, 75, 90, 100]) {
          const y = padT + (1 - tick / 100) * (sh - padT - padB);

          svg.append(
            rt.svg('line', {
              x1: String(padL),
              x2: String(sw - padR),
              y1: y.toFixed(1),
              y2: y.toFixed(1),
              stroke: tick === 90 ? 'var(--border)' : 'var(--border-soft)',
              'stroke-dasharray': tick === 90 ? '4 4' : '',
            }),
          );

          const lbl = rt.svg('text', {
            x: String(padL - 10),
            y: (y + 4).toFixed(1),
            'text-anchor': 'end',
            fill: 'var(--muted)',
            'font-size': '13',
            'font-family': 'var(--mono)',
          });

          lbl.textContent = String(tick);
          svg.append(lbl);
        }

        const slots = Math.min(ordered.length, Math.max(2, Math.floor((sw - padL - padR) / (labelWidth + 12)) + 1));

        const labels = new Set(
          Array.from({ length: slots }, (_, i) => Math.round((i * (ordered.length - 1)) / (slots - 1))),
        );

        ordered.forEach((r, idx) => {
          if (!labels.has(idx)) return;

          const x = padL + (idx / Math.max(1, ordered.length - 1)) * (sw - padL - padR);

          const xl = rt.svg('text', {
            x: x.toFixed(1),
            y: String(sh - 12),
            'text-anchor': 'middle',
            fill: 'var(--muted)',
            'font-size': '12.5',
            'font-family': 'var(--mono)',
          });

          xl.textContent = `#${r.run}`;
          svg.append(xl);
        });

        const drawSeries = (vals: readonly number[], color: string, name: string): void => {
          const pts = vals.map(
            (v, i) =>
              [
                padL + (i / Math.max(1, vals.length - 1)) * (sw - padL - padR),
                padT + (1 - v / 100) * (sh - padT - padB),
              ] as const,
          );

          rt.plotSeries(
            svg,
            pts,
            color,
            (idx) => `Run #${ordered[idx]?.run ?? ''}, ${name} ${scoreText(vals[idx] ?? Number.NaN)}`,
          );
        };

        drawSeries(
          ordered.map((r) => r.dSeo),
          'var(--ok)',
          'Desktop SEO',
        );
        drawSeries(
          ordered.map((r) => r.dPerf),
          'var(--fg)',
          'Desktop performance',
        );
        drawSeries(
          ordered.map((r) => r.mPerf),
          'var(--accent)',
          'Mobile performance',
        );
        wrap.replaceChildren(svg);
      };

      let lastWidth = 0;

      new ResizeObserver(() => {
        const width = wrap.clientWidth;

        if (!width || width === lastWidth) return;

        lastWidth = width;
        requestAnimationFrame(() => {
          renderChart(width);
        });
      }).observe(wrap);
    }

    const bl = rt.el('div', 'bar-list');

    bl.style.marginTop = '16px';

    for (const tr of trendRuns)
      bl.append(
        rt.barRow(
          `Run #${tr.run} (Desktop)`,
          Number.isFinite(tr.dPerf) ? tr.dPerf : 0,
          `Performance ${scoreText(tr.dPerf)}, Mobile ${scoreText(tr.mPerf)}, SEO ${scoreText(tr.dSeo)}`,
          !Number.isFinite(tr.dPerf) ? '' : tr.dPerf >= 90 ? 'ok' : 'warn',
        ),
      );

    card.append(bl);
    trendsPanel.append(card);
  }
}

/** Renders the interactive Core Web Vitals & Audit Observatory HTML from Lighthouse report Markdown + optional history. */
export function renderLighthouseDashboard(
  markdown: string,
  options: DashboardRun & {
    readonly history?: readonly { readonly name: string; readonly markdown: string }[] | undefined;
  } = {},
): string | undefined {
  const { rows, findings, images } = parseLighthouseReport(markdown);

  if (rows.length === 0) return undefined;

  const avg = (list: readonly (number | null)[]): number | null => {
    const ns = list.filter((v): v is number => v !== null);

    return ns.length === 0 ? null : ns.reduce((a, b) => a + b, 0) / ns.length;
  };

  const avgPerf = avg(rows.map((r) => r.perf));
  const avgA11y = avg(rows.map((r) => r.a11y));
  const worst = rows.filter((r) => r.perf !== null).sort((a, b) => (a.perf ?? 100) - (b.perf ?? 100))[0];
  const below90 = rows.filter((r) => (r.perf ?? 100) < 90).length;
  const pagesCount = new Set(rows.map((r) => r.page)).size;

  const trends = (options.history ?? []).map((h) => {
    const parsed = parseLighthouseReport(h.markdown);

    return {
      run: h.name,
      dPerf: avg(parsed.rows.filter((r) => r.mode === 'desktop').map((r) => r.perf)),
      mPerf: avg(parsed.rows.filter((r) => r.mode === 'mobile').map((r) => r.perf)),
      dSeo: avg(parsed.rows.filter((r) => r.mode === 'desktop').map((r) => r.seo)),
    };
  });

  const hasAverages = rows.length > 0;
  const hasBelow90 = rows.some((r) => (r.perf ?? 100) < 90 || (r.a11y ?? 100) < 90 || (r.bp ?? 100) < 90);

  const kpis: DashboardKpi[] = [
    {
      label: 'Average performance',
      ...(hasAverages
        ? { tab: 'overview', target: 'lighthouse-averages', targetLabel: 'Desktop and mobile averages' }
        : {}),
      value: avgPerf === null ? 'n/a' : String(Math.round(avgPerf)),
      tone: avgPerf === null ? 'neutral' : avgPerf >= 90 ? 'ok' : 'warn',
      sub: 'Desktop & mobile',
    },
    {
      label: 'Average accessibility',
      ...(hasAverages
        ? { tab: 'overview', target: 'lighthouse-averages', targetLabel: 'Desktop and mobile averages' }
        : {}),
      value: avgA11y === null ? 'n/a' : String(Math.round(avgA11y)),
      tone: avgA11y === null ? 'neutral' : avgA11y >= 90 ? 'ok' : 'warn',
    },
    {
      label: 'Audited pages',
      tab: 'matrix',
      target: 'lighthouse-matrix',
      targetLabel: 'Scores and Web Vitals by page',
      value: String(pagesCount),
      sub: `${String(rows.length)} total runs`,
    },
    {
      label: 'Performance below 90',
      ...(hasBelow90
        ? { tab: 'overview', target: 'lighthouse-below-90', targetLabel: 'Scores below 90' }
        : rows.length > 0
          ? { tab: 'matrix', target: 'lighthouse-matrix', targetLabel: 'Scores and Web Vitals by page' }
          : {}),
      value: avgPerf === null ? 'n/a' : String(below90),
      tone: avgPerf === null ? 'neutral' : below90 === 0 ? 'ok' : 'bad',
      sub: `${String(findings.length)} findings, ${String(images.length)} images`,
    },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'matrix', label: 'Pages', badge: String(rows.length) },
    { id: 'findings', label: 'Findings', badge: String(findings.length) },
    ...(images.length > 0 ? [{ id: 'images', label: 'Images', badge: String(images.length) }] : []),
    ...(trends.length >= 2 ? [{ id: 'trends', label: 'Trends', badge: String(trends.length) }] : []),
  ];

  return renderDashboardPage({
    family: 'lighthouse',
    title: 'Lighthouse',
    subtitle:
      worst === undefined
        ? 'Performance scores unavailable.'
        : `Lowest performance score, ${String(worst.perf)} on ${worst.mode} for ${worst.page.split('?')[0] ?? worst.page}${worst.page.includes('?') ? ' (filtered)' : ''}.`,
    ...runOf(options),
    tabs,
    kpis,
    data: { rows, findings, images, trends },
    extraStyle: LH_STYLE,
    clientFns: [mountLhOverview, mountLhMatrix, mountLhFindings, mountLhImagesAndTrends],
  });
}
