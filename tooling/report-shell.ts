/**
 * Visual shell polish and interactive views for custom Markdown report pages (`renderMarkdownPage`).
 *
 * The raw root reports index (`renderIndex`) never imports or renders this module so its bare directory-listing
 * presentation stays unchanged.
 *
 * Enhancements applied progressively in the browser:
 *     - Sticky section jump bar (`nav.report-toc`) when a report has 3+ `<h2>` sections.
 *     - Hero KPI card grid for leading `<ul>` lists of `**Label**: value` bullets.
 *     - Proportional inline bars behind numeric duration, memory, and percentage table cells.
 *     - Interactive horizontal bar chart with a `Chart | Table | Both` view switch for `Step` + `Mean`/`Median` tables
 *       (benchmarks and load reports).
 */

/** Visual shell CSS layered onto custom Markdown report pages only (never the root index). */
export const REPORT_SHELL_STYLE = `main>h1{padding-bottom:.75rem;border-bottom:1px solid var(--border-soft)}h2{display:flex;align-items:center;gap:.6rem}h2::before{content:'';width:.28rem;height:1.05em;border-radius:999px;background:var(--action-primary);flex:none}tbody tr:nth-child(even){background:color-mix(in srgb,var(--surface-alt) 42%,transparent)}tbody tr:hover{background:var(--surface-alt)}.report-toc{position:sticky;top:.5rem;z-index:5;display:flex;gap:.4rem;overflow-x:auto;padding:.5rem .6rem;margin:0 0 1.5rem;border:1px solid var(--border-soft);border-radius:12px;background:color-mix(in srgb,var(--surface) 90%,transparent);backdrop-filter:blur(8px)}.report-toc a{flex:none;padding:.28rem .7rem;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-alt);color:var(--muted);font-size:.78rem;font-weight:600;white-space:nowrap}.report-toc a:hover,.report-toc a.is-active{border-color:var(--link);color:var(--fg);text-decoration:none}.report-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));gap:.75rem;padding:0;border:0;background:transparent;list-style:none}.report-kpis>li{margin:0;padding:.85rem 1rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--surface);display:flex;flex-direction:column;gap:.2rem}.kpi-label{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.kpi-value{font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:1.05rem;font-weight:700;overflow-wrap:anywhere}td.report-bar-cell{background-image:linear-gradient(to right,color-mix(in srgb,var(--link) 14%,transparent) var(--bar-pct,0%),transparent var(--bar-pct,0%))}`;

/** Benchmark chart, view-switcher, and delta-pill CSS loaded only on pages containing measurement tables. */
export const REPORT_CHART_STYLE = `.report-view-switch{display:inline-flex;gap:.2rem;padding:.2rem;margin:.75rem 0 .65rem;border:1px solid var(--border-soft);border-radius:999px;background:var(--surface-alt)}.report-view-switch button{font:inherit;font-size:.78rem;font-weight:600;padding:.22rem .75rem;border:0;border-radius:999px;background:transparent;color:var(--muted);cursor:pointer}.report-view-switch button[aria-pressed='true']{background:var(--surface);color:var(--fg);box-shadow:0 1px 2px rgba(15,23,42,.12)}.report-bench-chart{display:grid;grid-template-columns:minmax(8rem,15rem) minmax(0,1fr) auto;gap:.55rem .75rem;padding:1rem;margin:0 0 1rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--surface)}.report-bench-row{display:grid;grid-column:1/-1;grid-template-columns:subgrid;align-items:center;gap:.75rem;font-size:.82rem}.report-bench-label{font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.report-bench-track{height:.75rem;border-radius:999px;background:var(--surface-alt);overflow:hidden}.report-bench-fill{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--action-primary),var(--link))}.report-bench-value{font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}@media(max-width:640px){.report-bench-chart{grid-template-columns:minmax(0,1fr) auto}.report-bench-track{grid-column:1/-1;order:1}}.report-delta{display:inline-block;padding:.1rem .45rem;border-radius:999px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.report-delta-neg{color:var(--passed);background:color-mix(in srgb,var(--passed) 14%,transparent)}.report-delta-pos{color:var(--failed);background:color-mix(in srgb,var(--failed) 14%,transparent)}.report-bench-chart[hidden],.scroll[hidden],.table-scroll[hidden]{display:none}`;

function enhanceReportShell(doc: Document): void {
  const main = doc.querySelector('main');

  if (main === null) return;

  const headings = [...main.querySelectorAll(':scope > h2')];

  if (headings.length >= 3) {
    const toc = doc.createElement('nav');

    toc.className = 'report-toc';
    toc.setAttribute('aria-label', 'Report sections');

    const links: HTMLAnchorElement[] = [];

    headings.forEach((heading, idx) => {
      const text = heading.textContent.trim();

      const slug =
        heading.id ||
        text
          .toLowerCase()
          .replaceAll(/[^a-z0-9]+/g, '-')
          .replaceAll(/^-|-$/g, '') ||
        `section-${String(idx)}`;

      heading.id = slug;
      const link = doc.createElement('a');

      link.href = `#${slug}`;
      link.textContent = text;
      links.push(link);
      toc.append(link);
    });

    const title = main.querySelector(':scope > h1');

    if (title !== null) title.after(toc);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          for (const link of links)
            link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
        }
      },
      { rootMargin: '-15% 0px -70% 0px' },
    );

    for (const heading of headings) observer.observe(heading);
  }

  for (const list of main.querySelectorAll(':scope > ul')) {
    const items = [...list.querySelectorAll(':scope > li')];

    if (items.length < 2) continue;

    const kpiData = items.map((item) => {
      const strong = item.querySelector(':scope > strong');

      if (strong === null || item.childNodes[0] !== strong) return undefined;

      const value = item.textContent
        .slice(strong.textContent.length)
        .replace(/^\s*:\s*/, '')
        .trim();

      return value.length === 0 ? undefined : { label: strong.textContent.trim(), value };
    });

    if (kpiData.every((entry) => entry !== undefined)) {
      list.classList.add('report-kpis');
      list.textContent = '';

      for (const entry of kpiData) {
        const li = doc.createElement('li');
        const labelEl = doc.createElement('span');
        const valueEl = doc.createElement('span');

        labelEl.className = 'kpi-label';
        labelEl.textContent = entry.label;
        valueEl.className = 'kpi-value';
        valueEl.textContent = entry.value;
        li.append(labelEl, valueEl);
        list.append(li);
      }
    }
  }

  const parseMetric = (raw: string): number | undefined => {
    const text = raw.trim();

    if (/^[+−-]/.test(text)) return undefined;

    const dur = /^(\d+(?:\.\d+)?)\s*(ms|s)$/.exec(text);

    if (dur !== null) return Number(dur[1]) * (dur[2] === 's' ? 1000 : 1);

    const mem = /^(\d+(?:\.\d+)?)\s*(KiB|MiB|GiB|KB|MB|GB)$/.exec(text);

    if (mem !== null) {
      const unit = mem[2] ?? '';
      const scale = unit === 'GiB' || unit === 'GB' ? 1024 * 1024 : unit === 'MiB' || unit === 'MB' ? 1024 : 1;

      return Number(mem[1]) * scale;
    }

    const pct = /\((\d+(?:\.\d+)?)%\)/.exec(text);

    if (pct !== null) return Number(pct[1]);

    return undefined;
  };

  for (const table of main.querySelectorAll('table')) {
    const headers = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim().toLowerCase());
    const rows = [...table.querySelectorAll<HTMLTableRowElement>('tbody tr')];

    if (rows.length < 2) continue;

    for (let col = 1; col < headers.length; col += 1) {
      const colHeader = headers[col] ?? '';
      const deltaHeader = /^(?:Δ|delta|difference|diff)\b/i.test(colHeader);

      if (deltaHeader) {
        for (const row of rows) {
          const cell = row.cells[col];

          if (cell === undefined) continue;

          const text = cell.textContent.trim();

          if (!/^[+−-]\s*\d/.test(text)) continue;

          const isPos = text.startsWith('+');
          const pill = doc.createElement('span');

          pill.className = `report-delta ${isPos ? 'report-delta-pos' : 'report-delta-neg'}`;
          pill.textContent = text;
          cell.textContent = '';
          cell.append(pill);
        }

        continue;
      }

      const measured = rows.map((row) => {
        const cell = row.cells[col];

        if (cell === undefined || (row.cells[0]?.textContent.trim() ?? '') === 'Total') return undefined;

        return parseMetric(cell.textContent);
      });

      const valid = measured.filter((v): v is number => v !== undefined && Number.isFinite(v) && v >= 0);
      const max = valid.length >= 2 ? Math.max(...valid) : 0;

      if (max <= 0) continue;

      rows.forEach((row, idx) => {
        const val = measured[idx];
        const cell = row.cells[col];

        if (val === undefined || cell === undefined) return;

        cell.classList.add('report-bar-cell');
        cell.style.setProperty('--bar-pct', `${((val / max) * 100).toFixed(1)}%`);
      });
    }

    const stepCol = headers.indexOf('step');

    const metricCol = ['mean', 'median', 'current median'].reduce(
      (found, name) => (found !== -1 ? found : headers.indexOf(name)),
      -1,
    );

    const scrollWrap = table.closest('.scroll, .table-scroll') ?? table;

    if (stepCol !== -1 && metricCol !== -1 && scrollWrap.parentNode !== null) {
      const points = rows
        .map((row) => {
          const label = row.cells[stepCol]?.textContent.trim() ?? '';
          const valueText = row.cells[metricCol]?.textContent.trim() ?? '';
          const value = parseMetric(valueText);

          return value === undefined || label.length === 0 ? undefined : { label, valueText, value };
        })
        .filter((p): p is { label: string; valueText: string; value: number } => p !== undefined);

      const max = points.length >= 2 ? Math.max(...points.map((p) => p.value)) : 0;

      if (max > 0) {
        const chart = doc.createElement('div');

        chart.className = 'report-bench-chart';
        chart.setAttribute('role', 'region');
        chart.setAttribute('aria-label', 'Step duration comparison chart');

        for (const point of points) {
          const rowEl = doc.createElement('div');
          const labelEl = doc.createElement('span');
          const track = doc.createElement('span');
          const fill = doc.createElement('span');
          const valEl = doc.createElement('span');

          rowEl.className = 'report-bench-row';
          labelEl.className = 'report-bench-label';
          labelEl.title = point.label;
          labelEl.textContent = point.label;
          track.className = 'report-bench-track';
          fill.className = 'report-bench-fill';
          fill.style.width = `${Math.max(2, (point.value / max) * 100).toFixed(1)}%`;
          valEl.className = 'report-bench-value';
          valEl.textContent = point.valueText;
          track.append(fill);
          rowEl.append(labelEl, track, valEl);
          chart.append(rowEl);
        }

        const switcher = doc.createElement('div');

        switcher.className = 'report-view-switch';
        switcher.setAttribute('role', 'group');
        switcher.setAttribute('aria-label', 'Measurement view');

        const buttons: HTMLButtonElement[] = [];

        const setView = (mode: 'both' | 'chart' | 'table'): void => {
          chart.hidden = mode === 'table';

          if (scrollWrap instanceof HTMLElement) scrollWrap.hidden = mode === 'chart';

          for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset['view'] === mode));
        };

        for (const [mode, label] of [
          ['both', 'Both'],
          ['chart', 'Chart'],
          ['table', 'Table'],
        ] as const) {
          const btn = doc.createElement('button');

          btn.type = 'button';
          btn.dataset['view'] = mode;
          btn.textContent = label;
          btn.addEventListener('click', () => {
            setView(mode);
          });
          buttons.push(btn);
          switcher.append(btn);
        }

        setView('both');
        scrollWrap.parentNode.insertBefore(switcher, scrollWrap);
        scrollWrap.parentNode.insertBefore(chart, scrollWrap);
      }
    }
  }
}

const compactScript = (fn: (doc: Document) => void): string =>
  fn
    .toString()
    .replace(/^[ \t]+/gm, '')
    .replace(/\n{2,}/g, '\n');

/** Inline script tag enhancing custom report pages with sticky TOC, KPI cards, inline bars, delta pills, and chart/table views. */
export const REPORT_SHELL_SCRIPT = `<script data-report-shell>(${compactScript(enhanceReportShell)})(document);</script>`;
