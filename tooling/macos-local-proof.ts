/**
 * Verified local macOS CI fallback (`pnpm macos:local-proof`) for GitHub Actions `macos.yml` zero-step runner
 * acquisition timeouts.
 *
 *     --sha <40-char> [--run <id>] ──> pre-checks (darwin, clean tree, HEAD === sha)
 *                                  ──> pnpm install --frozen-lockfile --offline
 *                                  ──> pnpm typecheck, test, build, test:cli (sanitized env)
 *                                  ──> post-check (clean tree)
 *                                  ──> .tmp/macos-local-proof/<sha>.json + sanitized `## Not green` line
 *
 * Key design decisions:
 *     - Deterministic exit codes: `0` when every pre-check, command, and post-check passes and the receipt is written;
 *       `1` when the machine is not macOS, the tree is dirty, `HEAD` does not match `--sha`, or any step fails; `2`
 *       for invalid CLI arguments.
 *     - Sanitized child environment (`TERM=xterm-256color`, `CI=true`, `TURBO_FORCE=true`,
 *       `CI_PLATFORM=macos-local-node-<major>`, `ACCESSIBLE`/`NO_COLOR`/`FORCE_COLOR` unset) avoids inherited
 *       non-interactive terminal quirks and stale Turborepo caches.
 *     - Receipts live under gitignored `.tmp/macos-local-proof/<sha>.json` and emitted `## Not green` lines never
 *       contain local home paths.
 *
 * Invariants, checked by `__tests__/macos-local-proof.test.ts` and `__tests__/main-merge.test.ts`:
 *     - Refuses non-darwin hosts, dirty trees (before or after), SHA mismatches, and any failing step without writing
 *       a receipt.
 *     - `formatNotGreenLine` and `parseNotGreenProofLine` round-trip every structured proof field and contain no user
 *       home path.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

/** Ordered `macos.yml` verification steps executed locally by `pnpm macos:local-proof`. */
export const MACOS_PROOF_STEPS = ['typecheck', 'test', 'build', 'test:cli'] as const;

/** One step name of `MACOS_PROOF_STEPS`. */
type MacosProofStep = (typeof MACOS_PROOF_STEPS)[number];

/** Gitignored directory holding local macOS verification receipts keyed by 40-char commit SHA. */
export const MACOS_RECEIPT_DIR = '.tmp/macos-local-proof';

const SHA40 = /^[0-9a-f]{40}$/;
const DIGITS = /^\d+$/;

const receiptSchema = v.object({
  schema: v.literal('macos-local-proof/v1'),
  sha: v.pipe(v.string(), v.regex(SHA40)),
  runId: v.nullable(v.pipe(v.string(), v.regex(DIGITS))),
  platform: v.pipe(v.string(), v.regex(/^darwin-[a-z0-9_]+$/i)),
  nodeVersion: v.pipe(v.string(), v.regex(/^\d+\.\d+\.\d+/)),
  nodeMajor: v.pipe(v.number(), v.integer(), v.minValue(24)),
  cleanBefore: v.boolean(),
  cleanAfter: v.boolean(),
  steps: v.object({
    typecheck: v.pipe(v.number(), v.integer()),
    test: v.pipe(v.number(), v.integer()),
    build: v.pipe(v.number(), v.integer()),
    'test:cli': v.pipe(v.number(), v.integer()),
  }),
  completedAt: v.string(),
});

/** Verified local macOS execution receipt written to `.tmp/macos-local-proof/<sha>.json`. */
export type MacosProofReceipt = v.InferOutput<typeof receiptSchema>;

/** Structured fields parsed from a `## Not green` `local-proof` line. */
interface ParsedNotGreenProof {
  readonly runId: string | null;
  readonly sha: string;
  readonly platform: string;
  readonly nodeVersion: string;
  readonly nodeMajor: number;
  readonly steps: Readonly<Record<MacosProofStep, number>>;
  readonly clean: boolean;
}

/** Command execution result used by the injectable `runMacosLocalProof` seam. */
interface CommandResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** Injectable dependencies for offline unit testing of `runMacosLocalProof`. */
export interface MacosProofDeps {
  readonly platform: NodeJS.Platform;
  readonly arch: string;
  readonly nodeVersion: string;
  readonly cwd: string;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly now: Date;
  readonly run: (
    command: string,
    args: readonly string[],
    options: {
      readonly cwd: string;
      readonly env: Readonly<Record<string, string | undefined>>;
      readonly stdio: 'pipe' | 'inherit';
    },
  ) => CommandResult;
  readonly mkdir: (path: string) => void;
  readonly writeFile: (path: string, content: string) => void;
}

/** Outcome of `runMacosLocalProof`. */
interface MacosProofOutcome {
  readonly exitCode: 0 | 1 | 2;
  readonly message: string;
  readonly receipt?: MacosProofReceipt;
  readonly line?: string;
}

/**
 * Returns a sanitized child-process environment matching `macos.yml` without inherited non-interactive terminal quirks
 * or stale Turborepo cache reuse.
 *
 * @param baseEnv - Inherited environment variables (never mutated).
 * @param nodeMajor - Running Node.js major version (e.g. `26`).
 * @returns New environment record safe for child commands.
 *
 * @example
 * sanitizedEnv({ PATH: '/usr/bin', TERM: 'dumb', NO_COLOR: '1' }, 26).TERM; // 'xterm-256color'
 */
export function sanitizedEnv(
  baseEnv: Readonly<Record<string, string | undefined>>,
  nodeMajor: number,
): Record<string, string | undefined> {
  const next: Record<string, string | undefined> = { ...baseEnv };

  delete next['ACCESSIBLE'];
  delete next['NO_COLOR'];
  delete next['FORCE_COLOR'];

  next['TERM'] = 'xterm-256color';
  next['CI'] = 'true';
  next['TURBO_FORCE'] = 'true';
  next['CI_PLATFORM'] = `macos-local-node-${String(nodeMajor)}`;

  return next;
}

/**
 * Formats the structured `## Not green` line for a verified local macOS proof receipt without any local filesystem
 * paths.
 *
 * @param receipt - Verified receipt produced by `runMacosLocalProof`.
 * @returns Markdown bullet line suitable for pasting under `## Not green` in a batch PR.
 *
 * @example
 * formatNotGreenLine(receipt); // '- `macos.yml`: local-proof run=123 sha=... ... clean=true'
 */
export function formatNotGreenLine(receipt: MacosProofReceipt): string {
  const steps = MACOS_PROOF_STEPS.map((step) => `${step}:${String(receipt.steps[step])}`).join(',');
  const clean = receipt.cleanBefore && receipt.cleanAfter;

  return `- \`macos.yml\`: local-proof run=${receipt.runId ?? 'local'} sha=${receipt.sha} platform=${receipt.platform} node=${receipt.nodeVersion} steps=${steps} clean=${clean ? 'true' : 'false'}`;
}

/**
 * Parses a structured `## Not green` `local-proof` line back into typed fields, or `undefined` when malformed.
 *
 * @param line - Single line under `## Not green` in a batch PR description.
 * @returns Parsed fields, or `undefined` when the line is not a valid `local-proof` entry.
 *
 * @example
 * parseNotGreenProofLine('- `macos.yml`: local-proof run=42 sha=... platform=darwin-arm64 node=26.15.1 steps=typecheck:0,test:0,build:0,test:cli:0 clean=true');
 */
export function parseNotGreenProofLine(line: string): ParsedNotGreenProof | undefined {
  const match =
    /^(?:[-*]\s+)?`macos\.yml`:\s+local-proof\s+run=(\d+|local)\s+sha=([0-9a-f]{40})\s+platform=(darwin-[a-z0-9_]+)\s+node=(\d+\.\d+\.\d+(?:[-+][a-z0-9.-]+)?)\s+steps=typecheck:(\d+),test:(\d+),build:(\d+),test:cli:(\d+)\s+clean=(true|false)\s*$/i.exec(
      line.trim(),
    );

  if (match === null) return undefined;

  const [
    ,
    rawRun = '',
    sha = '',
    platform = '',
    nodeVersion = '',
    typecheck = '',
    test = '',
    build = '',
    testCli = '',
    clean = '',
  ] = match;

  const nodeMajor = Number.parseInt(nodeVersion.split('.')[0] ?? '', 10);

  if (!Number.isSafeInteger(nodeMajor) || nodeMajor < 24) return undefined;

  return {
    runId: rawRun.toLowerCase() === 'local' ? null : rawRun,
    sha: sha.toLowerCase(),
    platform: platform.toLowerCase(),
    nodeVersion,
    nodeMajor,
    steps: {
      typecheck: Number.parseInt(typecheck, 10),
      test: Number.parseInt(test, 10),
      build: Number.parseInt(build, 10),
      'test:cli': Number.parseInt(testCli, 10),
    },
    clean: clean.toLowerCase() === 'true',
  };
}

/**
 * Validates a parsed `.tmp/macos-local-proof/<sha>.json` receipt object with Valibot.
 *
 * @param raw - Unknown parsed JSON payload.
 * @returns Typed `MacosProofReceipt`, or `undefined` when invalid.
 *
 * @example
 * validateReceipt({ schema: 'macos-local-proof/v1' }); // undefined
 */
export function validateReceipt(raw: unknown): MacosProofReceipt | undefined {
  const parsed = v.safeParse(receiptSchema, raw);

  if (!parsed.success) return undefined;

  const parsedMajor = Number.parseInt(parsed.output.nodeVersion.split('.')[0] ?? '', 10);

  return parsedMajor === parsed.output.nodeMajor ? parsed.output : undefined;
}

const defaultDeps = (): MacosProofDeps => ({
  platform: process.platform,
  arch: process.arch,
  nodeVersion: process.versions.node,
  cwd: process.cwd(),
  env: process.env,
  now: new Date(),
  run: (command, args, { cwd, env, stdio }) => {
    const result = spawnSync(command, args, { cwd, env, stdio, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
    };
  },
  mkdir: (path) => {
    mkdirSync(path, { recursive: true });
  },
  writeFile: (path, content) => {
    writeFileSync(path, content);
  },
});

/**
 * Runs the verified local macOS CI fallback sequence and writes `.tmp/macos-local-proof/<sha>.json` on success.
 *
 * @param options - Expected 40-char commit `--sha` and optional GitHub Actions `--run` ID.
 * @param deps - Injectable runtime seam for offline unit testing.
 * @returns Deterministic exit code (`0`, `1`, or `2`), message, and receipt/line on success.
 *
 * @example
 * runMacosLocalProof({ sha: 'a'.repeat(40), runId: '12345' });
 */
export function runMacosLocalProof(
  options: { readonly sha: string; readonly runId?: string | undefined },
  deps: MacosProofDeps = defaultDeps(),
): MacosProofOutcome {
  const sha = options.sha.trim().toLowerCase();

  if (!SHA40.test(sha))
    return { exitCode: 2, message: 'Invalid --sha: provide the exact 40-character lowercase commit SHA.' };

  if (options.runId !== undefined && !DIGITS.test(options.runId))
    return { exitCode: 2, message: 'Invalid --run: provide a numeric GitHub Actions run ID.' };

  if (deps.platform !== 'darwin')
    return { exitCode: 1, message: `Refused: local macOS proof requires darwin (found ${deps.platform}).` };

  const nodeMajor = Number.parseInt(deps.nodeVersion.split('.')[0] ?? '', 10);

  if (!Number.isSafeInteger(nodeMajor) || nodeMajor < 24)
    return { exitCode: 1, message: `Refused: Node >= 24 is required (found ${deps.nodeVersion}).` };

  const beforeStatus = deps.run('git', ['status', '--porcelain'], { cwd: deps.cwd, env: deps.env, stdio: 'pipe' });

  if (beforeStatus.status !== 0)
    return { exitCode: 1, message: `Refused: git status failed: ${beforeStatus.stderr.trim()}` };

  if (beforeStatus.stdout.trim() !== '')
    return { exitCode: 1, message: 'Refused: working tree is not clean. Commit or stash all changes first.' };

  const headCheck = deps.run('git', ['rev-parse', 'HEAD'], { cwd: deps.cwd, env: deps.env, stdio: 'pipe' });

  if (headCheck.status !== 0)
    return { exitCode: 1, message: `Refused: git rev-parse HEAD failed: ${headCheck.stderr.trim()}` };

  const actualHead = headCheck.stdout.trim().toLowerCase();

  if (actualHead !== sha)
    return {
      exitCode: 1,
      message: `Refused: HEAD (${actualHead}) does not match --sha (${sha}). Checkout the exact batch commit first.`,
    };

  const childEnv = sanitizedEnv(deps.env, nodeMajor);

  const install = deps.run('pnpm', ['install', '--frozen-lockfile', '--offline'], {
    cwd: deps.cwd,
    env: childEnv,
    stdio: 'inherit',
  });

  if (install.status !== 0)
    return {
      exitCode: 1,
      message: `Failed: pnpm install --frozen-lockfile --offline exited with ${String(install.status ?? 1)}.`,
    };

  const stepResults: Record<MacosProofStep, number> = {
    typecheck: 1,
    test: 1,
    build: 1,
    'test:cli': 1,
  };

  for (const step of MACOS_PROOF_STEPS) {
    const result = deps.run('pnpm', [step], { cwd: deps.cwd, env: childEnv, stdio: 'inherit' });
    const code = result.status ?? 1;

    stepResults[step] = code;

    if (code !== 0)
      return { exitCode: 1, message: `Failed: pnpm ${step} exited with ${String(code)}. No receipt written.` };
  }

  const afterStatus = deps.run('git', ['status', '--porcelain'], { cwd: deps.cwd, env: deps.env, stdio: 'pipe' });

  if (afterStatus.status !== 0 || afterStatus.stdout.trim() !== '')
    return { exitCode: 1, message: 'Refused: working tree became dirty during local macOS proof. No receipt written.' };

  const receipt: MacosProofReceipt = {
    schema: 'macos-local-proof/v1',
    sha,
    runId: options.runId ?? null,
    platform: `${deps.platform}-${deps.arch}`,
    nodeVersion: deps.nodeVersion,
    nodeMajor,
    cleanBefore: true,
    cleanAfter: true,
    steps: stepResults,
    completedAt: deps.now.toISOString(),
  };

  const receiptDir = join(deps.cwd, MACOS_RECEIPT_DIR);
  const receiptPath = join(receiptDir, `${sha}.json`);

  deps.mkdir(receiptDir);
  deps.writeFile(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`);

  const line = formatNotGreenLine(receipt);

  return {
    exitCode: 0,
    message: `Receipt written to ${MACOS_RECEIPT_DIR}/${sha}.json`,
    receipt,
    line,
  };
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      allowPositionals: false,
      options: {
        sha: { type: 'string' },
        run: { type: 'string' },
      },
    });

    if (values.sha === undefined) {
      process.stderr.write('Usage: pnpm macos:local-proof --sha <40-char-sha> [--run <run-id>]\n');
      process.exitCode = 2;
    } else {
      const outcome = runMacosLocalProof({ sha: values.sha, runId: values.run });

      if (outcome.exitCode === 0 && outcome.line !== undefined) {
        process.stdout.write(`${outcome.message}\n${outcome.line}\n`);
      } else {
        process.stderr.write(`${outcome.message}\n`);
      }

      process.exitCode = outcome.exitCode;
    }
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.stderr.write('Usage: pnpm macos:local-proof --sha <40-char-sha> [--run <run-id>]\n');
    process.exitCode = 2;
  }
}
