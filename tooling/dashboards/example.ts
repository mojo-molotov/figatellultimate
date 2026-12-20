/**
 * Dedicated interactive Example App Acceptance Studio (`example/index.html`).
 *
 * Parses every concatenated matrix run (`# Example app — Linux`, `Linux, Cache Components`, `Windows`, ...) with a
 * live run switcher that updates KPIs, area assertions, EN/FR locale bars, paired Raw vs Gzip artifact bars, and a
 * searchable/sortable acceptance criteria explorer.
 */
import { renderDashboardPage, type DashboardKpi, type PreviousRunLink } from './kit.ts';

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

interface ExampleRun {
  readonly label: string;
  readonly locales: readonly LocaleRow[];
  readonly artifacts: readonly ArtifactRow[];
  readonly criteria: readonly CriterionRow[];
  readonly mountedUrls: number;
  readonly staticRoutes: number;
}

const parseNum = (raw: string): number => {
  const n = Number(raw.replace(/[^\d.]/g, ''));

  return Number.isFinite(n) ? n : 0;
};

function parseExampleRuns(markdown: string): readonly ExampleRun[] {
  const runs: {
    label: string;
    locales: LocaleRow[];
    artifacts: ArtifactRow[];
    criteria: CriterionRow[];
    mountedUrls: number;
    staticRoutes: number;
  }[] = [];

  let current: (typeof runs)[number] | undefined;
  let section = '';

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (line.startsWith('# ')) {
      current = {
        label:
          line
            .slice(2)
            .replace(/^Example app\s*[—–-]\s*/i, '')
            .trim() || line.slice(2).trim(),
        locales: [],
        artifacts: [],
        criteria: [],
        mountedUrls: 0,
        staticRoutes: 0,
      };
      runs.push(current);
      section = '';
      continue;
    }

    if (current === undefined) continue;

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
        current.locales.push({
          locale: cells[0] ?? '',
          urls: parseNum(cells[1] ?? ''),
          blog: parseNum(cells[2] ?? ''),
        });
      } else if (cells.length === 2) {
        if ((cells[0] ?? '') === 'Mounted URLs') current.mountedUrls = parseNum(cells[1] ?? '');

        if ((cells[0] ?? '') === 'Fully static routes') current.staticRoutes = parseNum(cells[1] ?? '');
      }
    } else if (section.includes('generated artifacts') && cells.length === 4 && cells[0] !== 'Artifact') {
      current.artifacts.push({
        artifact: cells[0] ?? '',
        files: parseNum(cells[1] ?? ''),
        rawKib: parseNum(cells[2] ?? ''),
        gzipKib: parseNum(cells[3] ?? ''),
      });
    } else if (section.includes('acceptance') && cells.length === 4 && cells[0] !== 'Area') {
      current.criteria.push({
        area: cells[0] ?? '',
        criterion: cells[1] ?? '',
        checks: parseNum(cells[2] ?? ''),
        result: cells[3] ?? '',
      });
    }
  }

  return runs.filter((r) => r.criteria.length > 0 || r.artifacts.length > 0 || r.locales.length > 0);
}

function renderExampleApp(): void {
  const dataEl = document.getElementById('dash-data');

  if (dataEl === null) return;

  const raw: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gn = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const runs = gl(gf(raw, 'runs')).map((r) => ({
    label: gs(gf(r, 'label')),
    mountedUrls: gn(gf(r, 'mountedUrls')),
    staticRoutes: gn(gf(r, 'staticRoutes')),
    locales: gl(gf(r, 'locales')).map((x) => ({
      locale: gs(gf(x, 'locale')),
      urls: gn(gf(x, 'urls')),
      blog: gn(gf(x, 'blog')),
    })),
    artifacts: gl(gf(r, 'artifacts')).map((x) => ({
      artifact: gs(gf(x, 'artifact')),
      files: gn(gf(x, 'files')),
      rawKib: gn(gf(x, 'rawKib')),
      gzipKib: gn(gf(x, 'gzipKib')),
    })),
    criteria: gl(gf(r, 'criteria')).map((x) => ({
      area: gs(gf(x, 'area')),
      criterion: gs(gf(x, 'criterion')),
      checks: gn(gf(x, 'checks')),
      result: gs(gf(x, 'result')),
    })),
  }));

  if (runs.length === 0) return;

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  let activeRunIdx = 0;

  // Insert matrix run switcher above tabs when multiple OS/mode runs exist.
  const main = document.getElementById('dash-main');

  if (runs.length > 1 && main !== null && main.parentNode !== null) {
    const bar = el('div', 'controls');

    bar.style.marginBottom = '.95rem';
    bar.append(el('span', 'kpi-label', 'Matrix run:'));
    runs.forEach((run, idx) => {
      const btn = el('button', 'ctl-btn', run.label);

      btn.type = 'button';
      btn.dataset['runIdx'] = String(idx);
      btn.setAttribute('aria-pressed', String(idx === 0));
      btn.addEventListener('click', () => {
        activeRunIdx = idx;

        for (const other of bar.querySelectorAll<HTMLButtonElement>('[data-run-idx]'))
          other.setAttribute('aria-pressed', String(other.dataset['runIdx'] === String(idx)));

        renderAll();
      });
      bar.append(btn);
    });
    const tabsEl = document.querySelector('.tabs');

    if (tabsEl !== null) tabsEl.before(bar);
  }

  const renderAll = (): void => {
    const run = runs[activeRunIdx] ?? runs[0];

    if (run === undefined) return;

    const areaCounts = new Map<string, { checks: number; passed: number; total: number }>();

    for (const c of run.criteria) {
      const prev = areaCounts.get(c.area) ?? { checks: 0, passed: 0, total: 0 };

      areaCounts.set(c.area, {
        checks: prev.checks + c.checks,
        passed: prev.passed + (/pass/i.test(c.result) ? 1 : 0),
        total: prev.total + 1,
      });
    }

    // Update hero KPI values live when switching matrix run.
    const kpiValues = document.querySelectorAll('.kpi .kpi-value');
    const totalChecks = run.criteria.reduce((s, c) => s + c.checks, 0);
    const passedCount = run.criteria.filter((c) => /pass/i.test(c.result)).length;
    const jsArt = run.artifacts.find((a) => /javascript/i.test(a.artifact));

    if (kpiValues[0] !== undefined)
      kpiValues[0].textContent = `${String(passedCount)} / ${String(run.criteria.length)}`;

    if (kpiValues[1] !== undefined) kpiValues[1].textContent = totalChecks.toLocaleString();

    if (kpiValues[2] !== undefined) kpiValues[2].textContent = run.mountedUrls.toLocaleString();

    if (kpiValues[3] !== undefined && jsArt !== undefined) kpiValues[3].textContent = `${jsArt.gzipKib.toFixed(1)} KiB`;

    // OVERVIEW
    const overview = document.getElementById('panel-overview');

    if (overview !== null) {
      overview.textContent = '';
      const grid = el('div', 'grid-2');
      const areaCard = el('section', 'card');

      areaCard.append(el('h2', undefined, `Assertions by Area (${run.label})`));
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
      const maxUrl = Math.max(1, ...run.locales.map((l) => l.urls));

      locList.style.marginTop = '.85rem';

      for (const loc of run.locales) {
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

    // ARTIFACTS
    const artPanel = document.getElementById('panel-artifacts');

    if (artPanel !== null) {
      artPanel.textContent = '';
      const card = el('section', 'card');

      card.append(el('h2', undefined, 'Generated Artifacts (Raw vs Gzip)'));
      const bars = el('div', 'bar-list');
      const maxRaw = Math.max(1, ...run.artifacts.map((a) => a.rawKib));

      bars.style.margin = '.85rem 0 1.2rem';

      for (const a of run.artifacts) {
        const row = el('div', 'bar-row');
        const track = el('span', 'bar-track');
        const fill = el('span', 'bar-fill ok');

        fill.style.width = `${Math.max(2, (a.gzipKib / maxRaw) * 100).toFixed(1)}%`;
        track.style.background = 'var(--accent-soft)';
        const rawFill = el('span', 'bar-fill');

        rawFill.style.width = `${Math.max(2, (a.rawKib / maxRaw) * 100).toFixed(1)}%`;
        rawFill.style.opacity = '0.28';
        fill.style.position = 'absolute';
        fill.style.inset = '0 auto 0 0';
        track.append(rawFill, fill);
        const saved = a.rawKib > 0 ? ((1 - a.gzipKib / a.rawKib) * 100).toFixed(0) : '0';

        row.append(
          el('span', 'bar-label', a.artifact),
          track,
          el('span', 'bar-val', `${a.gzipKib.toFixed(1)} / ${a.rawKib.toFixed(1)} KiB (−${saved}%)`),
        );
        bars.append(row);
      }

      const wrap = el('div', 'table-wrap');
      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      for (const h of ['Artifact', 'Files', 'Raw', 'Gzip', 'Saved'])
        hrow.append(el('th', h === 'Artifact' ? undefined : 'num', h));

      thead.append(hrow);
      const tbody = el('tbody');

      for (const a of run.artifacts) {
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
      card.append(bars, wrap);
      artPanel.append(card);
    }

    // CRITERIA EXPLORER
    const critPanel = document.getElementById('panel-criteria');

    if (critPanel !== null) {
      critPanel.textContent = '';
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

      const drawTable = (): void => {
        const q = search.value.trim().toLowerCase();

        const filtered = run.criteria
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

      search.addEventListener('input', drawTable);
      areaSel.addEventListener('change', drawTable);
      drawTable();
      card.append(head, wrap);
      critPanel.append(card);
    }
  };

  renderAll();
}

/** Renders the interactive Example App Acceptance Studio HTML from concatenated matrix Markdown. */
export function renderExampleDashboard(
  markdown: string,
  options: { readonly run?: string | undefined; readonly previousRuns?: readonly PreviousRunLink[] | undefined } = {},
): string | undefined {
  const runs = parseExampleRuns(markdown);
  const first = runs[0];

  if (first === undefined) return undefined;

  const totalChecks = first.criteria.reduce((sum, c) => sum + c.checks, 0);
  const passed = first.criteria.filter((c) => /pass/i.test(c.result)).length;
  const jsArtifact = first.artifacts.find((a) => /javascript/i.test(a.artifact));

  const kpis: DashboardKpi[] = [
    {
      label: 'Criteria passing',
      value: `${String(passed)} / ${String(first.criteria.length)}`,
      tone: passed === first.criteria.length ? 'ok' : 'bad',
    },
    { label: 'Total assertions', value: totalChecks.toLocaleString(), tone: 'accent' },
    {
      label: 'Mounted URLs',
      value: first.mountedUrls.toLocaleString(),
      sub: `${first.staticRoutes.toLocaleString()} static routes`,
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
    subtitle: `Switch across ${String(runs.length)} matrix run(s) to inspect assertions by area, raw vs gzip artifact sizes, and all acceptance criteria.`,
    badge: 'Acceptance studio',
    run: options.run,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'artifacts', label: 'Artifacts', badge: String(first.artifacts.length) },
      { id: 'criteria', label: 'Criteria Explorer', badge: String(first.criteria.length) },
    ],
    kpis,
    data: { runs },
    links: [{ label: 'Markdown report', href: 'markdown.html' }],
    previousRuns: options.previousRuns,
    initScript: `(${renderExampleApp.toString()})();`,
  });
}
