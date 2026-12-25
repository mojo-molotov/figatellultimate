/**
 * Local `pnpm check` runner: executes the full repository verification suite in dependency-safe parallel waves while
 * keeping every check intact and failing non-zero if any step fails.
 *
 *     Wave 1 (parallel): format:check, depcruise, knip, typecheck, typecheck:coverage, build
 *     Wave 2 (parallel): example:typecheck, lint:packages, test, test:cli
 *     Wave 3 (isolated): lint (needs generated example types from Wave 2 and dedicated heap)
 *
 * Key design decisions:
 *     - Every step from the original serial `pnpm check` chain runs unchanged; only independent steps overlap.
 *     - Output of each step is buffered and printed on failure so parallel logs never interleave into unreadable noise.
 *     - `lint` runs alone in Wave 3 after `example:typecheck` generates `.figatellultimate/` and `.next/types/` and
 *       without competing with `tsc` or Vitest for heap memory.
 *
 * Invariants, checked by `__tests__/workspace.test.ts`:
 *     - Every wave waits for the previous wave to complete; a failure in an earlier wave stops later waves and returns
 *       a non-zero exit code.
 *     - Every step inside a wave runs concurrently and all failures in a wave are reported together.
 */
import { spawn } from 'node:child_process';
import process from 'node:process';

/** One named command executed as part of `pnpm check`. */
export interface CheckStep {
  readonly name: string;
  readonly args: readonly string[];
}

/** Result of executing one check step. */
export interface CheckOutcome {
  readonly name: string;
  readonly exitCode: number;
  readonly output: string;
}

/** Injectable step runner used for deterministic offline unit tests. */
export type CheckRunner = (step: CheckStep) => Promise<CheckOutcome>;

/** Ordered waves of independent steps matching CI and local verification dependencies. */
export const CHECK_WAVES: readonly (readonly CheckStep[])[] = [
  [
    { name: 'format:check', args: ['format:check'] },
    { name: 'depcruise', args: ['depcruise'] },
    { name: 'knip', args: ['knip'] },
    { name: 'typecheck', args: ['typecheck'] },
    { name: 'typecheck:coverage', args: ['typecheck:coverage'] },
    { name: 'build', args: ['build'] },
  ],
  [
    { name: 'example:typecheck', args: ['--filter', 'figatellultimate-example-next', 'example:typecheck'] },
    { name: 'lint:packages', args: ['lint:packages'] },
    { name: 'test', args: ['test'] },
    { name: 'test:cli', args: ['test:cli'] },
  ],
  [{ name: 'lint', args: ['lint'] }],
];

function runPnpmStep(step: CheckStep): Promise<CheckOutcome> {
  return new Promise((resolve) => {
    const command = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

    const child = spawn(command, [...step.args], {
      env: process.env,
      shell: process.platform === 'win32',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const chunks: string[] = [];

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => chunks.push(chunk));
    child.stderr.on('data', (chunk: string) => chunks.push(chunk));
    child.on('error', (error) => {
      resolve({ name: step.name, exitCode: 1, output: error.message });
    });
    child.on('close', (code) => {
      resolve({ name: step.name, exitCode: code ?? 1, output: chunks.join('') });
    });
  });
}

/**
 * Executes ordered waves of checks, running steps inside each wave concurrently and stopping after any failing wave.
 *
 * @param waves - Ordered groups of independent check steps.
 * @param runner - Step execution function (defaults to spawning `pnpm`).
 * @returns Outcomes of every step that ran and whether all waves succeeded.
 *
 * @example
 * await runCheckWaves([[{ name: 'knip', args: ['knip'] }]]);
 */
export async function runCheckWaves(
  waves: readonly (readonly CheckStep[])[] = CHECK_WAVES,
  runner: CheckRunner = runPnpmStep,
): Promise<{ readonly ok: boolean; readonly outcomes: readonly CheckOutcome[] }> {
  const outcomes: CheckOutcome[] = [];

  for (const wave of waves) {
    const results = await Promise.all(wave.map((step) => runner(step)));

    outcomes.push(...results);

    if (results.some((result) => result.exitCode !== 0)) return { ok: false, outcomes };
  }

  return { ok: true, outcomes };
}

if (import.meta.main) {
  const start = Date.now();
  const { ok, outcomes } = await runCheckWaves();

  for (const outcome of outcomes) {
    const mark = outcome.exitCode === 0 ? '✓' : '✗';

    process.stdout.write(`${mark} ${outcome.name}\n`);

    if (outcome.exitCode !== 0 && outcome.output.trim() !== '') {
      process.stderr.write(`\n--- ${outcome.name} (exit ${String(outcome.exitCode)}) ---\n${outcome.output}\n`);
    }
  }

  const seconds = ((Date.now() - start) / 1000).toFixed(1);

  process.stdout.write(`\npnpm check ${ok ? 'passed' : 'failed'} in ${seconds}s.\n`);

  if (!ok) process.exitCode = 1;
}
