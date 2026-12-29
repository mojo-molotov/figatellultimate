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
 *       The trains are read in the commits it brings, never in a list of GitHub's, which has an end.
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
 *     - A hotfix carries matching immutable SHA-pinned `review-record/v1` comments for every non-proof pass and has no
 *       unanswered follow-up points posted after its last pass.
 *     - A version pull request changes versions, changelogs and changesets, however many files it has.
 *     - A lesson kept by a train is in a skill, or said to teach nothing, before `main` holds that train.
 *     - Workflow status uses the last run on the commit joining `main`. A macOS failure with executed steps
 *       also requires a later success of the same job on that commit, across all runs and attempts.
 *     - A fork's branch never joins, whatever its name.
 *
 * Limitations:
 *     - It reads what the description says: that the tests were gone through stays a matter of honesty.
 *     - The iPhone's check runs on a maintainer's Mac and leaves no trace on GitHub: nothing here asks for it.
 *     - GitHub's own button waits for `READY` only once `main` requires it, a setting of the repository.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

import * as v from 'valibot';

import { gitflowProblem, isTrain } from './gitflow.ts';
import { MACOS_PROOF_STEPS, MACOS_RECEIPT_DIR, parseNotGreenProofLine, validateReceipt } from './macos-local-proof.ts';
import {
  commitsBetween,
  discussionOf,
  discussionRecords,
  followUps,
  isLearned,
  keptIn,
  markAndMerge,
  ownCommits,
  pullRequestOf,
  remoteHasFile,
  reviewProblems,
  reviewTable,
  runMerge,
  type Commit,
} from './train-merge.ts';
import { checkProblems, checksOf, read, runGh, type Gh } from './train.ts';

/** The status of a head that may join `main`. */
export const READY = 'Ready for main';

/** The workflows no pull request runs, that a batch waits for. */
export const BATCH_WORKFLOWS = ['browsers.yml', 'conformance.yml', 'example.yml', 'macos.yml', 'security.yml'] as const;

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

const workflowRuns = v.array(v.object({ id: v.number(), status: v.string(), conclusion: v.nullable(v.string()) }));

const workflowJob = v.object({
  id: v.number(),
  name: v.string(),
  status: v.string(),
  conclusion: v.nullable(v.string()),
  steps: v.optional(
    v.array(
      v.object({
        name: v.optional(v.string()),
        status: v.string(),
        conclusion: v.nullable(v.string()),
      }),
    ),
    [],
  ),
});

const workflowJobs = v.array(workflowJob);

const checkAnnotations = v.array(v.object({ message: v.string() }));

const INFRA_RUNNER_PATTERN = /not acquired by Runner|capacity constraints/i;

/** Injectable local-receipt reader seam used by `mergeToMain` when verifying `macos.yml` local proofs. */
export interface MacosLocalSeam {
  readonly readReceipt: (sha: string) => unknown;
}

const defaultMacosLocalSeam: MacosLocalSeam = {
  readReceipt: (sha) => {
    const receiptPath = join(process.cwd(), MACOS_RECEIPT_DIR, `${sha}.json`);

    if (!existsSync(receiptPath)) return undefined;

    try {
      const parsed: unknown = JSON.parse(readFileSync(receiptPath, 'utf8'));

      return parsed;
    } catch {
      return undefined;
    }
  },
};

/** gh emits one compact JSON array per page when --jq projects an array. */
function pages(gh: Gh, endpoint: string, query: string): unknown[] {
  return read(gh, ['api', '--paginate', endpoint, '--jq', query])
    .split(/\r?\n/)
    .filter((line) => line !== '')
    .flatMap((line) => v.parse(v.array(v.unknown()), JSON.parse(line)));
}

type WorkflowRun = v.InferOutput<typeof workflowRuns>[number];

function runsOnHead(gh: Gh, workflow: string, head: string): WorkflowRun[] {
  return v.parse(
    workflowRuns,
    pages(
      gh,
      `repos/{owner}/{repo}/actions/workflows/${workflow}/runs?head_sha=${head}&per_page=100`,
      '[.workflow_runs[] | {id, status, conclusion}]',
    ),
  );
}

/** How a workflow stands on a commit: `success`, or why it is not green. */
function stateOf(last: WorkflowRun | undefined): string {
  if (last === undefined) return 'not run';

  return last.status === 'completed' ? (last.conclusion ?? 'no conclusion') : last.status;
}

/** Verifies a `macos.yml` `local-proof` line strictly against GitHub API infra-only evidence and the local receipt. */
function macosLocalProofProblems(
  gh: Gh,
  notGreenLines: readonly string[],
  proofLine: string,
  last: WorkflowRun | undefined,
  head: string,
  local: MacosLocalSeam,
): readonly string[] {
  const parsed = parseNotGreenProofLine(proofLine);

  if (parsed === undefined)
    return [
      'macos.yml local-proof line is malformed: regenerate it with `pnpm macos:local-proof --sha <head> --run <id>`.',
    ];

  if (parsed.sha !== head) return [`macos.yml local-proof SHA (${parsed.sha}) does not match batch head (${head}).`];

  if (!parsed.clean) return ['macos.yml local-proof reports a dirty working tree (clean=false).'];

  for (const step of MACOS_PROOF_STEPS) {
    if (parsed.steps[step] !== 0)
      return [`macos.yml local-proof step "${step}" exited with ${String(parsed.steps[step])}.`];
  }

  if (parsed.runId === null)
    return ['macos.yml local-proof must name the failed GitHub Actions run ID (`run=<id>`), never `run=local`.'];

  if (last === undefined)
    return ['macos.yml has no completed GitHub Actions run on this head: dispatch macos.yml first.'];

  if (last.status !== 'completed')
    return [`macos.yml run #${String(last.id)} is ${last.status}: wait for it to finish before using local-proof.`];

  if (last.conclusion === 'success') return [];

  if (parsed.runId !== String(last.id))
    return [`macos.yml local-proof names run ${parsed.runId}, but latest run on head is ${String(last.id)}.`];

  const jobs = v.parse(
    workflowJobs,
    JSON.parse(
      read(gh, [
        'api',
        `repos/{owner}/{repo}/actions/runs/${String(last.id)}/jobs`,
        '--jq',
        '[.jobs[] | {id, name, status, conclusion, steps: [(.steps // [])[] | {name, status, conclusion}]}]',
      ]),
    ),
  );

  const failedJobs = jobs.filter(({ conclusion }) => conclusion !== 'success' && conclusion !== 'skipped');

  if (failedJobs.length === 0)
    return [`macos.yml run #${String(last.id)} has no failed or cancelled jobs eligible for local-proof.`];

  for (const job of failedJobs) {
    const executed = job.steps.filter((step) => step.conclusion !== null || step.status !== 'queued');

    if (executed.length > 0)
      return [
        `macos.yml job "${job.name}" executed ${String(executed.length)} step(s): local-proof is strictly forbidden for real test or build failures.`,
      ];

    const annotations = v.parse(
      checkAnnotations,
      JSON.parse(
        read(gh, ['api', `repos/{owner}/{repo}/check-runs/${String(job.id)}/annotations`, '--jq', '[.[] | {message}]']),
      ),
    );

    if (!annotations.some(({ message }) => INFRA_RUNNER_PATTERN.test(message)))
      return [
        `macos.yml job "${job.name}" (${job.conclusion ?? 'unknown'}) lacks a runner-acquisition infra annotation.`,
      ];
  }

  const receipt = validateReceipt(local.readReceipt(head));

  if (receipt === undefined)
    return [`Missing or invalid local macOS proof receipt at ${MACOS_RECEIPT_DIR}/${head}.json.`];

  if (receipt.sha !== head) return [`Local receipt SHA (${receipt.sha}) does not match batch head (${head}).`];

  if (receipt.runId !== String(last.id))
    return [
      `Local macOS proof receipt runId (${receipt.runId ?? 'null'}) does not match latest run ${String(last.id)}.`,
    ];

  if (!receipt.cleanBefore || !receipt.cleanAfter) return ['Local macOS proof receipt reports a dirty working tree.'];

  if (
    receipt.platform !== parsed.platform ||
    receipt.nodeVersion !== parsed.nodeVersion ||
    receipt.nodeMajor !== parsed.nodeMajor
  )
    return ['Local macOS proof receipt does not match the platform or Node version in "## Not green".'];

  for (const step of MACOS_PROOF_STEPS) {
    if (receipt.steps[step] !== 0) return [`Local macOS proof receipt recorded non-zero exit code for step "${step}".`];
  }

  const failedMajors: number[] = [];

  for (const job of failedJobs) {
    const match = /Node\s+(\d+)/i.exec(job.name);

    if (match?.[1] === undefined)
      return [`macos.yml failed job "${job.name}" is not a Node test matrix leg: local-proof cannot cover it.`];

    const major = Number.parseInt(match[1], 10);

    if (!failedMajors.includes(major)) failedMajors.push(major);
  }

  const uncovered = failedMajors.filter((major) => major !== receipt.nodeMajor);

  const missingAck = uncovered.filter(
    (major) =>
      !notGreenLines.some((line) => new RegExp(`^(?:[-*]\\s+)?\`macos-node-${String(major)}\`:\\s*\\S`).test(line)),
  );

  if (missingAck.length > 0)
    return [
      `macos.yml local-proof ran on Node ${String(receipt.nodeMajor)}, leaving ${missingAck.map((m) => `\`macos-node-${String(m)}\``).join(', ')} uncovered: add an explicit separate line under "## Not green" acknowledging each uncovered leg.`,
    ];

  return [];
}

const historicalJobs = v.array(v.object({ ...workflowJob.entries, completed_at: v.nullable(v.string()) }));

/** A retry can copy a prior success under a new job ID. Only a later completion of that same job clears a failure. */
function macosCompletedFailureProblems(gh: Gh, runs: readonly WorkflowRun[]): readonly string[] {
  const successes = new Map<string, number>();
  const failures = new Map<string, number>();

  for (const run of runs) {
    const jobs = v.parse(
      historicalJobs,
      pages(
        gh,
        `repos/{owner}/{repo}/actions/runs/${String(run.id)}/jobs?filter=all&per_page=100`,
        '[.jobs[] | {id, name, status, conclusion, completed_at, steps: [(.steps // [])[] | {status, conclusion}]}]',
      ),
    );

    for (const job of jobs) {
      if (job.status !== 'completed' || job.conclusion === 'skipped') continue;

      const success = job.conclusion === 'success';

      if (!success && !job.steps.some((step) => step.conclusion !== null || step.status !== 'queued')) continue;

      const time = Date.parse(job.completed_at ?? '');

      if (!Number.isFinite(time)) return [`macos.yml job "${job.name}" has no valid completion time.`];

      const results = success ? successes : failures;

      results.set(job.name, Math.max(time, results.get(job.name) ?? 0));
    }
  }

  return [...failures]
    .filter(([name, time]) => (successes.get(name) ?? 0) <= time)
    .map(
      ([name]) =>
        `macos.yml job "${name}" failed a real test or build step and cannot be set aside under "## Not green".`,
    );
}

/** The trains whose merge is among these commits, by the subject GitHub gives it. */
const trainsAmong = (commits: readonly Commit[]): readonly string[] =>
  commits.flatMap(({ subject }) => {
    const [, number = '', branch = ''] = /^Merge pull request #(\d+) from [^/]+\/(\S+)$/.exec(subject) ?? [];

    return isTrain(branch) ? [number] : [];
  });

/** The lessons that the trains a batch brings to `main` kept for later, and that no line of it says learned. */
function lessonProblems(gh: Gh, body: string, head: string, skills: readonly string[]): readonly string[] {
  const learned = sectionOf(body, 'Lessons').flatMap((line) => {
    const [, number = '', said = ''] = /^(?:[-*] )?#(\d+):\s*(.+)$/.exec(line) ?? [];

    return isLearned(said, skills) ? [number] : [];
  });

  return trainsAmong(commitsBetween(gh, 'main', head).commits).flatMap((number) => {
    const passes = reviewTable(pullRequestOf(gh, number).body);
    const kept = typeof passes === 'string' ? [] : passes.flatMap((cells) => keptIn(cells[5] ?? ''));
    const written = learned.filter((train) => train === number).length;

    if (written >= kept.length) return [];

    return [
      `Train #${number} kept ${String(kept.length)} lesson(s) (${kept.join('; ')}), ${String(written)} written: give each a line under "## Lessons", \`- #${number}: <skills>\`, or \`none: <why>\`.`,
    ];
  });
}

function batchProblems(
  gh: Gh,
  body: string,
  head: string,
  skills: readonly string[],
  local: MacosLocalSeam,
): readonly string[] {
  const added = commitsBetween(gh, 'dev', head).commits;
  const reviewed = sectionOf(body, 'Tests reviewed');
  const lessonLines = sectionOf(body, 'Lessons');
  const notGreenLines = sectionOf(body, 'Not green');
  const macosLines = notGreenLines.filter((line) => /^(?:[-*]\s+)?`macos\.yml`:\s*\S/.test(line));
  const aside = notGreenLines.flatMap((line) => /^(?:[-*]\s+)?`([^`]+)`:\s*\S/.exec(line)?.[1] ?? []);

  const macosRuns = runsOnHead(gh, 'macos.yml', head);

  const late = BATCH_WORKFLOWS.filter((workflow) => !aside.includes(workflow))
    .map((workflow) => ({
      workflow,
      state: stateOf(workflow === 'macos.yml' ? macosRuns[0] : runsOnHead(gh, workflow, head)[0]),
    }))
    .filter(({ state }) => state !== 'success');

  const macosProofErrors =
    macosLines.length > 1
      ? ['Multiple `macos.yml` entries under "## Not green": list `macos.yml` once.']
      : /^(?:[-*]\s+)?`macos\.yml`:\s+local-proof\b/i.test(macosLines[0] ?? '')
        ? macosLocalProofProblems(gh, notGreenLines, macosLines[0] ?? '', macosRuns[0], head, local)
        : [];

  return [
    ...(added.length === 0
      ? []
      : [
          `It carries what dev does not hold (${added.map(({ subject }) => subject).join('; ')}): fix it in dev, and start the batch again.`,
        ]),
    ...reviewed.filter((line) => /\(review\s+pending\)/i.test(line)).map((line) => `Unreviewed test: ${line}`),
    ...lessonLines
      .filter((line) => /<skill\|rule\|test\|none>|\(pending:/i.test(line))
      .map((line) => `Unfinished lesson: ${line}`),
    ...notGreenLines
      .filter((line) => /\(replace\s+with\s+reason\s+or\s+local-proof\)/i.test(line))
      .map((line) => `Missing workflow explanation: ${line}`),
    ...(reviewed.length > 0
      ? []
      : ['Its description says nothing under "## Tests reviewed": go through the tests changed since the last batch.']),
    ...lessonProblems(gh, body, head, skills),
    ...macosProofErrors,
    ...macosCompletedFailureProblems(gh, macosRuns),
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

function hotfixProblems(
  gh: Gh,
  number: string,
  body: string,
  headRefOid: string,
  skills: readonly string[],
): readonly string[] {
  const discussion = discussionOf(gh, number);
  const records = discussionRecords(discussion);

  return [
    ...reviewProblems(body, headRefOid, skills, (last) => ownCommits(gh, 'main', last, headRefOid), 'main', {
      records,
      hasFile: remoteHasFile(gh, headRefOid),
    }),
    ...followUps(gh, body, headRefOid, discussion, 'main'),
  ];
}

/**
 * Merges a batch, a hotfix or a version pull request into `main`.
 *
 * @param number - The pull request's.
 * @param seen - The head that was read, by 12 characters of its SHA at least.
 * @param skills - The names of the repository's skills, which a hotfix's review and a batch's lessons may name.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @param local - Reads local macOS fallback receipts: a seam for the tests.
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
  local: MacosLocalSeam = defaultMacosLocalSeam,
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
      ? batchProblems(gh, body, headRefOid, skills, local)
      : headRefName.startsWith('hotfix/')
        ? hotfixProblems(gh, number, body, headRefOid, skills)
        : versionProblems(gh, number)),
    ...checkProblems(checksOf(gh, number)),
  ];

  return problems.length > 0 ? problems : markAndMerge(gh, number, headRefOid, READY);
}

if (import.meta.main)
  runMerge('tooling/main-merge.ts <pull request> <head read>', 'main', ([number = '', seen = ''], skills) =>
    mergeToMain(number, seen, skills),
  );
