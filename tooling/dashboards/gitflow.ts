/**
 * The Gitflow dashboard (`gitflow/index.html`): what each train and each batch carried, how it was reviewed, and what
 * is on its way to `dev` and `main`, drawn from the data of `../gitflow-report.ts`.
 *
 *     gitflow.json ──> flowSteps ──┬──> flowLayout ──> the flow: a lane per branch, a group per train
 *                                  ├──> carriedBy  ──> what a selection highlights, and lists beside it
 *                                  ├──> onItsWay   ──> the overview's two lists
 *                                  ├──> trainLayout, parcelLayout ──> trains on a track, batches on a belt
 *                                  └──> flowDetails ─> what a click opens under each drawing
 *
 * Key design decisions:
 *     - From left to right goes the order of the merges, not the calendar: twenty merges of one afternoon would be one
 *       dot. A train is a group: what it carries is spread evenly on both sides of it, and joins one stem under it, so
 *       that no line crosses a neighbor's.
 *     - An SVG of our own rather than Graphs' Mermaid: its lanes are fixed, and a drawing that never moves an item lets
 *       the reader compare two selections.
 *     - One pull request is reached by Tab, the others by the arrows: hundreds of stops would trap a keyboard. The same
 *       content is a table under the drawing.
 *     - Trains and batches are drawn as what they are called, on one line that scrolls inside its tab: a car is a pull
 *       request, and a parcel grows with what it holds. Rejected: a card for each, a page of twenty screens.
 *     - The table of a review gives no severity: the page says how many findings there were, and never guesses more.
 *     - Titles and branch names are written by others: always set as text, never as markup.
 *
 * Invariants, checked by `../__tests__/gitflow-report.test.ts`:
 *     - Each pull request is drawn once, on the lane of what it is, and each arrow leaves or reaches one drawn.
 *     - A train stands above the middle of all it carries, and no two groups overlap.
 *     - A selection highlights what it carries and what carried it.
 */
import { arr, f, num, renderDashboardPage, type DashboardRun, type DashRuntime } from './kit.ts';

/** A pull request as the drawing needs it. */
export interface FlowStep {
  readonly number: number;
  readonly title: string;
  readonly head: string;
  readonly base: string;
  readonly kind: string;
  readonly type: string;
  readonly isOpen: boolean;
  readonly openedAt: string;
  readonly mergedAt: string;
  readonly files: number;
  readonly additions: number;
  readonly deletions: number;
  readonly packages: readonly string[] | null;
  readonly issues: readonly number[];
  readonly review: string;
  readonly passes: readonly {
    readonly pass: string;
    readonly head: string;
    readonly findings: number | null;
    readonly fixedBy: string;
    readonly lesson: string;
  }[];
  readonly reviewsOnGitHub: number;
  readonly train: number | null;
  readonly aboard: string;
  readonly batch: number | null;
  readonly isWaiting: boolean;
  readonly runs: { readonly total: number; readonly failed: number } | null;
  readonly lacks: readonly string[];
}

const GITFLOW_STYLE = `
.flow-frame{display:flex;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);overflow:hidden}
.flow-lanes{flex:none;border-right:1px solid var(--border-soft);background:var(--surface)}
.flow-lanes text{font:600 12px var(--mono);fill:var(--fg-soft)}
.flow-box{flex:1 1 auto;min-width:0;overflow-x:auto;-webkit-overflow-scrolling:touch}
.flow-box svg{display:block}
.flow-branch{stroke:var(--fg-soft);stroke-width:3}
.flow-lane{stroke:var(--border-soft);stroke-width:1}
.flow-arrow{fill:none;stroke:var(--border);stroke-width:1.5}
.flow-arrow.on{stroke:var(--accent);stroke-width:2.5}
.flow-arrow.open{stroke-dasharray:4 4}
.flow-node{cursor:pointer;outline:none}
.flow-node .shape{fill:var(--surface);stroke:var(--fg-soft);stroke-width:1.5}
.flow-node.open .shape{stroke-dasharray:4 3}
.flow-node text{font:500 11px var(--mono);fill:var(--fg)}
.flow-node:hover .shape{stroke:var(--accent)}
.flow-node:focus-visible .shape{stroke:var(--accent);stroke-width:3}
.flow-node.on .shape{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
.flow-node text.kind{font-size:10px;fill:var(--muted)}
.flow-node.picked text.kind{fill:var(--accent-fg)}
.flow-caption{font:500 11px var(--mono);fill:var(--muted)}
.flow-rail{stroke:var(--fg-soft);stroke-width:2}
.flow-ties{stroke:var(--border);stroke-width:5;stroke-dasharray:4 12}
.flow-coupling{stroke:var(--fg-soft);stroke-width:2}
.flow-belt{fill:var(--surface);stroke:var(--fg-soft);stroke-width:2}
.flow-roller{fill:var(--bg);stroke:var(--fg-soft);stroke-width:1.5}
.flow-tape{fill:none;stroke:var(--border);stroke-width:1.5}
.flow-node.picked .inner{fill:var(--bg)}
.flow-node.picked .flow-tape{stroke:var(--accent-fg);opacity:.5}
.flow-badge{pointer-events:none}
.flow-badge circle{fill:var(--ok-soft);stroke:var(--ok)}
.flow-badge text{font:600 10px var(--mono);fill:var(--ok)}
.flow-node.picked .shape{fill:var(--accent);stroke:var(--accent)}
.flow-node.picked text.in{fill:var(--accent-fg)}
.flow-svg.picking .flow-node:not(.on):not(.picked){opacity:.45}
.flow-inspector{margin-top:var(--gutter)}
#panel-overview .card>.card-note,#panel-reviews .card>.card-note{margin-bottom:var(--gutter)}
.flow-card{overflow-wrap:anywhere;padding:16px 18px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg)}
.flow-card+.flow-card{margin-top:var(--gutter)}
.flow-card h3{margin:0;font:600 15.5px/1.4 var(--sans)}
.flow-facts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.flow-card h4{margin:20px 0 10px;font:600 13px var(--sans);color:var(--muted)}
.flow-list{margin:0;padding:0;list-style:none}
.flow-list li{padding:7px 0;border-bottom:1px solid var(--border-soft);font-size:14px;line-height:1.45}
.flow-list li:last-child{border-bottom:0}
.flow-list a{font:500 13px var(--mono);margin-right:8px}
.flow-card a,.flow-list a{text-decoration:underline;text-underline-offset:3px}
.flow-list .muted{display:block;font-size:13px}
.flow-card summary,.flow-more summary{min-height:40px;display:flex;align-items:center;gap:8px;cursor:pointer;font:500 14px var(--sans)}
.flow-card summary::before,.flow-more summary::before{content:'▸';color:var(--muted)}
.flow-card [open]>summary::before,.flow-more[open]>summary::before{content:'▾'}
.flow-more{margin-top:var(--gutter);min-width:0}
@media(forced-colors:active){.flow-node.picked .shape{fill:Highlight}.flow-node.picked text.in{fill:HighlightText}.flow-node.on .shape{stroke:Highlight;stroke-width:3}}
.flow-printed{display:none}
@media print{.flow-svg.picking .flow-node{opacity:1}.flow-frame:has(+.flow-printed){display:none}.flow-printed{display:block}}
`;

/** The steps in the page's data, each field read for what it is. */
export function flowSteps(rt: Pick<DashRuntime, 'arr' | 'b' | 'f' | 'n' | 's'>, raw: unknown): readonly FlowStep[] {
  const orNull = (value: unknown): number | null => (typeof value === 'number' ? value : null);
  const texts = (value: unknown): readonly string[] => rt.arr(value).map((item) => rt.s(item));

  return rt.arr(rt.f(raw, 'steps')).map((step) => {
    const review = rt.f(step, 'review');
    const runs = rt.f(step, 'runs');
    const packages = rt.f(step, 'packages');

    return {
      number: rt.n(rt.f(step, 'number')),
      title: rt.s(rt.f(step, 'title')),
      head: rt.s(rt.f(step, 'head')),
      base: rt.s(rt.f(step, 'base')),
      kind: rt.s(rt.f(step, 'kind')),
      type: rt.s(rt.f(step, 'type')),
      isOpen: rt.s(rt.f(step, 'state')) === 'open',
      openedAt: rt.s(rt.f(step, 'openedAt')),
      mergedAt: rt.s(rt.f(step, 'mergedAt')),
      files: rt.n(rt.f(step, 'files')),
      additions: rt.n(rt.f(step, 'additions')),
      deletions: rt.n(rt.f(step, 'deletions')),
      packages: Array.isArray(packages) ? texts(packages) : null,
      issues: rt.arr(rt.f(step, 'issues')).map((issue) => rt.n(issue)),
      review: rt.s(rt.f(review, 'state')),
      passes: rt.arr(rt.f(review, 'passes')).map((pass) => ({
        pass: rt.s(rt.f(pass, 'pass')),
        head: rt.s(rt.f(pass, 'head')),
        findings: orNull(rt.f(pass, 'findings')),
        fixedBy: rt.s(rt.f(pass, 'fixedBy')),
        lesson: rt.s(rt.f(pass, 'lesson')),
      })),
      reviewsOnGitHub: rt.n(rt.f(step, 'reviewsOnGitHub')),
      train: orNull(rt.f(step, 'train')),
      aboard: rt.s(rt.f(step, 'aboard')),
      batch: orNull(rt.f(step, 'batch')),
      isWaiting: rt.b(rt.f(step, 'isWaiting')),
      runs:
        typeof runs === 'object' && runs !== null
          ? { total: rt.n(rt.f(runs, 'total')), failed: rt.n(rt.f(runs, 'failed')) }
          : null,
      lacks: texts(rt.f(step, 'lacks')),
    };
  });
}

/** What a selection highlights: the pull requests it carries, and those that carried it. */
export function carriedBy(steps: readonly Pick<FlowStep, 'number' | 'train' | 'batch'>[], picked: number) {
  const step = steps.find(({ number }) => number === picked);
  const carried = steps.filter(({ train, batch }) => train === picked || batch === picked).map(({ number }) => number);
  const train = steps.find(({ number }) => number === step?.train);

  const carriers = [step?.train, step?.batch, train?.batch].filter((number) => typeof number === 'number');

  return { carried, carriers: [...new Set(carriers)] };
}

/** What is on its way: the open trains and what waits to board one, what is open to `main`, what waits for a batch. */
export function onItsWay<Step extends Pick<FlowStep, 'kind' | 'base' | 'isOpen' | 'isWaiting'>>(
  steps: readonly Step[],
) {
  const open = steps.filter(({ isOpen }) => isOpen);

  return {
    trains: open.filter(({ kind }) => kind === 'train'),
    toDev: open.filter(({ kind, base }) => kind !== 'train' && base !== 'main'),
    // A batch, a release, a hotfix.
    toMain: open.filter(({ base }) => base === 'main'),
    waiting: steps.filter(({ isWaiting }) => isWaiting),
  };
}

/**
 * The train each pull request belongs to. One still open has not joined yet: its base says which train it is for. A
 * train is never carried by another, or what it carries itself would have no place.
 */
function flowTrains(steps: readonly Pick<FlowStep, 'number' | 'kind' | 'head' | 'base' | 'isOpen' | 'train'>[]) {
  const trains = steps.filter(({ kind }) => kind === 'train');

  return new Map(
    steps.flatMap(({ number, kind, train, isOpen, base }) => {
      const its = trains.find((one) => one.number === train || (isOpen && one.head === base));

      return kind === 'train' || its === undefined ? [] : [[number, its.number] as const];
    }),
  );
}

/**
 * Where each pull request and each arrow goes, on five lanes: a train stands above the middle of what it carries, and
 * a space parts it from its neighbors.
 */
export function flowLayout(
  steps: readonly Pick<FlowStep, 'number' | 'kind' | 'head' | 'base' | 'isOpen' | 'train'>[],
  last: number,
) {
  const lanes = { main: 40, batch: 118, dev: 196, train: 274, change: 384 };
  const column = 58;
  const gap = 38;
  const trainOf = flowTrains(steps);

  const latest = new Set((last > 0 ? steps.slice(-last) : steps).map(({ number }) => number));
  // A train is shown with all it carries, or it would seem to have carried less.
  const shown = steps.filter((step) => latest.has(step.number) || latest.has(trainOf.get(step.number) ?? 0));
  const at = new Map<number, number>();
  let right = 12;

  for (const step of shown) {
    const train = trainOf.get(step.number);

    // Placed with its train.
    if (train !== undefined && shown.some(({ number }) => number === train)) continue;

    const carried = step.kind === 'train' ? shown.filter((one) => trainOf.get(one.number) === step.number) : [];
    const width = Math.max(1, carried.length) * column;

    at.set(step.number, right + width / 2);

    for (const [index, { number }] of carried.entries()) at.set(number, right + (index + 0.5) * column);

    right += width + gap;
  }

  const nodes = shown
    .map(({ number, kind, base, isOpen }) => ({
      number,
      isOpen,
      isWide: ['train', 'batch', 'release', 'hotfix', 'back-merge'].includes(kind),
      base,
      kind,
      x: at.get(number) ?? 0,
      y:
        kind === 'train'
          ? lanes.train
          : kind === 'back-merge'
            ? lanes.dev
            : ['batch', 'release', 'hotfix'].includes(kind)
              ? lanes.batch
              : lanes.change,
    }))
    // From left to right, as the arrow keys go; a train after the change right under it.
    .sort((one, other) => one.x - other.x || other.y - one.y);

  const arrows = shown.flatMap((step) => {
    const x = at.get(step.number) ?? 0;
    const y = nodes.find(({ number }) => number === step.number)?.y ?? 0;
    const down = (to: number) => `M${String(x)} ${String(y - 14)}V${String(to + 8)}`;
    const arrow = (path: string) => ({ from: step.number, path, isOpen: step.isOpen });
    const trainX = at.get(trainOf.get(step.number) ?? 0);

    if (trainX !== undefined) {
      const tip = lanes.train + 20;

      if (trainX === x) return [arrow(down(lanes.train + 12))];

      // Up, a rounded turn towards the train, then up again on the stem all share: its head is right on its axis.
      const turn = (y - 14 + tip) / 2 + 4;
      const side = trainX > x ? 1 : -1;
      const round = 12;

      return [
        arrow(
          [
            `M${String(x)} ${String(y - 14)}V${String(turn + round)}`,
            `Q${String(x)} ${String(turn)} ${String(x + side * round)} ${String(turn)}`,
            `H${String(trainX - side * round)}`,
            `Q${String(trainX)} ${String(turn)} ${String(trainX)} ${String(turn - round)}V${String(tip)}`,
          ].join(''),
        ),
      ];
    }

    if (step.kind === 'back-merge') return [arrow(`M${String(x)} ${String(lanes.main + 4)}V${String(y - 20)}`)];

    // From dev up to the batch, then from the batch to main.
    if (step.kind === 'batch')
      return [arrow(`M${String(x)} ${String(lanes.dev - 4)}V${String(y + 20)}`), arrow(down(lanes.main))];

    return step.base === 'dev' ? [arrow(down(lanes.dev))] : step.base === 'main' ? [arrow(down(lanes.main))] : [];
  });

  return { lanes, nodes, arrows, width: Math.max(300, right - gap + 12), height: 432 };
}

/** The time between two dates, in its largest unit; empty when one is missing. */
export function flowDuration(from: string, to: string): string {
  const minutes = Math.round((Date.parse(to) - Date.parse(from)) / 60_000);

  if (Number.isNaN(minutes)) return '';

  return minutes < 60
    ? `${String(minutes)} min`
    : minutes < 48 * 60
      ? `${String(Math.round(minutes / 60))} h`
      : `${String(Math.round(minutes / 1440))} days`;
}

/** A pull request's number, leading to it on GitHub. */
function flowLink(rt: Pick<DashRuntime, 'el'>, number: number): HTMLAnchorElement {
  const link = rt.el('a', undefined, `#${String(number)}`);

  link.href = `https://github.com/mojo-molotov/figatellultimate/pull/${String(number)}`;

  return link;
}

/** Pull requests in a list, each with its number, its title and what `note` says of it. */
function flowList(
  rt: Pick<DashRuntime, 'el'>,
  steps: readonly FlowStep[],
  note: (step: FlowStep) => string,
): HTMLUListElement {
  const list = rt.el('ul', 'flow-list');

  for (const step of steps) {
    const item = rt.el('li');
    const said = note(step);

    item.append(flowLink(rt, step.number), step.title);

    if (said !== '') item.append(rt.el('span', 'muted', said));

    list.append(item);
  }

  return list;
}

/** The passes of a review, or why there are none to show. */
function flowReview(rt: Pick<DashRuntime, 'el'>, step: FlowStep): HTMLElement {
  if (step.review !== 'read' || step.passes.length === 0) {
    const text = rt.el(
      'p',
      'card-note',
      step.review === 'unreadable'
        ? 'Review not in the expected format. Read it on GitHub: '
        : step.reviewsOnGitHub > 0
          ? `Reviewed on GitHub (${String(step.reviewsOnGitHub)}): `
          : step.review === 'read'
            ? 'Not reviewed yet: '
            : 'No review in the description: ',
    );

    text.append(flowLink(rt, step.number));

    return text;
  }

  const wrap = rt.el('div', 'table-wrap');
  const table = rt.el('table');
  const head = rt.el('tr');
  const body = rt.el('tbody');
  const thead = rt.el('thead');

  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', `Review of #${String(step.number)}`);

  for (const label of ['Pass', 'Commit', 'Findings', 'Fixed in', 'Skills updated'])
    head.append(rt.el('th', label === 'Findings' ? 'num' : undefined, label));

  for (const { pass, head: read, findings, fixedBy, lesson } of step.passes) {
    const row = rt.el('tr');

    row.append(
      rt.el('td', undefined, pass),
      rt.el('td', 'mono', read.slice(0, 12)),
      rt.el('td', 'num', findings === null ? 'n/a' : String(findings)),
      rt.el('td', undefined, fixedBy === '' ? 'n/a' : fixedBy),
      rt.el('td', undefined, lesson === '' ? 'n/a' : lesson),
    );
    body.append(row);
  }

  thead.append(head);
  table.append(thead, body);
  wrap.append(table);

  return wrap;
}

/** Everything known of one pull request: its figures, what it carries, its review. */
function flowDetails(rt: DashRuntime, steps: readonly FlowStep[], step: FlowStep): HTMLElement {
  const card = rt.el('article', 'flow-card');
  const title = rt.el('h3');
  const facts = rt.el('div', 'flow-facts');
  const carried = steps.filter(({ train, batch }) => train === step.number || batch === step.number);
  const took = flowDuration(step.openedAt, step.mergedAt);

  title.append(flowLink(rt, step.number), ` ${step.title}`);

  for (const [text, tone] of [
    [step.isOpen ? 'open' : `merged ${step.mergedAt.slice(0, 10)}`, step.isOpen ? 'accent' : 'ok'],
    [`${step.kind} to ${step.base}`, 'neutral'],
    [
      `${String(step.files)} ${step.files === 1 ? 'file' : 'files'}, +${String(step.additions)} -${String(step.deletions)}`,
      'neutral',
    ],
    [took === '' ? '' : `merged in ${took}`, 'neutral'],
    [
      step.runs === null
        ? ''
        : `${String(step.runs.total - step.runs.failed)} of ${String(step.runs.total)} CI runs passed`,
      step.runs !== null && step.runs.failed > 0 ? 'warn' : 'neutral',
    ],
    [step.train === null ? '' : `on train #${String(step.train)}`, 'neutral'],
    [step.aboard === '' ? '' : `on ${step.aboard}`, 'accent'],
    [step.batch === null ? '' : `in batch #${String(step.batch)}`, 'neutral'],
    [step.isWaiting ? 'not on main yet' : '', 'accent'],
  ] as const)
    if (text !== '') facts.append(rt.el('span', `chip chip-${tone}`, text));

  card.append(title, facts);

  if (step.lacks.length > 0) card.append(rt.el('p', 'card-note', `Still needs ${step.lacks.join(', ')}.`));

  if (step.packages !== null && step.packages.length > 0)
    card.append(rt.el('p', 'card-note', `Packages: ${step.packages.join(', ')}.`));

  const issues = [...new Set([step, ...carried].flatMap((one) => one.issues))];

  if (issues.length > 0)
    card.append(rt.el('p', 'card-note', `Issues closed: ${issues.map((issue) => `#${String(issue)}`).join(', ')}.`));

  if (['train', 'batch', 'hotfix'].includes(step.kind) || step.review !== 'none' || step.reviewsOnGitHub > 0)
    card.append(rt.el('h4', undefined, 'Review'), flowReview(rt, step));

  if (carried.length > 0) {
    card.append(
      rt.el('h4', undefined, `${String(carried.length)} pull ${carried.length === 1 ? 'request' : 'requests'}`),
    );

    for (const [type, label] of [
      ['feature', 'Features'],
      ['fix', 'Fixes'],
      ['docs', 'Documentation'],
      ['tooling', 'Tooling'],
      ['other', 'Other'],
    ] as const) {
      const ofType = carried.filter((one) => one.type === type);

      if (ofType.length === 0) continue;

      const group = rt.el('details');

      group.open = carried.length <= 8;
      group.append(
        rt.el('summary', undefined, `${label}: ${String(ofType.length)}`),
        flowList(rt, ofType, (one) => (one.kind === 'change' ? '' : one.kind)),
      );
      card.append(group);
    }
  }

  return card;
}

function mountFlowOverview(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-overview');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const { trains, toDev, toMain, waiting } = onItsWay(steps);
  const others = [...toMain, ...toDev];
  const grid = rt.el('div', 'grid-2');

  const lacking = ({ lacks }: FlowStep): string =>
    lacks.length === 0 ? 'Ready to merge.' : `Still needs ${lacks.join(', ')}.`;

  const section = (heading: string, note: string, content: readonly HTMLElement[]): HTMLElement => {
    const card = rt.el('section', 'card');

    card.append(rt.el('h2', undefined, heading), rt.el('p', 'card-note', note), ...content);

    return card;
  };

  const aboard = [...new Set(steps.map((step) => step.aboard).filter((name) => name !== ''))];

  grid.append(
    section('Open pull requests', 'Trains first, then the others.', [
      ...trains.map((train) => {
        const box = rt.el('div', 'flow-card');
        const carried = steps.filter((step) => step.train === train.number);
        const title = rt.el('h3');

        title.append(flowLink(rt, train.number), ` ${train.title}`);
        box.append(
          title,
          rt.el('p', 'card-note', lacking(train)),
          flowList(rt, carried, () => ''),
        );

        return box;
      }),
      ...aboard.map((name) => {
        const box = rt.el('div', 'flow-card');

        box.append(
          rt.el('h3', undefined, name),
          rt.el('p', 'card-note', 'This train has no pull request yet.'),
          flowList(
            rt,
            steps.filter((step) => step.aboard === name),
            () => '',
          ),
        );

        return box;
      }),
      trains.length + others.length + aboard.length === 0
        ? rt.el('p', 'empty', 'No open pull requests')
        : flowList(rt, others, lacking),
    ]),
    section('Next batch', waiting.length === 0 ? 'main is up to date with dev.' : 'Merged into dev, not on main yet.', [
      ...[
        ['feature', 'Features'],
        ['fix', 'Fixes'],
        ['docs', 'Documentation'],
        ['tooling', 'Tooling'],
        ['other', 'Other'],
      ].flatMap(([type = '', label = '']) => {
        const ofType = waiting.filter((step) => step.type === type);

        if (ofType.length === 0) return [];

        const group = rt.el('details', 'flow-more');

        group.append(
          rt.el('summary', undefined, `${label}: ${String(ofType.length)}`),
          flowList(rt, ofType, () => ''),
        );

        return [group];
      }),
    ]),
  );

  const oddities = rt.arr(rt.f(raw, 'oddities')).map((oddity) => ({
    number: rt.n(rt.f(oddity, 'number')),
    what: rt.s(rt.f(oddity, 'what')),
  }));

  const list = rt.el('ul', 'flow-list');

  for (const { number, what } of oddities) {
    const item = rt.el('li');

    item.append(
      flowLink(rt, number),
      what,
      rt.el('span', 'muted', steps.find((step) => step.number === number)?.title ?? ''),
    );
    list.append(item);
  }

  panel.append(
    grid,
    section('Exceptions', 'Unusual merges, and trains whose CI failed, latest first.', [
      oddities.length === 0 ? rt.el('p', 'empty', 'No exceptions') : list,
    ]),
  );
}

/** What each mark of a drawing answers to: a click, the pointer, and the keys. One is reached by Tab, the others by arrows. */
function flowKeys(
  rt: Pick<DashRuntime, 'tip' | 'hideTip'>,
  box: HTMLElement,
  byNumber: ReadonlyMap<number, FlowStep>,
  drawn: readonly { readonly number: number; readonly x: number; readonly group: SVGElement }[],
  on: { readonly pick: (number: number) => void; readonly reach: (number: number) => void },
): void {
  drawn.forEach(({ number, x, group }, index) => {
    group.addEventListener('click', () => {
      on.pick(number);
    });
    group.addEventListener('mousemove', (event) => {
      if (event instanceof MouseEvent) rt.tip(event, `#${String(number)} ${byNumber.get(number)?.title ?? ''}`);
    });
    group.addEventListener('mouseleave', rt.hideTip);
    group.addEventListener('focus', () => {
      // Inside its box alone: the page stays where the reader put it.
      if (x - 60 < box.scrollLeft) box.scrollLeft = x - 60;
      else if (x + 60 > box.scrollLeft + box.clientWidth) box.scrollLeft = x + 60 - box.clientWidth;
    });
    group.addEventListener('keydown', (event) => {
      if (!(event instanceof KeyboardEvent)) return;

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        on.pick(number);

        return;
      }

      const to = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: drawn.length - 1 }[event.key];
      const next = to === undefined ? undefined : drawn[to];

      if (next === undefined || to === -1) return;

      event.preventDefault();
      on.reach(next.number);
      next.group.focus({ preventScroll: true });
    });
  });
}

function mountFlow(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-flow');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const byNumber = new Map(steps.map((step) => [step.number, step]));
  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const ctls = rt.el('div', 'controls');
  const amount = rt.el('select', 'select-input');
  const frame = rt.el('div', 'flow-frame');
  const box = rt.el('div', 'flow-box');
  const inspector = rt.el('div', 'flow-inspector');
  const more = rt.el('details', 'flow-more');
  const table = rt.el('div', 'table-wrap');
  let picked = 0;
  let reached = 0;

  amount.setAttribute('aria-label', 'Pull requests shown');

  for (const [value, label] of [
    ['40', 'The last 40'],
    ['120', 'The last 120'],
    ['0', 'All'],
  ] as const) {
    const option = rt.el('option', undefined, label);

    option.value = value;
    amount.append(option);
  }

  box.tabIndex = -1;
  inspector.setAttribute('aria-live', 'polite');
  table.tabIndex = 0;
  table.setAttribute('role', 'group');
  table.setAttribute('aria-label', 'Pull request list');

  const inspect = (): void => {
    const step = byNumber.get(picked);

    inspector.textContent = '';
    inspector.append(
      step === undefined
        ? rt.el('p', 'card-note', 'Select a pull request to see its details.')
        : flowDetails(rt, steps, step),
    );
  };

  const draw = (): void => {
    const layout = flowLayout(steps, Number(amount.value));
    const { lanes, nodes, arrows, width, height } = layout;
    const size = { height: String(height) };

    const names = rt.svg('svg', { ...size, class: 'flow-lanes', width: '64', viewBox: `0 0 64 ${String(height)}` });

    const svg = rt.svg('svg', {
      ...size,
      class: 'flow-svg',
      width: String(width),
      viewBox: `0 0 ${String(width)} ${String(height)}`,
    });

    names.setAttribute('aria-hidden', 'true');
    svg.setAttribute('role', 'group');
    svg.setAttribute(
      'aria-label',
      'Pull requests, oldest to latest. Use the arrow keys to move, Enter to see the details.',
    );

    for (const [name, y] of Object.entries(lanes)) {
      const label = rt.svg('text', { x: '10', y: String(y + 4) });

      label.textContent = name;
      names.append(label);
      svg.append(
        rt.svg('line', {
          x1: '0',
          x2: String(width),
          y1: String(y),
          y2: String(y),
          class: name === 'main' || name === 'dev' ? 'flow-branch' : 'flow-lane',
        }),
      );
    }

    const wires = rt.svg('g', {});

    rt.arrowDefs(svg, 'flow');
    svg.append(wires);

    const lines = arrows.map(({ from, path, isOpen }) => {
      const line = rt.svg('path', {
        d: path,
        class: isOpen ? 'flow-arrow open' : 'flow-arrow',
        'marker-end': 'url(#flow-muted)',
      });

      wires.append(line);

      // Dashes counted back from the arrow's head: on a stem that several share, theirs fall in the same places.
      if (isOpen && line instanceof SVGPathElement)
        line.setAttribute('stroke-dashoffset', String(-(line.getTotalLength() % 8)));

      return { from, line };
    });

    if (!nodes.some(({ number }) => number === reached)) reached = nodes.at(-1)?.number ?? 0;

    // Selected and no longer drawn, it would dim everything that is.
    if (!nodes.some(({ number }) => number === picked)) picked = 0;

    const drawn = nodes.map(({ number, x, y, isWide, isOpen }) => {
      const step = byNumber.get(number);

      const group = rt.svg('g', {
        class: isOpen ? 'flow-node open' : 'flow-node',
        role: 'button',
        tabindex: number === reached ? '0' : '-1',
      });

      const passes = (step?.passes ?? []).filter(({ pass }) => /^\d+$/.test(pass)).length;
      const read = passes === 0 ? '' : `, ${String(passes)} ${passes === 1 ? 'pass' : 'passes'} of review`;

      group.setAttribute('aria-label', `#${String(number)}, ${step?.kind ?? ''}: ${step?.title ?? ''}${read}`);
      // A finger's worth of room around a small mark.
      group.append(
        rt.svg('rect', { x: String(x - 24), y: String(y - 22), width: '48', height: '44', fill: 'transparent' }),
      );
      group.append(
        isWide
          ? rt.svg('rect', { class: 'shape', x: String(x - 21), y: String(y - 12), width: '42', height: '24', rx: '5' })
          : rt.svg('circle', { class: 'shape', cx: String(x), cy: String(y), r: '8' }),
      );

      const text = rt.svg('text', { x: String(x), y: String(isWide ? y + 4 : y + 24), 'text-anchor': 'middle' });

      if (isWide) text.setAttribute('class', 'in');

      text.textContent = `#${String(number)}`;
      group.append(text);

      svg.append(group);

      // How many times it was read, at its corner; none is not zero, the inspector says why. Beside the button rather
      // than in it: its name says the passes in words.
      if (passes > 0) {
        const badge = rt.svg('g', { class: 'flow-badge', 'aria-hidden': 'true' });
        const count = rt.svg('text', { x: String(x + 21), y: String(y - 10), 'text-anchor': 'middle' });

        count.textContent = String(passes);
        badge.append(rt.svg('circle', { cx: String(x + 21), cy: String(y - 14), r: '8' }), count);
        svg.append(badge);
      }

      return { number, x, group };
    });

    const mark = (): void => {
      const { carried, carriers } = carriedBy(steps, picked);
      const on = new Set([...carried, ...carriers]);

      svg.setAttribute('class', picked === 0 ? 'flow-svg' : 'flow-svg picking');

      for (const { number, group } of drawn) {
        group.classList.toggle('on', on.has(number));
        group.classList.toggle('picked', number === picked);
        group.setAttribute('aria-pressed', String(number === picked));
        group.setAttribute('tabindex', number === reached ? '0' : '-1');
      }

      for (const { from, line } of lines) {
        const isOn = from === picked || on.has(from);

        line.classList.toggle('on', isOn);

        // Above the others, on the stem they share.
        if (isOn) wires.append(line);

        line.setAttribute('marker-end', `url(#flow-${isOn ? 'path' : 'muted'})`);
      }
    };

    const pick = (number: number): void => {
      picked = picked === number ? 0 : number;
      reached = number;
      mark();
      inspect();
    };

    flowKeys(rt, box, byNumber, drawn, {
      pick,
      reach: (number) => {
        reached = number;
        mark();
      },
    });

    frame.textContent = '';
    box.textContent = '';
    box.append(svg);
    frame.append(names, box);
    mark();
    box.scrollLeft = width;

    const rows = rt.el('table');
    const thead = rt.el('thead');
    const header = rt.el('tr');
    const body = rt.el('tbody');

    for (const label of ['Pull request', 'Type', 'Title', 'Merged into', 'Merged on'])
      header.append(rt.el('th', undefined, label));

    for (const step of steps.filter((one) => nodes.some(({ number }) => number === one.number)).reverse()) {
      const { number } = step;
      const row = rt.el('tr');
      const cell = rt.el('td', 'mono');

      cell.append(flowLink(rt, number));
      row.append(
        cell,
        rt.el('td', undefined, step.kind),
        rt.el('td', undefined, step.title),
        rt.el(
          'td',
          undefined,
          [
            step.train === null ? step.base : `train #${String(step.train)}`,
            step.batch === null ? '' : `batch #${String(step.batch)}`,
          ]
            .filter((text) => text !== '')
            .join(', '),
        ),
        rt.el('td', 'mono', step.isOpen ? 'open' : step.mergedAt.slice(0, 10)),
      );
      body.append(row);
    }

    thead.append(header);
    rows.append(thead, body);
    table.textContent = '';
    table.append(rows);
  };

  amount.addEventListener('change', () => {
    draw();
    inspect();
  });
  // A hidden box has no width: the latest merges come into view as its tab opens.
  window.addEventListener('dash:tab', () => {
    if (box.scrollLeft === 0) box.scrollLeft = box.scrollWidth;
  });
  ctls.append(amount);
  head.append(rt.el('h2', undefined, 'Flow'), ctls);
  more.append(rt.el('summary', undefined, 'Pull request list'), table);
  draw();
  inspect();
  card.append(
    head,
    frame,
    rt.legend([
      { color: 'var(--fg-soft)', label: 'main and dev', shape: 'line' },
      { color: 'var(--fg-soft)', label: 'Pull request', shape: 'dot' },
      { color: 'var(--fg-soft)', label: 'Train, batch, release, hotfix' },
      { color: 'var(--fg-soft)', label: 'Open', shape: 'dash' },
      { color: 'var(--ok)', label: 'Review passes', shape: 'dot' },
      { color: 'var(--accent)', label: 'Selected', shape: 'dot' },
    ]),
    inspector,
    more,
  );
  panel.append(card);
}

/** The trains on one track, the latest last: a car for each pull request, and the locomotive in front, on the right. */
export function trainLayout(
  steps: readonly Pick<FlowStep, 'number' | 'kind' | 'head' | 'base' | 'isOpen' | 'train'>[],
) {
  const trainOf = flowTrains(steps);
  const car = 70;
  const coupling = 8;
  let right = 24;

  const trains = steps
    .filter(({ kind }) => kind === 'train')
    .map(({ number }) => {
      const left = right;

      const cars = steps
        .filter((step) => trainOf.get(step.number) === number)
        .map((step, index) => ({ number: step.number, x: left + index * (car + coupling) }));

      const x = left + cars.length * (car + coupling);

      right = x + 94 + 64;

      return { number, left, x, cars };
    });

  return { trains, car, width: Math.max(300, right - 40) };
}

/**
 * The batches on their belt, the latest last: the more changes a parcel holds, the larger it is, within limits. One
 * still open has no count: what it takes is known once it is merged.
 */
export function parcelLayout(steps: readonly Pick<FlowStep, 'number' | 'kind' | 'batch' | 'isOpen'>[]) {
  let right = 32;

  const parcels = steps
    .filter(({ kind }) => ['batch', 'release', 'hotfix'].includes(kind))
    .map(({ number, kind, isOpen }) => {
      const held = steps.filter((step) => step.batch === number && !['train', 'back-merge'].includes(step.kind)).length;

      const size = Math.round(Math.min(118, 72 + 5 * Math.sqrt(held)));
      const x = right;

      right += size + 40;

      return { number, kind, count: isOpen ? null : held, size, x };
    });

  return { parcels, width: Math.max(300, right - 8) };
}

/**
 * A drawing that scrolls sideways inside its tab, each of its marks a button that opens the details under it. `leads`
 * are the marks its list goes to, the latest one open first.
 */
function flowStrip(
  rt: DashRuntime,
  steps: readonly FlowStep[],
  strip: {
    readonly heading: string;
    readonly note: string;
    readonly label: string;
    readonly width: number;
    /** Where the drawing starts, above it nothing is drawn. */
    readonly top: number;
    readonly height: number;
    readonly ground: readonly SVGElement[];
    readonly leads: readonly number[];
    /** `lead` is the one of `leads` the mark goes with. */
    readonly marks: readonly {
      readonly number: number;
      readonly lead: number;
      readonly x: number;
      readonly parts: readonly SVGElement[];
    }[];
  },
): HTMLElement {
  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const text = rt.el('div');
  const ctls = rt.el('div', 'controls');
  const choice = rt.el('select', 'select-input');
  const frame = rt.el('div', 'flow-frame');
  const box = rt.el('div', 'flow-box');
  const inspector = rt.el('div', 'flow-inspector');
  const byNumber = new Map(steps.map((step) => [step.number, step]));
  let picked = strip.leads.at(-1) ?? 0;
  let reached = picked;
  let isCentered = false;

  const svg = rt.svg('svg', {
    class: 'flow-svg',
    width: String(strip.width),
    height: String(strip.height),
    viewBox: `0 ${String(strip.top)} ${String(strip.width)} ${String(strip.height)}`,
    role: 'group',
    'aria-label': strip.label,
  });

  svg.append(...strip.ground);

  const drawn = strip.marks.map(({ number, x, parts }) => {
    const step = byNumber.get(number);

    const group = rt.svg('g', {
      class: step?.isOpen === true ? 'flow-node open' : 'flow-node',
      role: 'button',
      'aria-label': `#${String(number)}, ${step?.kind ?? ''}: ${step?.title ?? ''}`,
    });

    group.append(...parts);
    svg.append(group);

    return { number, x, group };
  });

  const show = (): void => {
    const step = byNumber.get(picked);
    const { carried } = carriedBy(steps, picked);

    for (const { number, group } of drawn) {
      group.classList.toggle('picked', number === picked);
      group.classList.toggle('on', carried.includes(number));
      group.setAttribute('aria-pressed', String(number === picked));
    }

    choice.value = String(strip.marks.find(({ number }) => number === picked)?.lead ?? picked);
    inspector.textContent = '';

    if (step !== undefined) inspector.append(flowDetails(rt, steps, step));
  };

  // Moving opens nothing: a screen reader would read a whole card at each arrow.
  const reach = (number: number): void => {
    reached = number;

    for (const one of drawn) one.group.setAttribute('tabindex', one.number === reached ? '0' : '-1');
  };

  const pick = (number: number): void => {
    picked = number;
    reach(number);
    show();
  };

  const center = (): void => {
    // A hidden box has no width.
    if (box.clientWidth === 0) return;

    isCentered = true;

    const x = drawn.find(({ number }) => number === picked)?.x ?? strip.width;

    box.scrollLeft = x - box.clientWidth / 2;
  };

  for (const number of [...strip.leads].reverse()) {
    const step = byNumber.get(number);

    const option = rt.el(
      'option',
      undefined,
      `#${String(number)}, ${step?.isOpen === true ? 'open' : (step?.mergedAt ?? '').slice(0, 10)}`,
    );

    option.value = String(number);
    choice.append(option);
  }

  flowKeys(rt, box, byNumber, drawn, { pick, reach });
  choice.setAttribute('aria-label', `${strip.heading}: go to`);
  choice.addEventListener('change', () => {
    pick(Number(choice.value));
    center();
  });
  // The latest comes into view the first time its tab opens; after that, the drawing stays where the reader left it.
  window.addEventListener('dash:tab', () => {
    if (!isCentered) center();
  });
  box.tabIndex = -1;
  inspector.setAttribute('aria-live', 'polite');
  text.append(rt.el('h2', undefined, strip.heading), rt.el('p', 'card-note', strip.note));
  ctls.append(choice);
  head.append(text, ctls);
  box.append(svg);
  frame.append(box);

  // On paper nothing scrolls: a list takes the drawing's place.
  const printed = flowList(
    rt,
    strip.leads.flatMap((number) => byNumber.get(number) ?? []).reverse(),
    (step) => `${step.isOpen ? 'open' : step.mergedAt.slice(0, 10)}, ${step.kind} to ${step.base}`,
  );

  printed.classList.add('flow-printed');
  card.append(head, frame, printed, inspector);
  pick(picked);
  requestAnimationFrame(center);

  return card;
}

function mountFlowTrains(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-trains');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const { trains, car, width } = trainLayout(steps);

  if (trains.length === 0) {
    panel.append(rt.el('p', 'empty', 'No trains yet'));

    return;
  }

  const label = (x: number, y: number, text: string, name: string): SVGElement => {
    const node = rt.svg('text', { x: String(x), y: String(y), 'text-anchor': 'middle', class: name });

    node.textContent = text;

    return node;
  };

  const wheel = (x: number, r: number): SVGElement =>
    rt.svg('circle', { class: 'shape inner', cx: String(x), cy: String(110 - r), r: String(r) });

  const area = (x: number, size: number): SVGElement =>
    rt.svg('rect', { x: String(x), y: '44', width: String(size), height: '68', fill: 'transparent' });

  const ground = [
    rt.svg('line', { class: 'flow-ties', x1: '0', x2: String(width), y1: '115', y2: '115' }),
    rt.svg('line', { class: 'flow-rail', x1: '0', x2: String(width), y1: '111', y2: '111' }),
    ...trains.flatMap(({ number, left, x, cars }) => {
      const step = steps.find((one) => one.number === number);
      const day = step?.isOpen === true ? 'open' : (step?.mergedAt ?? '').slice(0, 10);

      return [
        // Between two cars only: a selected one lets what is behind it show.
        ...cars.map((one) =>
          rt.svg('line', {
            class: 'flow-coupling',
            x1: String(one.x + car),
            x2: String(one.x + car + 8),
            y1: '94',
            y2: '94',
          }),
        ),
        label((left + x + 94) / 2, 140, day, 'flow-caption'),
      ];
    }),
  ];

  const marks = trains.flatMap(({ number, x, cars }) => [
    ...cars.map((one) => ({
      number: one.number,
      lead: number,
      x: one.x + car / 2,
      parts: [
        area(one.x, car),
        rt.svg('rect', { class: 'shape', x: String(one.x), y: '62', width: String(car), height: '40', rx: '5' }),
        wheel(one.x + 16, 5),
        wheel(one.x + car - 16, 5),
        label(one.x + car / 2, 79, `#${String(one.number)}`, 'in'),
        label(one.x + car / 2, 93, steps.find((step) => step.number === one.number)?.type ?? '', 'in kind'),
      ],
    })),
    {
      number,
      lead: number,
      x: x + 47,
      parts: [
        area(x, 94),
        rt.svg('path', {
          class: 'shape',
          transform: `translate(${String(x)} 2)`,
          d: 'M0 100V50Q0 47 3 47H31Q34 47 34 50V66H54V56H50V51H67V56H63V66H72Q84 66 84 78V86L94 100Z',
        }),
        rt.svg('rect', { class: 'shape inner', x: String(x + 8), y: '57', width: '18', height: '13', rx: '2' }),
        wheel(x + 16, 7),
        wheel(x + 44, 7),
        wheel(x + 70, 7),
        label(x + 45, 88, `#${String(number)}`, 'in'),
      ],
    },
  ]);

  panel.append(
    flowStrip(rt, steps, {
      heading: 'Trains',
      note: 'A train groups several pull requests, reviewed and merged into dev together.',
      label: 'Trains, oldest to latest. Use the arrow keys to move, Enter to see the details.',
      width,
      top: 24,
      height: 132,
      ground,
      leads: trains.map(({ number }) => number),
      marks,
    }),
  );
}

function mountFlowBatches(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-batches');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const { parcels, width } = parcelLayout(steps);

  if (parcels.length === 0) {
    panel.append(rt.el('p', 'empty', 'No batches yet'));

    return;
  }

  const belt = 134;

  const label = (x: number, y: number, text: string, name: string): SVGElement => {
    const node = rt.svg('text', { x: String(x), y: String(y), 'text-anchor': 'middle', class: name });

    node.textContent = text;

    return node;
  };

  const ground = [
    rt.svg('rect', { class: 'flow-belt', x: '6', y: String(belt), width: String(width - 12), height: '20', rx: '10' }),
    ...Array.from({ length: Math.floor((width - 32) / 26) + 1 }, (_, index) =>
      rt.svg('circle', { class: 'flow-roller', cx: String(16 + index * 26), cy: String(belt + 10), r: '5' }),
    ),
    ...parcels.map(({ number, x, size }) => {
      const step = steps.find((one) => one.number === number);

      return label(
        x + size / 2,
        belt + 40,
        step?.isOpen === true ? 'open' : (step?.mergedAt ?? '').slice(0, 10),
        'flow-caption',
      );
    }),
  ];

  const marks = parcels.map(({ number, kind, count, size, x }) => {
    const height = Math.round(size * 0.8);
    const top = belt - height - 1;
    const middle = x + size / 2;

    return {
      number,
      lead: number,
      x: middle,
      parts: [
        rt.svg('rect', {
          class: 'shape',
          x: String(x),
          y: String(top),
          width: String(size),
          height: String(height),
          rx: '4',
        }),
        rt.svg('path', {
          class: 'flow-tape',
          d: `M${String(x)} ${String(top + 14)}H${String(x + size)}M${String(middle - 7)} ${String(top)}v22h14v-22`,
        }),
        label(middle, top + height / 2 + 9, `#${String(number)}`, 'in'),
        label(
          middle,
          top + height / 2 + 23,
          kind === 'batch' && count !== null ? `${String(count)} ${count === 1 ? 'change' : 'changes'}` : kind,
          'in kind',
        ),
      ],
    };
  });

  panel.append(
    flowStrip(rt, steps, {
      heading: 'Batches',
      note: 'A batch takes what is ready on dev to main. Releases and hotfixes are shown too.',
      label: 'Batches, oldest to latest. Use the arrow keys to move, Enter to see the details.',
      width,
      top: 12,
      height: 178,
      ground,
      leads: parcels.map(({ number }) => number),
      marks,
    }),
  );
}

function mountFlowReviews(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-reviews');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const passesOf = ({ passes }: FlowStep) => passes.filter(({ pass }) => /^\d+$/.test(pass));
  const trains = steps.filter((step) => step.kind === 'train' && step.review === 'read').reverse();
  const most = Math.max(3, ...trains.map((step) => passesOf(step).length));
  const card = rt.el('section', 'card');
  const bars = rt.el('div', 'bar-list');

  for (const step of trains) {
    const passes = passesOf(step);
    const unknown = passes.some(({ findings }) => findings === null);
    const found = passes.reduce((total, { findings }) => total + (findings ?? 0), 0);

    bars.append(
      rt.barRow(
        `#${String(step.number)} ${step.head.replace('train/', '')}`,
        (passes.length / most) * 100,
        passes.length === 0
          ? 'no review yet'
          : `${String(passes.length)} ${passes.length === 1 ? 'pass' : 'passes'}, ${unknown ? 'findings n/a' : `${String(found)} ${found === 1 ? 'finding' : 'findings'}`}`,
        passes.length > 2 ? 'warn' : 'accent',
        (2 / most) * 100,
      ),
    );
  }

  card.append(
    rt.el('h2', undefined, 'Review passes per train'),
    rt.el('p', 'card-note', 'The target is two passes. One train in five, picked at random, gets a third.'),
    trains.length === 0 ? rt.el('p', 'empty', 'No trains with a review in the expected format') : bars,
  );

  const others = steps
    .filter((step) => step.review !== 'none' || step.kind === 'train' || step.reviewsOnGitHub > 0)
    .reverse();

  const list = rt.el('section', 'card');

  list.append(
    rt.el('h2', undefined, 'All reviews'),
    rt.el('p', 'card-note', 'Latest first, from the pull request descriptions. Severity is not recorded.'),
  );

  for (const step of others) {
    const box = rt.el('article', 'flow-card');
    const title = rt.el('h3');

    box.style.marginTop = 'var(--gutter)';
    title.append(flowLink(rt, step.number), ` ${step.title}`);
    box.append(title, flowReview(rt, step));
    list.append(box);
  }

  panel.append(card, list);
}

/**
 * Renders the Gitflow dashboard.
 *
 * @param data - `gitflow.json`, as `gitflow-report.ts` writes it.
 * @param options - Its run, and its place among the published ones.
 * @returns The page, or `undefined` without a pull request to show.
 *
 * @example
 * renderGitflowDashboard(JSON.parse(readFileSync('files/gitflow.json', 'utf8')), { run: '12' });
 */
export function renderGitflowDashboard(data: unknown, options: DashboardRun = {}): string | undefined {
  const steps = arr(f(data, 'steps'));

  if (steps.length === 0) return undefined;

  const count = (test: (step: unknown) => boolean): number => steps.filter(test).length;
  const isMerged = (step: unknown): boolean => f(step, 'state') === 'merged';
  const trains = count((step) => f(step, 'kind') === 'train' && isMerged(step));
  const batches = count((step) => f(step, 'kind') === 'batch' && isMerged(step));

  const waiting = count((step) => f(step, 'isWaiting') === true);

  const open = count((step) => !isMerged(step));
  const oddities = arr(f(data, 'oddities')).length;

  return renderDashboardPage({
    family: 'gitflow',
    title: 'Gitflow',
    subtitle: `${String(waiting)} ${waiting === 1 ? 'change' : 'changes'} waiting for the next batch, ${String(open)} open pull ${open === 1 ? 'request' : 'requests'}.`,
    ...options,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'flow', label: 'Flow' },
      { id: 'trains', label: 'Trains', badge: String(count((step) => f(step, 'kind') === 'train')) },
      { id: 'batches', label: 'Batches' },
      { id: 'reviews', label: 'Reviews' },
    ],
    kpis: [
      { label: 'Waiting for a batch', tab: 'overview', value: String(waiting) },
      { label: 'Trains merged', tab: 'trains', value: String(trains) },
      { label: 'Batches merged', tab: 'batches', value: String(batches) },
      {
        label: 'Merges avoided',
        tab: 'trains',
        value: String(num(f(data, 'spared'))),
        sub: 'thanks to trains',
      },
      { label: 'Exceptions', tab: 'overview', value: String(oddities) },
    ],
    data,
    extraStyle: GITFLOW_STYLE,
    clientHelpers: [
      flowSteps,
      carriedBy,
      onItsWay,
      flowTrains,
      flowLayout,
      flowDuration,
      flowLink,
      flowList,
      flowReview,
      flowDetails,
      flowKeys,
      flowStrip,
      trainLayout,
      parcelLayout,
    ],
    clientFns: [mountFlowOverview, mountFlow, mountFlowTrains, mountFlowBatches, mountFlowReviews],
  });
}
