/**
 * Merges a pull request into `main`, or says what it still lacks:
 *
 *     node tooling/main-merge.ts <pull request>
 *
 *     batch/<date> ────────────────────> from dev alone, the other workflows green, its tests gone through ──┐
 *     hotfix/<name> ───────────────────> its whole review, answered (`train-merge.ts`) ──────────────────────┤
 *     release/…, changeset-release/… ──> versions and changelogs alone ──────────────────────────────────────┤
 *                                                                                                            │
 *     merge commit, pinned <── a status on its head <── none missing, its CI green <─────────────────────────┘
 *
 * Key design decisions:
 *     - A batch is not reviewed again: every commit it brings was read on its train. What is asked is what only the
 *       batch can get wrong, a commit added on the way, or a workflow that no pull request runs.
 *     - A hotfix is the risk: it takes no train, so nothing else would ask for its review.
 *     - A workflow that is not green may be set aside, by its name and a reason in the description: a batch had been
 *       merged with two of them running, and only the red one was said.
 *     - The status `READY` is given by this command alone, just before it merges, as `REVIEWED` is on `dev`.
 *
 * Invariants, checked by `__tests__/main-merge.test.ts`:
 *     - Nothing is written on GitHub while a reason to wait remains.
 *     - A workflow counts by its last run on the very commit that joins `main`.
 *     - A fork's branch never joins, whatever its name.
 *
 * Limitations:
 *     - It reads what the description says: that the tests were gone through stays a matter of honesty.
 *     - The iPhone's check runs on a maintainer's Mac and leaves no trace on GitHub: nothing here asks for it.
 *     - GitHub's own button waits for `READY` only once `main` requires it, a setting of the repository.
 */
import * as v from 'valibot';

import { gitflowProblem } from './gitflow.ts';
import { commitsBetween, markAndMerge, ownCommits, pullRequestOf, reviewProblems, runMerge } from './train-merge.ts';
import { checkProblems, checksOf, read, runGh, type Gh } from './train.ts';

/** The status of a head that may join `main`. */
export const READY = 'Ready for main';

/** The workflows no pull request runs, that a batch waits for. */
export const BATCH_WORKFLOWS = ['browsers.yml', 'conformance.yml', 'example.yml', 'macos.yml', 'security.yml'] as const;

/** What `changeset version` writes, and nothing else. */
const VERSION_FILE = /^(?:\.changeset\/[^/]+|packages\/[^/]+\/(?:package\.json|CHANGELOG\.md)|pnpm-lock\.yaml)$/;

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

function batchProblems(gh: Gh, body: string, head: string): readonly string[] {
  const added = commitsBetween(gh, 'dev', head).commits;
  const aside = sectionOf(body, 'Not green').flatMap((line) => /^[-*] `([^`]+)`:\s*\S/.exec(line)?.[1] ?? []);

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
    ...(late.length === 0
      ? []
      : [
          `Not green on its head: ${late.map(({ workflow, state }) => `${workflow}: ${state}`).join(', ')}. Start them on dev, or give a line to each under "## Not green", \`<file>\`: <why>.`,
        ]),
  ];
}

function versionProblems(gh: Gh, number: string): readonly string[] {
  const files = v.parse(
    v.array(v.string()),
    JSON.parse(read(gh, ['pr', 'view', number, '--json', 'files', '--jq', '[.files[].path]'])),
  );

  const others = files.filter((file) => !VERSION_FILE.test(file));

  return others.length === 0
    ? []
    : [`It changes more than versions and changelogs (${others.join(', ')}): the rest joins dev first.`];
}

/**
 * Merges a batch, a hotfix or a version pull request into `main`.
 *
 * @param number - The pull request's.
 * @param skills - The names of the repository's skills, which a hotfix's review may name.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @returns Why it did not merge; nothing once it is in `main`.
 * @throws When GitHub cannot be read, or refuses the status.
 *
 * @example
 * mergeToMain('886', ['gitflow']); // []
 */
export function mergeToMain(number: string, skills: readonly string[], gh: Gh = runGh): readonly string[] {
  const { state, baseRefName, headRefName, headRefOid, isCrossRepository, body } = pullRequestOf(gh, number);

  if (state !== 'OPEN') return [`It is ${state.toLowerCase()} already.`];

  if (baseRefName !== 'main') return [`It targets ${baseRefName}: this command merges into main alone.`];

  const misplaced = gitflowProblem(headRefName, 'main');

  if (misplaced !== undefined) return [misplaced];

  if (isCrossRepository) return [`${headRefName} comes from a fork: it joins dev first, on a train.`];

  const problems = [
    ...(headRefName.startsWith('batch/')
      ? batchProblems(gh, body, headRefOid)
      : headRefName.startsWith('hotfix/')
        ? reviewProblems(body, headRefOid, skills, (last) => ownCommits(gh, 'main', last, headRefOid))
        : versionProblems(gh, number)),
    ...checkProblems(checksOf(gh, number)),
  ];

  return problems.length > 0 ? problems : markAndMerge(gh, number, headRefOid, READY);
}

if (import.meta.main) runMerge('tooling/main-merge.ts', 'main', mergeToMain);
