/** What a train takes and refuses (`../train.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  board,
  boardBatch,
  boardingProblems,
  MAX_FILES,
  MAX_PASSENGERS,
  parseArgs,
  REQUIRED_CHECKS,
  type Boarding,
  type Check,
} from '../train.ts';

import { isolate } from '../train-isolate.ts';

const some = (count: number, prefix: string): string[] =>
  Array.from({ length: count }, (_, index) => `${prefix}${String(index)}`);

const green: readonly Check[] = [
  ...REQUIRED_CHECKS.map((job) => ({ name: `${job}any)`, bucket: 'pass' })),
  { name: 'Publish the report', bucket: 'skipping' },
];

const MAINTAINER = '254146703';

/** What GitHub says of who made a pull request, as `pr-trust.ts` asks it. */
const madeBy = (head: string, author = MAINTAINER): string =>
  `${JSON.stringify(['pull', head, author, 'someone', '', 0])}\n`;

const ready: Boarding = {
  head: 'fix/feed',
  train: 'train/2026-12-22',
  fork: false,
  checks: green,
  read: true,
  files: ['a.ts'],
  passengers: ['feature/series'],
  trainFiles: ['b.ts'],
};

describe('boardingProblems', () => {
  it.each<[string, Partial<Boarding>]>([
    ['a green pull request on a train with room', {}],
    ['the last one that fits', { passengers: some(MAX_PASSENGERS - 1, 'fix/f') }],
    ['one of any size on an empty train', { passengers: [], trainFiles: [], files: some(MAX_FILES * 3, 'a') }],
    [
      'one more update of a long week',
      {
        head: 'dependabot/npm_and_yarn/knip-6.56.0',
        train: 'train/dependabot-2026-12-22',
        passengers: some(MAX_PASSENGERS, 'dependabot/docker/d'),
      },
    ],
    ['a wagon on a full train', { head: 'wagon/review', passengers: some(MAX_PASSENGERS, 'fix/f') }],
    ['one more when wagons fill the list', { passengers: ['fix/one', ...some(MAX_PASSENGERS, 'wagon/w')] }],
    ['files that both change, counted once', { files: some(MAX_FILES, 'a'), trainFiles: some(MAX_FILES, 'a') }],
    ['files nobody reads', { files: ['pnpm-lock.yaml', ...some(MAX_FILES, '.changeset/c')] }],
  ])('lets %s board', (_, change) => {
    expect(boardingProblems({ ...ready, ...change })).toEqual([]);
  });

  it.each<[string, Partial<Boarding>, string]>([
    ['a branch gitflow refuses', { head: 'series' }, 'a train takes feature/<name>'],
    ['an update on an ordinary train', { head: 'dependabot/npm_and_yarn/knip-6.56.0' }, 'their own trains'],
    ['a check still running', { checks: [...green, { name: 'Example', bucket: 'pending' }] }, 'Example: pending'],
    ['a failed check', { checks: [...green, { name: 'Example', bucket: 'fail' }] }, 'Example: fail'],
    ['a pull request without any check', { checks: [] }, 'Gitflow, Checks, Security scan, Test.'],
    [
      'one whose CI never ran, though another check is green',
      { checks: [{ name: 'Vercel', bucket: 'pass' }] },
      'Gitflow',
    ],
    [
      'one whose tests alone did not run',
      { checks: green.filter(({ name }) => !name.startsWith('Test')) },
      'head: Test.',
    ],
    [
      'an update whose head nobody says to have read',
      { head: 'dependabot/docker/qlty', train: 'train/dependabot-2026-12-22', read: false },
      'give its SHA',
    ],
    [
      'a wagon whose checks are red',
      { head: 'wagon/review', checks: [...green, { name: 'Example', bucket: 'fail' }] },
      'fail',
    ],
    ['one more than a train carries', { passengers: some(MAX_PASSENGERS, 'fix/f') }, 'the next train'],
    ['more files than a review reads well', { trainFiles: some(MAX_FILES, 'a') }, 'the next train'],
  ])('refuses %s, saying what to do', (_, change, advice) => {
    const problems = boardingProblems({ ...ready, ...change });

    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(advice);
  });

  it('requires jobs that the CI of a pull request has', () => {
    const ci = readFileSync(join(import.meta.dirname, '..', '..', '.github', 'workflows', 'ci.yml'), 'utf8');

    for (const job of REQUIRED_CHECKS) expect(ci).toContain(`\n    name: ${job}`);
  });
});

describe('board', () => {
  const TRAIN = 'train/2026-12-22';

  /** GitHub with one green pull request: what it answers to a merge, and whether it can be read after it. */
  function github({
    base = 'dev',
    head = 'fix/feed',
    state = 'OPEN',
    edit = 'changes',
    merge = 'merges',
    readable = true,
    author = MAINTAINER,
    fork = false,
    title = 'fix: keep the feed',
  } = {}) {
    const pull = {
      state,
      baseRefName: base,
      headRefName: head,
      headRefOid: 'a'.repeat(40),
      isCrossRepository: fork,
      title,
    };

    const merges: (readonly string[])[] = [];
    let tried = false;

    const gh = (args: readonly string[]) => {
      const ok = (stdout = '') => ({ status: 0, stdout, stderr: '' });
      const command = args.slice(0, 2).join(' ');

      if (command === 'pr view')
        return tried && !readable ? { status: 1, stdout: '', stderr: 'timeout' } : ok(JSON.stringify(pull));

      if (command === 'pr checks') return ok(JSON.stringify(green));

      if (command === 'api graphql') return ok(madeBy(pull.headRefOid, author));

      if (command === 'pr list') return ok('[]');

      if (command === 'pr edit') {
        const lost = edit !== 'changes' && !tried;

        tried = true;

        if (edit === 'merged meanwhile') pull.state = 'MERGED';
        else if (edit !== 'refuses' || !lost) pull.baseRefName = args.at(-1) ?? '';

        return lost ? { status: 1, stdout: '', stderr: 'no' } : ok();
      }

      if (command === 'pr merge') {
        tried = true;
        merges.push(args);
        expect(args).not.toContain('--delete-branch');

        if (merge.startsWith('merges')) pull.state = 'MERGED';

        if (merge === 'closed meanwhile') pull.state = 'CLOSED';

        if (merge === 'moved meanwhile') pull.baseRefName = 'train/2026-12-22-2';

        if (merge === 'merges elsewhere') pull.baseRefName = 'dev';

        return merge.startsWith('merges') && !merge.includes('fails') ? ok() : { status: 1, stdout: '', stderr: 'no' };
      }

      return ok(args.some((arg) => arg.includes('/comments')) ? '' : 'a.ts\n');
    };

    return { pull, gh, merges };
  }

  it('boards a fork’s branch under its own name, with the title that was checked', () => {
    const { pull, gh, merges } = github({ fork: true, head: 'pr-ai/1399-18f57d04a59f1635' });

    expect(board('7', TRAIN, undefined, gh)).toEqual([]);
    expect(pull).toMatchObject({ state: 'MERGED', baseRefName: TRAIN });
    expect(merges[0]?.slice(-2)).toEqual(['--subject', 'fix: keep the feed (#7)']);
  });

  it.each([
    ['whose title is no commit’s', { title: 'Refuse --fix when a file has unstaged changes' }, 'gh pr edit 7 --title'],
    ['whose title only looks like Git’s', { title: 'Revert the feed’s date format' }, 'gh pr edit 7 --title'],
    ['that borrows a name of ours', { head: 'wagon/review', base: TRAIN }, 'uses that prefix'],
  ])('changes nothing for a fork’s pull request %s', (_, answers, reason) => {
    const { pull, gh, merges } = github({ fork: true, ...answers });
    const { baseRefName } = pull;

    expect(board('7', TRAIN, undefined, gh).join(' ')).toContain(reason);
    expect(pull).toMatchObject({ state: 'OPEN', baseRefName });
    expect(merges).toEqual([]);
  });

  it.each([
    ['one GitHub merges', {}],
    ['one that targets the train already', { base: TRAIN }],
    ['one merged though the command failed', { merge: 'merges, then fails' }],
    ['a wagon on its train', { base: TRAIN, head: 'wagon/review' }],
  ])('boards %s', (_, answers) => {
    const { pull, gh } = github(answers);

    expect(board('7', TRAIN, undefined, gh)).toEqual([]);
    expect(pull).toMatchObject({ state: 'MERGED', baseRefName: TRAIN });
  });

  it.each([
    ['merged elsewhere', { state: 'MERGED' }, 'merged already', 'dev'],
    ['that answers another train', { base: 'train/2026-12-21', head: 'wagon/review' }, 'no other', 'train/2026-12-21'],
    ['whose target GitHub refuses to change', { edit: 'refuses' }, 'change its target: no', 'dev'],
    ['whose target changed though the command failed', { edit: 'changes, then fails' }, 'change its target: no', 'dev'],
    ['merged elsewhere meanwhile', { edit: 'merged meanwhile' }, 'merged into dev', 'dev'],
    [
      'merged into another branch by a command that succeeded',
      { base: TRAIN, merge: 'merges elsewhere' },
      'merged into dev',
      'dev',
    ],
    ['merged by GitHub, which then answers no more', { readable: false }, 'did not say', TRAIN],
    ['refused by GitHub', { merge: 'refuses' }, 'refused the merge: no', 'dev'],
    ['refused, on the train from the start', { base: TRAIN, merge: 'refuses' }, 'refused the merge: no', TRAIN],
    [
      'moved to another train meanwhile',
      { merge: 'moved meanwhile' },
      'targets train/2026-12-22-2',
      'train/2026-12-22-2',
    ],
    ['closed meanwhile', { merge: 'closed meanwhile' }, 'closed meanwhile', TRAIN],
    ['that GitHub no longer describes', { merge: 'refuses', readable: false }, 'target dev again', TRAIN],
  ])('never reports as boarded one %s', (_, answers, reason, base) => {
    const { pull, gh } = github(answers);

    expect(board('7', TRAIN, undefined, gh).join(' ')).toContain(reason);
    expect(pull.baseRefName).toBe(base);
  });

  it('changes nothing for a stranger’s pull request nobody approved, however green @allure.label.tag:security', () => {
    const { pull, gh } = github({ author: '4602056' });

    expect(board('7', TRAIN, undefined, gh).join(' ')).toContain('approve it on GitHub');
    expect(pull).toMatchObject({ state: 'OPEN', baseRefName: 'dev' });
  });

  it('counts candidate files against the current train tip instead of stale PR file metadata', () => {
    const pull = {
      state: 'OPEN',
      baseRefName: 'dev',
      headRefName: 'fix/feed',
      headRefOid: 'b'.repeat(40),
      isCrossRepository: false,
      title: 'fix: keep the feed',
    };

    const staleFiles = some(MAX_FILES + 5, 'stale/file').join('\n');
    const existingTrainFiles = some(MAX_FILES - 2, 'train/file').join('\n');
    let compared = false;

    const gh = (args: readonly string[]) => {
      const ok = (stdout = '') => ({ status: 0, stdout, stderr: '' });
      const command = args.slice(0, 2).join(' ');

      if (command === 'pr view') return ok(JSON.stringify(pull));

      if (command === 'pr checks') return ok(JSON.stringify(green));

      if (command === 'api graphql') return ok(madeBy(pull.headRefOid));

      // The train has no pull request of its own yet.
      if (command === 'pr list')
        return ok(args.includes('--head') ? '[]' : JSON.stringify([{ number: 1, headRefName: 'feature/first' }]));

      if (
        args[0] === 'api' &&
        args[1] === `repos/{owner}/{repo}/compare/${encodeURIComponent(TRAIN)}...${pull.headRefOid}`
      ) {
        compared = true;

        return ok('new-1.ts\nnew-2.ts\n');
      }

      if (args[0] === 'api' && args.some((arg) => arg.includes('/issues/7/comments'))) return ok();

      if (args[0] === 'api' && args.some((arg) => arg.includes('/pulls/7/files'))) return ok(staleFiles);

      if (args[0] === 'api' && args.some((arg) => arg.includes('/pulls/1/files'))) return ok(existingTrainFiles);

      if (command === 'pr edit') {
        pull.baseRefName = args.at(-1) ?? '';

        return ok();
      }

      if (command === 'pr merge') {
        pull.state = 'MERGED';

        return ok();
      }

      throw new Error(`unexpected gh call: ${args.join(' ')}`);
    };

    expect(board('7', TRAIN, undefined, gh)).toEqual([]);
    expect(compared).toBe(true);
    expect(pull).toMatchObject({ state: 'MERGED', baseRefName: TRAIN });
  });
});

describe('parseArgs', () => {
  const SHA = 'a'.repeat(40);

  it.each<[readonly string[], ReturnType<typeof parseArgs>]>([
    [['42', 'train/2026-12-22'], { numbers: ['42'], train: 'train/2026-12-22', sha: undefined }],
    [['42', 'train/2026-12-22', SHA], { numbers: ['42'], train: 'train/2026-12-22', sha: SHA }],
    [['1', '2', '3', 'train/2026-12-22'], { numbers: ['1', '2', '3'], train: 'train/2026-12-22', sha: undefined }],
    [['1', '2', 'train/2026-12-22'], { numbers: ['1', '2'], train: 'train/2026-12-22', sha: undefined }],
    [['42'], undefined],
    [['not-a-number', 'train/2026-12-22'], undefined],
    [['1', '2', '3'], undefined],
    [['1', '2'], undefined],
  ])('parses %j', (args, expected) => {
    expect(parseArgs(args)).toEqual(expected);
  });
});

describe('boardBatch', () => {
  const TRAIN = 'train/2026-12-22';

  interface FakePr {
    state: string;
    baseRefName: string;
    headRefName: string;
    headRefOid: string;
    checks: readonly Check[];
    files: readonly string[];
    mergeRefuses?: boolean;
  }

  function batchGithub(prs: Record<string, FakePr>, aboard: readonly { number: number; headRefName: string }[] = []) {
    const mutations: string[] = [];

    const gh = (args: readonly string[]) => {
      const ok = (stdout = '') => ({ status: 0, stdout, stderr: '' });
      const command = args.slice(0, 2).join(' ');

      const getPr = (number: string | undefined): FakePr => {
        const pr = number === undefined ? undefined : prs[number];

        if (pr === undefined) throw new Error(`unknown PR: ${number ?? ''}`);

        return pr;
      };

      if (command === 'pr view') {
        const pr = getPr(args[2]);

        return ok(
          JSON.stringify({
            state: pr.state,
            baseRefName: pr.baseRefName,
            headRefName: pr.headRefName,
            headRefOid: pr.headRefOid,
            isCrossRepository: false,
            title: 'fix: keep the feed',
          }),
        );
      }

      if (command === 'pr checks') return ok(JSON.stringify(getPr(args[2]).checks));

      if (command === 'api graphql') {
        const number = args.find((arg) => arg.startsWith('number='))?.slice('number='.length);

        return ok(madeBy(getPr(number).headRefOid));
      }

      if (command === 'pr list') return ok(args.includes('--head') ? '[]' : JSON.stringify(aboard));

      if (args[0] === 'api' && args[1]?.includes('/compare/') === true) {
        const oid = args[1].split('...')[1];
        const pr = Object.values(prs).find((entry) => entry.headRefOid === oid);

        return ok((pr?.files ?? []).join('\n'));
      }

      if (command === 'pr edit') {
        const number = args[2] ?? '';

        mutations.push(`edit:${number}:${args.at(-1) ?? ''}`);
        getPr(number).baseRefName = args.at(-1) ?? '';

        return ok();
      }

      if (command === 'pr merge') {
        const number = args[2] ?? '';
        const pr = getPr(number);

        mutations.push(`merge:${number}`);

        if (pr.mergeRefuses === true) return { status: 1, stdout: '', stderr: 'conflict' };

        pr.state = 'MERGED';

        return ok();
      }

      return ok('');
    };

    return { gh, mutations };
  }

  const fakePr = (index: number, overrides: Partial<FakePr> = {}): FakePr => ({
    state: 'OPEN',
    baseRefName: 'dev',
    headRefName: `feature/p${String(index)}`,
    headRefOid: String(index).padStart(40, '0'),
    checks: green,
    files: [`src/f${String(index)}.ts`],
    ...overrides,
  });

  it('boards a valid multi-PR batch within limits in order', () => {
    const prs = { '1': fakePr(1), '2': fakePr(2), '3': fakePr(3) };
    const { gh, mutations } = batchGithub(prs);

    expect(boardBatch(['1', '2', '3'], TRAIN, undefined, gh)).toEqual({ boarded: ['1', '2', '3'], failed: [] });
    expect(mutations).toEqual([
      `edit:1:${TRAIN}`,
      'merge:1',
      `edit:2:${TRAIN}`,
      'merge:2',
      `edit:3:${TRAIN}`,
      'merge:3',
    ]);
    expect(Object.values(prs).every((pr) => pr.state === 'MERGED' && pr.baseRefName === TRAIN)).toBe(true);
  });

  it('rejects the batch with zero mutations when cumulative passenger count exceeds MAX_PASSENGERS', () => {
    const prs = Object.fromEntries(
      Array.from({ length: MAX_PASSENGERS + 1 }, (_, index) => [String(index + 1), fakePr(index + 1)]),
    );

    const { gh, mutations } = batchGithub(prs);
    const result = boardBatch(Object.keys(prs), TRAIN, undefined, gh);

    expect(result.boarded).toEqual([]);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0]?.number).toBe(String(MAX_PASSENGERS + 1));
    expect(result.failed[0]?.problems[0]).toContain(`${TRAIN} is full`);
    expect(mutations).toEqual([]);
  });

  it('rejects the batch with zero mutations when cumulative file count exceeds MAX_FILES', () => {
    const firstBatch = some(Math.ceil(MAX_FILES / 2) + 1, 'a/');
    const secondBatch = some(Math.ceil(MAX_FILES / 2), 'b/');

    const prs = {
      '1': fakePr(1, { files: firstBatch }),
      '2': fakePr(2, { files: secondBatch }),
    };

    const { gh, mutations } = batchGithub(prs);
    const result = boardBatch(['1', '2'], TRAIN, undefined, gh);

    expect(result.boarded).toEqual([]);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0]?.number).toBe('2');
    expect(result.failed[0]?.problems[0]).toContain(`more than ${String(MAX_FILES)}`);
    expect(mutations).toEqual([]);
  });

  it('rejects the batch with zero mutations when one candidate has a failing or pending check', () => {
    const prs = {
      '1': fakePr(1),
      '2': fakePr(2, { checks: [...green, { name: 'Build', bucket: 'pending' }] }),
      '3': fakePr(3, { checks: [...green, { name: 'Lint', bucket: 'fail' }] }),
    };

    const { gh, mutations } = batchGithub(prs);
    const result = boardBatch(['1', '2', '3'], TRAIN, undefined, gh);

    expect(result.boarded).toEqual([]);
    expect(result.failed.map(({ number }) => number)).toEqual(['2', '3']);
    expect(result.failed[0]?.problems[0]).toContain('Build: pending');
    expect(result.failed[1]?.problems[0]).toContain('Lint: fail');
    expect(mutations).toEqual([]);
  });

  it('stops cleanly and reports boarded and failed PRs when GitHub refuses mid-way', () => {
    const prs = {
      '1': fakePr(1),
      '2': fakePr(2, { mergeRefuses: true }),
      '3': fakePr(3),
    };

    const { gh, mutations } = batchGithub(prs);
    const result = boardBatch(['1', '2', '3'], TRAIN, undefined, gh);

    expect(result.boarded).toEqual(['1']);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0]?.number).toBe('2');
    expect(result.failed[0]?.problems[0]).toContain('refused the merge: conflict');
    expect(prs['1'].state).toBe('MERGED');
    expect(prs['2'].baseRefName).toBe('dev');
    expect(prs['3'].state).toBe('OPEN');
    expect(mutations).not.toContain('merge:3');
  });

  it('rejects duplicate pull request numbers before reading or mutating GitHub', () => {
    const prs = { '42': fakePr(42) };
    const { gh, mutations } = batchGithub(prs);
    const result = boardBatch(['42', '42'], TRAIN, undefined, gh);

    expect(parseArgs(['42', '42', TRAIN])).toBeUndefined();
    expect(result.boarded).toEqual([]);
    expect(result.failed).toEqual([{ number: '42', problems: ['Pull request #42 is listed more than once.'] }]);
    expect(mutations).toEqual([]);
  });

  it('does not let a failed candidate consume cumulative capacity for later candidates', () => {
    const prs = {
      '1': fakePr(1, { files: some(25, 'a/'), checks: [...green, { name: 'Build', bucket: 'fail' }] }),
      '2': fakePr(2, { files: some(20, 'b/') }),
    };

    const { gh, mutations } = batchGithub(prs);
    const result = boardBatch(['1', '2'], TRAIN, undefined, gh);

    expect(result.boarded).toEqual([]);
    expect(result.failed.map(({ number }) => number)).toEqual(['1']);
    expect(result.failed[0]?.problems[0]).toContain('Build: fail');
    expect(mutations).toEqual([]);
  });
});

describe('isolating a red train', () => {
  it('keeps both unaffected passengers after checking them together', async () => {
    const tried: string[][] = [];

    const result = await isolate(['a', 'b', 'c'], (group) => {
      tried.push([...group]);

      return group.includes('b');
    });

    expect(result).toEqual({ remove: ['b'], keep: ['a', 'c'] });
    expect(tried).toContainEqual(['a', 'c']);
  });

  it('requires both singletons to pass before reporting an interaction', async () => {
    const tried: string[][] = [];

    const result = await isolate(['a', 'b'], (group) => {
      tried.push([...group]);

      return group.length === 2;
    });

    expect(result).toEqual({ remove: ['a', 'b'], keep: [] });
    expect(tried).toContainEqual(['a']);
    expect(tried).toContainEqual(['b']);
  });

  it('finds a pair across halves and refuses independent failures or a three-way interaction', async () => {
    const train = ['a', 'b', 'c', 'd'];

    expect(await isolate(train, (group) => group.includes('a') && group.includes('d'))).toEqual({
      remove: ['a', 'd'],
      keep: ['b', 'c'],
    });
    expect(await isolate(train, (group) => group.includes('a') || group.includes('b'))).toBeUndefined();
    expect(await isolate(train, (group) => group.length >= 3)).toBeUndefined();
    expect(await isolate(train, () => false)).toBeUndefined();
    expect(await isolate(train, () => true)).toBeUndefined();
  });
});
