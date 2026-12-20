/**
 * Dedicated interactive Example App Acceptance Dashboard (`example/dashboard/index.html`).
 *
 * Parses the Markdown acceptance report (locales, rendering stats, raw vs gzip artifacts, and static acceptance
 * criteria) into interactive area breakdowns, compression bars, and a searchable criteria explorer.
 */
import { renderDashboardPage, type DashboardKpi } from './kit.ts';

interface ArtifactRow {
  readonly artifact: string;
  readonly files: number;
  readonly rawKib: number;
  readonly gzipKib: number;
}

interface CriterionRow {
  readonly area: string;
  readonly criterion: string;
  readonly checks: number;
  readonly result: string;
}

interface LocaleRow {
  readonly locale: string;
  readonly urls: number;
  readonly blog: number;
}

const parseNum = (raw: string): number => {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const n = Number(cleaned);

  return Number.isFinite(n) ? n : 0;
};

/** Parses the Example app Markdown report into structured dashboard data. */
function parseExampleReport(markdown: string): {
  readonly runLabel: string;
  readonly locales: readonly LocaleRow[];
  readonly artifacts: readonly ArtifactRow[];
  readonly criteria: readonly CriterionRow[];
  readonly mountedUrls: number;
  readonly staticRoutes: number;
  readonly runs: number;
} {
  const locales: LocaleRow[] = [];
  const artifacts: ArtifactRow[] = [];
  const criteria: CriterionRow[] = [];
  let mountedUrls = 0;
  let staticRoutes = 0;
  let section = '';
  let runIndex = 0;
  let runLabel = '';

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (line.startsWith('# ')) {
      runIndex += 1;

      if (runIndex === 1) runLabel = line.slice(2).trim();

      section = '';
      continue;
    }

    // Read the first matrix report so concatenated OS/mode runs do not duplicate locales, artifacts, or criteria.
    if (runIndex > 1) continue;

    if (line.startsWith('## ')) {
      section = line.slice(3).toLowerCase();
      continue;
    }

    if (!line.startsWith('|')) continue;

    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());

    if (cells.length === 0 || cells.every((c) => /^:?-+:?$/.test(c))) continue;

    if (section.includes('content and rendering')) {
      if (cells.length === 3 && cells[0] !== 'Locale') {
        locales.push({ locale: cells[0] ?? '', urls: parseNum(cells[1] ?? ''), blog: parseNum(cells[2] ?? '') });
      } else if (cells.length === 2) {
        if ((cells[0] ?? '') === 'Mounted URLs') mountedUrls = parseNum(cells[1] ?? '');

        if ((cells[0] ?? '') === 'Fully static routes') staticRoutes = parseNum(cells[1] ?? '');
      }
    } else if (section.includes('generated artifacts') && cells.length === 4 && cells[0] !== 'Artifact') {
      artifacts.push({
        artifact: cells[0] ?? '',
        files: parseNum(cells[1] ?? ''),
        rawKib: parseNum(cells[2] ?? ''),
        gzipKib: parseNum(cells[3] ?? ''),
      });
    } else if (section.includes('acceptance') && cells.length === 4 && cells[0] !== 'Area') {
      criteria.push({
        area: cells[0] ?? '',
        criterion: cells[1] ?? '',
        checks: parseNum(cells[2] ?? ''),
        result: cells[3] ?? '',
      });
    }
  }

  return { runLabel, locales, artifacts, criteria, mountedUrls, staticRoutes, runs: Math.max(1, runIndex) };
}

function renderExampleApp(): void {
  const dataEl = document.getElementById('dash-data');

  if (dataEl === null) return;

  const raw: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gn = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const locales = gl(gf(raw, 'locales')).map((x) => ({
    locale: gs(gf(x, 'locale')),
    urls: gn(gf(x, 'urls')),
    blog: gn(gf(x, 'blog')),
  }));

  const artifacts = gl(gf(raw, 'artifacts')).map((x) => ({
    artifact: gs(gf(x, 'artifact')),
    files: gn(gf(x, 'files')),
    rawKib: gn(gf(x, 'rawKib')),
    gzipKib: gn(gf(x, 'gzipKib')),
  }));

  const criteria = gl(gf(raw, 'criteria')).map((x) => ({
    area: gs(gf(x, 'area')),
    criterion: gs(gf(x, 'criterion')),
    checks: gn(gf(x, 'checks')),
    result: gs(gf(x, 'result')),
  }));

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const areaCounts = new Map<string, { checks: number; passed: number; total: number }>();

  for (const c of criteria) {
    const prev = areaCounts.get(c.area) ?? { checks: 0, passed: 0, total: 0 };

    areaCounts.set(c.area, {
      checks: prev.checks + c.checks,
      passed: prev.passed + (/pass/i.test(c.result) ? 1 : 0),
      total: prev.total + 1,
    });
  }

  const overview = document.getElementById('panel-overview');

  if (overview !== null) {
    const grid = el('div', 'grid-2');
    const areaCard = el('section', 'card');

    areaCard.append(el('h2', undefined, 'Assertions by Area'));
    const areaList = el('div', 'bar-list');
    const sortedAreas = [...areaCounts.entries()].sort((a, b) => b[1].checks - a[1].checks);
    const maxChecks = Math.max(1, ...sortedAreas.map(([, v]) => v.checks));

    areaList.style.marginTop = '.85rem';

    for (const [area, stat] of sortedAreas) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const fill = el('span', `bar-fill ${stat.passed === stat.total ? 'ok' : 'bad'}`);

      fill.style.width = `${Math.max(2, (stat.checks / maxChecks) * 100).toFixed(1)}%`;
      track.append(fill);
      row.append(
        el('span', 'bar-label', `${area} (${String(stat.passed)}/${String(stat.total)})`),
        track,
        el('span', 'bar-val', stat.checks.toLocaleString()),
      );
      areaList.append(row);
    }

    areaCard.append(areaList);

    const locCard = el('section', 'card');

    locCard.append(el('h2', undefined, 'Mounted URLs by Locale'));
    const locList = el('div', 'bar-list');
    const maxUrl = Math.max(1, ...locales.map((l) => l.urls));

    locList.style.marginTop = '.85rem';

    for (const loc of locales) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const fill = el('span', 'bar-fill');

      fill.style.width = `${Math.max(2, (loc.urls / maxUrl) * 100).toFixed(1)}%`;
      track.append(fill);
      row.append(
        el('span', 'bar-label', loc.locale.toUpperCase()),
        track,
        el('span', 'bar-val', `${loc.urls.toLocaleString()} URLs · ${loc.blog.toLocaleString()} blog`),
      );
      locList.append(row);
    }

    locCard.append(locList);
    grid.append(areaCard, locCard);
    overview.append(grid);
  }

  const artPanel = document.getElementById('panel-artifacts');

  if (artPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Generated Artifacts (Raw vs Gzip)'));
    const wrap = el('div', 'table-wrap');

    wrap.style.marginTop = '.85rem';
    const table = el('table');
    const thead = el('thead');
    const hrow = el('tr');

    for (const h of ['Artifact', 'Files', 'Raw', 'Gzip', 'Saved'])
      hrow.append(el('th', h === 'Artifact' ? undefined : 'num', h));

    thead.append(hrow);
    const tbody = el('tbody');

    for (const a of artifacts) {
      const saved = a.rawKib > 0 ? ((1 - a.gzipKib / a.rawKib) * 100).toFixed(0) : '0';
      const tr = el('tr');
      const tdSaved = el('td', 'num');

      tdSaved.append(el('span', 'chip chip-ok', `−${saved}%`));
      tr.append(
        el('td', undefined, a.artifact),
        el('td', 'num', a.files.toLocaleString()),
        el('td', 'num', `${a.rawKib.toFixed(1)} KiB`),
        el('td', 'num', `${a.gzipKib.toFixed(1)} KiB`),
        tdSaved,
      );
      tbody.append(tr);
    }

    table.append(thead, tbody);
    wrap.append(table);
    card.append(wrap);
    artPanel.append(card);
  }

  const critPanel = document.getElementById('panel-criteria');

  if (critPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const controls = el('div', 'controls');
    const search = el('input', 'search-input');
    const areaSel = el('select', 'select-input');

    search.type = 'search';
    search.placeholder = 'Search criteria...';
    const allOpt = el('option', undefined, 'All areas');

    allOpt.value = '';
    areaSel.append(allOpt);

    for (const area of [...areaCounts.keys()].sort()) {
      const opt = el('option', undefined, area);

      opt.value = area;
      areaSel.append(opt);
    }

    controls.append(search, areaSel);
    head.append(el('h2', undefined, 'Acceptance Criteria Explorer'), controls);
    const wrap = el('div', 'table-wrap');

    const draw = (): void => {
      const q = search.value.trim().toLowerCase();

      const filtered = criteria
        .filter((c) => areaSel.value === '' || c.area === areaSel.value)
        .filter((c) => `${c.area} ${c.criterion}`.toLowerCase().includes(q))
        .sort((a, b) => b.checks - a.checks);

      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      for (const h of ['Area', 'Criterion', 'Checks', 'Result'])
        hrow.append(el('th', h === 'Checks' ? 'num' : undefined, h));

      thead.append(hrow);
      const tbody = el('tbody');

      for (const c of filtered) {
        const tr = el('tr');
        const tdRes = el('td');

        tdRes.append(el('span', `chip ${/pass/i.test(c.result) ? 'chip-ok' : 'chip-bad'}`, c.result));
        tr.append(
          el('td', 'mono', c.area),
          el('td', undefined, c.criterion),
          el('td', 'num', c.checks.toLocaleString()),
          tdRes,
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.textContent = '';
      wrap.append(table);
    };

    search.addEventListener('input', draw);
    areaSel.addEventListener('change', draw);
    draw();
    card.append(head, wrap);
    critPanel.append(card);
  }
}

/** Renders the interactive Example App Acceptance Dashboard HTML from report Markdown. */
export function renderExampleDashboard(markdown: string): string {
  const parsed = parseExampleReport(markdown);
  const totalChecks = parsed.criteria.reduce((sum, c) => sum + c.checks, 0);
  const passed = parsed.criteria.filter((c) => /pass/i.test(c.result)).length;
  const jsArtifact = parsed.artifacts.find((a) => /javascript/i.test(a.artifact));

  const kpis: DashboardKpi[] = [
    {
      label: 'Criteria passing',
      value: `${String(passed)} / ${String(parsed.criteria.length)}`,
      tone: passed === parsed.criteria.length ? 'ok' : 'bad',
    },
    { label: 'Total assertions', value: totalChecks.toLocaleString(), tone: 'accent' },
    {
      label: 'Mounted URLs',
      value: parsed.mountedUrls.toLocaleString(),
      sub: `${parsed.staticRoutes.toLocaleString()} static routes`,
    },
    ...(jsArtifact === undefined
      ? []
      : [
          {
            label: 'Client JS (gzip)',
            value: `${jsArtifact.gzipKib.toFixed(1)} KiB`,
            sub: `${String(jsArtifact.files)} chunks`,
          },
        ]),
  ];

  return renderDashboardPage({
    family: 'example',
    title: 'Example App Acceptance',
    subtitle:
      parsed.runs > 1
        ? `Showing ${parsed.runLabel} (${String(parsed.runs)} matrix runs in report). Assertions by area, raw vs gzip artifacts, and acceptance criteria.`
        : 'Interactive breakdown of assertions by area, raw vs gzip artifact sizes, locales, and all acceptance criteria.',
    badge: 'Acceptance studio',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'artifacts', label: 'Artifacts', badge: String(parsed.artifacts.length) },
      { id: 'criteria', label: 'Criteria Explorer', badge: String(parsed.criteria.length) },
    ],
    kpis,
    data: parsed,
    initScript: `(${renderExampleApp.toString()})();`,
  });
}
