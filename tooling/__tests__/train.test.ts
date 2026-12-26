/** What a train takes and refuses (`../train.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  board,
  boardingProblems,
  MAX_FILES,
  MAX_PASSENGERS,
  REQUIRED_CHECKS,
  type Boarding,
  type Check,
} from '../train.ts';

const some = (count: number, prefix: string): string[] =>
  Array.from({ length: count }, (_, index) => `${prefix}${String(index)}`);

const green: readonly Check[] = [
  ...REQUIRED_CHECKS.map((job) => ({ name: `${job}any)`, bucket: 'pass' })),
  { name: 'Publish the report', bucket: 'skipping' },
];

const ready: Boarding = {
  head: 'fix/feed',
  train: 'train/2026-12-22',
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
  } = {}) {
    const pull = { state, baseRefName: base, headRefName: head, headRefOid: 'a'.repeat(40) };
    let tried = false;

    const gh = (args: readonly string[]) => {
      const ok = (stdout = '') => ({ status: 0, stdout, stderr: '' });
      const command = args.slice(0, 2).join(' ');

      if (command === 'pr view')
        return tried && !readable ? { status: 1, stdout: '', stderr: 'timeout' } : ok(JSON.stringify(pull));

      if (command === 'pr checks') return ok(JSON.stringify(green));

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
        expect(args).not.toContain('--delete-branch');

        if (merge.startsWith('merges')) pull.state = 'MERGED';

        if (merge === 'closed meanwhile') pull.state = 'CLOSED';

        if (merge === 'moved meanwhile') pull.baseRefName = 'train/2026-12-22-2';

        if (merge === 'merges elsewhere') pull.baseRefName = 'dev';

        return merge.startsWith('merges') && !merge.includes('fails') ? ok() : { status: 1, stdout: '', stderr: 'no' };
      }

      return ok('a.ts\n');
    };

    return { pull, gh };
  }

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

  it('counts candidate files against the current train tip instead of stale PR file metadata', () => {
    const pull = { state: 'OPEN', baseRefName: 'dev', headRefName: 'fix/feed', headRefOid: 'b'.repeat(40) };
    const staleFiles = some(MAX_FILES + 5, 'stale/file').join('\n');
    const existingTrainFiles = some(MAX_FILES - 2, 'train/file').join('\n');
    let compared = false;

    const gh = (args: readonly string[]) => {
      const ok = (stdout = '') => ({ status: 0, stdout, stderr: '' });
      const command = args.slice(0, 2).join(' ');

      if (command === 'pr view') return ok(JSON.stringify(pull));

      if (command === 'pr checks') return ok(JSON.stringify(green));

      if (command === 'pr list') return ok(JSON.stringify([{ number: 1, headRefName: 'feature/first' }]));

      if (
        args[0] === 'api' &&
        args[1] === `repos/{owner}/{repo}/compare/${encodeURIComponent(TRAIN)}...${pull.headRefOid}`
      ) {
        compared = true;

        return ok('new-1.ts\nnew-2.ts\n');
      }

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
