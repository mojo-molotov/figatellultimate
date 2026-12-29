/**
 * Dedicated mobile-first Example app Studio (`example/index.html`).
 *
 * Modular tabs: Overview (assertions by area + EN/FR locales), Artifacts (overlaid Raw, Gzip and Brotli bars + table),
 * Criteria (click-to-sort via `rt.sortableHead` + search + area filter), and Compare (side-by-side
 * comparison across all OS / Cache Components matrix runs), plus a live Matrix Run switcher with parity indicator.
 */
import { counted, type DashboardKpi, type DashboardRun, type DashRuntime, renderDashboardPage, runOf } from './kit.ts';
import { BROTLI_LABEL } from '../sizes.ts';

interface ArtifactRow {
  readonly artifact: string;
  readonly files: number;
  readonly rawKib: number;
  readonly gzipKib: number;
  readonly brotliKib: number;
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

const EXAMPLE_STYLE = `
.matrix-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:20px}
.gz-track{grid-column:1/-1;order:3;position:relative;height:14px;border-radius:var(--r-sm);background:var(--surface-alt);overflow:hidden}
.gz-raw{position:absolute;inset:0 auto 0 0;background:var(--border);border-radius:var(--r-sm)}
.gz-zip{position:absolute;inset:0 auto 0 0;background:var(--accent);border-radius:var(--r-sm)}
.gz-br{position:absolute;inset:0 auto 0 0;background:var(--ink-bar);border-radius:var(--r-sm)}
@media(min-width:760px){.gz-track{grid-column:auto;order:0}}
`;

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
            .replace(/^Example app:\s*/i, '')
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
    } else if (section.includes('generated artifacts') && cells.length === 5 && cells[0] !== 'Artifact') {
      current.artifacts.push({
        artifact: cells[0] ?? '',
        files: parseNum(cells[1] ?? ''),
        rawKib: parseNum(cells[2] ?? ''),
        gzipKib: parseNum(cells[3] ?? ''),
        brotliKib: parseNum(cells[4] ?? ''),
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

function mountExampleApp(rt: DashRuntime, raw: unknown): void {
  const brotli = rt.s(rt.f(raw, 'brotliLabel'));

  const runs = rt.arr(rt.f(raw, 'runs')).map((r) => ({
    label: rt.s(rt.f(r, 'label')),
    mountedUrls: rt.n(rt.f(r, 'mountedUrls')),
    staticRoutes: rt.n(rt.f(r, 'staticRoutes')),
    locales: rt
      .arr(rt.f(r, 'locales'))
      .map((x) => ({ locale: rt.s(rt.f(x, 'locale')), urls: rt.n(rt.f(x, 'urls')), blog: rt.n(rt.f(x, 'blog')) })),
    artifacts: rt.arr(rt.f(r, 'artifacts')).map((x) => ({
      artifact: rt.s(rt.f(x, 'artifact')),
      files: rt.n(rt.f(x, 'files')),
      rawKib: rt.n(rt.f(x, 'rawKib')),
      gzipKib: rt.n(rt.f(x, 'gzipKib')),
      brotliKib: rt.n(rt.f(x, 'brotliKib')),
    })),
    criteria: rt.arr(rt.f(r, 'criteria')).map((x) => ({
      area: rt.s(rt.f(x, 'area')),
      criterion: rt.s(rt.f(x, 'criterion')),
      checks: rt.n(rt.f(x, 'checks')),
      result: rt.s(rt.f(x, 'result')),
    })),
  }));

  if (runs.length === 0) return;

  let activeRun = 0;

  if (runs.length > 1) {
    const bar = rt.el('div', 'matrix-bar');
    const left = rt.el('div', 'controls');

    left.append(rt.el('span', 'kpi-label', 'Matrix run:'));
    runs.forEach((run, idx) => {
      const btn = rt.el('button', 'ctl-btn', run.label);

      btn.type = 'button';
      btn.dataset['runIdx'] = String(idx);
      btn.setAttribute('aria-pressed', String(idx === 0));
      btn.addEventListener('click', () => {
        activeRun = idx;

        for (const b of left.querySelectorAll<HTMLButtonElement>('[data-run-idx]'))
          b.setAttribute('aria-pressed', String(b.dataset['runIdx'] === String(idx)));

        renderRun();
      });
      left.append(btn);
    });

    const parityOk = rt.arr(rt.f(raw, 'differences')).length === 0;

    bar.append(left);

    if (parityOk) {
      bar.append(rt.el('span', 'chip chip-ok', `All ${String(runs.length)} runs match on reported metrics`));
    }

    document.querySelector('.tabs')?.before(bar);
  }

  const renderRun = (): void => {
    const run = runs[activeRun] ?? runs[0];

    if (run === undefined) return;

    const areas = new Map<string, { checks: number; passed: number; total: number }>();

    for (const c of run.criteria) {
      const prev = areas.get(c.area) ?? { checks: 0, passed: 0, total: 0 };

      areas.set(c.area, {
        checks: prev.checks + c.checks,
        passed: prev.passed + (/pass/i.test(c.result) ? 1 : 0),
        total: prev.total + 1,
      });
    }

    const kpis = document.querySelectorAll('.kpi .kpi-value');
    const passed = run.criteria.filter((c) => /pass/i.test(c.result)).length;
    const jsArt = run.artifacts.find((a) => /javascript/i.test(a.artifact));

    if (kpis[0] !== undefined) {
      kpis[0].textContent = run.criteria.length === 0 ? 'n/a' : `${String(passed)} / ${String(run.criteria.length)}`;
      kpis[0]
        .closest('.kpi')
        ?.setAttribute(
          'data-tone',
          run.criteria.length === 0 ? 'neutral' : passed === run.criteria.length ? 'ok' : 'bad',
        );
    }

    const routes = kpis[2]?.parentElement?.querySelector('.kpi-sub');
    const chunks = kpis[3]?.parentElement?.querySelector('.kpi-sub');

    if (routes) routes.textContent = `${run.staticRoutes.toLocaleString()} static routes`;

    if (chunks)
      chunks.textContent =
        jsArt === undefined
          ? 'No data'
          : `${jsArt.brotliKib.toFixed(1)} KiB in ${brotli}, ${String(jsArt.files)} chunks`;

    if (kpis[1] !== undefined) kpis[1].textContent = run.criteria.reduce((s, c) => s + c.checks, 0).toLocaleString();

    if (kpis[2] !== undefined) kpis[2].textContent = run.mountedUrls.toLocaleString();

    if (kpis[3] !== undefined) kpis[3].textContent = jsArt === undefined ? 'n/a' : `${jsArt.gzipKib.toFixed(1)} KiB`;

    const ov = document.getElementById('panel-overview');

    if (ov !== null) {
      ov.textContent = '';
      const grid = rt.el('div', 'grid-2');
      const aCard = rt.el('section', 'card');

      aCard.id = 'example-assertions';
      aCard.append(rt.el('h2', undefined, `Assertions by area (${run.label})`));
      const aList = rt.el('div', 'bar-list');
      const sortedA = [...areas.entries()].sort((a, b) => b[1].checks - a[1].checks);
      const maxC = Math.max(1, ...sortedA.map(([, v]) => v.checks));

      aList.style.marginTop = '16px';

      for (const [area, st] of sortedA)
        aList.append(
          rt.barRow(
            `${area} (${String(st.passed)}/${String(st.total)})`,
            (st.checks / maxC) * 100,
            st.checks.toLocaleString(),
            st.passed === st.total ? 'ok' : 'bad',
          ),
        );

      aCard.append(aList);

      const lCard = rt.el('section', 'card');

      lCard.id = 'example-locales';
      lCard.append(rt.el('h2', undefined, 'Mounted URLs by locale'));
      const lList = rt.el('div', 'bar-list');
      const maxU = Math.max(1, ...run.locales.map((l) => l.urls));

      lList.style.marginTop = '16px';

      for (const l of run.locales)
        lList.append(
          rt.barRow(
            l.locale.toUpperCase(),
            (l.urls / maxU) * 100,
            `${l.urls.toLocaleString()} URLs, ${l.blog.toLocaleString()} blog`,
            'accent',
          ),
        );

      lCard.append(lList);
      grid.append(aCard, lCard);
      ov.append(grid);
    }

    const art = document.getElementById('panel-artifacts');

    if (art !== null) {
      art.textContent = '';
      const card = rt.el('section', 'card');

      card.id = 'example-artifacts';
      card.append(
        rt.el('h2', undefined, 'Size of the generated files'),
        rt.el(
          'p',
          'card-note',
          `${brotli}: the quality Vercel uses for what it sends, where a script can weigh more than in Gzip.`,
        ),
        rt.legend([
          { color: 'var(--border)', label: 'Raw' },
          { color: 'var(--accent)', label: 'Gzip' },
          { color: 'var(--ink-bar)', label: brotli },
        ]),
      );
      const bars = rt.el('div', 'bar-list');
      const maxR = Math.max(1, ...run.artifacts.map((a) => a.rawKib));

      bars.style.margin = '16px 0 20px';

      for (const a of run.artifacts) {
        const row = rt.el('div', 'bar-row interactive');
        const track = rt.el('div', 'gz-track');
        const rawBar = rt.el('span', 'gz-raw');
        const zipBar = rt.el('span', 'gz-zip');
        const brBar = rt.el('span', 'gz-br');

        rawBar.style.width = `${Math.max(1.5, (a.rawKib / maxR) * 100).toFixed(1)}%`;
        zipBar.style.width = `${Math.max(a.gzipKib > 0 ? 1.5 : 0, (a.gzipKib / maxR) * 100).toFixed(1)}%`;
        brBar.style.width = `${Math.max(a.brotliKib > 0 ? 1.5 : 0, (a.brotliKib / maxR) * 100).toFixed(1)}%`;
        // The smaller of the two on top, or it would be hidden: Brotli can weigh more than Gzip.
        track.append(rawBar, ...(a.brotliKib > a.gzipKib ? [brBar, zipBar] : [zipBar, brBar]));
        row.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent)
            rt.tip(
              ev,
              `${a.artifact}\nRaw: ${a.rawKib.toFixed(1)} KiB\nGzip: ${a.gzipKib.toFixed(1)} KiB\n${brotli}: ${a.brotliKib.toFixed(1)} KiB`,
            );
        });
        row.addEventListener('mouseleave', rt.hideTip);
        row.append(
          rt.el('span', 'bar-label', a.artifact),
          track,
          rt.el('span', 'bar-val', `${a.rawKib.toFixed(1)} / ${a.gzipKib.toFixed(1)} / ${a.brotliKib.toFixed(1)} KiB`),
        );
        bars.append(row);
      }

      const wrap = rt.el('div', 'table-wrap');
      const table = rt.el('table');
      const thead = rt.el('thead');
      const hr = rt.el('tr');

      for (const h of ['Artifact', 'Files', 'Raw', 'Gzip', 'Gzip saves', brotli, 'Brotli saves'])
        hr.append(rt.el('th', h === 'Artifact' ? undefined : 'num', h));

      thead.append(hr);
      const tbody = rt.el('tbody');

      for (const a of run.artifacts) {
        const tr = rt.el('tr');

        const saved = (kib: number): HTMLElement => {
          const cell = rt.el('td', 'num');
          const share = a.rawKib > 0 ? ((1 - kib / a.rawKib) * 100).toFixed(1) : '0';

          cell.append(rt.el('span', 'chip chip-ok', `−${share}%`));

          return cell;
        };

        tr.append(
          rt.el('td', undefined, a.artifact),
          rt.el('td', 'num', a.files.toLocaleString()),
          rt.el('td', 'num', `${a.rawKib.toFixed(1)} KiB`),
          rt.el('td', 'num', `${a.gzipKib.toFixed(1)} KiB`),
          saved(a.gzipKib),
          rt.el('td', 'num', `${a.brotliKib.toFixed(1)} KiB`),
          saved(a.brotliKib),
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.append(table);
      card.append(bars, wrap);
      art.append(card);
    }

    const crit = document.getElementById('panel-criteria');

    if (crit !== null) {
      crit.textContent = '';
      const card = rt.el('section', 'card');

      card.id = 'example-criteria';
      const head = rt.el('div', 'card-head');
      const ctls = rt.el('div', 'controls');
      const search = rt.search('Search criteria');
      const areaSel = rt.el('select', 'select-input');

      const allO = rt.el('option', undefined, 'All areas');

      allO.value = '';
      areaSel.append(allO);

      for (const area of [...areas.keys()].sort()) {
        const o = rt.el('option', undefined, area);

        o.value = area;
        areaSel.append(o);
      }

      ctls.append(search, rt.labeled(areaSel, 'Filter criteria by area'));
      head.append(rt.el('h2', undefined, 'Acceptance criteria'), ctls);
      const wrap = rt.el('div', 'table-wrap');
      let sortCol = 'checks';
      let sortAsc = false;

      const cols = [
        { label: 'Area', key: 'area' },
        { label: 'Criterion', key: 'criterion' },
        { label: 'Checks', key: 'checks', num: true },
        { label: 'Result' },
      ] as const;

      const table = rt.el('table');
      const tbody = rt.el('tbody');

      const drawT = (): void => {
        const q = search.value.trim().toLowerCase();

        const list = run.criteria
          .filter((c) => areaSel.value === '' || c.area === areaSel.value)
          .filter((c) => `${c.area} ${c.criterion}`.toLowerCase().includes(q));

        list.sort((a, b) => {
          const cmp =
            sortCol === 'checks'
              ? a.checks - b.checks
              : sortCol === 'area'
                ? a.area.localeCompare(b.area)
                : a.criterion.localeCompare(b.criterion);

          return sortAsc ? cmp : -cmp;
        });
        tbody.textContent = '';

        for (const c of list) {
          const tr = rt.el('tr');
          const tdR = rt.el('td');

          tdR.append(rt.el('span', `chip ${/pass/i.test(c.result) ? 'chip-ok' : 'chip-bad'}`, c.result));
          tr.append(
            rt.el('td', 'mono', c.area),
            rt.el('td', undefined, c.criterion),
            rt.el('td', 'num', c.checks.toLocaleString()),
            tdR,
          );
          tbody.append(tr);
        }
      };

      const thead = rt.sortableHead(cols, { key: sortCol, asc: sortAsc }, (key, asc) => {
        sortCol = key;
        sortAsc = asc;
        drawT();
      });

      table.append(thead, tbody);
      wrap.append(table);

      search.addEventListener('input', drawT);
      areaSel.addEventListener('change', drawT);
      drawT();
      card.append(head, wrap);
      crit.append(card);
    }
  };

  renderRun();
}

function mountExampleDiff(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-diff');

  if (panel === null) return;

  const brotli = rt.s(rt.f(raw, 'brotliLabel'));

  const runs = rt.arr(rt.f(raw, 'runs')).map((r) => ({
    label: rt.s(rt.f(r, 'label')),
    mountedUrls: rt.n(rt.f(r, 'mountedUrls')),
    staticRoutes: rt.n(rt.f(r, 'staticRoutes')),
    artifacts: rt.arr(rt.f(r, 'artifacts')).map((x) => ({
      artifact: rt.s(rt.f(x, 'artifact')),
      gzipKib: rt.n(rt.f(x, 'gzipKib')),
      brotliKib: rt.n(rt.f(x, 'brotliKib')),
    })),
    criteria: rt
      .arr(rt.f(r, 'criteria'))
      .map((x) => ({ checks: rt.n(rt.f(x, 'checks')), result: rt.s(rt.f(x, 'result')) })),
  }));

  const card = rt.el('section', 'card');

  card.append(rt.el('h2', undefined, 'All runs'));
  const wrap = rt.el('div', 'table-wrap');

  wrap.style.marginTop = '16px';
  const table = rt.el('table');
  const thead = rt.el('thead');
  const hr = rt.el('tr');

  for (const h of [
    'Matrix run',
    'Criteria',
    'Assertions',
    'Mounted URLs',
    'Static routes',
    `Client JS (Gzip / ${brotli})`,
    `HTML (Gzip / ${brotli})`,
  ])
    hr.append(rt.el('th', h === 'Matrix run' ? undefined : 'num', h));

  thead.append(hr);
  const tbody = rt.el('tbody');

  for (const r of runs) {
    const passed = r.criteria.filter((c) => /pass/i.test(c.result)).length;
    const checks = r.criteria.reduce((s, c) => s + c.checks, 0);
    const js = r.artifacts.find((a) => /javascript/i.test(a.artifact));
    const html = r.artifacts.find((a) => /html/i.test(a.artifact));
    const tr = rt.el('tr');

    tr.append(
      rt.el('td', 'mono', r.label),
      rt.el('td', 'num', `${String(passed)} / ${String(r.criteria.length)}`),
      rt.el('td', 'num', checks.toLocaleString()),
      rt.el('td', 'num', r.mountedUrls.toLocaleString()),
      rt.el('td', 'num', r.staticRoutes.toLocaleString()),
      rt.el('td', 'num', js === undefined ? 'n/a' : `${js.gzipKib.toFixed(1)} / ${js.brotliKib.toFixed(1)} KiB`),
      rt.el('td', 'num', html === undefined ? 'n/a' : `${html.gzipKib.toFixed(1)} / ${html.brotliKib.toFixed(1)} KiB`),
    );
    tbody.append(tr);
  }

  table.append(thead, tbody);
  wrap.append(table);
  card.append(wrap);
  const differences = rt.arr(rt.f(raw, 'differences'));

  if (differences.length > 0) {
    const diff = rt.el('table');
    const labels = rt.el('tr');
    const container = rt.el('div', 'table-wrap');

    labels.append(rt.el('th', undefined, 'Changed metric'));

    for (const r of runs) labels.append(rt.el('th', undefined, r.label));

    diff.append(labels);

    for (const d of differences) {
      const row = rt.el('tr');

      row.append(rt.el('td', undefined, rt.s(rt.f(d, 'name'))));

      for (const value of rt.arr(rt.f(d, 'values'))) row.append(rt.el('td', 'mono', rt.s(value, 'n/a')));

      diff.append(row);
    }

    container.append(diff);
    card.append(rt.el('h3', undefined, 'Differences between runs'), container);
  }

  panel.append(card);
}

function matrixDifferences(runs: readonly ExampleRun[]) {
  const columns = runs.map((r) => {
    const fields = new Map<string, string>([
      ['Mounted URLs', String(r.mountedUrls)],
      ['Static routes', String(r.staticRoutes)],
    ]);

    for (const c of r.criteria) fields.set(`${c.area} / ${c.criterion}`, `${c.result}, ${counted(c.checks, 'check')}`);

    for (const a of r.artifacts) {
      fields.set(`Artifact / ${a.artifact} / files`, String(a.files));
      fields.set(`Artifact / ${a.artifact} / raw`, `${a.rawKib.toFixed(1)} KiB`);
      fields.set(`Artifact / ${a.artifact} / gzip`, `${a.gzipKib.toFixed(1)} KiB`);
      fields.set(`Artifact / ${a.artifact} / Brotli`, `${a.brotliKib.toFixed(1)} KiB`);
    }

    return fields;
  });

  return [...new Set(columns.flatMap((column) => [...column.keys()]))]
    .map((name) => ({
      name,
      values: columns.map((column) => column.get(name) ?? 'n/a'),
    }))
    .filter((row) => new Set(row.values).size > 1);
}

/** Renders the interactive Example app Studio HTML from concatenated matrix Markdown. */
export function renderExampleDashboard(markdown: string, options: DashboardRun = {}): string | undefined {
  const runs = parseExampleRuns(markdown);
  const first = runs[0];

  if (first === undefined) return undefined;

  const totalChecks = first.criteria.reduce((sum, c) => sum + c.checks, 0);
  const differences = matrixDifferences(runs);
  const failed = runs.filter((r) => r.criteria.some((c) => !/pass/i.test(c.result))).length;

  const summary =
    failed > 0
      ? `Acceptance checks did not pass in ${String(failed)} of ${String(runs.length)} runs.`
      : runs.some((r) => r.criteria.length === 0)
        ? 'Acceptance results are missing for at least one run.'
        : differences.length === 0
          ? 'All reported acceptance checks pass.'
          : differences.every((row) => row.name.startsWith('Artifact /'))
            ? 'Acceptance checks and route counts match. Only generated artifacts differ.'
            : 'All reported checks pass. Compare the differences in routes, checks and artifacts.';

  const passed = first.criteria.filter((c) => /pass/i.test(c.result)).length;
  const jsArtifact = first.artifacts.find((a) => /javascript/i.test(a.artifact));

  const kpis: DashboardKpi[] = [
    {
      label: 'Criteria passing',
      tab: 'criteria',
      target: 'example-criteria',
      targetLabel: 'Acceptance criteria',
      value: `${String(passed)} / ${String(first.criteria.length)}`,
      tone: passed === first.criteria.length ? 'ok' : 'bad',
    },
    {
      label: 'Assertions',
      tab: 'overview',
      target: 'example-assertions',
      targetLabel: 'Assertions by area',
      value: totalChecks.toLocaleString(),
    },
    {
      label: 'Mounted URLs',
      tab: 'overview',
      target: 'example-locales',
      targetLabel: 'Mounted URLs by locale',
      value: first.mountedUrls.toLocaleString(),
      sub: `${first.staticRoutes.toLocaleString()} static routes`,
    },
    ...(jsArtifact === undefined
      ? []
      : [
          {
            label: 'Client JS (Gzip)',
            tab: 'artifacts',
            target: 'example-artifacts',
            targetLabel: 'Size of the generated files',
            value: `${jsArtifact.gzipKib.toFixed(1)} KiB`,
            sub: `${jsArtifact.brotliKib.toFixed(1)} KiB in ${BROTLI_LABEL}, ${String(jsArtifact.files)} chunks`,
          },
        ]),
  ];

  return renderDashboardPage({
    family: 'example',
    title: 'Example app',
    subtitle: summary,
    ...runOf(options),
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'artifacts', label: 'Artifacts', badge: String(first.artifacts.length) },
      { id: 'criteria', label: 'Criteria', badge: String(first.criteria.length) },
      ...(runs.length > 1 ? [{ id: 'diff', label: 'Compare', badge: String(runs.length) }] : []),
    ],
    kpis,
    data: { brotliLabel: BROTLI_LABEL, runs, differences },
    extraStyle: EXAMPLE_STYLE,
    clientFns: [mountExampleApp, mountExampleDiff],
  });
}
