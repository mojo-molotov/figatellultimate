/**
 * The branches that serve nothing any more, on this machine and on GitHub, each judged by its pull request:
 *
 *     pnpm branches            lists them, and those to look at
 *     pnpm branches --delete   deletes the dead ones, and only them
 *
 *     git (branches, worktrees) ──┐
 *     GitHub (pull requests) ─────┴──> judgeBranches ──┬─ open, kept ──> left out
 *                                                      ├─ dead ────────> listed, deleted on request
 *                                                      └─ look ────────> listed, never deleted
 *
 * Key design decisions:
 *     - A command, since the rule alone did not hold: a dead branch was found again days after each clean-up.
 *     - A squash leaves no trace git can follow, so the proof is the pull request: merged, with a head that holds the
 *       branch's last commit. Anything less is for a person to look at.
 *     - A branch without a pull request is shown, never called dead: it may be work nobody published.
 *     - Deletions go through the `pre-push` hook like any push: it lets a deletion through, and refuses only what
 *       `main`, `dev` and an open train must not receive.
 *
 * Invariants, checked by `__tests__/branches.test.ts`:
 *     - A branch with a commit its merged pull request never had is not dead, whatever its name.
 *     - A branch checked out in a worktree is dead only once that worktree is gone.
 *     - `main`, `dev`, the published reports and the branches of an open pull request, its head or its base (a train
 *       a late wagon still targets), are never listed.
 *
 * Limitations: a pull request closed without being merged leaves its branch to look at, as dropping its work is the
 * user's to decide.
 */
import { spawnSync } from 'node:child_process';

import * as v from 'valibot';

/** A branch, where it is, and its last commit. */
export interface Branch {
  readonly name: string;
  readonly on: 'machine' | 'GitHub';
  readonly sha: string;
  /** The folder of the worktree it is checked out in. */
  readonly worktree?: string;
}

const Pulls = v.array(
  v.object({
    number: v.number(),
    headRefName: v.string(),
    baseRefName: v.string(),
    headRefOid: v.string(),
    state: v.picklist(['OPEN', 'MERGED', 'CLOSED']),
    isCrossRepository: v.boolean(),
  }),
);

/** A pull request, as `gh pr list` gives it. */
export type Pull = v.InferOutput<typeof Pulls>[number];

/** What becomes of a branch, and why. */
export interface Verdict extends Branch {
  readonly verdict: 'dead' | 'look';
  readonly why: string;
}

const STAYS = /^(?:main|dev|reports\/.+)$/;

/**
 * Which branches are dead, and which a person must look at.
 *
 * @param branches - The branches of the machine and of GitHub.
 * @param pulls - Every pull request of the repository.
 * @param holds - Whether a commit has another in its history.
 * @returns A verdict per branch that is neither kept nor behind an open pull request.
 *
 * @example
 * judgeBranches([{ name: 'fix/a', on: 'machine', sha }], pulls, (head, commit) => head === commit);
 */
export function judgeBranches(
  branches: readonly Branch[],
  pulls: readonly Pull[],
  holds: (head: string, commit: string) => boolean,
): readonly Verdict[] {
  return branches.flatMap((branch): Verdict[] => {
    const its = pulls.filter(({ headRefName, isCrossRepository }) => headRefName === branch.name && !isCrossRepository);

    const isBase = pulls.some(({ baseRefName, state }) => baseRefName === branch.name && state === 'OPEN');

    if (STAYS.test(branch.name) || isBase || its.some(({ state }) => state === 'OPEN')) return [];

    const merged = its.find(({ state, headRefOid }) => state === 'MERGED' && holds(headRefOid, branch.sha));

    if (merged !== undefined) {
      const why = `merged by #${String(merged.number)}`;

      return branch.worktree === undefined
        ? [{ ...branch, verdict: 'dead', why }]
        : [{ ...branch, verdict: 'look', why: `${why}, but checked out in ${branch.worktree}` }];
    }

    const [last] = [...its].sort((one, other) => other.number - one.number);

    const why =
      last === undefined
        ? 'no pull request'
        : last.state === 'MERGED'
          ? `has commits that #${String(last.number)} did not merge`
          : `#${String(last.number)} was closed without being merged`;

    return [{ ...branch, verdict: 'look', why }];
  });
}

/**
 * Runs a command, and gives what it prints.
 *
 * @throws When the command cannot be found or fails, saying which and why.
 */
function run(command: string, ...args: readonly string[]): string {
  const { status, stdout, stderr, error } = spawnSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });

  if (error !== undefined && 'code' in error && error.code === 'ENOENT')
    throw new Error(`${command} was not found: install it, or put it on PATH.`);

  if (error !== undefined) throw new Error(`${command} ${args[0] ?? ''} could not run: ${error.message}`);

  if (status !== 0) throw new Error(`${command} ${args[0] ?? ''} failed: ${stderr.trim()}`);

  return stdout;
}

const lines = (text: string): readonly string[] => text.split('\n').filter((line) => line !== '');

function readBranches(): readonly Branch[] {
  const local = lines(
    run('git', 'for-each-ref', '--format=%(objectname) %(refname:lstrip=2) %(worktreepath)', 'refs/heads'),
  );

  const remote = lines(run('git', 'ls-remote', '--heads', 'origin'));

  return [
    ...local.map((line): Branch => {
      const [sha = '', name = '', ...path] = line.split(' ');
      const worktree = path.join(' ');

      return { name, on: 'machine', sha, ...(worktree === '' ? {} : { worktree }) };
    }),
    ...remote.map((line): Branch => {
      const [sha = '', ref = ''] = line.split('\t');

      return { name: ref.replace('refs/heads/', ''), on: 'GitHub', sha };
    }),
  ];
}

const isAncestor = (commit: string, head: string): number | null =>
  spawnSync('git', ['merge-base', '--is-ancestor', commit, head]).status;

/**
 * Whether `head` holds `commit`. Git answers 0 or 1; anything else means that a commit is not on this machine, a pull
 * request's head or the branch's own commit pushed from another one, which GitHub still serves: both are fetched once,
 * then git is asked again.
 *
 * @throws When git still cannot compare them, rather than calling a branch unmerged that may not be.
 */
function holds(head: string, commit: string): boolean {
  if (head === commit) return true;

  const first = isAncestor(commit, head);

  if (first === 0 || first === 1) return first === 0;

  // Either may be missing: the pull request's head, or the branch's own commit pushed from another machine.
  spawnSync('git', ['fetch', '--quiet', 'origin', head, commit]);

  const again = isAncestor(commit, head);

  if (again === 0 || again === 1) return again === 0;

  throw new Error(`git cannot compare ${commit} with ${head}: run "git fetch origin", then try again.`);
}

/** Deletes a branch of this machine at the commit judged, and the settings git keeps for it (its upstream). */
function deleteHere(name: string, sha: string): void {
  run('git', 'update-ref', '-d', `refs/heads/${name}`, sha);
  // Absent when the branch never tracked anything: nothing to remove then.
  spawnSync('git', ['config', '--remove-section', `branch.${name}`]);
}

/** Lists the dead branches and those to look at, and deletes the dead ones when `--delete` is given. */
function main(isDeleting: boolean): void {
  const fields = 'number,headRefName,baseRefName,headRefOid,state,isCrossRepository';

  const pulls = v.parse(
    Pulls,
    JSON.parse(run('gh', 'pr', 'list', '--state', 'all', '--limit', '10000', '--json', fields)),
  );

  const verdicts = judgeBranches(readBranches(), pulls, holds);

  for (const { name, on, sha, verdict, why } of verdicts) {
    const isDeleted = verdict === 'dead' && isDeleting;

    // Pinned to the commit that was judged: one pushed meanwhile makes git refuse.
    if (isDeleted && on === 'machine') deleteHere(name, sha);
    else if (isDeleted)
      run('git', 'push', `--force-with-lease=refs/heads/${name}:${sha}`, 'origin', `:refs/heads/${name}`);

    process.stdout.write(`${isDeleted ? 'deleted' : verdict.padEnd(7)}  ${on.padEnd(7)}  ${name}: ${why}\n`);
  }

  if (verdicts.length === 0) process.stdout.write('No dead branch.\n');
}

if (import.meta.main) {
  const [flag, ...rest] = process.argv.slice(2);

  if (rest.length > 0 || (flag !== undefined && flag !== '--delete')) {
    process.stderr.write('Usage: pnpm branches [--delete]\n');
    process.exitCode = 2;
  } else
    try {
      main(flag === '--delete');
    } catch (error) {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    }
}
