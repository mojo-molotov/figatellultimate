/**
 * Merges a pull request into `main`, or says what it still lacks:
 *
 *     node tooling/main-merge.ts <pull request> <head read>
 *
 *     batch/<date> ────────────────────> from dev alone, other workflows green, tests and lessons written ───┐
 *     hotfix/<name> ───────────────────> its whole review, answered (`train-merge.ts`) ──────────────────────┤
 *     release/…, changeset-release/… ──> versions and changelogs alone ──────────────────────────────────────┤
 *                                                                                                            │
 *     merge commit, pinned <── a status on its head <── none missing, its CI green <─────────────────────────┘
 *
 * Key design decisions:
 *     - A batch is not reviewed again: every commit it brings was read on its train. What is asked is what only the
 *       batch can get wrong, a commit added on the way, or a workflow that no pull request runs.
 *     - The lessons that its trains kept for later are asked for here: put off once more, they would be forgotten.
 *     - A hotfix is the risk: it takes no train, so nothing else would ask for its review.
 *     - A workflow that is not green may be set aside, by its name and a reason in the description: a batch had been
 *       merged with two of them running, and only the red one was said.
 *     - The head is given by whoever read it, and never taken from GitHub at the merge: read there, it is always the
 *       right one, and versions pushed since would join `main` unread.
 *     - The status `READY` is given by this command alone, just before it merges, as `REVIEWED` is on `dev`.
 *
 * Invariants, checked by `__tests__/main-merge.test.ts`:
 *     - Nothing is written on GitHub while a reason to wait remains.
 *     - The head that joins `main` is the one that was read.
 *     - A version pull request changes versions, changelogs and changesets, however many files it has.
 *     - A lesson kept by a train is in a skill, or said to teach nothing, before `main` holds that train.
 *     - A workflow counts by its last run on the very commit that joins `main`.
 *     - A fork's branch never joins, whatever its name.
 *
 * Limitations:
 *     - It reads what the description says: that the tests were gone through stays a matter of honesty.
 *     - The iPhone's check runs on a maintainer's Mac and leaves no trace on GitHub: nothing here asks for it.
 *     - GitHub's own button waits for `READY` only once `main` requires it, a setting of the repository.
 */
import * as v from 'valibot';

import { gitflowProblem, isTrain } from './gitflow.ts';
import {
  commitsBetween,
  isKept,
  isLearned,
  markAndMerge,
  ownCommits,
  pullRequestOf,
  reviewProblems,
  reviewTable,
  runMerge,
} from './train-merge.ts';
import { checkProblems, checksOf, read, runGh, type Gh } from './train.ts';

/** The status of a head that may join `main`. */
export const READY = 'Ready for main';

/** The workflows no pull request runs, that a batch waits for. */
export const BATCH_WORKFLOWS = ['browsers.yml', 'conformance.yml', 'example.yml', 'macos.yml', 'security.yml'] as const;

/** The most trains asked of GitHub: a list that comes back full may lack the oldest. */
const TRAINS = 500;

/** What `changeset version` writes whole: a changelog, the state of a prerelease. */
const VERSION_FILE = /^(?:\.changeset\/pre\.json|packages\/[^/]+\/CHANGELOG\.md)$/;

const changedFile = v.object({ filename: v.string(), status: v.string(), patch: v.nullish(v.string(), '') });

/** Whether `changeset version` could have made a change: of a manifest, it only moves the version. */
function isVersioned({ filename, status, patch }: v.InferOutput<typeof changedFile>): boolean {
  if (/^\.changeset\/[^/]+\.md$/.test(filename)) return status === 'removed';

  if (!/^packages\/[^/]+\/package\.json$/.test(filename)) return VERSION_FILE.test(filename);

  const changed = patch.split('\n').filter((line) => /^[+-]/.test(line));

  return changed.length > 0 && changed.every((line) => /^[+-]\s*"version": "[^"]+",?$/.test(line));
}

/** The lines of a section of a description, blank ones aside. */
function sectionOf(body: string, title: string): readonly string[] {
  const lines = body.split(/\r?\n/).map((line) => line.trim());
  const start = lines.indexOf(`## ${title}`);

  if (start === -1) return [];

  const rest = lines.slice(start + 1);
  const next = rest.findIndex((line) => /^##? /.test(line));

  return (next === -1 ? rest : rest.slice(0, next)).filter((line) => line !== '');
}

const workflowRuns = v.array(v.object({ status: v.string(), conclusion: v.nullable(v.string()) }));

/** How a workflow stands on a commit: `success`, or why it is not green. */
function stateOf(gh: Gh, workflow: string, head: string): string {
  const [last] = v.parse(
    workflowRuns,
    JSON.parse(
      read(gh, [
        'api',
        `repos/{owner}/{repo}/actions/workflows/${workflow}/runs?head_sha=${head}`,
        '--jq',
        '[.workflow_runs[] | {status, conclusion}]',
      ]),
    ),
  );

  if (last === undefined) return 'not run';

  return last.status === 'completed' ? (last.conclusion ?? 'no conclusion') : last.status;
}

const mergedTrains = v.array(
  v.object({
    number: v.number(),
    headRefName: v.string(),
    body: v.string(),
    mergeCommit: v.object({ oid: v.string() }),
  }),
);

/** The lessons that the trains a batch brings to `main` kept for later, and that no line of it says learned. */
function lessonProblems(gh: Gh, body: string, head: string, skills: readonly string[]): readonly string[] {
  const learned = new Map(
    sectionOf(body, 'Lessons').flatMap((line) => {
      const [, number = '', said = ''] = /^(?:[-*] )?#(\d+):\s*(.+)$/.exec(line) ?? [];

      return isLearned(said, skills) ? [[Number(number), said] as const] : [];
    }),
  );

  const trains = v
    .parse(
      mergedTrains,
      JSON.parse(
        read(gh, [
          ...['pr', 'list', '--base', 'dev', '--state', 'merged', '--search', 'head:train/'],
          ...['--limit', String(TRAINS), '--json', 'number,headRefName,body,mergeCommit'],
        ]),
      ),
    )
    .filter(({ headRefName }) => isTrain(headRefName));

  if (trains.length === TRAINS) throw new Error(`GitHub lists ${String(TRAINS)} trains and may hold back older ones`);

  return trains.flatMap(({ number, body: review, mergeCommit }) => {
    const passes = reviewTable(review);
    const kept = typeof passes === 'string' ? [] : passes.map((cells) => cells[5] ?? '').filter(isKept);

    if (kept.length === 0 || learned.has(number)) return [];

    // An earlier batch answered for what `main` holds, and the next one will for what left after this one.
    if (holds(gh, 'main', mergeCommit.oid) || !holds(gh, head, mergeCommit.oid)) return [];

    return [
      `Train #${String(number)} kept a lesson (${kept.join('; ')}): write it, then give it a line under "## Lessons", \`- #${String(number)}: <skills>\`, or \`none: <why>\`.`,
    ];
  });
}

/** Whether a branch, or a head, holds a commit. */
const holds = (gh: Gh, branch: string, commit: string): boolean =>
  ['behind', 'identical'].includes(
    v.parse(
      v.string(),
      JSON.parse(read(gh, ['api', `repos/{owner}/{repo}/compare/${branch}...${commit}`, '--jq', '.status | tojson'])),
    ),
  );

function batchProblems(gh: Gh, body: string, head: string, skills: readonly string[]): readonly string[] {
  const added = commitsBetween(gh, 'dev', head).commits;
  const aside = sectionOf(body, 'Not green').flatMap((line) => /^(?:[-*] )?`([^`]+)`:\s*\S/.exec(line)?.[1] ?? []);

  const late = BATCH_WORKFLOWS.filter((workflow) => !aside.includes(workflow))
    .map((workflow) => ({ workflow, state: stateOf(gh, workflow, head) }))
    .filter(({ state }) => state !== 'success');

  return [
    ...(added.length === 0
      ? []
      : [
          `It carries what dev does not hold (${added.map(({ subject }) => subject).join('; ')}): fix it in dev, and start the batch again.`,
        ]),
    ...(sectionOf(body, 'Tests reviewed').length > 0
      ? []
      : ['Its description says nothing under "## Tests reviewed": go through the tests changed since the last batch.']),
    ...lessonProblems(gh, body, head, skills),
    ...(late.length === 0
      ? []
      : [
          `Not green on its head: ${late.map(({ workflow, state }) => `${workflow}: ${state}`).join(', ')}. Start them on dev, or give a line to each under "## Not green", \`<file>\`: <why>.`,
        ]),
  ];
}

function versionProblems(gh: Gh, number: string): readonly string[] {
  // Page by page, a file a line: `gh pr view --json files` stops at 100, without a word.
  const files = read(gh, [
    'api',
    '--paginate',
    `repos/{owner}/{repo}/pulls/${number}/files`,
    '--jq',
    '.[] | {filename, status, patch}',
  ])
    .split(/\r?\n/)
    .filter((line) => line !== '')
    .map((line) => v.parse(changedFile, JSON.parse(line)));

  const others = files.filter((file) => !isVersioned(file)).map(({ filename }) => filename);

  return others.length === 0
    ? []
    : [`It changes more than versions and changelogs (${others.join(', ')}): the rest joins dev first.`];
}

/**
 * Merges a batch, a hotfix or a version pull request into `main`.
 *
 * @param number - The pull request's.
 * @param seen - The head that was read, by 12 characters of its SHA at least.
 * @param skills - The names of the repository's skills, which a hotfix's review and a batch's lessons may name.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @returns Why it did not merge; nothing once it is in `main`.
 * @throws When GitHub cannot be read, or refuses the status.
 *
 * @example
 * mergeToMain('886', '1a3a42f6885b', ['gitflow']); // []
 */
export function mergeToMain(
  number: string,
  seen: string,
  skills: readonly string[],
  gh: Gh = runGh,
): readonly string[] {
  const { state, baseRefName, headRefName, headRefOid, isCrossRepository, body } = pullRequestOf(gh, number);

  if (state !== 'OPEN') return [`It is ${state.toLowerCase()} already.`];

  if (baseRefName !== 'main') return [`It targets ${baseRefName}: this command merges into main alone.`];

  if (!/^[0-9a-f]{12,40}$/.test(seen)) return [`"${seen}" is no head: give 12 characters of its SHA at least.`];

  if (!headRefOid.startsWith(seen))
    return [`Its head is ${headRefOid.slice(0, 12)}, and ${seen} was read: read what came since.`];

  const misplaced = gitflowProblem(headRefName, 'main');

  if (misplaced !== undefined) return [misplaced];

  if (isCrossRepository) return [`${headRefName} comes from a fork: it joins dev first, on a train.`];

  const problems = [
    ...(headRefName.startsWith('batch/')
      ? batchProblems(gh, body, headRefOid, skills)
      : headRefName.startsWith('hotfix/')
        ? reviewProblems(body, headRefOid, skills, (last) => ownCommits(gh, 'main', last, headRefOid), 'main')
        : versionProblems(gh, number)),
    ...checkProblems(checksOf(gh, number)),
  ];

  return problems.length > 0 ? problems : markAndMerge(gh, number, headRefOid, READY);
}

if (import.meta.main)
  runMerge('tooling/main-merge.ts <pull request> <head read>', 'main', ([number = '', seen = ''], skills) =>
    mergeToMain(number, seen, skills),
  );
