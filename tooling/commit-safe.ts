/**
 * Safe deterministic commit helper (`pnpm commit:safe`): checks staged-set hygiene, formats and lints staged files,
 * wraps commit body paragraphs to 90 columns, validates with commitlint, and commits without leaving partial state.
 *
 *     staged files + --header + [--body] ──> stagedProblems ──> Prettier + ESLint
 *                                        ──> wrapCommitBody ──> commitlint ──> git commit
 *
 * Key design decisions:
 *     - Refuses committing on `main`, `dev`, or `train/*`, refusing empty index, and refusing Next's generated
 *       `examples/next/AGENTS.md`.
 *     - Wraps prose paragraphs to 90 columns (preserving fenced code blocks, list indentation, and long single tokens)
 *       so `commit-msg` hook never rejects a >100-char line after staging.
 *     - Deterministic exit codes: `0` when committed (or `--dry-run` passes); `1` on domain refusal (empty index,
 *       forbidden branch/file, format/lint/knip/commitlint failure); `2` on invalid CLI arguments or unreadable file.
 *
 * Invariants, checked by `__tests__/commit-safe.test.ts`:
 *     - Prose lines wrap at or below `maxCols` while fenced blocks and URLs stay intact.
 *     - Empty index, `main`/`dev`/`train/*`, and `examples/next/AGENTS.md` are always refused without committing.
 *     - `--dry-run` validates everything and never invokes `git commit`.
 *     - `--fix` refuses a file that is staged in part, by name, before any write, since it restages whole files.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { parseArgs } from 'node:util';

import { isTrain } from './gitflow.ts';

const FORBIDDEN_STAGED = new Set(['examples/next/AGENTS.md']);
const PRETTIER_EXT = /\.(?:js|mjs|cjs|ts|mts|cts|jsx|tsx|json|mdx|html|css|scss|yml|yaml)$/i;
const ESLINT_EXT = /\.(?:js|mjs|cjs|ts|mts|cts|jsx|tsx)$/i;

/** Command execution result used by the injectable `runCommitSafe` seam. */
interface ExecResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** Injectable runtime dependencies for offline unit testing of `runCommitSafe`. */
export interface CommitSafeDeps {
  readonly run: (command: string, args: readonly string[], input?: string) => ExecResult;
}

/** Outcome of `runCommitSafe`. */
interface CommitSafeOutcome {
  readonly exitCode: 0 | 1 | 2;
  readonly message: string;
  readonly formattedMessage?: string;
}

/**
 * Word-wraps prose lines in a commit body to `maxCols` columns while preserving fenced code blocks, list indentation,
 * and unbreakable single tokens (such as URLs).
 *
 * @param body - Raw commit body text.
 * @param maxCols - Soft line-length target (default: `90`, under commitlint's 100-char hard cap).
 * @returns Wrapped body text using `\n` line endings.
 *
 * @example
 * wrapCommitBody('A short line.', 90); // 'A short line.'
 */
export function wrapCommitBody(body: string, maxCols = 90): string {
  const lines = body.replaceAll('\r\n', '\n').split('\n');
  const out: string[] = [];
  let inFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }

    if (inFence || line.length <= maxCols) {
      out.push(line);
      continue;
    }

    const bullet = /^(\s*(?:[-*]|\d+\.)\s+)(.*)$/.exec(line);
    const firstPrefix = bullet?.[1] ?? '';
    const continuationPrefix = ' '.repeat(firstPrefix.length);
    const words = (bullet?.[2] ?? line).trim().split(/\s+/);

    let current = firstPrefix;

    for (const word of words) {
      const candidate =
        current === firstPrefix || current === continuationPrefix ? `${current}${word}` : `${current} ${word}`;

      if (candidate.length <= maxCols || current === firstPrefix || current === continuationPrefix) {
        current = candidate;
      } else {
        out.push(current);
        current = `${continuationPrefix}${word}`;
      }
    }

    out.push(current);
  }

  return out.join('\n').trim();
}

/**
 * Assembles a Conventional Commit message from header, optional wrapped body, and optional trailers.
 *
 * @param input - Header line, optional body text, and optional trailer lines.
 * @returns Complete commit message ending with a trailing newline.
 *
 * @example
 * formatCommitMessage({ header: 'feat(tooling): add helper', trailers: ['Signed-off-by: dev'] });
 */
export function formatCommitMessage(input: {
  readonly header: string;
  readonly body?: string | undefined;
  readonly trailers?: readonly string[] | undefined;
}): string {
  const parts = [input.header.trim()];
  const wrapped = input.body === undefined ? '' : wrapCommitBody(input.body);

  if (wrapped !== '') parts.push(wrapped);

  const trailers = (input.trailers ?? []).map((line) => line.trim()).filter((line) => line !== '');

  if (trailers.length > 0) parts.push(trailers.join('\n'));

  return `${parts.join('\n\n')}\n`;
}

/**
 * Validates the current branch and staged file paths before formatting or committing.
 *
 * @param branch - Current git branch name (`HEAD` when detached).
 * @param stagedFiles - Staged repository-relative POSIX file paths.
 * @returns List of blocking problems (empty when clean to commit).
 *
 * @example
 * stagedProblems('dev', ['README.md']); // ['Refused: commits are forbidden directly on branch "dev".']
 */
export function stagedProblems(branch: string, stagedFiles: readonly string[]): readonly string[] {
  const problems: string[] = [];

  if (branch === 'main' || branch === 'dev' || isTrain(branch))
    problems.push(`Refused: commits are forbidden directly on branch "${branch}".`);

  if (stagedFiles.length === 0) problems.push('Refused: nothing staged. Stage explicit paths with `git add` first.');

  const forbidden = stagedFiles.filter((file) => FORBIDDEN_STAGED.has(file.replaceAll('\\', '/')));

  if (forbidden.length > 0)
    problems.push(`Refused: forbidden generated file(s) staged: ${forbidden.join(', ')}. Unstage them first.`);

  return problems;
}

const defaultDeps: CommitSafeDeps = {
  run: (command, args, input) => {
    const result = spawnSync(command, args, {
      encoding: 'utf8',
      input,
      shell: command === 'pnpm' && process.platform === 'win32',
      maxBuffer: 64 * 1024 * 1024,
    });

    if (result.error !== undefined) return { status: 1, stdout: '', stderr: result.error.message };

    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  },
};

/**
 * Runs the full pre-commit validation and commit sequence.
 *
 * @param options - Commit message fields and check flags.
 * @param deps - Injectable process runner for offline unit tests.
 * @returns Deterministic exit code (`0`, `1`, or `2`), status message, and formatted commit message.
 *
 * @example
 * runCommitSafe({ header: 'feat(tooling): add helper', dryRun: true });
 */
export function runCommitSafe(
  options: {
    readonly header: string;
    readonly body?: string | undefined;
    readonly trailers?: readonly string[] | undefined;
    readonly fix?: boolean | undefined;
    readonly knip?: boolean | undefined;
    readonly dryRun?: boolean | undefined;
  },
  deps: CommitSafeDeps = defaultDeps,
): CommitSafeOutcome {
  if (options.fix === true && options.dryRun === true)
    return { exitCode: 2, message: 'Cannot combine --fix with --dry-run (dry-run is strictly read-only).' };

  const header = options.header.trim();

  if (header === '' || header.includes('\n'))
    return { exitCode: 2, message: 'Invalid --header: expected a single non-empty Conventional Commit header line.' };

  if (header.length > 100)
    return { exitCode: 1, message: `Refused: commit header is ${String(header.length)} chars (max 100).` };

  const branchRes = deps.run('git', ['rev-parse', '--abbrev-ref', 'HEAD']);

  if (branchRes.status !== 0) return { exitCode: 2, message: `git rev-parse failed: ${branchRes.stderr.trim()}` };

  const branch = branchRes.stdout.trim();
  const stagedRes = deps.run('git', ['diff', '--cached', '--name-only', '--no-renames', '-z', '--diff-filter=ACMR']);

  if (stagedRes.status !== 0) return { exitCode: 2, message: `git diff --cached failed: ${stagedRes.stderr.trim()}` };

  const splitNull = (raw: string): string[] => raw.split('\0').filter((entry) => entry !== '');
  const staged = splitNull(stagedRes.stdout);
  const allStagedRes = deps.run('git', ['diff', '--cached', '--name-only', '--no-renames', '-z']);
  const allStaged = allStagedRes.status === 0 ? splitNull(allStagedRes.stdout) : staged;

  const problems = stagedProblems(branch, allStaged);

  if (problems.length > 0) return { exitCode: 1, message: problems.join('\n') };

  const prettierFiles = staged.filter((file) => PRETTIER_EXT.test(file));
  const eslintFiles = staged.filter((file) => ESLINT_EXT.test(file));

  if (options.fix === true) {
    const unstagedRes = deps.run('git', ['diff', '--name-only', '--no-renames', '-z']);

    if (unstagedRes.status !== 0) return { exitCode: 2, message: `git diff failed: ${unstagedRes.stderr.trim()}` };

    const unstaged = new Set(splitNull(unstagedRes.stdout));
    const partlyStaged = staged.filter((file) => unstaged.has(file));

    if (partlyStaged.length > 0)
      return {
        exitCode: 1,
        message: `Refused: --fix would commit unstaged changes in partly staged file(s): ${partlyStaged.join(', ')}. Stage the whole file, or save its unstaged edits elsewhere, then retry.`,
      };

    if (prettierFiles.length > 0) {
      const write = deps.run('pnpm', ['exec', 'prettier', '--write', ...prettierFiles]);

      if (write.status !== 0) return { exitCode: 1, message: `Prettier --write failed:\n${write.stderr.trim()}` };
    }

    if (eslintFiles.length > 0) {
      const fix = deps.run('pnpm', ['exec', 'eslint', '--fix', ...eslintFiles]);

      if (fix.status !== 0) return { exitCode: 1, message: `ESLint --fix failed:\n${fix.stdout || fix.stderr}` };
    }

    if (prettierFiles.length > 0) {
      const reformat = deps.run('pnpm', ['exec', 'prettier', '--write', ...prettierFiles]);

      if (reformat.status !== 0) return { exitCode: 1, message: `Prettier pass 2 failed:\n${reformat.stderr.trim()}` };
    }

    const restage = deps.run('git', ['add', '--', ...staged]);

    if (restage.status !== 0) return { exitCode: 2, message: `git add failed: ${restage.stderr.trim()}` };
  }

  if (prettierFiles.length > 0) {
    const check = deps.run('pnpm', ['exec', 'prettier', '--check', ...prettierFiles]);

    if (check.status !== 0)
      return { exitCode: 1, message: `Prettier check failed (pass --fix to format):\n${check.stdout || check.stderr}` };
  }

  if (eslintFiles.length > 0) {
    const lint = deps.run('pnpm', ['exec', 'eslint', '--max-warnings', '0', ...eslintFiles]);

    if (lint.status !== 0) return { exitCode: 1, message: `ESLint failed:\n${lint.stdout || lint.stderr}` };
  }

  if (options.knip === true) {
    const knip = deps.run('pnpm', ['knip']);

    if (knip.status !== 0) return { exitCode: 1, message: `pnpm knip failed:\n${knip.stdout || knip.stderr}` };
  }

  const formattedMessage = formatCommitMessage({ header, body: options.body, trailers: options.trailers });
  const lintMsg = deps.run('pnpm', ['exec', 'commitlint'], formattedMessage);

  if (lintMsg.status !== 0)
    return {
      exitCode: 1,
      message: `commitlint rejected message:\n${lintMsg.stdout || lintMsg.stderr}`,
      formattedMessage,
    };

  if (options.dryRun === true)
    return {
      exitCode: 0,
      message: `Dry run passed (${String(allStaged.length)} staged file(s)).\n\n${formattedMessage}`,
      formattedMessage,
    };

  const commit = deps.run('git', ['commit', '-F', '-'], formattedMessage);

  if (commit.status !== 0)
    return { exitCode: 1, message: `git commit failed:\n${commit.stderr || commit.stdout}`, formattedMessage };

  return { exitCode: 0, message: commit.stdout.trim() || 'Committed cleanly.', formattedMessage };
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      allowPositionals: false,
      options: {
        header: { type: 'string' },
        body: { type: 'string' },
        'body-file': { type: 'string' },
        trailer: { type: 'string', multiple: true },
        fix: { type: 'boolean' },
        knip: { type: 'boolean' },
        'dry-run': { type: 'boolean' },
      },
    });

    if (values.header === undefined || (values.body !== undefined && values['body-file'] !== undefined)) {
      process.stderr.write(
        'Usage: pnpm commit:safe --header "<type>(<scope>): <subject>" [--body "<text>" | --body-file <path>] [--trailer "<line>"]... [--fix] [--knip] [--dry-run]\n',
      );
      process.exitCode = 2;
    } else {
      const body = values['body-file'] === undefined ? values.body : readFileSync(values['body-file'], 'utf8');

      const outcome = runCommitSafe({
        header: values.header,
        body,
        trailers: values.trailer,
        fix: values.fix,
        knip: values.knip,
        dryRun: values['dry-run'],
      });

      if (outcome.exitCode === 0) process.stdout.write(`${outcome.message}\n`);
      else process.stderr.write(`${outcome.message}\n`);

      process.exitCode = outcome.exitCode;
    }
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 2;
  }
}
