/**
 * Boards one or more pull requests on a train, or says why they wait:
 *
 *     node tooling/train.ts <pull request> [<pull request> ...] train/<date> [<sha that was read>]
 *
 *     GitHub (gh) ──> check every PR up front ──> boardingProblems ──┬─ any ──> listed, nothing changed
 *                                                                    └─ none ──> target train ──> squash, pinned
 *                                                                                (stop on refusal, back to base)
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
 *     - The local branch is left alone: `gh --delete-branch` deletes it without looking at commits nobody pushed.
 *       GitHub deletes its own copy, and the gitflow skill says what to compare before deleting the machine's.
 *     - A fork's pull request boards under its author's branch name and commit titles. Its title becomes the commit's
 *       on `dev`, so that one follows the convention: a maintainer corrects it, not the author.
 *     - The merge is pinned to the head the checks ran on: a commit pushed meanwhile makes GitHub refuse it.
 *
 * Invariants, checked by `__tests__/train.test.ts`:
 *     - A full train takes nothing but a wagon, and an empty one takes a pull request of any size.
 *     - Every job of `REQUIRED_CHECKS` has passed: another check that is green does not stand for one that never ran.
 *     - Success means merged in that train: a pull request merged elsewhere, or that GitHub refuses, says so.
 *     - A wagon boards the train it was opened against, and no other.
 *     - A refused pull request targets again the branch it targeted before, unless someone else moved it meanwhile.
 *     - An update of Dependabot boards only at the head that was read.
 *     - A pull request that another session claimed (`work-claims.ts`) waits for it.
 *     - What a person must read (`pr-trust.ts`) boards only once a maintainer approved that very head on GitHub.
 *
 * Limitations:
 *     - A passenger reverted by a wagon keeps its seat and its files: such a train leaves rather than fills up again.
 *     - The review of the train and its merge into `dev` are `tooling/train-merge.ts`'s.
 */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import * as v from 'valibot';

import { gitflowProblem, isDependabotTrain } from './gitflow.ts';
import { trustProblems } from './pr-trust.ts';
import { diagnose } from './train-isolate.ts';
import { claimProblems, sessionOf } from './work-claims.ts';

const ROOT = join(import.meta.dirname, '..');

/** Pull requests a train carries at most, its wagons aside. */
export const MAX_PASSENGERS = 5;

/** Files a train of several pull requests changes at most, the lockfile and the changesets aside. */
export const MAX_FILES = 40;

/** How the names of the CI jobs start that must have passed (`.github/workflows/ci.yml`). */
export const REQUIRED_CHECKS = ['Gitflow (', 'Checks (', 'Security scan (', 'Test ('] as const;

/** A check of a pull request, as `gh pr checks` gives it. */
export interface Check {
  readonly name: string;
  /** `pass`, `skipping`, `pending`, `fail` or `cancel`. */
  readonly bucket: string;
}

/** What decides whether a pull request boards. */
export interface Boarding {
  /** The branch to board. */
  readonly head: string;
  readonly train: string;
  /** Whether the branch is in someone else's copy of the repository. */
  readonly fork: boolean;
  readonly checks: readonly Check[];
  /** Whether the head to merge was given as the one that was read. */
  readonly read: boolean;
  /** The files it changes. */
  readonly files: readonly string[];
  /** The branches the train already took. */
  readonly passengers: readonly string[];
  /** The files the train's pull requests change, its wagons' aside. */
  readonly trainFiles: readonly string[];
}

const isWagon = (branch: string): boolean => branch.startsWith('wagon/');
const isRead = (file: string): boolean => file !== 'pnpm-lock.yaml' && !file.startsWith('.changeset/');

/**
 * What a pull request's checks still lack.
 *
 * @param checks - Its checks, as `checksOf` reads them.
 * @returns The reason to wait; none when every check is green and every job of `REQUIRED_CHECKS` has passed.
 *
 * @example
 * checkProblems([]); // ['These checks have not passed on its head: Gitflow, …']
 */
export function checkProblems(checks: readonly Check[]): readonly string[] {
  const waiting = checks.filter(({ bucket }) => bucket !== 'pass' && bucket !== 'skipping');

  if (waiting.length > 0)
    return [
      `Not every check is green (${waiting.map(({ name, bucket }) => `${name}: ${bucket}`).join(', ')}): wait for them, or fix them.`,
    ];

  const missing = REQUIRED_CHECKS.filter(
    (job) => !checks.some(({ name, bucket }) => name.startsWith(job) && bucket === 'pass'),
  );

  return missing.length === 0
    ? []
    : [
        `These checks have not passed on its head: ${missing.map((job) => job.replace(' (', '')).join(', ')}. Wait for its CI, or find why it did not run.`,
      ];
}

/**
 * Why a pull request cannot board a train now.
 *
 * @param boarding - The pull request and the train, as GitHub describes them.
 * @returns Every reason, each with what to do; none when it can board.
 *
 * @example
 * boardingProblems({ ...boarding, checks: [] }); // ['These checks have not passed on its head: Gitflow, …']
 */
export function boardingProblems({
  head,
  train,
  fork,
  checks,
  read,
  files,
  passengers,
  trainFiles,
}: Boarding): readonly string[] {
  const problems: string[] = [];
  const branch = gitflowProblem(head, train, fork);

  if (branch !== undefined) problems.push(branch);

  if (head.startsWith('dependabot/') && !read)
    problems.push('An update boards at the head that was read: give its SHA (the dependabot skill, step 2).');

  problems.push(...checkProblems(checks));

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

/** What a command answered. */
interface Answer {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** Runs `gh` with these arguments. */
export type Gh = (args: readonly string[]) => Answer;

/** GitHub's command line, as installed. */
export const runGh: Gh = (args) => {
  const { status, stdout, stderr, error } = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

  if (error !== undefined) throw new Error(`gh could not run: ${error.message}`);

  return { status, stdout, stderr };
};

/**
 * What `gh` answers. `gh api` prints GitHub's error on stdout too: only the status tells it from data.
 *
 * @param gh - Runs GitHub's command line.
 * @param args - Its arguments.
 * @returns What it printed.
 * @throws When it fails.
 */
export function read(gh: Gh, args: readonly string[]): string {
  const { status, stdout, stderr } = gh(args);

  if (status !== 0) throw new Error(`gh ${args.join(' ')}: ${stderr.trim()}`);

  return stdout;
}

/**
 * The checks of a pull request: `gh` exits with 8 while one is pending and 1 when one failed, and still lists them.
 *
 * @param gh - Runs GitHub's command line.
 * @param number - The pull request's.
 * @returns Its checks; none when its CI has not started.
 * @throws When GitHub cannot be read.
 */
export function checksOf(gh: Gh, number: string): readonly Check[] {
  const { stdout, stderr } = gh(['pr', 'checks', number, '--json', 'name,bucket']);

  if (stdout.trim() !== '')
    return v.parse(v.array(v.object({ name: v.string(), bucket: v.string() })), JSON.parse(stdout));

  if (/no checks reported/.test(stderr)) return [];

  throw new Error(`gh pr checks ${number}: ${stderr.trim()}`);
}

const filesOf = (gh: Gh, number: string): readonly string[] =>
  read(gh, ['api', '--paginate', `repos/{owner}/{repo}/pulls/${number}/files`, '--jq', '.[].filename'])
    .split(/\r?\n/)
    .filter((file) => file !== '');

// Compare against the current train tip rather than relying on GitHub's PR file list, which stays stale after base moves.
const compareFiles = (gh: Gh, base: string, head: string): readonly string[] =>
  read(gh, [
    'api',
    `repos/{owner}/{repo}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`,
    '--jq',
    '.files[].filename',
  ])
    .split(/\r?\n/)
    .filter((file) => file !== '');

const pullRequest = v.object({
  state: v.string(),
  baseRefName: v.string(),
  headRefName: v.string(),
  headRefOid: v.pipe(v.string(), v.length(40)),
  isCrossRepository: v.boolean(),
  title: v.string(),
});

const viewOf = (gh: Gh, number: string): v.InferOutput<typeof pullRequest> =>
  v.parse(
    pullRequest,
    JSON.parse(
      read(gh, ['pr', 'view', number, '--json', 'state,baseRefName,headRefName,headRefOid,isCrossRepository,title']),
    ),
  );

/** The commit a fork's pull request leaves on the train: GitHub would take a lone commit's title, which nothing checked. */
const subjectOf = (number: string, title: string): string => `${title} (#${number})`;

function titleProblems(number: string, title: string): readonly string[] {
  const { status, stdout, error } = spawnSync(process.execPath, [join(ROOT, 'node_modules/@commitlint/cli/cli.js')], {
    cwd: ROOT,
    encoding: 'utf8',
    input: subjectOf(number, title),
  });

  if (error !== undefined) throw new Error(`commitlint could not run: ${error.message}`);

  // commitlint lets through what starts like a message of Git's ("Revert …", "Merge …"), whoever wrote it.
  return status === 0 && /^[a-z]+(\([^)]+\))?!?: /.test(title)
    ? []
    : [
        `Its title becomes a commit of dev and must follow the convention. Correct it for its author: gh pr edit ${number} --title "<type>(<scope>): <summary>"\n${stdout.trim()}`,
      ];
}

/** Outcome of boarding a batch of pull requests on a train. */
export interface BatchResult {
  readonly boarded: readonly string[];
  readonly failed: readonly { readonly number: string; readonly problems: readonly string[] }[];
}

/**
 * Parses CLI arguments for single-PR (`<pr> <train> [<sha>]`) or multi-PR (`<pr1> [<pr2> ...] <train>`) boarding.
 *
 * @param args - Raw arguments after the script path.
 * @returns Parsed PR numbers, train branch, and optional read SHA; `undefined` when invalid.
 */
export function parseArgs(args: readonly string[]):
  | {
      readonly numbers: readonly string[];
      readonly train: string;
      readonly sha: string | undefined;
    }
  | undefined {
  if (args.length < 2) return undefined;

  const [first, second, third] = args;

  if (args.length === 3 && first !== undefined && second !== undefined && /^\d+$/.test(first) && !/^\d+$/.test(second))
    return { numbers: [first], train: second, sha: third };

  const numbers = args.slice(0, -1);
  const train = args.at(-1);

  if (
    train === undefined ||
    !numbers.every((value) => /^\d+$/.test(value)) ||
    /^\d+$/.test(train) ||
    new Set(numbers).size !== numbers.length
  )
    return undefined;

  return { numbers, train, sha: undefined };
}

function mergePullRequest(
  number: string,
  train: string,
  baseRefName: string,
  headRefOid: string,
  subject: string | undefined,
  gh: Gh,
): readonly string[] {
  const target = (base: string): Answer => gh(['pr', 'edit', number, '--base', base]);
  const targeted = baseRefName === train ? undefined : target(train);

  const merged =
    targeted === undefined || targeted.status === 0
      ? gh([
          'pr',
          'merge',
          number,
          '--squash',
          '--match-head-commit',
          headRefOid,
          ...(subject === undefined ? [] : ['--subject', subject]),
        ])
      : undefined;

  const refused =
    merged === undefined
      ? `GitHub refused to change its target: ${targeted?.stderr.trim() ?? ''}`
      : merged.status === 0
        ? 'GitHub accepted the merge.'
        : `GitHub refused the merge: ${merged.stderr.trim()}`;

  let now: ReturnType<typeof viewOf>;

  // Neither a refusal nor a success is taken at its word: an answer gets lost, and others change the target meanwhile.
  // Only the pull request says whether it merged, and where.
  try {
    now = viewOf(gh, number);
  } catch {
    return [
      refused,
      `GitHub did not say whether it merged: look at it, and target ${baseRefName} again if it is open.`,
    ];
  }

  if (now.state === 'MERGED')
    return now.baseRefName === train
      ? []
      : [refused, `It was merged into ${now.baseRefName} meanwhile, without this train.`];

  if (now.state !== 'OPEN') return [refused, `It was ${now.state.toLowerCase()} meanwhile.`];

  // Someone else's choice of target is theirs: only the one set above is undone.
  if (now.baseRefName !== train)
    return now.baseRefName === baseRefName ? [refused] : [refused, `It targets ${now.baseRefName} now.`];

  // Left on the train, it would lose its target when the train's branch is deleted.
  if (baseRefName !== train && target(baseRefName).status !== 0)
    return [refused, `It may still target ${train}: gh pr edit ${number} --base ${baseRefName}`];

  return [refused];
}

/**
 * Checks every candidate PR up front (including cumulative passenger and file limits), and boards them in order only
 * when all pass preflight.
 *
 * @param numbers - The pull request numbers, in boarding order.
 * @param train - The branch of the train.
 * @param sha - The head that was read (only valid when boarding a single pull request).
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @param session - This session, as `sessionOf` names it.
 * @returns Which pull requests boarded and which failed with their reasons.
 * @throws When GitHub cannot be read before anything changed.
 */
export function boardBatch(
  numbers: readonly string[],
  train: string,
  sha: string | undefined,
  gh: Gh = runGh,
  session: string | undefined = sessionOf(process.env),
): BatchResult {
  interface Candidate {
    readonly number: string;
    readonly baseRefName: string;
    readonly headRefName: string;
    readonly headRefOid: string;
    readonly subject: string | undefined;
  }

  const candidates: Candidate[] = [];
  const failed: { number: string; problems: readonly string[] }[] = [];
  const seen = new Set<string>();

  for (const number of numbers) {
    if (seen.has(number)) {
      failed.push({ number, problems: [`Pull request #${number} is listed more than once.`] });
    }

    seen.add(number);
  }

  if (failed.length > 0) return { boarded: [], failed };

  // A train claimed by another session is being reviewed: one more passenger would change what it reads. A fork can
  // name a branch as the train's: its pull request says nothing of ours.
  const trainPull = v
    .parse(
      v.array(v.object({ number: v.number(), isCrossRepository: v.boolean() })),
      JSON.parse(read(gh, ['pr', 'list', '--head', train, '--state', 'open', '--json', 'number,isCrossRepository'])),
    )
    .find(({ isCrossRepository }) => !isCrossRepository);

  const onTrain =
    trainPull === undefined ? [] : claimProblems((args) => read(gh, args), String(trainPull.number), session);

  if (onTrain.length > 0) return { boarded: [], failed: numbers.map((number) => ({ number, problems: onTrain })) };

  let aboard: { number: number; headRefName: string }[] | undefined;
  let cumulativePassengers: string[] = [];
  let cumulativeTrainFiles: string[] = [];

  for (const number of numbers) {
    const { state, baseRefName, headRefName, headRefOid, isCrossRepository: fork, title } = viewOf(gh, number);

    if (state !== 'OPEN') {
      failed.push({ number, problems: [`It is ${state.toLowerCase()} already, its target being ${baseRefName}.`] });
      continue;
    }

    if (isWagon(headRefName) && baseRefName !== train) {
      failed.push({
        number,
        problems: [
          `It answers the review of ${baseRefName}, and would bring that branch's commits along: it boards no other.`,
        ],
      });
      continue;
    }

    if (sha !== undefined && sha !== headRefOid) {
      failed.push({ number, problems: [`Its head is ${headRefOid}, not ${sha}: read it again.`] });
      continue;
    }

    if (aboard === undefined) {
      aboard = v.parse(
        v.array(v.object({ number: v.number(), headRefName: v.string() })),
        JSON.parse(
          read(gh, [
            'pr',
            'list',
            '--base',
            train,
            '--state',
            'merged',
            '--limit',
            '200',
            '--json',
            'number,headRefName',
          ]),
        ),
      );
      cumulativePassengers = aboard.map((passenger) => passenger.headRefName);
      cumulativeTrainFiles = aboard
        .filter((passenger) => !isWagon(passenger.headRefName))
        .flatMap((passenger) => filesOf(gh, String(passenger.number)));
    }

    const files = compareFiles(gh, train, headRefOid);

    const problems = [
      ...boardingProblems({
        head: headRefName,
        train,
        fork,
        checks: checksOf(gh, number),
        read: sha !== undefined,
        files,
        passengers: cumulativePassengers,
        trainFiles: cumulativeTrainFiles,
      }),
      ...(fork ? titleProblems(number, title) : []),
      ...trustProblems(number, headRefOid, (args) => read(gh, args)),
      ...claimProblems((args) => read(gh, args), number, session),
    ];

    if (problems.length > 0) {
      failed.push({ number, problems });
      continue;
    }

    if (!isWagon(headRefName)) {
      cumulativePassengers.push(headRefName);
      cumulativeTrainFiles.push(...files);
    }

    candidates.push({
      number,
      baseRefName,
      headRefName,
      headRefOid,
      subject: fork ? subjectOf(number, title) : undefined,
    });
  }

  if (failed.length > 0) return { boarded: [], failed };

  const boarded: string[] = [];

  for (const candidate of candidates) {
    const problems = mergePullRequest(
      candidate.number,
      train,
      candidate.baseRefName,
      candidate.headRefOid,
      candidate.subject,
      gh,
    );

    if (problems.length > 0) return { boarded, failed: [{ number: candidate.number, problems }] };

    boarded.push(candidate.number);
  }

  return { boarded, failed: [] };
}

/**
 * Boards a pull request on a train.
 *
 * @param number - The pull request's.
 * @param train - The branch of the train.
 * @param sha - The head that was read, when it was.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @returns Why it did not board; nothing once it is merged in the train.
 * @throws When GitHub cannot be read before anything changed.
 *
 * @example
 * board('842', 'train/2026-12-22', undefined); // []
 */
export function board(number: string, train: string, sha: string | undefined, gh: Gh = runGh): readonly string[] {
  return boardBatch([number], train, sha, gh).failed[0]?.problems ?? [];
}

if (import.meta.main && process.argv[2] === '--isolate') {
  try {
    process.exitCode = await diagnose(process.argv.slice(3));
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 2;
  }
} else if (import.meta.main) {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed === undefined) {
    process.stderr.write(
      'Usage: node tooling/train.ts <pull request> [<pull request> ...] train/<date> [<sha that was read>]\n',
    );
    process.exitCode = 2;
  } else {
    try {
      const { boarded, failed } = boardBatch(parsed.numbers, parsed.train, parsed.sha);

      for (const number of boarded) process.stdout.write(`#${number} is on ${parsed.train}.\n`);

      for (const { number, problems } of failed) {
        for (const problem of problems) process.stderr.write(`#${number} does not board: ${problem}\n`);
      }

      if (failed.length > 0) process.exitCode = 1;
    } catch (error) {
      process.stderr.write(
        `${parsed.numbers.map((number) => `#${number}`).join(', ')} does not board: ${error instanceof Error ? error.message : String(error)}\n`,
      );
      process.exitCode = 1;
    }
  }
}
