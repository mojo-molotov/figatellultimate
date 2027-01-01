import { Window } from 'happy-dom';
import { describe, expect, it, vi } from 'vitest';

import {
  carOf,
  carriedBy,
  flowDuration,
  flowLayout,
  flowSteps,
  parcelLayout,
  pipelineAt,
  renderGitflowDashboard,
  trainLayout,
} from '../dashboards/gitflow.ts';
import { arr, f, num, str } from '../dashboards/kit.ts';
import {
  endedRuns,
  askingAgain,
  gitflowFacts,
  gitflowMarkdown,
  historyCommits,
  readPulls,
  type History,
  type Pull,
  type Step,
} from '../gitflow-report.ts';

const REVIEWED = [
  '## Review',
  '',
  '| Pass | Head read | Findings | Concerns | Fixed by | Lesson |',
  '| --- | --- | --- | --- | --- | --- |',
  '| 1 | `aaa` | 3 | #5 | #6 | gitflow, commits |',
  '| 2 | `bbb` | some | | answered: no | |',
].join('\n');

/** A pull request merged the day of its number, its commit `c<number>`, unless said otherwise. */
const pull = (number: number, head: string, base: string, over: Partial<Pull> = {}): Pull => {
  const at = `2026-01-${String(number).padStart(2, '0')}T00:00:00Z`;

  return {
    number,
    title: `feat(core): change ${String(number)}`,
    head,
    fork: false,
    base,
    state: 'merged',
    isDraft: false,
    hasConflict: false,
    openedAt: at,
    mergedAt: at,
    closedAt: at,
    sha: `c${String(number)}`,
    additions: 1,
    deletions: 2,
    files: 3,
    issues: [],
    body: '',
    reviewsOnGitHub: 0,
    checks: [],
    ...over,
  };
};

const open = { state: 'open', mergedAt: null, closedAt: null, sha: null } as const;

/** Squashes before trains, a first train and its wagon, a batch, a hotfix, and what is still on its way. */
const pulls = [
  pull(1, 'feature/a', 'dev'),
  pull(2, 'fix/b', 'dev', { title: 'fix(cli): b' }),
  pull(3, 'batch/2026-01-03', 'main'),
  pull(4, 'feature/c', 'train/2026-01-07', { issues: [40] }),
  pull(5, 'feature/d', 'train/2026-01-07', { title: 'docs: d' }),
  pull(6, 'wagon/e', 'train/2026-01-07', { title: 'fix(tooling): e' }),
  pull(7, 'train/2026-01-07', 'dev', { title: 'chore: train', body: REVIEWED }),
  pull(8, 'hotfix/f', 'main'),
  pull(9, 'main', 'dev'),
  pull(10, 'hotfix/g', 'main'),
  pull(11, 'feature/h', 'dev'),
  pull(12, 'train/2026-01-12', 'dev', { title: 'chore: train' }),
  pull(13, 'feature/i', 'train/2026-01-14'),
  pull(14, 'feature/j', 'dev', { ...open, checks: [{ name: 'Lint', state: 'failed' }], hasConflict: true }),
  pull(15, 'feature/k', 'dev', { state: 'closed', mergedAt: null, sha: null }),
  pull(16, 'train/2026-01-16', 'dev', { ...open, body: '## Review\n\nUnder way.', checks: [] }),
  // Its branch was deleted, and no pull request took it to dev.
  pull(17, 'feature/l', 'train/2026-01-18'),
  pull(18, 'hotfix/m', 'main', { ...open, checks: [{ name: 'Lint', state: 'passed' }], hasConflict: null }),
];

const MERGES = new Set([3, 7, 8, 9, 12]);

const history: History = {
  // The commit of 1 is on no branch read.
  commits: new Map(
    pulls
      .filter(({ number, sha }) => sha !== null && number !== 1 && number !== 17)
      .map(({ number }) => [
        `c${String(number)}`,
        { parents: MERGES.has(number) ? 2 : 1, files: ['packages/ui/a.ts', 'packages/core/b.ts', 'README.md'] },
      ]),
  ),
  brought: new Map([
    ['c3', new Set(['c1', 'c2', 'c3'])],
    ['c8', new Set(['c8', 'x'])],
    ['c10', new Set(['c10'])],
  ]),
  dev: new Set(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c11', 'c12']),
  waiting: new Set(['c4', 'c5', 'c6', 'c7', 'c9', 'c11', 'c12']),
};

const facts = gitflowFacts(pulls, history, new Map([['train/2026-01-07', { total: 3, failed: 1 }]]));

const step = (number: number): Step => {
  const found = facts.steps.find((one) => one.number === number);

  if (found === undefined) throw new Error(`#${String(number)} is not in the flow`);

  return found;
};

describe('the gitflow report', () => {
  it('keeps newlines and record separators inside raw Git paths', () => {
    const paths = ['\nfirst.md', 'a\nb.md', 'a\x1eb.md', ' space '];

    const log = [
      '',
      'merge left right',
      '\n' + paths.join('\0'),
      '',
      'empty parent',
      '',
      'root ',
      '\nlast.md',
      '',
    ].join('\0');

    expect([...historyCommits(log)]).toEqual([
      ['merge', { parents: 2, files: paths }],
      ['empty', { parents: 1, files: [] }],
      ['root', { parents: 0, files: ['last.md'] }],
    ]);
    expect(historyCommits('').size).toBe(0);
  });

  it('orders what was merged, then what is open, and sets apart what was closed', () => {
    expect(facts.steps.map(({ number }) => number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 17, 14, 16, 18,
    ]);
    expect(facts.refused).toEqual([{ number: 15, title: 'feat(core): change 15', closedAt: '2026-01-15T00:00:00Z' }]);
  });

  it.each([
    [1, 'change', 'feature', null, null, 3],
    [2, 'change', 'fix', 'squash', null, 3],
    [3, 'batch', 'feature', 'merge', null, null],
    [4, 'change', 'feature', 'squash', 7, null],
    [5, 'change', 'docs', 'squash', 7, null],
    [6, 'wagon', 'tooling', 'squash', 7, null],
    [7, 'train', 'tooling', 'merge', null, null],
    [9, 'back-merge', 'feature', 'merge', null, null],
  ] as const)('tells what #%i is, how it joined and what carried it', (number, kind, type, method, train, batch) => {
    expect(step(number)).toMatchObject({ kind, type, method, train, batch });
  });

  it('says what it cannot know, never zero nor none', () => {
    expect(step(1)).toMatchObject({ method: null, packages: null });
    expect(step(2).packages).toEqual(['core', 'ui']);
    expect(step(7).runs).toEqual({ total: 3, failed: 1 });
    expect(step(12).runs).toBeNull();
  });

  it('reads the passes of a review, and says when there is none or no table', () => {
    expect(step(7).review).toEqual({
      state: 'read',
      passes: [
        { pass: '1', head: 'aaa', findings: 3, fixedBy: '#6', lesson: 'gitflow, commits' },
        { pass: '2', head: 'bbb', findings: null, fixedBy: 'answered: no', lesson: '' },
      ],
    });
    expect(step(12).review).toEqual({ state: 'none' });
    expect(step(16).review).toEqual({ state: 'unreadable' });
  });

  it('names what stands out, the latest first', () => {
    expect(facts.oddities).toEqual([
      { number: 12, what: 'Merged without a recorded review.' },
      { number: 11, what: 'Merged into dev without a train.' },
      { number: 10, what: 'Not merged back into dev.' },
      { number: 10, what: 'Merged into main with a squash instead of a merge commit.' },
      { number: 7, what: 'CI failed in 1 of 3 runs, 1 wagon added.' },
    ]);
  });

  it('says what is on its way, and what an open pull request lacks', () => {
    expect(facts.steps.filter(({ isWaiting }) => isWaiting).map(({ number }) => number)).toEqual([4, 5, 6, 11]);
    expect(facts.steps.filter(({ aboard }) => aboard !== null)).toMatchObject([
      { number: 13, aboard: 'train/2026-01-14', train: null },
    ]);
    expect(step(14).lacks).toEqual(['its conflicts resolved', 'Lint to pass']);
    expect(step(16).lacks).toEqual(['its checks to run', 'a review']);
    expect(step(18).lacks).toEqual(['a check for conflicts', 'a review']);
  });

  it.each([
    ['train/2026-01-01', '1', '3', '#6', ['a second pass']],
    ['train/2026-01-01', '1', '3', 'answered: seen in #6, wrong', []],
    ['train/2026-01-01', '1', '3', '', ['an answer to pass 1']],
    ['train/2026-01-01', '1', '3', 'later', ['an answer to pass 1']],
    ['train/2026-01-01', '1', '0', '', []],
    ['train/2026-01-01', 'proof', '0', '', ['a review']],
    ['hotfix/x', '1', '3', '0123456789ab', ['a second pass']],
    ['hotfix/x', '1', '3', '#6', ['an answer to pass 1']],
  ])('asks of %s, pass %s with %s findings, "%s", what the merge will', (head, pass, findings, fixedBy, lacks) => {
    const body = `${REVIEWED.split('\n').slice(0, 4).join('\n')}\n| ${pass} | \`aaa\` | ${findings} | a | ${fixedBy} | |`;
    const base = head.startsWith('hotfix') ? 'main' : 'dev';
    const train = pull(1, head, base, { ...open, body, checks: [{ name: 'Lint', state: 'passed' }] });

    expect(gitflowFacts([train], history, new Map()).steps[0]?.lacks).toEqual(lacks);
  });

  it('counts the merges that trains spared, wagons aside, and writes figures alone', () => {
    const markdown = gitflowMarkdown(facts);

    // Two passengers of the first train joined dev in one merge; the second train had none.
    expect(facts.spared).toBe(1);
    expect(markdown).toContain('| Trains merged into dev | 2 |');
    expect(markdown).toContain('| Changes on dev, not on main | 4 |');
    expect(markdown).not.toContain('feature/');
    expect(markdown).not.toContain('feat(');
  });
});

describe('what is read from GitHub', () => {
  it('counts the runs that passed or failed, never one cancelled or still running as passed', () => {
    expect(endedRuns(['success', 'cancelled', null, 'failure', 'success', 'timed_out'])).toEqual({
      total: 4,
      failed: 2,
    });
    expect(endedRuns([null, 'cancelled'])).toEqual({ total: 0, failed: 0 });
  });

  const node = {
    number: 1,
    title: 'fix: a',
    body: '',
    state: 'OPEN',
    isDraft: false,
    mergeable: 'UNKNOWN',
    headRefName: 'fix/a',
    isCrossRepository: false,
    baseRefName: 'dev',
    createdAt: '2026-01-01T00:00:00Z',
    mergedAt: null,
    closedAt: null,
    additions: 1,
    deletions: 1,
    changedFiles: 1,
    mergeCommit: null,
    closingIssuesReferences: { nodes: [] },
    reviews: { totalCount: 0 },
  };

  const pullRequests = { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [node] };
  const page = JSON.stringify({ data: { repository: { pullRequests } } });

  const github =
    (checks: { readonly stdout: string; readonly stderr: string }, mergeable = 'MERGEABLE') =>
    (args: readonly string[]) => {
      if (args[0] === 'api') return { status: 0, stdout: page, stderr: '' };

      return args[1] === 'checks' ? { status: 1, ...checks } : { status: 0, stdout: `${mergeable}\n`, stderr: '' };
    };

  const none = { stdout: '', stderr: "no checks reported on the 'fix/a' branch" };

  it.each([
    ['MERGEABLE', false],
    ['CONFLICTING', true],
    ['UNKNOWN', null],
  ])('asks again for a conflict GitHub had not worked out: %s', (answer, hasConflict) => {
    expect(readPulls(github(none, answer))).toMatchObject([{ hasConflict, checks: [] }]);
  });

  it('stops when GitHub refuses the checks, rather than say there are none', () => {
    const refused = { stdout: '', stderr: 'Resource not accessible by integration' };

    expect(() => readPulls(github(refused))).toThrow('Resource not accessible');
  });

  it.each([
    ['answers at last', 'gh: HTTP 502', 2, 3, false],
    ['is down for good', 'gh: HTTP 503', 9, 3, true],
    ['refuses', 'gh: Not Found (HTTP 404)', 9, 1, true],
  ])('asks again when GitHub stumbles, not when it refuses: it %s', (_, stderr, failures, asked, throws) => {
    let calls = 0;
    const waits: number[] = [];
    const answers = github(none);

    const gh = askingAgain(
      (args) => {
        if (args[0] !== 'api') return answers(args);

        calls += 1;

        return calls > failures ? answers(args) : { status: 1, stdout: '', stderr };
      },
      (seconds) => waits.push(seconds),
    );

    if (throws) expect(() => readPulls(gh)).toThrow(stderr);
    else expect(readPulls(gh)).toHaveLength(1);

    expect([calls, waits.length]).toEqual([asked, asked - 1]);
  });
});

describe('the gitflow dashboard', () => {
  // As the page reads them, from its JSON.
  const raw: unknown = JSON.parse(JSON.stringify(facts));
  const steps = flowSteps({ arr, b: (value) => value === true, f, n: num, s: str }, raw);
  const { lanes, nodes, arrows } = flowLayout(steps, 0);

  it('draws each pull request once, on the lane of what it is, from left to right', () => {
    const laneOf = (number: number): string | undefined =>
      Object.entries(lanes).find(([, y]) => y === nodes.find((node) => node.number === number)?.y)?.[0];

    expect(nodes.map(({ number }) => number).sort()).toEqual(steps.map(({ number }) => number).sort());
    expect(nodes.map(({ x }) => x)).toEqual(nodes.map(({ x }) => x).sort((a, b) => a - b));
    expect([1, 3, 6, 7, 9, 10].map(laneOf)).toEqual(['change', 'batch', 'change', 'train', 'dev', 'batch']);
    expect(flowLayout(steps, 4).nodes.map(({ number }) => number)).toEqual([17, 14, 16, 18]);
  });

  it.each([1, 2, 3, 6])(
    'centers a train above the %i pull requests it carries, apart from its neighbors',
    (carried) => {
      const group = (train: number) => [
        ...Array.from({ length: carried }, (_, index) => ({ number: train * 10 + index, kind: 'change', train })),
        { number: train, kind: 'train', train: null },
      ];

      const drawn = [...group(1), ...group(2)].map((one) => ({ ...one, head: '', base: 'dev', isOpen: false }));
      const layout = flowLayout(drawn, 0);
      const xOf = (number: number): number => layout.nodes.find((node) => node.number === number)?.x ?? Number.NaN;
      const under = (train: number): number[] => Array.from({ length: carried }, (_, index) => xOf(train * 10 + index));

      for (const train of [1, 2]) {
        expect(under(train).reduce((sum, x) => sum + x, 0) / carried).toBeCloseTo(xOf(train));

        // The last stretch of each line is upright, on the train's axis.
        for (const { from, path } of layout.arrows.filter((arrow) => Math.floor(arrow.from / 10) === train))
          expect({ from, end: new RegExp(`${String(xOf(train))} [\\d.]+V[\\d.]+$`).test(path) }).toEqual({
            from,
            end: true,
          });
      }

      expect(Math.min(...under(2)) - Math.max(...under(1))).toBeGreaterThan(80);
      // Cut in the middle of a train, the drawing still shows it whole.
      expect(flowLayout(drawn, 1).nodes).toHaveLength(carried + 1);
    },
  );

  it('grows stations with the length of the train up to a compact platform limit', () => {
    const row = [0, 1, 3, 60, 100].flatMap((count, index) => {
      const number = (index + 1) * 1000;

      const engine = {
        number,
        kind: 'train',
        head: 'train/a',
        base: 'dev',
        isOpen: false,
        train: null,
        additions: 1,
        deletions: 0,
      };

      return [
        engine,
        ...Array.from({ length: count }, (_, car) => ({
          ...engine,
          number: number + car + 1,
          kind: 'change',
          train: number,
        })),
      ];
    });

    const { trains, width } = trainLayout(row);

    expect(trains.map(({ station }) => station.width)).toEqual([112, 122, 142, 176, 176]);

    for (const [index, { station, x }] of trains.entries()) {
      expect(station.x).toBeGreaterThan(x + 94);
      expect(station.x + station.width).toBeLessThan(trains[index + 1]?.left ?? width);
    }
  });

  it('draws each train with its cars behind it and its station ahead, and each batch as a parcel, larger with what it holds', () => {
    const { trains } = trainLayout(steps);

    expect(trains.map(({ number, cars }) => [number, cars.map((one) => one.number)])).toEqual([
      [7, [4, 5, 6]],
      [12, []],
      [16, []],
    ]);

    for (const [index, { x, cars, station }] of trains.entries()) {
      expect(cars.every((one, at) => one.x + one.size < (cars[at + 1]?.x ?? x))).toBe(true);
      expect(station.x).toBeGreaterThan(x + 94);
      expect(station.x + station.width).toBeLessThan(trains[index + 1]?.left ?? Infinity);
    }

    const cars = [0, 60, 299, 300, 900, 1e6].map((additions) => carOf({ additions, deletions: 0 }));

    // Never shorter than the plain car, longer with each step, and the largest stays within limits.
    expect(cars.map(({ size }) => size)).toEqual([70, 72, 93, 93, 121, 160]);
    expect(cars.map(({ model }) => model)).toEqual(['box', 'box', 'box', 'reinforced', 'well', 'well']);

    // An open wagon is drawn on the train it is for, as in the flow; a train on another one is still a train, whole.
    const open = [
      { number: 20, kind: 'train', head: 'train/b', base: 'train/a', isOpen: false, train: 21 },
      { number: 18, kind: 'change', head: 'fix/x', base: 'dev', isOpen: false, train: 20 },
      { number: 21, kind: 'train', head: 'train/a', base: 'dev', isOpen: true, train: null },
      { number: 22, kind: 'wagon', head: 'wagon/a', base: 'train/a', isOpen: true, train: null },
    ].map((one) => ({ ...one, additions: 1, deletions: 1 }));

    expect(trainLayout(open).trains.map(({ number, cars }) => [number, cars.map((one) => one.number)])).toEqual([
      [20, [18]],
      [21, [22]],
    ]);
    expect(flowLayout(open, 0).nodes.filter(({ x }) => x === 0)).toEqual([]);

    const { parcels } = parcelLayout([
      ...Array.from({ length: 900 }, (_, index) => ({
        number: 100 + index,
        kind: 'change',
        batch: index < 4 ? 1 : 2,
        isOpen: false,
      })),
      { number: 99, kind: 'train', batch: 1, isOpen: false },
      { number: 98, kind: 'back-merge', batch: 1, isOpen: false },
      { number: 1, kind: 'batch', batch: null, isOpen: false },
      { number: 2, kind: 'batch', batch: null, isOpen: false },
      { number: 3, kind: 'hotfix', batch: null, isOpen: false },
      // What an open batch takes is known once it is merged: no count, rather than none.
      { number: 4, kind: 'batch', batch: null, isOpen: true },
    ]);

    expect(parcels.map(({ number, count, size }) => [number, count, size])).toEqual([
      [1, 4, 82],
      [2, 896, 118],
      [3, 0, 72],
      [4, null, 72],
    ]);
  });

  it('tapes the full lid only on merged batches of at least a hundred changes', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    const batches = [99, 100, 101].flatMap((count, index) => [
      ...Array.from({ length: count }, (_, place) => ({
        number: 1000 * (index + 1) + place,
        kind: 'change',
        batch: index + 1,
        state: 'merged',
      })),
      { number: index + 1, kind: 'batch', state: index === 2 ? 'open' : 'merged' },
    ]);

    page.write(renderGitflowDashboard({ steps: batches }) ?? '');
    await window.happyDOM.waitUntilComplete();

    const parcels = [...page.querySelectorAll('#panel-batches .flow-node')];

    expect(parcels.map((parcel) => parcel.querySelector('.kind')?.textContent)).toEqual([
      '99 changes',
      '100 changes',
      'not merged',
    ]);
    expect(parcels[0]?.querySelector('.flow-tape')).not.toBeNull();
    expect(parcels[2]?.querySelector('.flow-flap')).not.toBeNull();
    expect(page.querySelectorAll('#panel-batches .flow-reinforcement')).toHaveLength(1);

    const tape = parcels[1]?.querySelector('.flow-reinforcement');
    const box = parcels[1]?.querySelector('.shape');

    expect(box?.getAttribute('width')).toBe('118');
    expect(tape?.getAttribute('x')).toBe(box?.getAttribute('x'));
    expect(tape?.getAttribute('width')).toBe(box?.getAttribute('width'));
    await window.happyDOM.close();
  });

  it('leads each arrow from a pull request drawn, to its train when the train is drawn too', () => {
    const xOf = (number: number): string => String(nodes.find((node) => node.number === number)?.x);
    const pathOf = (number: number): string | undefined => arrows.find(({ from }) => from === number)?.path;

    expect(arrows.filter(({ from }) => !nodes.some(({ number }) => number === from))).toEqual([]);
    expect(pathOf(4)).toMatch(new RegExp(`^M${xOf(4)} .* ${xOf(7)} \\d+V\\d+$`));

    // A wagon still open is on no train yet: its base names the one it is for.
    const wagon = { number: 20, kind: 'wagon', head: 'wagon/a', base: 'train/a', isOpen: true, train: null };
    const train = { number: 19, kind: 'train', head: 'train/a', base: 'dev', isOpen: true, train: null };

    expect(flowLayout([train, wagon], 0).arrows).toHaveLength(2);
    expect(flowLayout([wagon], 0).arrows).toEqual([]);
  });

  it('draws waiting changes and merged batches at one size while labeling their different counts', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    page.write(renderGitflowDashboard(facts) ?? '');
    await window.happyDOM.waitUntilComplete();

    const [waiting, merged] = [...page.querySelectorAll('.pipe-stage')].slice(-2);
    const changes = [...(waiting?.querySelectorAll('.pipe-marks > span') ?? [])];
    const batches = [...(merged?.querySelectorAll('.pipe-marks > span') ?? [])];

    expect(changes.length).toBeGreaterThan(1);
    expect(batches).toHaveLength(1);
    expect(waiting?.querySelector('h3')?.textContent).toBe(`Waiting for a batch${String(changes.length)}`);
    expect(merged?.querySelector('.pipe-label')?.textContent).toBe('Batches 1');

    const sizes = [...changes, ...batches].map((mark) => {
      const { width, height } = window.getComputedStyle(mark);

      return `${width} × ${height}`;
    });

    expect(new Set(sizes)).toEqual(new Set(['11px × 11px']));
    await window.happyDOM.close();
  });

  it('tells what waits at each step now, and what waited at an earlier date', () => {
    const numbers = (of: readonly { readonly number: number }[]) => of.map(({ number }) => number);

    const at = (when?: string) => {
      const { toBoard, trains, onDev, toMain, batches } = pipelineAt(steps, when);

      return [
        numbers(toBoard),
        trains.map(({ train, cars }) => [train.number, numbers(cars)]),
        numbers(onDev),
        numbers(toMain),
        numbers(batches),
      ];
    };

    expect(at()).toEqual([[14], [[16, []]], numbers(steps.filter(({ isWaiting }) => isWaiting)), [18], [3]]);

    // A wagon still open waits too: it must not vanish from the page.
    const wagons = steps
      .filter(({ number }) => number === 14)
      .map((one) => ({ ...one, number: 20, kind: 'wagon', base: 'train/2026-01-07' }));

    // So does main on its way back to dev.
    const back = wagons.map((one) => ({ ...one, number: 21, kind: 'back-merge', base: 'dev' }));

    expect(numbers(pipelineAt([...steps, ...wagons, ...back]).toBoard)).toEqual([14, 20, 21]);

    const merged = (number: number): string => steps.find((one) => one.number === number)?.mergedAt ?? '';

    // Merged into its train before the train had a pull request of its own: aboard, by the train's branch.
    expect(pipelineAt(steps, merged(4)).aboard.map(({ number, aboard }) => [number, aboard])).toEqual([
      [4, 'train/2026-01-07'],
    ]);
    expect(pipelineAt(steps, merged(7)).aboard).toEqual([]);

    // What a release brought is on main, as what a batch did.
    const released = steps.map((one) => (one.number === 3 ? { ...one, kind: 'release' } : one));
    const onMain = numbers(pipelineAt(steps, merged(3)).delivered);

    expect(onMain).toContain(2);
    expect(numbers(pipelineAt(released, merged(3)).delivered)).toEqual(onMain);

    // Aboard its train, not on dev before the train is; then on dev, until a batch takes it.
    expect(merged(4) < merged(7)).toBe(true);
    expect(numbers(pipelineAt(steps, merged(4)).onDev)).not.toContain(4);
    expect(numbers(pipelineAt(steps, merged(7)).onDev)).toEqual(expect.arrayContaining([4, 5, 6]));
    expect(numbers(pipelineAt(steps, merged(2)).onDev)).toContain(2);
    expect(numbers(pipelineAt(steps, merged(3)).onDev)).not.toContain(2);
  });

  it('highlights what a selection carries, and what carried it', () => {
    expect(carriedBy(steps, 7)).toEqual({ carried: [4, 5, 6], carriers: [] });
    expect(carriedBy(steps, 4)).toEqual({ carried: [], carriers: [7] });
    expect(carriedBy(steps, 2)).toEqual({ carried: [], carriers: [3] });
  });

  it.each([
    ['2026-01-01T00:00:00Z', '2026-01-01T00:12:00Z', '12 min'],
    ['2026-01-01T00:00:00Z', '2026-01-02T06:00:00Z', '30 h'],
    ['2026-01-01T00:00:00Z', '2026-01-04T00:00:00Z', '3 days'],
    ['2026-01-01T00:00:00Z', '', ''],
  ])('says the time from %s to "%s" in its largest unit', (from, to, expected) => {
    expect(flowDuration(from, to)).toBe(expected);
  });

  it('names each numbered review and distinguishes no findings from an unknown count', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    const passes = [
      { pass: '1', findings: 3 },
      { pass: 'follow-up', findings: 2 },
      { pass: '3', findings: 0 },
      { pass: '4', findings: null },
    ];

    page.write(
      renderGitflowDashboard({ steps: [{ number: 1, kind: 'train', review: { state: 'read', passes } }] }) ?? '',
    );
    await window.happyDOM.waitUntilComplete();

    const lines = [...page.querySelectorAll('#panel-reviews .pass')];

    expect(lines.map((line) => [line.textContent, line.querySelectorAll('i').length])).toEqual([
      ['Review 1', 3],
      ['Review 3No findings', 0],
      ['Review 4n/a', 0],
    ]);
    expect(page.querySelector('.pass-dots')?.getAttribute('aria-hidden')).toBe('true');
    expect(page.querySelector('.pass-text')?.textContent).toBe(
      'Review 1, Review 3, Review 4. 3, then 0, then n/a findings',
    );
    await window.happyDOM.close();
  });

  it.each([1, 7, 190])('fits whole treads around the closed belt for %i batches', async (count) => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    const batches = Array.from({ length: count }, (_, index) => ({
      number: index + 1,
      kind: 'batch',
      state: 'merged',
    }));

    page.write(renderGitflowDashboard({ steps: batches }) ?? '');
    await window.happyDOM.waitUntilComplete();

    const panel = page.getElementById('panel-batches');
    const belt = panel?.querySelector('.flow-belt');
    const width = Number(panel?.querySelector('.flow-svg')?.getAttribute('width'));

    expect(width).toBeGreaterThan(32);
    expect(belt?.getAttribute('d')).toBe(`M16 134H${String(width - 16)}a10 10 0 0 1 0 20H16a10 10 0 0 1 0 -20Z`);

    const [dash = 0, gap = 0] = (belt?.getAttribute('stroke-dasharray') ?? '').split(' ').map(Number);
    const pitch = dash + gap;
    const repeats = (2 * (width - 32) + 20 * Math.PI) / pitch;

    expect(pitch).toBeCloseTo(12, 0);
    expect(dash).toBeCloseTo(3 * gap);
    expect(repeats).toBeCloseTo(Math.round(repeats), 8);
    expect(belt?.getAttribute('style')).toBe(`--pitch:${String(pitch)}px`);
    expect(panel?.querySelectorAll('.tread')).toHaveLength(0);
    expect(panel?.querySelectorAll('.rollers').length).toBeGreaterThan(0);
    await window.happyDOM.close();
  });

  it('animates changes in pipeline height unless the reader prefers reduced motion', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    let resize: (() => void) | undefined;

    // Happy DOM does not deliver resize observations. Drive the callback for the grid alone.
    Object.assign(window, {
      ResizeObserver: class extends window.ResizeObserver {
        private readonly notify: () => void;

        constructor(notify: () => void) {
          super();
          this.notify = notify;
        }

        override observe(target?: Element) {
          if (target?.classList.contains('pipe')) resize = this.notify;
        }
      },
    });

    try {
      window.document.write(renderGitflowDashboard(facts) ?? '');
      await window.happyDOM.waitUntilComplete();
      const grid = window.document.querySelector('.pipe');
      const frame = grid?.parentElement;

      if (!(grid instanceof window.HTMLElement) || !frame || !resize) throw new Error('Missing observed pipeline');

      const animate = vi.spyOn(frame, 'animate');
      const height = vi.spyOn(grid, 'offsetHeight', 'get');

      height.mockReturnValue(200);
      resize();
      expect(animate).not.toHaveBeenCalled();
      height.mockReturnValue(320);
      resize();
      expect(animate).toHaveBeenCalledWith(
        [expect.objectContaining({ height: '200px' }), expect.objectContaining({ height: '320px' })],
        expect.objectContaining({ duration: 400 }),
      );
      const [transition] = frame.getAnimations();

      if (!transition) throw new Error('Missing height transition');

      const cancelled = expect(transition.finished).rejects.toMatchObject({ name: 'AbortError' });

      window.happyDOM.settings.device.prefersReducedMotion = 'reduce';
      height.mockReturnValue(180);
      resize();
      await cancelled;
      expect(animate).toHaveBeenCalledTimes(1);
    } finally {
      await window.happyDOM.close();
    }
  });

  it('steps through even simultaneous merges, pausing at the chosen merge and keeping focus at the ends', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    const steps = facts.steps.slice(0, 3).map((step, index) => ({
      ...step,
      number: index + 1,
      kind: 'change',
      train: null,
      isWaiting: true,
      type: 'feature',
      openedAt: '2026-01-01T00:00:00Z',
      mergedAt: '2026-01-03T00:00:00Z',
      base: 'dev',
    }));

    page.write(renderGitflowDashboard({ ...facts, steps }) ?? '');
    await window.happyDOM.waitUntilComplete();

    const panel = page.getElementById('panel-overview');
    const [previous, play, next] = panel?.querySelectorAll('.controls button') ?? [];
    const date = panel?.querySelector('.pipe-date');

    if (
      !(previous instanceof window.HTMLButtonElement) ||
      !(play instanceof window.HTMLButtonElement) ||
      !(next instanceof window.HTMLButtonElement)
    )
      throw new Error('Missing replay controls');

    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });

    try {
      Object.assign(window, { setInterval, clearInterval });
      expect(next.getAttribute('aria-disabled')).toBe('true');
      play.click();
      expect(play.textContent).toBe('Pause');
      const queue = () => panel?.querySelectorAll('.pipe-stage:first-child .pipe-car');
      const pipe = panel?.querySelector('.pipe');

      if (!(pipe instanceof window.HTMLElement)) throw new Error('Missing pipeline');

      expect(queue()).toHaveLength(2);
      expect(pipe.style.minHeight).toBe('');
      expect(date?.textContent).toContain('#1 merged into dev');
      expect(previous.getAttribute('aria-disabled')).toBe('true');
      vi.advanceTimersByTime(1500);
      expect(date?.textContent).toContain('#2 merged into dev');
      expect(queue()).toHaveLength(1);
      expect(queue()?.[0]?.classList.contains('new')).toBe(false);
      const parcels = pipe.querySelectorAll('.pipe-stage:nth-child(3) .pipe-parcel');

      expect([...parcels].map((parcel) => parcel.classList.contains('new'))).toEqual([false, true]);
      previous.click();
      expect(pipe.style.minHeight).toBe('');
      expect([...(queue() ?? [])].filter((car) => car.classList.contains('new'))).toHaveLength(1);
      vi.advanceTimersByTime(3000);
      expect(date?.textContent).toContain('#1 merged into dev');
      next.click();
      expect(play.textContent).toBe('Play');
      expect(date?.textContent).toContain('#2 merged into dev');
      play.click();
      expect(date?.textContent).toContain('#2 merged into dev');
      next.focus();
      next.click();
      next.click();
      expect(page.activeElement).toBe(next);
      expect(date?.textContent).toContain('#3 merged into dev');
      previous.click();
      expect(date?.textContent).toContain('#2 merged into dev');
    } finally {
      vi.useRealTimers();
      await window.happyDOM.close();
    }
  });

  it('gives the commit each train and each batch left, says which are not there yet, and lists what was refused', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    page.write(renderGitflowDashboard(facts) ?? '');
    await window.happyDOM.waitUntilComplete();

    const read = (tab: string, name: RegExp) => {
      const panel = page.getElementById(`panel-${tab}`);

      const found = [...(panel?.querySelectorAll('.flow-node') ?? [])].filter((mark) =>
        name.test(mark.getAttribute('aria-label') ?? ''),
      );

      expect(found).toHaveLength(1);

      if (found[0]?.getAttribute('aria-pressed') !== 'true')
        found[0]?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

      const card = panel?.querySelector('.flow-inspector');

      return [card?.textContent, card?.querySelector('a[href*="/commit/"]')?.getAttribute('href')?.split('/').at(-1)];
    };

    const stations = page.querySelectorAll('#panel-trains [aria-label^="Station,"]');

    for (const station of stations) {
      const wall = station.querySelector('.shape.flow-wall');
      const sign = station.querySelector('rect[rx]');

      if (!wall || !sign) throw new Error('Missing station wall or sign');

      const margin = Number(sign.getAttribute('x')) - Number(wall.getAttribute('x'));

      expect(margin).toBeGreaterThan(0);
      expect(Number(wall.getAttribute('width'))).toBe(Number(sign.getAttribute('width')) + 2 * margin);
    }

    expect(read('trains', /^Station, dev at c7,/)).toEqual([
      'dev at c7Train #7 arrived on 2026-01-07 with 3 pull requests.',
      'c7',
    ]);
    expect(read('trains', /^Station, train #16 /)).toEqual([
      expect.stringMatching(/^The train has not arrived yet.*It still needs its checks to run, a review\.$/),
      undefined,
    ]);
    expect(read('trains', /^#7,/)).toEqual([expect.stringContaining('Commit on dev: c7'), 'c7']);
    expect(read('batches', /^#3,/)).toEqual([expect.stringContaining('Commit on main: c3'), 'c3']);
    expect(read('batches', /^#18,/)).toEqual([expect.stringContaining('Not merged into main yet.'), undefined]);

    // What was refused is told apart, and drawn nowhere.
    expect(page.querySelector('.flow-refused .flow-list')?.textContent).toBe(
      '#15feat(core): change 15closed 2026-01-15',
    );
    const titles = page.querySelectorAll('.flow-list li > a:first-child + .flow-title');

    expect(titles).toHaveLength(page.querySelectorAll('.flow-list li').length);
    expect([...titles].map((title) => title.textContent)).toEqual(
      expect.arrayContaining(['feat(core): change 15', 'Merged without a recorded review.']),
    );
    expect(page.querySelector('.flow-refused .flow-title + .muted')?.textContent).toBe('closed 2026-01-15');
    const styles = page.querySelector('style')?.textContent;

    expect(styles).toMatch(/\.flow-list\s*\{[^}]*grid-template-columns:max-content minmax\(0, ?1fr\)/);
    expect(styles).toMatch(/\.flow-list li\s*\{[^}]*grid-template-columns:subgrid/);
    expect(styles).toMatch(/\.flow-list \.muted\s*\{[^}]*grid-column:2/);
    expect(styles).toMatch(/\.flow-list li\s*\{[^}]*overflow-wrap:anywhere/);
    expect(page.querySelector('.flow-node[aria-label^="#15,"]')).toBeNull();
    await window.happyDOM.close();
  });

  it.each([
    ['trains of three and of one', [3, 0, 1]],
    ['trains of one and of four', [1, 0, 4]],
    ['a train and another batch', [2, 0, 0, 5]],
    ['two batches, trains beyond', [5, 0, 0, 0, 2]],
  ])('places a batch as far from what comes before it as from what comes after it: %s', (_, sizes) => {
    // A size is a train and the changes it carries; none is a batch.
    const drawn = sizes.flatMap((size, index) => {
      const number = (index + 1) * 10;
      const step = { number, head: '', isOpen: false, train: null };

      return size === 0
        ? [{ ...step, kind: 'batch', base: 'main' }]
        : [
            ...Array.from({ length: size }, (__, at) => ({
              ...step,
              number: number - size + at,
              kind: 'change',
              train: number,
              base: 'dev',
            })),
            { ...step, kind: 'train', base: 'dev' },
          ];
    });

    const { nodes } = flowLayout(drawn, 0);
    const batches = nodes.filter(({ kind }) => kind === 'batch');

    const sides = batches.map(({ x }) => {
      const before = nodes.filter((node) => node.x < x).map((node) => x - node.x);
      const after = nodes.filter((node) => node.x > x).map((node) => node.x - x);

      return [Math.min(...before), Math.min(...after)];
    });

    expect(sides).toHaveLength(sizes.filter((size) => size === 0).length);
    expect(sides.filter(([before, after]) => before !== after || before === 0)).toEqual([]);
  });

  it('counts travel in either direction without catching up on scrolls made while paused', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    page.write(renderGitflowDashboard(facts) ?? '');
    await window.happyDOM.waitUntilComplete();

    const box = page.querySelector('#panel-trains .flow-box');
    const scene = page.querySelector('#panel-trains .flow-scene');

    if (!(box instanceof window.HTMLDivElement) || !(scene instanceof window.HTMLDivElement))
      throw new Error('Missing train strip');

    const travel = (left: number) => {
      box.scrollLeft = left;
      box.dispatchEvent(new window.Event('scroll'));

      return scene.style.getPropertyValue('--travel');
    };

    expect(travel(120)).toBe('120px');
    expect(travel(40)).toBe('40px');
    page.documentElement.toggleAttribute('data-still', true);
    expect(travel(500)).toBe('40px');
    page.documentElement.toggleAttribute('data-still', false);
    expect(travel(450)).toBe('-10px');

    await window.happyDOM.close();
  });

  it.each(['flow', 'trains', 'batches'])('lets go of what is selected in the %s drawing', async (tab) => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    page.write(renderGitflowDashboard(facts) ?? '');
    await window.happyDOM.waitUntilComplete();

    const panel = page.getElementById(`panel-${tab}`);
    const marks = () => [...(panel?.querySelectorAll('.flow-node') ?? [])];
    const selected = () => marks().filter((mark) => mark.getAttribute('aria-pressed') === 'true').length;

    const click = (target: ReturnType<typeof marks>[number] | null | undefined) =>
      target?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const letGo = {
      'a click where nothing is drawn': () => click(panel?.querySelector('.flow-svg')),
      'a second click': () => click(marks()[0]),
      Escape: () => marks()[0]?.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
    };

    for (const [how, run] of Object.entries(letGo)) {
      click(marks()[0]);
      expect([how, selected()]).toEqual([how, 1]);
      expect(panel?.querySelector('.flow-inspector')?.textContent).not.toMatch(/^Select a/);
      run();
      expect([how, selected()]).toEqual([how, 0]);
      expect(panel?.querySelector('.flow-inspector')?.textContent).toMatch(/^Select a/);
    }

    await window.happyDOM.close();
  });

  it('nests a dashed ring in every train wheel and draws the smoke with curves', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    page.write(renderGitflowDashboard(facts) ?? '');
    await window.happyDOM.waitUntilComplete();

    const wheels = [...page.querySelectorAll('#panel-trains circle.inner')];

    expect(new Set(wheels.map((wheel) => wheel.getAttribute('r')))).toEqual(new Set(['5', '7']));

    for (const wheel of wheels) {
      const ring = wheel.nextElementSibling;

      expect(ring.matches('circle[stroke-dasharray]')).toBe(true);
      expect(ring.getAttribute('cx')).toBe(wheel.getAttribute('cx'));
      expect(ring.getAttribute('cy')).toBe(wheel.getAttribute('cy'));
      expect(Number(ring.getAttribute('r'))).toBe(Number(wheel.getAttribute('r')) - 2);
    }

    const smoke = [...page.querySelectorAll('#panel-trains .flow-puff')];

    expect(smoke.length).toBeGreaterThan(0);

    for (const puff of smoke) expect(puff.getAttribute('d')).toMatch(/[CQ]/i);

    await window.happyDOM.close();
  });

  it('scrolls the workshop at half speed without replaying travel made while paused', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const page = window.document;

    page.write(renderGitflowDashboard(facts) ?? '');
    await window.happyDOM.waitUntilComplete();

    const box = page.querySelector('#panel-batches .flow-box');
    const wall = page.querySelector('#panel-batches .windows');

    if (!(box instanceof window.HTMLDivElement) || !(wall instanceof window.HTMLElement))
      throw new Error('Missing workshop');

    const scroll = (left: number) => {
      box.scrollLeft = left;
      box.dispatchEvent(new window.Event('scroll'));

      return wall.style.getPropertyValue('--offset');
    };

    expect(scroll(400)).toBe('200px');
    expect(scroll(100)).toBe('50px');
    page.documentElement.toggleAttribute('data-still', true);
    expect(scroll(900)).toBe('50px');
    page.documentElement.toggleAttribute('data-still', false);
    expect(scroll(700)).toBe('-50px');
    expect(scroll(700)).toBe('-50px');
    await window.happyDOM.close();
  });

  it('sways overhead workshop hooks in a staggered damped wave on horizontal scroll and rests when still', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    try {
      let now = 0;
      let nextId = 1;
      const frames = new Map<number, (time: number) => void>();

      Object.assign(window, {
        performance: { now: () => now },
        requestAnimationFrame: (callback: (time: number) => void) => {
          const id = nextId++;

          frames.set(id, callback);

          return id;
        },
        cancelAnimationFrame: (id: number) => {
          frames.delete(id);
        },
      });

      const stepFrames = (count: number, stepMs = 16) => {
        for (let i = 0; i < count; i += 1) {
          now += stepMs;
          const pending = [...frames.entries()];

          frames.clear();

          for (const [, callback] of pending) callback(now);
        }
      };

      const page = window.document;
      const html = renderGitflowDashboard(facts) ?? '';

      expect(html).toContain('.flow-scene .hook{position:absolute;top:2px;width:14px;transform-origin:7px 1px;');
      expect(html).toContain(':root[data-still] .flow-scene .hook{transform:none!important}');
      expect(html).toContain('@media(prefers-reduced-motion:reduce){.flow-scene .hook{transform:none!important}}');

      page.write(html);
      await window.happyDOM.waitUntilComplete();

      const scene = page.querySelector('#panel-batches .flow-scene');
      const box = page.querySelector('#panel-batches .flow-box');
      const hooks = [...page.querySelectorAll('#panel-batches .flow-scene .hook')];

      if (!(scene instanceof window.HTMLDivElement) || !(box instanceof window.HTMLDivElement) || hooks.length < 5) {
        throw new Error('Missing overhead hooks');
      }

      // Widening the viewport after attachment extends the hook tiles so the rail stays filled.
      const beforeResize = hooks.length;

      Object.defineProperty(scene, 'clientWidth', { value: 3200, configurable: true });
      window.dispatchEvent(new window.Event('resize'));
      expect(page.querySelectorAll('#panel-batches .flow-scene .hook').length).toBeGreaterThan(beforeResize);

      box.scrollLeft = 180;
      box.dispatchEvent(new window.Event('scroll'));
      stepFrames(6, 16);

      const angles = hooks.slice(0, 5).map((hook) => hook.getAttribute('style') ?? '');

      expect(angles.some((style) => /transform:\s*rotate\(-?[\d.]+deg\)/.test(style))).toBe(true);
      // Out of phase: neighboring hooks do not all pivot identically at once.
      expect(new Set(angles).size).toBeGreaterThan(2);

      // Damps smoothly back to vertical rest and stops scheduling frames.
      stepFrames(200, 16);
      expect(frames.size).toBe(0);
      expect(hooks.slice(0, 5).every((hook) => !hook.getAttribute('style')?.includes('rotate('))).toBe(true);

      // Disabled under [data-still].
      page.documentElement.toggleAttribute('data-still', true);
      box.scrollLeft = 420;
      box.dispatchEvent(new window.Event('scroll'));
      stepFrames(4, 16);
      expect(frames.size).toBe(0);
      expect(hooks.slice(0, 5).every((hook) => !hook.getAttribute('style')?.includes('rotate('))).toBe(true);
    } finally {
      await window.happyDOM.close();
    }
  });

  it('keeps the engine coupled when the overview track turns and straightens again', async () => {
    const cars = Array.from({ length: 10 }, (_, i) => pull(i + 1, 'feature/car' + String(i), 'train/2026-01-16'));

    const html =
      renderGitflowDashboard(gitflowFacts([...cars, pull(16, 'train/2026-01-16', 'dev', open)], history, new Map())) ??
      '';

    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    let resize: ((width: number) => void) | undefined;

    Object.assign(window, {
      ResizeObserver: class extends window.ResizeObserver {
        private readonly notify: (entries: unknown[]) => void;

        constructor(notify: (entries: unknown[]) => void) {
          super();
          this.notify = notify;
        }
        override observe(target?: Element) {
          if (target?.classList.contains('pipe-gauge'))
            resize = (width) => {
              this.notify([{ target, contentRect: { width } }]);
            };
        }
      },
    });

    try {
      window.document.write(html);
      await window.happyDOM.waitUntilComplete();
      const page = window.document;
      const original = [...page.querySelectorAll('.pipe-car')];

      expect(original).toHaveLength(10);
      const rows = () => [...page.querySelectorAll('.pipe-row')].map((row) => row.querySelectorAll('.pipe-car').length);

      const nextFrame = () =>
        new Promise<void>((resolve) => {
          window.requestAnimationFrame(() => {
            resolve();
          });
        });

      resize?.(330);
      await nextFrame();
      expect(rows()).toEqual([10]);
      resize?.(329);
      // The grid also observes its height. Reflow during delivery would notify an ancestor.
      expect(rows()).toEqual([10]);
      await nextFrame();
      expect(rows()).toEqual([9, 1]);
      expect(page.querySelector('.pipe-row:last-child .pipe-car + .pipe-engine')).toBeTruthy();
      resize?.(150);
      await nextFrame();
      expect(rows()).toEqual([4, 4, 2]);
      expect(page.querySelector('.pipe-row:last-child .pipe-car + .pipe-engine')).toBeTruthy();
      resize?.(350);
      await nextFrame();
      expect(rows()).toEqual([10]);
      expect([...page.querySelectorAll('.pipe-car')].every((car, i) => car === original[i])).toBe(true);
    } finally {
      await window.happyDOM.close();
    }

    expect(html).toContain('.pipe-group summary{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px;');
    expect(html).toContain('.pipe-marks{display:flex;flex-wrap:wrap;align-items:flex-end;gap:5px;min-width:0}');
    expect(html).toContain('.pipe-car{position:relative;width:24px;height:14px;margin-bottom:5px;');
  });

  it('backs every tree outline with its matching solid silhouette on the same moving layer', () => {
    const html = renderGitflowDashboard(facts) ?? '';
    const rule = /\.flow-scene \.trees\{([^}]+)\}/.exec(html)?.[1] ?? '';

    const masks = [...rule.matchAll(/url\("data:image\/svg\+xml,([^"]+)"\)/g)].map(([, image]) =>
      decodeURIComponent(image ?? ''),
    );

    expect(masks).toHaveLength(2);
    const [outline, backing] = masks;

    expect(outline).toContain('fill="none"');
    expect(backing).toContain('fill="#000"');
    expect(outline?.split(' d="')[1]).toBe(backing?.split(' d="')[1]);
    expect(rule).not.toContain('opacity');
    expect(rule).toContain('mask:none');
    expect(html).toContain('.trees::before{background:var(--bg);mask:var(--solid)}');
    expect(html).toContain('.trees::after{background:var(--border);mask:var(--drawn)}');
  });

  it('moves nothing when the browser asks for less movement, and ends each loop where it began', () => {
    const style = /<style>([\s\S]*?)<\/style>/.exec(renderGitflowDashboard(facts) ?? '')?.[1] ?? '';
    const moving = style.split('@media(prefers-reduced-motion:no-preference){');
    const loops = [...style.matchAll(/animation:flow-(\w+)/g)].map(([, name]) => name);
    const drawings = [...style.matchAll(/--tile:(\d+)px;--drawn:url\([^)]*\) 0 0\/(\d+)px/g)];

    expect(new Set(loops)).toEqual(new Set(['pass', 'tread', 'roll', 'ride', 'turn', 'puff', 'climb']));
    expect(style).toContain('@keyframes flow-tread{to{stroke-dashoffset:calc(-1 * var(--pitch))}}');
    expect(style).toContain('.flow-ground .rollers{animation:flow-roll 1.2s steps(4) infinite}');
    // Smoke drifts backward continuously from exit without stalling.
    expect(style).toContain('.rides .flow-puff{animation:flow-puff 3.6s linear var(--from,0s) infinite}');
    expect(style).toContain('10%{opacity:.65;transform:translate(-3.2px,-1.5px) scale(.45)}');
    // Selected train cars keep an opaque surface-backed fill so overlapping shapes and hills never bleed through.
    expect(style).toContain(
      '#panel-trains .flow-node.on:not(.picked) .shape{fill:color-mix(in srgb,var(--accent) 12%,var(--surface))}',
    );

    // Layered valley hills span a wider repeating tile with multiple receding ridge subpaths.
    const hillsSvg = decodeURIComponent(
      /\.flow-scene \.hills\{[^}]*--drawn:url\("data:image\/svg\+xml,([^"]+)"\)/.exec(style)?.[1] ?? '',
    );

    const hillsPath = /d="([^"]+)"/.exec(hillsSvg)?.[1] ?? '';

    expect(hillsPath.match(/M/g)?.length ?? 0).toBeGreaterThanOrEqual(7);
    // Before the first of these blocks, a style may give a duration or a direction, never a movement.
    expect(moving[0]).not.toMatch(/animation(?:-name)?:/);
    expect(moving[0]).not.toContain('--report-motion:0');
    expect(moving[1]).toContain(':root[data-still]{--report-motion:0}');
    // What passes goes on by the width of its own tile: any other width would show as a jump.
    expect(drawings.length).toBeGreaterThan(4);
    expect(drawings.filter(([, step, drawn]) => step !== drawn && step !== '0')).toEqual([]);
  });

  it('carries a title written by others as data, and has no page without a pull request @allure.label.severity:critical', () => {
    const title = '</script><img src=x onerror=alert(1)>';
    const html = renderGitflowDashboard({ ...facts, steps: facts.steps.map((one) => ({ ...one, title })) });

    expect(html).toContain('onerror=alert(1)');
    expect(html).not.toContain(title);
    expect(html).not.toContain('<img src=x');
    expect(renderGitflowDashboard({ steps: [] })).toBeUndefined();
    expect(renderGitflowDashboard(undefined)).toBeUndefined();
  });
});
