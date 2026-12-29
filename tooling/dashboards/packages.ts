/**
 * The packages' dashboard (`packages/index.html`): what a release would change for their users, against npm.
 *
 *     files/packages.json (`../package-report.ts`) ──┬──> Overview    what each package changes, breaks and weighs
 *     files/package-history.json ────────────────────┤──> Sizes       each entry now and on npm, the weight by run
 *                                                    ├──> API changes both signatures, breaking ones first
 *                                                    └──> Changesets  what is announced against what is needed
 *
 * Key design decisions:
 *     - It informs: a breaking change is red only when no changeset announces it, since a break can be wanted.
 *     - A change that only comes from a type the export relies on is hidden until asked for: one type changed in the
 *       core shows on every export that mentions it, and hides the change itself.
 *
 * Invariants, checked by `../__tests__/dashboards.test.ts`:
 *     - What the compiler could not settle is shown as to check, never as compatible.
 *     - A package npm does not have yet is new, never unchanged.
 */
import { arr, f, num, renderDashboardPage, str, type DashboardRun, type DashRuntime } from './kit.ts';

const STYLE = `
.change-list{display:grid;gap:10px}
.change{border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);min-width:0}
.change summary{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-height:48px;padding:10px 14px;cursor:pointer}
.change summary>.mono{overflow-wrap:anywhere;font-weight:600}
.change-body{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:0 14px 14px}
.change-body p{margin:0;font-size:14px;line-height:1.5;overflow-wrap:anywhere}
.change-body figure{margin:0;min-width:0}
.change-body figcaption{margin-bottom:6px;font-size:13px;color:var(--muted)}
.change-body pre{margin:0;padding:12px;max-height:320px;overflow:auto;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--surface);font:400 13px/1.5 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}
.size-npm{height:4px;margin-top:3px;border-radius:var(--r-sm);background:var(--border)}
.size-pair{flex-basis:100%;order:3;min-width:0}
.change-fields{flex-basis:100%}
.trends{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:var(--gutter);margin-top:var(--gutter)}
.trend{margin:0;min-width:0}
.trend figcaption{display:flex;justify-content:space-between;gap:12px;margin-bottom:8px;font-size:14px}
.trend svg{display:block;width:100%;height:auto}
.trend text{font:400 12px var(--mono);fill:var(--muted)}
@media(min-width:760px){.size-pair{order:0}.card-head>.change-fields{justify-content:flex-start}}
@media(min-width:1024px){.change-body.pair{grid-template-columns:repeat(2,minmax(0,1fr))}.change-body.pair>p{grid-column:1/-1}}
`;

/** `+1.2 KiB (+3.4%)`, written once for the whole page. */
function sizeDelta(now: number, before: number): string {
  const change = now - before;

  if (change === 0) return 'unchanged';

  const sign = change > 0 ? '+' : '-';
  const share = before === 0 ? '' : ` (${sign}${((Math.abs(change) / before) * 100).toFixed(1)}%)`;

  // Under a tenth of a KiB, the rounding would say zero.
  const size = Math.abs(change) < 103 ? `${String(Math.abs(change))} B` : `${(Math.abs(change) / 1024).toFixed(1)} KiB`;

  return `${sign}${size}${share}`;
}

function verdictChip(rt: DashRuntime, verdict: string): HTMLElement {
  const [tone, label] =
    verdict === 'breaking' ? ['bad', 'Breaking'] : verdict === 'check' ? ['warn', 'To check'] : ['ok', 'Compatible'];

  return rt.el('span', `chip chip-${tone}`, label);
}

function mountPackagesOverview(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-overview');

  if (panel === null) return;

  const card = rt.el('section', 'card');

  card.id = 'packages-overview';
  const head = rt.el('div', 'card-head');
  const text = rt.el('div');

  text.append(
    rt.el('h2', undefined, 'Each package against npm'),
    rt.el(
      'p',
      'card-note',
      'Breaking: the compiler is certain that a use of the published version no longer fits. To check: it cannot settle it, so read both signatures. Weight: Gzip, each file of the package counted once, its dependencies left out.',
    ),
  );
  head.append(text);

  const wrap = rt.el('div', 'table-wrap');
  const table = rt.el('table');
  const top = rt.el('tr');

  for (const label of ['Package', 'On npm', 'Breaking', 'To check', 'Compatible', 'Weight', 'Since npm'])
    top.append(rt.el('th', label === 'Package' || label === 'On npm' ? undefined : 'num', label));

  const thead = rt.el('thead');
  const body = rt.el('tbody');

  thead.append(top);

  for (const pkg of rt.arr(rt.f(raw, 'packages'))) {
    const changes = rt.arr(rt.f(pkg, 'changes'));
    const count = (verdict: string): number => changes.filter((change) => rt.f(change, 'verdict') === verdict).length;
    const now = rt.n(rt.f(rt.f(rt.f(pkg, 'total'), 'now'), 'gzip'));
    const npm = rt.f(rt.f(pkg, 'total'), 'npm');
    const published = rt.s(rt.f(pkg, 'published'));
    const row = rt.el('tr');

    row.append(rt.el('td', 'mono', rt.s(rt.f(pkg, 'name'))), rt.el('td', 'mono', published || 'new'));

    for (const [verdict, tone] of [
      ['breaking', 'chip chip-bad'],
      ['check', 'chip chip-warn'],
      ['compatible', undefined],
    ] as const) {
      const cell = rt.el('td', 'num');
      const found = count(verdict);

      cell.append(
        published === ''
          ? 'n/a'
          : found === 0 || tone === undefined
            ? String(found)
            : rt.el('span', tone, String(found)),
      );
      row.append(cell);
    }

    row.append(
      rt.el('td', 'num', `${(now / 1024).toFixed(1)} KiB`),
      rt.el('td', 'num', npm === undefined ? 'n/a' : sizeDelta(now, rt.n(rt.f(npm, 'gzip')))),
    );
    body.append(row);
  }

  table.append(thead, body);
  wrap.append(table);
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', 'Each package against npm');
  card.append(head, wrap);
  panel.append(card);
}

function mountPackagesSizes(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-sizes');

  if (panel === null) return;

  const entries = rt.arr(rt.f(raw, 'packages')).flatMap((pkg) =>
    rt.arr(rt.f(pkg, 'sizes')).map((size) => {
      const [now, npm] = [rt.f(size, 'now'), rt.f(size, 'npm')];

      return { name: `${rt.s(rt.f(pkg, 'name'))}${rt.s(rt.f(now ?? npm, 'entry')).slice(1)}`, now, npm };
    }),
  );

  const card = rt.el('section', 'card');

  card.id = 'packages-sizes';
  const head = rt.el('div', 'card-head');
  const text = rt.el('div');
  const controls = rt.el('div', 'controls');
  const list = rt.el('div', 'bar-list');
  const search = rt.search('Search an entry');
  let mode = 'gzip';

  text.append(
    rt.el('h2', undefined, 'Weight of each entry'),
    rt.el(
      'p',
      'card-note',
      'Its file with every file of its package it imports. Two entries can share files, so their weights do not add up.',
    ),
    rt.legend([
      { color: 'var(--ink-bar)', label: 'Now' },
      { color: 'var(--border)', label: 'On npm' },
    ]),
  );

  const modes = [
    ['raw', 'Raw'],
    ['gzip', 'Gzip'],
    ['brotli', rt.s(rt.f(raw, 'brotliLabel'))],
  ] as const;

  const buttons = modes.map(([key, label]) => {
    const button = rt.el('button', 'ctl-btn', label);

    button.type = 'button';
    button.addEventListener('click', () => {
      mode = key;
      draw();
    });

    return { key, button };
  });

  const draw = (): void => {
    for (const { key, button } of buttons) button.setAttribute('aria-pressed', String(key === mode));

    const wanted = search.value.trim().toLowerCase();

    const shown = entries
      .filter(({ name }) => name.toLowerCase().includes(wanted))
      .map(({ name, now, npm }) => ({
        name,
        now: now === undefined ? undefined : rt.n(rt.f(now, mode)),
        npm: npm === undefined ? undefined : rt.n(rt.f(npm, mode)),
      }))
      .sort((a, b) => (b.now ?? 0) - (a.now ?? 0));

    const most = Math.max(1, ...shown.flatMap(({ now = 0, npm = 0 }) => [now, npm]));

    list.replaceChildren(
      ...shown.map(({ name, now, npm }) => {
        const row = rt.el('div', 'bar-row');
        const pair = rt.el('div', 'size-pair');
        const track = rt.el('div', 'bar-track');
        const fill = rt.el('span', 'bar-fill');
        const old = rt.el('div', 'size-npm');

        const said =
          now === undefined
            ? 'removed'
            : `${(now / 1024).toFixed(1)} KiB, ${npm === undefined ? 'new' : sizeDelta(now, npm)}`;

        fill.style.width = `${(((now ?? 0) / most) * 100).toFixed(2)}%`;
        old.style.width = `${(((npm ?? 0) / most) * 100).toFixed(2)}%`;
        track.append(fill);
        pair.append(track, old);
        row.append(rt.el('span', 'bar-label', name), pair, rt.el('span', 'bar-val', said));

        return row;
      }),
    );

    if (shown.length === 0) list.append(rt.el('p', 'empty', 'No entry has this name.'));
  };

  search.addEventListener('input', draw);
  controls.append(...buttons.map(({ button }) => button));
  head.append(text, controls, search.parentElement ?? search);
  card.append(head, list);
  panel.append(card);
  draw();

  const history = rt.arr(rt.f(raw, 'history'));
  const trend = rt.el('section', 'card');

  trend.append(rt.el('h2', undefined, 'Weight of all the packages over time'));
  panel.append(trend);

  if (history.length < 2) {
    trend.append(rt.el('p', 'card-note', 'Two runs are needed to draw a line: the next one adds a point.'));

    return;
  }

  const charts = rt.el('div', 'trends');

  trend.append(
    rt.el('p', 'card-note', 'Each chart has its own scale, which does not start at zero: a small change shows.'),
    charts,
  );

  // A chart for each format rather than three lines in one: the raw weight is several times the others, and one scale
  // for all would flatten them.
  for (const [format, label] of modes) {
    const totals = history.map((row) => {
      const sizes = rt.f(row, format);
      const bytes: unknown[] = typeof sizes === 'object' && sizes !== null ? Object.values(sizes) : [];

      return bytes.length === 0 ? Number.NaN : bytes.reduce<number>((sum, one) => sum + rt.n(one), 0);
    });

    const known = totals.filter((total) => Number.isFinite(total));
    const kib = (total: number | undefined): string => `${((total ?? 0) / 1024).toFixed(1)} KiB`;
    const runOf = (index: number): string => `#${rt.s(rt.f(history[index], 'run'))}`;
    const chart = rt.el('figure', 'trend');
    const caption = rt.el('figcaption');

    caption.append(
      rt.el('strong', undefined, label),
      rt.el('span', 'mono', known.length === 0 ? 'n/a' : kib(known[known.length - 1])),
    );
    chart.append(caption);
    charts.append(chart);

    if (known.length < 2) {
      chart.append(
        rt.el(
          'p',
          'card-note',
          known.length === 0
            ? 'Not recorded yet: the next run gives its first point.'
            : 'Recorded from this run on: the next one draws the line.',
        ),
      );
      continue;
    }

    const [width, height, left, right, above, below] = [360, 190, 66, 12, 12, 30];
    const [low, high] = [Math.min(...known) * 0.98, Math.max(...known) * 1.02];
    const y = (value: number): number => above + (1 - (value - low) / (high - low)) * (height - above - below);
    const x = (index: number): number => left + (index / (history.length - 1)) * (width - left - right);
    const svg = rt.svg('svg', { viewBox: `0 0 ${String(width)} ${String(height)}`, role: 'img' });

    const write = (at: readonly [number, number], anchor: string, said: string): void => {
      const text = rt.svg('text', { x: String(at[0]), y: String(at[1]), 'text-anchor': anchor });

      text.textContent = said;
      svg.append(text);
    };

    svg.setAttribute(
      'aria-label',
      `${label}: from ${kib(known[0])} in run ${runOf(totals.findIndex((total) => Number.isFinite(total)))} to ${kib(known[known.length - 1])} in run ${runOf(history.length - 1)}.`,
    );

    for (const value of [high, (high + low) / 2, low]) {
      const at = String(y(value));

      svg.append(
        rt.svg('line', { x1: String(left), x2: String(width - right), y1: at, y2: at, stroke: 'var(--border-soft)' }),
      );
      write([left - 8, y(value) + 4], 'end', `${(value / 1024).toFixed(0)} KiB`);
    }

    write([left, height - 8], 'start', runOf(0));
    write([width - right, height - 8], 'end', runOf(history.length - 1));
    rt.plotSeries(
      svg,
      totals.map((total, index) => [x(index), y(total)] as const),
      'var(--accent)',
      (index) => `${runOf(index)}: ${kib(totals[index])}`,
    );
    chart.append(svg);
  }
}

function mountPackagesApi(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-api');

  if (panel === null) return;

  const order = ['breaking', 'check', 'compatible'];

  const changes = rt
    .arr(rt.f(raw, 'packages'))
    .flatMap((pkg) => rt.arr(rt.f(pkg, 'changes')))
    .map((change) => ({
      pkg: rt.s(rt.f(change, 'pkg')),
      entry: rt.s(rt.f(change, 'entry')),
      name: rt.s(rt.f(change, 'name')),
      kind: rt.s(rt.f(change, 'kind')),
      verdict: rt.s(rt.f(change, 'verdict')),
      reason: rt.s(rt.f(change, 'reason')),
      via: rt.arr(rt.f(change, 'via')).map((name) => rt.s(name)),
      before: rt.s(rt.f(change, 'before')),
      after: rt.s(rt.f(change, 'after')),
    }))
    .sort((a, b) => order.indexOf(a.verdict) - order.indexOf(b.verdict));

  const card = rt.el('section', 'card');

  card.id = 'packages-api';
  const head = rt.el('div', 'card-head');
  const text = rt.el('div');
  const filters = rt.el('div', 'controls');
  const fields = rt.el('div', 'controls change-fields');
  const count = rt.el('p', 'card-note');
  const list = rt.el('div', 'change-list');
  const search = rt.search('Search an export');
  const choice = rt.el('select', 'select-input');
  let verdict = '';
  let indirect = false;

  const option = (label: string, value: string): HTMLOptionElement => {
    const node = rt.el('option', undefined, label);

    node.value = value;

    return node;
  };

  count.setAttribute('role', 'status');
  text.append(rt.el('h2', undefined, 'Exports added, removed or changed'), count);
  choice.append(option('All packages', ''));

  for (const name of new Set(changes.map(({ pkg }) => pkg))) choice.append(option(name, name));

  const buttons = [
    ['', 'All'],
    ['breaking', 'Breaking'],
    ['check', 'To check'],
    ['compatible', 'Compatible'],
  ].map(([key = '', label]) => {
    const button = rt.el('button', 'ctl-btn', label);

    button.type = 'button';
    button.addEventListener('click', () => {
      verdict = key;
      draw();
    });

    return { key, button };
  });

  const more = rt.el('button', 'ctl-btn', 'Include indirect changes');

  more.type = 'button';
  more.addEventListener('click', () => {
    indirect = !indirect;
    draw();
  });

  const figure = (title: string, code: string): HTMLElement => {
    const box = rt.el('figure');
    const pre = rt.el('pre', undefined, code);

    pre.tabIndex = 0;
    box.append(rt.el('figcaption', undefined, title), pre);

    return box;
  };

  const draw = (): void => {
    for (const { key, button } of buttons) button.setAttribute('aria-pressed', String(key === verdict));

    more.setAttribute('aria-pressed', String(indirect));

    const wanted = search.value.trim().toLowerCase();

    const matching = changes.filter(
      (change) =>
        (verdict === '' || change.verdict === verdict) &&
        (choice.value === '' || change.pkg === choice.value) &&
        `${change.pkg}${change.entry.slice(1)} ${change.name}`.toLowerCase().includes(wanted),
    );

    const shown = matching.filter(({ via }) => indirect || via.length === 0);
    const hidden = matching.length - shown.length;

    count.textContent = `${String(shown.length)} shown${hidden === 0 ? '' : `, ${String(hidden)} hidden: their own signature is the same, and only a type they rely on changed`}.`;
    list.replaceChildren(
      ...shown.map((change) => {
        const item = rt.el('details', 'change');
        const summary = rt.el('summary');
        const both = change.before !== '' && change.after !== '';
        const body = rt.el('div', both ? 'change-body pair' : 'change-body');

        summary.append(
          verdictChip(rt, change.verdict),
          rt.el('span', 'mono', change.name || 'The whole entry'),
          rt.el('span', 'muted', `${change.kind} in ${change.pkg}${change.entry.slice(1)}`),
        );
        body.append(
          rt.el(
            'p',
            undefined,
            `${change.reason.charAt(0).toUpperCase()}${change.reason.slice(1)}${change.via.length === 0 ? '' : `: ${change.via.join(', ')}`}.`,
          ),
        );

        if (change.before !== '') body.append(figure('On npm', change.before));

        if (change.after !== '') body.append(figure('Now', change.after));

        item.append(summary, body);

        return item;
      }),
    );

    if (shown.length === 0) list.append(rt.el('p', 'empty', 'Nothing changed here.'));
  };

  search.addEventListener('input', draw);
  choice.addEventListener('change', draw);
  filters.append(...buttons.map(({ button }) => button), more);
  fields.append(search.parentElement ?? search, rt.labeled(choice, 'Package'));
  head.append(text, filters, fields);
  card.append(head, list);
  panel.append(card);
  draw();
}

function mountPackagesChangesets(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-changesets');

  if (panel === null) return;

  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const text = rt.el('div');
  const wrap = rt.el('div', 'table-wrap');
  const table = rt.el('table');
  const thead = rt.el('thead');
  const top = rt.el('tr');
  const body = rt.el('tbody');

  text.append(
    rt.el('h2', undefined, 'What the changesets announce'),
    rt.el(
      'p',
      'card-note',
      'A breaking change needs a minor below version 1.0.0, a major from then on. What is only to check asks for nothing here: decide after reading it.',
    ),
  );
  head.append(text);

  for (const label of ['Package', 'On npm', 'Announced', 'Verdict']) top.append(rt.el('th', undefined, label));

  thead.append(top);

  for (const pkg of rt.arr(rt.f(raw, 'packages'))) {
    const row = rt.el('tr');
    const cell = rt.el('td');
    const expected = rt.s(rt.f(pkg, 'expected'));
    const published = rt.s(rt.f(pkg, 'published'));

    cell.append(
      published === ''
        ? rt.el('span', 'chip chip-neutral', 'Not on npm yet')
        : expected === ''
          ? rt.el('span', 'chip chip-ok', 'Enough')
          : rt.el('span', 'chip chip-bad', `Announce a ${expected}`),
    );
    row.append(
      rt.el('td', 'mono', rt.s(rt.f(pkg, 'name'))),
      rt.el('td', 'mono', published || 'n/a'),
      rt.el('td', 'mono', rt.s(rt.f(pkg, 'announced'), 'nothing')),
      cell,
    );
    body.append(row);
  }

  table.append(thead, body);
  wrap.append(table);
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', 'What the changesets announce');
  card.append(head, wrap);
  panel.append(card);
}

/**
 * Renders the packages' dashboard.
 *
 * @param data - The run's `packages.json`.
 * @param history - The runs kept, from `package-history.json`.
 * @param options - The run and its place among the others.
 * @returns The page, `undefined` without a package.
 *
 * @example
 * renderPackagesDashboard(JSON.parse(readFileSync('files/packages.json', 'utf8')), []);
 */
export function renderPackagesDashboard(
  data: unknown,
  history: unknown,
  options: DashboardRun = {},
): string | undefined {
  const packages = arr(f(data, 'packages'));

  if (packages.length === 0) return undefined;

  const changes = packages.flatMap((pkg) => arr(f(pkg, 'changes')));
  const count = (verdict: string): number => changes.filter((change) => f(change, 'verdict') === verdict).length;
  const changed = packages.filter((pkg) => arr(f(pkg, 'changes')).length > 0).length;
  const short = packages.filter((pkg) => str(f(pkg, 'expected')) !== '').length;
  // Compared on the packages npm has: a new one would count as weight gained.
  const known = packages.filter((pkg) => f(f(pkg, 'total'), 'npm') !== undefined);

  const weight = (from: readonly unknown[], side: string): number =>
    from.reduce<number>((sum, pkg) => sum + num(f(f(f(pkg, 'total'), side), 'gzip')), 0);

  const [breaking, check] = [count('breaking'), count('check')];

  return renderDashboardPage({
    ...options,
    family: 'packages',
    title: 'Packages against npm',
    subtitle:
      short > 0
        ? `${String(short)} ${short === 1 ? 'package breaks' : 'packages break'} its users more than its changesets announce. Start with Changesets.`
        : breaking > 0
          ? 'Every breaking change is announced. Read what is to check before publishing.'
          : 'No change is certain to break a user. Read what is to check before publishing.',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'sizes', label: 'Sizes' },
      { id: 'api', label: 'API changes', badge: String(changes.length) },
      { id: 'changesets', label: 'Changesets' },
    ],
    kpis: [
      {
        label: 'Breaking changes',
        tab: 'api',
        target: 'packages-api',
        targetLabel: 'Exports added, removed or changed',
        value: String(breaking),
        tone: short > 0 ? 'bad' : breaking > 0 ? 'warn' : 'ok',
        sub: short > 0 ? 'Some are not announced' : breaking > 0 ? 'All announced' : 'None is certain',
      },
      {
        label: 'To check',
        tab: 'api',
        target: 'packages-api',
        targetLabel: 'Exports added, removed or changed',
        value: String(check),
        tone: check > 0 ? 'warn' : 'ok',
        sub: 'The compiler cannot settle them',
      },
      {
        label: 'Packages changed',
        tab: 'overview',
        target: 'packages-overview',
        targetLabel: 'Each package against npm',
        value: `${String(changed)} / ${String(packages.length)}`,
        sub: 'In their public API',
      },
      {
        label: 'Weight in Gzip',
        tab: 'sizes',
        target: 'packages-sizes',
        targetLabel: 'Weight of each entry',
        value: `${(weight(packages, 'now') / 1024).toFixed(1)} KiB`,
        sub:
          known.length === 0
            ? 'Nothing on npm yet'
            : `${sizeDelta(weight(known, 'now'), weight(known, 'npm'))} since npm`,
      },
    ],
    data: { brotliLabel: str(f(data, 'brotliLabel')), packages, history: arr(history) },
    extraStyle: STYLE,
    clientHelpers: [sizeDelta, verdictChip],
    clientFns: [mountPackagesOverview, mountPackagesSizes, mountPackagesApi, mountPackagesChangesets],
  });
}
