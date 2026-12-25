/**
 * Read-only batch-readiness preflight (`pnpm batch:preflight`): verifies `origin/main` ancestry, `ci.yml` plus all
 * five `BATCH_WORKFLOWS` on the exact target SHA, unresolved `later:` train lessons, changed test files, and open PRs
 * targeting `dev`.
 *
 *     --ref origin/dev ──> git ancestry + diff ──┐
 *     GitHub API       ──> 6 workflow runs ──────┼──> evaluateBatchPreflight ──> report / --pr-body / --json
 *     merged trains    ──> later: lessons ───────┘
 *
 * Key design decisions:
 *     - Imports `BATCH_WORKFLOWS` directly from `./main-merge.ts` (single source of truth, acyclic).
 *     - Strictly read-only: never modifies GitHub, branches, or workflows.
 *     - Deterministic exit codes: `0` when ready for a batch (`main` is ancestor, all 6 workflows `success` on exact
 *       SHA, zero unresolved `later:` train lessons, and zero open `dev` PRs blocking); `1` when blockers remain; `2`
 *       on invalid CLI arguments or git/GitHub failure.
 *
 * Invariants, checked by `__tests__/batch-preflight.test.ts`:
 *     - `evaluateBatchPreflight` surfaces every blocker (missing back-merge, non-green workflows, pending `later:`
 *       lessons, open PRs) and returns `ready: true` only when none remain.
 *     - `renderBatchPrBody` generates valid `## Changes`, `## Tests reviewed`, `## Lessons`, and `## Not green`
 *       sections matching `tooling/main-merge.ts`.
 */
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { isTrain } from './gitflow.ts';
import { BATCH_WORKFLOWS } from './main-merge.ts';
import { commitsBetween, keptIn, pullRequestOf, reviewTable } from './train-merge.ts';
import { read, runGh, type Gh } from './train.ts';

const PREFLIGHT_WORKFLOWS = ['ci.yml', ...BATCH_WORKFLOWS] as const;

/** Status of one workflow evaluated on the exact batch candidate SHA. */
interface WorkflowStatus {
  readonly workflow: string;
  readonly state: string;
}

/** One train's unresolved `later:` lessons waiting to be captured before a batch joins `main`. */
interface PendingTrainLesson {
  readonly train: string;
  readonly lessons: readonly string[];
}

/** Summary of an open pull request targeting `dev`. */
interface OpenDevPull {
  readonly number: number;
  readonly head: string;
  readonly title: string;
}

/** Structured report produced by `evaluateBatchPreflight`. */
export interface BatchPreflightReport {
  readonly headSha: string;
  readonly mainIsAncestor: boolean;
  readonly workflows: readonly WorkflowStatus[];
  readonly pendingLessons: readonly PendingTrainLesson[];
  readonly changedTestFiles: readonly string[];
  readonly subjects: readonly string[];
  readonly openPrs: readonly OpenDevPull[];
  readonly blockers: readonly string[];
  readonly ready: boolean;
}

/** Injectable git/GitHub seam for offline testing of `runBatchPreflight`. */
export interface BatchPreflightDeps {
  readonly git: (args: readonly string[]) => {
    readonly status: number | null;
    readonly stdout: string;
    readonly stderr: string;
  };
  readonly gh: Gh;
}

const workflowRunsSchema = v.array(v.object({ status: v.string(), conclusion: v.nullable(v.string()) }));
const openPullsSchema = v.array(v.object({ number: v.number(), headRefName: v.string(), title: v.string() }));

/**
 * Evaluates collected git and GitHub facts into a deterministic readiness verdict and list of blockers.
 *
 * @param input - Collected ancestry, workflow states, pending `later:` train lessons, test diff, commits, and open PRs.
 * @returns Full preflight report with `ready` boolean and human-readable `blockers`.
 *
 * @example
 * evaluateBatchPreflight({ headSha: 'a'.repeat(40), mainIsAncestor: true, workflows: [], pendingLessons: [], changedTestFiles: [], subjects: [], openPrs: [] }).ready;
 */
export function evaluateBatchPreflight(input: {
  readonly headSha: string;
  readonly mainIsAncestor: boolean;
  readonly workflows: readonly WorkflowStatus[];
  readonly pendingLessons: readonly PendingTrainLesson[];
  readonly changedTestFiles: readonly string[];
  readonly subjects: readonly string[];
  readonly openPrs: readonly OpenDevPull[];
}): BatchPreflightReport {
  const blockers: string[] = [];

  if (!input.mainIsAncestor)
    blockers.push('origin/main is not an ancestor of target ref: merge main back into dev first.');

  for (const { workflow, state } of input.workflows) {
    if (state !== 'success') blockers.push(`Workflow ${workflow} is ${state} on ${input.headSha.slice(0, 12)}.`);
  }

  for (const { train, lessons } of input.pendingLessons) {
    blockers.push(`Train #${train} has ${String(lessons.length)} pending later: lesson(s): ${lessons.join('; ')}.`);
  }

  if (input.openPrs.length > 0)
    blockers.push(
      `${String(input.openPrs.length)} open PR(s) target dev: ${input.openPrs.map((pr) => `#${String(pr.number)}`).join(', ')}.`,
    );

  return {
    ...input,
    blockers,
    ready: blockers.length === 0,
  };
}

/**
 * Renders a ready-to-edit batch PR description skeleton from a `BatchPreflightReport`.
 *
 * @param report - Output of `evaluateBatchPreflight`.
 * @returns Markdown PR body containing `## Changes`, `## Tests reviewed`, optional `## Lessons`, and optional `## Not green`.
 *
 * @example
 * renderBatchPrBody(evaluateBatchPreflight({ headSha: 'a'.repeat(40), mainIsAncestor: true, workflows: [], pendingLessons: [], changedTestFiles: [], subjects: ['feat: one'], openPrs: [] }));
 */
export function renderBatchPrBody(report: BatchPreflightReport): string {
  const sections: string[] = [
    '## Changes',
    '',
    ...(report.subjects.length === 0
      ? ['- No commits ahead of main.']
      : report.subjects.map((subject) => `- ${subject}`)),
    '',
    '## Tests reviewed',
    '',
    ...(report.changedTestFiles.length === 0
      ? ['- No test files changed since main.']
      : report.changedTestFiles.map((file) => `- \`${file}\` (review pending)`)),
  ];

  if (report.pendingLessons.length > 0) {
    sections.push(
      '',
      '## Lessons',
      '',
      ...report.pendingLessons.flatMap(({ train, lessons }) =>
        lessons.map((lesson) => `- #${train}: <skill|rule|test|none> (pending: ${lesson})`),
      ),
    );
  }

  const notGreen = report.workflows.filter(({ workflow, state }) => workflow !== 'ci.yml' && state !== 'success');

  if (notGreen.length > 0) {
    sections.push(
      '',
      '## Not green',
      '',
      ...notGreen.map(({ workflow, state }) => `- \`${workflow}\`: ${state} (replace with reason or local-proof)`),
    );
  }

  return `${sections.join('\n')}\n`;
}

const defaultDeps: BatchPreflightDeps = {
  git: (args) => {
    const result = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

    if (result.error !== undefined) return { status: 1, stdout: '', stderr: result.error.message };

    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  },
  gh: runGh,
};

const isTestPath = (path: string): boolean =>
  path.includes('__tests__') ||
  /\.test\.[cm]?tsx?$/.test(path) ||
  path.startsWith('tooling/') ||
  path.startsWith('examples/next/scripts/') ||
  /^vitest.*\.config\.ts$/.test(path);

/**
 * Runs read-only batch-readiness preflight against `ref` (default `origin/dev`).
 *
 * @param options - Target git ref (default `origin/dev`).
 * @param deps - Injectable git and GitHub runners for offline unit testing.
 * @returns Exit code (`0` ready, `1` blockers remain, `2` error) and report when collected.
 *
 * @example
 * runBatchPreflight({ ref: 'origin/dev' });
 */
export function runBatchPreflight(
  options: { readonly ref?: string | undefined } = {},
  deps: BatchPreflightDeps = defaultDeps,
): { readonly exitCode: 0 | 1 | 2; readonly report?: BatchPreflightReport; readonly message: string } {
  const ref = options.ref ?? 'origin/dev';

  if (ref.trim() === '' || ref.startsWith('-')) return { exitCode: 2, message: `Invalid --ref "${ref}".` };

  const shaRes = deps.git(['rev-parse', ref]);

  if (shaRes.status !== 0) return { exitCode: 2, message: `Cannot resolve ref "${ref}": ${shaRes.stderr.trim()}` };

  const headSha = shaRes.stdout.trim();
  const ancestorRes = deps.git(['merge-base', '--is-ancestor', 'origin/main', headSha]);

  if (ancestorRes.status !== 0 && ancestorRes.status !== 1)
    return { exitCode: 2, message: `git merge-base failed: ${ancestorRes.stderr.trim()}` };

  const mainIsAncestor = ancestorRes.status === 0;

  const workflows: WorkflowStatus[] = PREFLIGHT_WORKFLOWS.map((workflow) => {
    const [last] = v.parse(
      workflowRunsSchema,
      JSON.parse(
        read(deps.gh, [
          'api',
          `repos/{owner}/{repo}/actions/workflows/${workflow}/runs?head_sha=${headSha}`,
          '--jq',
          '[.workflow_runs[] | {status, conclusion}]',
        ]),
      ),
    );

    const state =
      last === undefined ? 'not run' : last.status === 'completed' ? (last.conclusion ?? 'no conclusion') : last.status;

    return { workflow, state };
  });

  const trains = commitsBetween(deps.gh, 'main', headSha).commits.flatMap(({ subject }) => {
    const [, number = '', branch = ''] = /^Merge pull request #(\d+) from [^/]+\/(\S+)$/.exec(subject) ?? [];

    return isTrain(branch) ? [number] : [];
  });

  const pendingLessons: PendingTrainLesson[] = trains.flatMap((train) => {
    const passes = reviewTable(pullRequestOf(deps.gh, train).body);
    const lessons = typeof passes === 'string' ? [] : passes.flatMap((cells) => keptIn(cells[5] ?? ''));

    return lessons.length === 0 ? [] : [{ train, lessons }];
  });

  const diffRes = deps.git(['diff', '--name-only', '--no-renames', '-z', `origin/main...${headSha}`]);

  if (diffRes.status !== 0) return { exitCode: 2, message: `git diff failed: ${diffRes.stderr.trim()}` };

  const changedTestFiles = diffRes.stdout.split('\0').filter((line) => line !== '' && isTestPath(line));

  const logRes = deps.git(['log', '--no-merges', '--format=%s', `origin/main..${headSha}`]);

  if (logRes.status !== 0) return { exitCode: 2, message: `git log failed: ${logRes.stderr.trim()}` };

  const subjects = logRes.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '');

  const openPrs = v
    .parse(
      openPullsSchema,
      JSON.parse(
        read(deps.gh, ['pr', 'list', '--base', 'dev', '--state', 'open', '--json', 'number,headRefName,title']),
      ),
    )
    .map(({ number, headRefName, title }) => ({ number, head: headRefName, title }));

  const report = evaluateBatchPreflight({
    headSha,
    mainIsAncestor,
    workflows,
    pendingLessons,
    changedTestFiles,
    subjects,
    openPrs,
  });

  const lines = [
    `Batch preflight for ${ref} (${headSha.slice(0, 12)}): ${report.ready ? 'READY' : 'NOT READY'}`,
    `  origin/main ancestor: ${mainIsAncestor ? 'yes' : 'no'}`,
    `  workflows: ${workflows.map(({ workflow, state }) => `${workflow}=${state}`).join(', ')}`,
    `  pending later: lessons: ${String(pendingLessons.length)} train(s)`,
    `  changed test/tooling files: ${String(changedTestFiles.length)}`,
    `  open dev PRs: ${String(openPrs.length)}`,
    ...(report.blockers.length === 0 ? [] : ['', 'Blockers:', ...report.blockers.map((item) => `  - ${item}`)]),
  ];

  return { exitCode: report.ready ? 0 : 1, report, message: lines.join('\n') };
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      allowPositionals: false,
      options: {
        ref: { type: 'string' },
        'pr-body': { type: 'boolean' },
        json: { type: 'boolean' },
      },
    });

    const outcome = runBatchPreflight({ ref: values.ref });

    if (outcome.report === undefined) {
      process.stderr.write(`${outcome.message}\n`);
    } else if (values.json === true) {
      process.stdout.write(`${JSON.stringify(outcome.report, null, 2)}\n`);
    } else if (values['pr-body'] === true) {
      process.stdout.write(renderBatchPrBody(outcome.report));
    } else if (outcome.exitCode === 0) {
      process.stdout.write(`${outcome.message}\n`);
    } else {
      process.stderr.write(`${outcome.message}\n`);
    }

    process.exitCode = outcome.exitCode;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 2;
  }
}
