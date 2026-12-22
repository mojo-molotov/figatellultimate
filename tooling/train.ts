/**
 * Boards a pull request on a train, or says why it waits:
 *
 *     node tooling/train.ts <pull request> train/<date> [<sha that was read>]
 *
 *     GitHub (gh) ──> what is known of both ──> boardingProblems ──┬─ some ──> listed, nothing changed
 *                                                                  └─ none ──> target the train ──> squash, pinned
 *                                                                                    (back to `dev` when refused)
 *
 * Key design decisions:
 *     - One command instead of steps copied from the gitflow skill: GitHub requires no check to join a train and runs
 *       none when a pull request changes target, so a step skipped by hand let anything board.
 *     - A train is full at `MAX_PASSENGERS` pull requests or `MAX_FILES` files, the first reached. Past that its review
 *       finds less, and one slow passenger holds up all the others. A pull request bigger than that travels alone.
 *     - A Dependabot train has no limit of pull requests, only of files: each update was read before it boards, and a
 *       week of them is a line or two each.
 *     - The lockfile and the changesets are not counted, nobody reviews them line by line. Nor is a `wagon/<name>`: it
 *       answers the train's own review, which could otherwise never end.
 *     - The merge is pinned to the head the checks ran on: a commit pushed meanwhile makes GitHub refuse it.
 *
 * Invariants, checked by `__tests__/train.test.ts`:
 *     - A full train takes nothing but a wagon, and an empty one takes a pull request of any size.
 *     - No check at all is not a green one.
 *
 * Limitations:
 *     - GitHub lists at most 300 files of a train: enough to know that it is full.
 *     - The review of the train and its merge into `dev` stay the gitflow skill's.
 */
import { spawnSync } from 'node:child_process';

import * as v from 'valibot';

import { gitflowProblem, isDependabotTrain } from './gitflow.ts';

/** Pull requests a train carries at most, its wagons aside. */
export const MAX_PASSENGERS = 5;

/** Files a train of several pull requests changes at most, the lockfile and the changesets aside. */
export const MAX_FILES = 40;

/** What decides whether a pull request boards. */
export interface Boarding {
  /** The branch to board. */
  readonly head: string;
  readonly train: string;
  /** The result of each of its checks, as `gh pr checks` sorts them (`pass`, `skipping`, `pending`, `fail`…). */
  readonly checks: readonly string[];
  /** The files it changes. */
  readonly files: readonly string[];
  /** The branches the train already took. */
  readonly passengers: readonly string[];
  /** The files the train already changes. */
  readonly trainFiles: readonly string[];
}

const isWagon = (branch: string): boolean => branch.startsWith('wagon/');
const isRead = (file: string): boolean => file !== 'pnpm-lock.yaml' && !file.startsWith('.changeset/');

/**
 * Why a pull request cannot board a train now.
 *
 * @param boarding - The pull request and the train, as GitHub describes them.
 * @returns Every reason, each with what to do; none when it can board.
 *
 * @example
 * boardingProblems({ head: 'fix/feed', train: 'train/2026-12-22', checks: ['pass'], files: [], passengers: [], trainFiles: [] }); // []
 */
export function boardingProblems({ head, train, checks, files, passengers, trainFiles }: Boarding): readonly string[] {
  const problems: string[] = [];
  const branch = gitflowProblem(head, train);

  if (branch !== undefined) problems.push(branch);

  const waiting = checks.filter((check) => check !== 'pass' && check !== 'skipping');

  if (!checks.includes('pass')) problems.push('No check has passed on its head: wait for its CI.');
  else if (waiting.length > 0)
    problems.push(`Not every check is green (${[...new Set(waiting)].join(', ')}): wait for them, or fix them.`);

  const carried = passengers.filter((passenger) => !isWagon(passenger));

  if (isWagon(head) || carried.length === 0) return problems;

  const total = new Set([...trainFiles, ...files].filter(isRead)).size;

  if (carried.length >= MAX_PASSENGERS && !isDependabotTrain(train))
    problems.push(`${train} is full, with ${String(carried.length)} pull requests: it takes the next train.`);
  else if (total > MAX_FILES)
    problems.push(
      `${train} would change ${String(total)} files, more than ${String(MAX_FILES)}: it takes the next train.`,
    );

  return problems;
}

function gh(args: readonly string[]): string {
  const { status, stdout, stderr, error } = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

  if (error !== undefined) throw new Error(`gh could not run: ${error.message}`);

  // `gh pr checks` exits with 8 while one is pending and 1 when one failed, and still lists them.
  if (status !== 0 && stdout.trim() === '') throw new Error(`gh ${args.join(' ')}: ${stderr.trim()}`);

  return stdout;
}

const lines = (text: string): readonly string[] => text.split(/\r?\n/).filter((line) => line !== '');

function board(number: string, train: string, read: string | undefined): readonly string[] {
  const { headRefName, headRefOid } = v.parse(
    v.object({ headRefName: v.string(), headRefOid: v.pipe(v.string(), v.length(40)) }),
    JSON.parse(gh(['pr', 'view', number, '--json', 'headRefName,headRefOid'])),
  );

  if (read !== undefined && read !== headRefOid) return [`Its head is ${headRefOid}, not ${read}: read it again.`];

  const problems = boardingProblems({
    head: headRefName,
    train,
    checks: lines(gh(['pr', 'checks', number, '--json', 'bucket', '--jq', '.[].bucket'])),
    files: lines(gh(['api', '--paginate', `repos/{owner}/{repo}/pulls/${number}/files`, '--jq', '.[].filename'])),
    passengers: lines(
      gh(['pr', 'list', '--base', train, '--state', 'merged', '--json', 'headRefName', '--jq', '.[].headRefName']),
    ),
    trainFiles: lines(gh(['api', `repos/{owner}/{repo}/compare/dev...${train}`, '--jq', '.files[].filename'])),
  });

  if (problems.length > 0) return problems;

  const run = (args: readonly string[]): boolean => spawnSync('gh', args, { stdio: 'inherit' }).status === 0;

  const boarded =
    run(['pr', 'edit', number, '--base', train]) &&
    run(['pr', 'merge', number, '--squash', '--delete-branch', '--match-head-commit', headRefOid]);

  // `gh` also fails when it merged and could not delete the local branch, which another worktree holds.
  if (boarded || gh(['pr', 'view', number, '--json', 'state', '--jq', '.state']).trim() === 'MERGED') return [];

  // Left on the train, it would lose its target when the train's branch is deleted. A wagon has no other.
  if (!isWagon(headRefName)) run(['pr', 'edit', number, '--base', 'dev']);

  return ['GitHub refused the merge (its reason is above).'];
}

if (import.meta.main) {
  const [number, train, read] = process.argv.slice(2);

  if (number === undefined || !/^\d+$/.test(number) || train === undefined) {
    process.stderr.write('Usage: node tooling/train.ts <pull request> train/<date> [<sha that was read>]\n');
    process.exitCode = 2;
  } else {
    const problems = board(number, train, read);

    for (const problem of problems) process.stderr.write(`#${number} does not board: ${problem}\n`);

    if (problems.length > 0) process.exitCode = 1;
  }
}
