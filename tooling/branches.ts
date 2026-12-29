/**
 * The branches that serve nothing any more, on this machine and on GitHub, each judged by its pull request:
 *
 *     pnpm branches                                     lists them, and those to look at
 *     pnpm branches --fetch --worktrees --check-hooks   refreshes refs, checks worktrees and core.hooksPath
 *     pnpm branches --delete                            deletes the dead ones, and only them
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
 *     - Deterministic exit codes: `0` when clean or deletions succeed; `1` on hook drift or execution error; `2` on
 *       invalid CLI arguments.
 *
 * Invariants, checked by `__tests__/branches.test.ts`:
 *     - A branch with a commit its merged pull request never had is not dead, whatever its name.
 *     - A branch checked out in a worktree is dead only once that worktree is gone (or verified clean under
 *       `--worktrees` outside the current checkout).
 *     - `main`, `dev`, the published reports and the branches of an open pull request, its head or its base (a train
 *       a late wagon still targets), are never listed.
 *
 * Limitations: a pull request closed without being merged leaves its branch to look at, as dropping its work is the
 * user's to decide.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { areHooksOurs } from './git-hooks.ts';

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

/** Cleanup plan for a merged branch checked out in a linked worktree. */
interface WorktreePlan {
  readonly branch: string;
  readonly sha: string;
  readonly worktree: string;
  readonly removable: boolean;
  readonly reason: string;
}

const canonicalPath = (target: string): string => {
  let normalized: string;

  try {
    normalized = realpathSync(target);
  } catch {
    normalized = resolve(target);
  }

  return process.platform === 'win32' ? normalized.toLowerCase() : normalized;
};

const worktrees = (): string[] =>
  run('git', 'worktree', 'list', '--porcelain', '-z')
    .split('\0')
    .filter((field) => field.startsWith('worktree '))
    .map((field) => field.slice('worktree '.length));

// A rebase detaches HEAD. for-each-ref can then show the branch as unused.
function rebasing(): Set<string> {
  const common = run('git', 'rev-parse', '--path-format=absolute', '--git-common-dir').trimEnd();
  const names = new Set<string>();

  for (const dir of [common, ...linkedGitDirectories(common)]) {
    for (const backend of ['rebase-merge', 'rebase-apply']) {
      const file = join(dir, backend, 'head-name');

      if (existsSync(file))
        names.add(
          readFileSync(file, 'utf8')
            .trimEnd()
            .replace(/^refs\/heads\//, ''),
        );
    }
  }

  return names;
}

function linkedGitDirectories(common: string): string[] {
  const folder = join(common, 'worktrees');

  return existsSync(folder) ? readdirSync(folder).map((name) => join(folder, name)) : [];
}

function refusal(folder: string, paths: readonly string[]): string | undefined {
  const prefix = canonicalPath(folder) + sep;
  const inner = paths.find((path) => canonicalPath(path).startsWith(prefix));

  if (inner !== undefined) return 'nested worktree: ' + inner;

  const status = run(
    'git',
    '-C',
    folder,
    'status',
    '--porcelain=v1',
    '-z',
    '--ignored=matching',
    '--untracked-files=all',
  );

  const unsafe = status
    .split('\0')
    .filter(
      (entry) =>
        entry !== '' &&
        !/^!! (?:node_modules|\.turbo|packages\/[^/]+\/(?:node_modules|dist|\.turbo)|examples\/next\/(?:node_modules|\.next|\.turbo|\.figatellultimate))\/$/.test(
          entry,
        ),
    );

  return unsafe.length === 0 ? undefined : 'worktree contains ' + unsafe.join(', ');
}

/**
 * Classifies merged branches currently checked out in linked worktrees so `--worktrees --delete` removes only clean
 * linked worktrees outside the active checkout and main worktree.
 *
 * @param verdicts - Verdicts produced by `judgeBranches`.
 * @param isClean - Returns `true` when the given worktree path has no work to preserve, or a refusal reason.
 * @param protectedRoots - Current checkout top-level (and main worktree root), never removed.
 * @returns One plan entry per merged branch held by a linked worktree.
 *
 * @example
 * planWorktreeCleanup([], () => true, '/repo'); // []
 */
export function planWorktreeCleanup(
  verdicts: readonly Verdict[],
  isClean: (worktreePath: string) => boolean | string,
  protectedRoots: string | readonly string[],
): readonly WorktreePlan[] {
  const roots = new Set((typeof protectedRoots === 'string' ? [protectedRoots] : protectedRoots).map(canonicalPath));

  return verdicts.flatMap((entry): WorktreePlan[] => {
    if (entry.on !== 'machine' || entry.worktree === undefined || !entry.why.startsWith('merged by #')) return [];

    if (roots.has(canonicalPath(entry.worktree)))
      return [
        {
          branch: entry.name,
          sha: entry.sha,
          worktree: entry.worktree,
          removable: false,
          reason: 'current checkout',
        },
      ];

    const clean = isClean(entry.worktree);

    return [
      {
        branch: entry.name,
        sha: entry.sha,
        worktree: entry.worktree,
        removable: clean === true,
        reason:
          typeof clean === 'string' ? clean : clean ? 'clean merged worktree' : 'worktree has uncommitted changes',
      },
    ];
  });
}

/** Lists the dead branches and those to look at, and deletes the dead ones when `--delete` is given. */
function main(options: {
  readonly isDeleting: boolean;
  readonly fetch: boolean;
  readonly worktrees: boolean;
  readonly checkHooks: boolean;
  readonly json: boolean;
}): void {
  if (options.fetch) run('git', 'fetch', '--prune', 'origin');

  const fields = 'number,headRefName,baseRefName,headRefOid,state,isCrossRepository';

  const pulls = v.parse(
    Pulls,
    JSON.parse(run('gh', 'pr', 'list', '--state', 'all', '--limit', '10000', '--json', fields)),
  );

  const active = rebasing();

  const verdicts = judgeBranches(readBranches(), pulls, holds).map((entry) =>
    entry.on === 'machine' && active.has(entry.name)
      ? { ...entry, verdict: 'look' as const, why: 'rebase in progress' }
      : entry,
  );

  const paths = worktrees();
  const isCleanWorktree = (folder: string) => refusal(folder, paths) ?? true;
  const toplevel = run('git', 'rev-parse', '--show-toplevel').trimEnd();
  const mainWorktree = paths[0];

  const protectedRoots = mainWorktree === undefined ? [toplevel] : [toplevel, mainWorktree];
  const worktreePlans = options.worktrees ? [...planWorktreeCleanup(verdicts, isCleanWorktree, protectedRoots)] : [];
  const removableByBranch = new Map(worktreePlans.filter((plan) => plan.removable).map((plan) => [plan.branch, plan]));
  const hooksOk = options.checkHooks ? areHooksOurs(process.cwd()) : null;

  const results: {
    readonly name: string;
    readonly on: string;
    readonly verdict: string;
    readonly why: string;
    readonly deleted: boolean;
  }[] = [];

  for (const { name, on, sha, verdict, why } of verdicts) {
    const removableWorktree = on === 'machine' ? removableByBranch.get(name) : undefined;
    const isDeleted = options.isDeleting && (verdict === 'dead' || removableWorktree !== undefined);

    if (isDeleted && on === 'machine') {
      const folder = removableWorktree?.worktree;

      const changed =
        run('git', 'for-each-ref', '--format=%(objectname) %(worktreepath)', 'refs/heads/' + name).replace(
          /\r?\n$/,
          '',
        ) !==
        sha + ' ' + (folder ?? '');

      const reason = rebasing().has(name)
        ? 'rebase in progress'
        : changed
          ? 'branch or checkout changed'
          : folder === undefined
            ? undefined
            : refusal(folder, worktrees());

      if (reason !== undefined) {
        if (removableWorktree !== undefined)
          worktreePlans[worktreePlans.indexOf(removableWorktree)] = { ...removableWorktree, removable: false, reason };

        results.push({ name, on, verdict: 'look', why: reason, deleted: false });

        if (!options.json) process.stdout.write('kept ' + name + ': ' + reason + '\n');

        continue;
      }
    }

    if (isDeleted && removableWorktree !== undefined) {
      run('git', 'worktree', 'remove', removableWorktree.worktree);
      deleteHere(name, sha);
    } else if (isDeleted && on === 'machine') {
      deleteHere(name, sha);
    } else if (isDeleted) {
      // Pinned to the commit that was judged: one pushed meanwhile makes git refuse.
      run('git', 'push', `--force-with-lease=refs/heads/${name}:${sha}`, 'origin', `:refs/heads/${name}`);
    }

    results.push({ name, on, verdict, why, deleted: isDeleted });

    if (!options.json)
      process.stdout.write(`${isDeleted ? 'deleted' : verdict.padEnd(7)}  ${on.padEnd(7)}  ${name}: ${why}\n`);
  }

  if (options.json) {
    process.stdout.write(`${JSON.stringify({ verdicts: results, worktrees: worktreePlans, hooksOk }, null, 2)}\n`);
  } else {
    if (verdicts.length === 0) process.stdout.write('No dead branch.\n');

    if (options.worktrees && worktreePlans.length > 0) {
      for (const plan of worktreePlans)
        process.stdout.write(
          `worktree  ${plan.removable ? 'clean' : 'kept '}  ${plan.branch} (${plan.worktree}): ${plan.reason}\n`,
        );
    }

    if (options.checkHooks) {
      process.stdout.write(
        hooksOk === true
          ? 'hooks: ok (core.hooksPath points to .git/our-hooks)\n'
          : 'hooks: DRIFT (core.hooksPath does not match tooling/git-hooks.ts; run pnpm prepare)\n',
      );
    }
  }

  if (hooksOk === false) process.exitCode = 1;
}

if (import.meta.main) {
  let options: Parameters<typeof main>[0];

  try {
    const { values } = parseArgs({
      allowPositionals: false,
      options: {
        delete: { type: 'boolean' },
        fetch: { type: 'boolean' },
        worktrees: { type: 'boolean' },
        'check-hooks': { type: 'boolean' },
        json: { type: 'boolean' },
      },
    });

    options = {
      isDeleting: values.delete === true,
      fetch: values.fetch === true,
      worktrees: values.worktrees === true,
      checkHooks: values['check-hooks'] === true,
      json: values.json === true,
    };
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.stderr.write('Usage: pnpm branches [--fetch] [--worktrees] [--check-hooks] [--delete] [--json]\n');
    process.exitCode = 2;
    options = { isDeleting: false, fetch: false, worktrees: false, checkHooks: false, json: false };
  }

  if (process.exitCode !== 2) {
    try {
      main(options);
    } catch (error) {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    }
  }
}
