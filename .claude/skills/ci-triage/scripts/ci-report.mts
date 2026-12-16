#!/usr/bin/env node
/**
 * A report of GitHub Actions runs, read the way a triage needs them: each run's conclusion, then each job that did
 * not pass, with its annotations (where GitHub says a runner never came), the lines of its log that carry the error,
 * and the last green run of its workflow on dev to compare with.
 *
 *     --sha <sha> | --runs <id,id> ──> gh run list / view ──> runs ──> jobs not passed ──> annotations
 *                                                                                    ──> error lines of the log
 *                                                                                    ──> verdict: infra | failure
 *
 * Key design decisions:
 *     - Logs come from the jobs API (`actions/jobs/<id>/logs`), whole, then filtered here: `gh run view --log-failed`
 *       returns nothing for some runs and fails on large ones.
 *     - Only the lines that look like an error are printed, timestamps and colors stripped, capped (`--lines`): a
 *       log's tail is its cleanup steps, never its error.
 *     - A job is infra when its annotations say no runner took it, or when it was cancelled before any step ran:
 *       re-running it is the fix, never a code change. A job with a failed step ran, whatever its annotations say:
 *       GitHub also writes its notice on macOS queue times on jobs that started.
 *     - `--wait` polls each minute until every run has completed, so a single command replaces a hand-written loop.
 *
 * Limitations: the error patterns are vitest's, npm's, pnpm's and GitHub's own; a tool printing errors otherwise
 * shows nothing here, and its log is read with `gh api repos/{owner}/{repo}/actions/jobs/<id>/logs`.
 */
import { execFileSync } from 'node:child_process';
import console from 'node:console';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';

const ERROR =
  /##\[error\]|\bFAIL\b|AssertionError|\bError:|npm error|ERR_|ELIFECYCLE|✗|×|Unhandled|exit code [1-9]|Timed out/;
// Stack frames, passing tests that merely print a ×, and blank lines.
const NOISE = /^(npm error)?\s+at |node_modules\/\.pnpm|✓|^\s*$/;
const INFRA = /not acquired by Runner|runner.*(lost|shutdown)|The operation was canceled/i;

const { values } = parseArgs({
  options: {
    sha: { type: 'string' },
    runs: { type: 'string' },
    wait: { type: 'boolean', default: false },
    lines: { type: 'string', default: '30' },
  },
});

interface Job {
  readonly databaseId: number;
  readonly name: string;
  readonly conclusion?: string | null;
  readonly steps?: readonly { readonly conclusion?: string | null }[];
}

interface ListedRun {
  readonly databaseId: number;
  readonly workflowName: string;
  readonly headSha: string;
  readonly createdAt: string;
}

interface Run extends Omit<ListedRun, 'createdAt'> {
  readonly status: string;
  readonly conclusion: string;
  readonly url: string;
  readonly jobs: readonly Job[];
}

const gh = (...args: string[]): string => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

const runIds = () => {
  if (values.runs) return values.runs.split(',').map((id) => id.trim());

  // `gh run list --commit` matches the full SHA only: a short one, or a ref, is resolved first.
  const sha = execFileSync('git', ['rev-parse', values.sha ?? 'HEAD'], { encoding: 'utf8' }).trim();
  const runs: ListedRun[] = JSON.parse(
    gh('run', 'list', '--commit', sha, '--limit', '50', '--json', 'databaseId,workflowName,createdAt'),
  );

  // The latest run of each workflow on that commit: a re-run supersedes the one before.
  const latest = new Map<string, ListedRun>();

  for (const run of runs) {
    const kept = latest.get(run.workflowName);

    if (!kept || kept.createdAt < run.createdAt) latest.set(run.workflowName, run);
  }

  return [...latest.values()].map((run) => String(run.databaseId));
};

const view = (id: string): Run =>
  JSON.parse(gh('run', 'view', id, '--json', 'databaseId,workflowName,status,conclusion,headSha,url,jobs'));

const errorLines = (jobId: number): string[] => {
  let log: string;

  try {
    log = gh('api', `repos/{owner}/{repo}/actions/jobs/${String(jobId)}/logs`);
  } catch {
    return ['(no log: the job never ran, or its log expired)'];
  }

  const lines = log
    .split('\n')
    .map((line) =>
      line
        .replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z ?/, '')
        .replace(new RegExp(`${String.fromCodePoint(27)}\\[[0-9;]*m`, 'g'), ''),
    )
    .filter((line) => ERROR.test(line) && !NOISE.test(line));

  return [...new Set(lines)].slice(0, Number(values.lines));
};

const annotations = (jobId: number): string[] => {
  try {
    const notes: { readonly message: string }[] = JSON.parse(
      gh('api', `repos/{owner}/{repo}/check-runs/${String(jobId)}/annotations`),
    );

    return notes.map((note) => note.message);
  } catch {
    return [];
  }
};

const lastGreen = (workflow: string): string => {
  const [run]: ListedRun[] = JSON.parse(
    gh(
      'run',
      'list',
      '--workflow',
      workflow,
      '--branch',
      'dev',
      '--status',
      'success',
      '--limit',
      '1',
      '--json',
      'databaseId,headSha,createdAt',
    ),
  );

  return run ? `${run.headSha.slice(0, 7)} (${run.createdAt.slice(0, 10)}, run ${String(run.databaseId)})` : 'none';
};

const ids = runIds();

if (ids.length === 0) {
  console.log('No run for that commit.');
  process.exit(0);
}

if (values.wait) {
  while (ids.some((id) => view(id).status !== 'completed')) await sleep(60_000);
}

let failed = false;

for (const id of ids) {
  const run = view(id);

  console.log(`\n${run.workflowName} ${run.headSha.slice(0, 7)}: ${run.status} ${run.conclusion || ''}  ${run.url}`);

  const bad = run.jobs.filter((job) => !['success', 'skipped', 'neutral', ''].includes(job.conclusion ?? ''));

  if (bad.length === 0) continue;

  console.log(`  last green on dev: ${lastGreen(run.workflowName)}`);

  for (const job of bad) {
    const notes = annotations(job.databaseId);
    const neverRan = job.conclusion === 'cancelled' && (job.steps ?? []).every((step) => step.conclusion !== 'success');
    const ran = (job.steps ?? []).some((step) => step.conclusion === 'failure');
    const infra = neverRan || (!ran && notes.some((note) => INFRA.test(note)));

    if (!infra) failed = true;

    console.log(
      `  ✗ ${job.name}: ${String(job.conclusion)} [${infra ? 'infra' : 'failure'}] job ${String(job.databaseId)}`,
    );

    for (const note of notes) console.log(`      note: ${String(note.split('\n')[0])}`);

    if (!infra) for (const line of errorLines(job.databaseId)) console.log(`      ${line.slice(0, 220)}`);
  }
}

process.exitCode = failed ? 1 : 0;
