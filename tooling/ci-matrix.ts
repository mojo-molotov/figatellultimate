/**
 * Fail-closed CI matrix selector (`plan` job in `.github/workflows/ci.yml`): routes non-platform-sensitive `feature/*`,
 * `fix/*`, and `wagon/*` pull requests to `ubuntu-latest` Node 26 while keeping the full 4x OS x Node matrix on
 * `train/*`, `batch/*`, `hotfix/*`, `release/*`, `dev`, `main`, `dependabot[bot]`, platform-sensitive paths, or any
 * diff error.
 *
 *     env (EVENT_NAME, HEAD_REF, BASE_SHA, HEAD_SHA, PR_AUTHOR) ──> git diff ──> matrix + full_matrix ($GITHUB_OUTPUT)
 *
 * Key design decisions:
 *     - Fail-closed: any missing SHA, git error, empty diff, non-PR event, Dependabot PR, protected branch ref, or
 *       platform-sensitive path emits the full 4-cell matrix.
 *     - Emits only literal pre-built JSON matrix strings and `true`/`false` booleans, never echoing branch names or
 *       file paths into `$GITHUB_OUTPUT`.
 *     - Zero third-party path-filter actions, keeping the workflow supply chain minimal.
 *
 * Invariants, checked by `__tests__/github-actions.test.ts`:
 *     - Every non-PR event, train/batch/release/hotfix PR, Dependabot PR, diff error, and platform-sensitive file
 *       returns the full 4-cell matrix (`fullMatrix: true`).
 *     - Only verified non-platform-sensitive `feature/*`, `fix/*`, and `wagon/*` PRs return the single `ubuntu-latest`
 *       Node 26 cell (`fullMatrix: false`).
 */
import { spawnSync } from 'node:child_process';
import process from 'node:process';

/** One OS x Node matrix entry in `.github/workflows/ci.yml`. */
export interface MatrixCell {
  readonly os: 'ubuntu-latest' | 'windows-latest';
  readonly node: 24 | 26;
}

/** Selected CI matrix payload and whether it covers all four platform cells. */
export interface MatrixSelection {
  readonly fullMatrix: boolean;
  readonly include: readonly MatrixCell[];
}

/** Inputs read from GitHub Actions environment variables for matrix selection. */
export interface MatrixPlanInput {
  readonly eventName?: string | undefined;
  readonly headRef?: string | undefined;
  readonly baseRef?: string | undefined;
  readonly prAuthor?: string | undefined;
  readonly changedFiles?: readonly string[] | undefined;
}

/** Full 4x OS x Node matrix required on `train/*`, `dev`, `main`, Dependabot, and platform-sensitive changes. */
export const FULL_MATRIX: readonly MatrixCell[] = [
  { os: 'ubuntu-latest', node: 24 },
  { os: 'ubuntu-latest', node: 26 },
  { os: 'windows-latest', node: 24 },
  { os: 'windows-latest', node: 26 },
];

/** Reduced 1x matrix for non-platform-sensitive `feature/*`, `fix/*`, and `wagon/*` pull requests. */
export const LIGHT_MATRIX: readonly MatrixCell[] = [{ os: 'ubuntu-latest', node: 26 }];

const LIGHT_BRANCH = /^(?:feature|fix|wagon)\//;
const LIGHT_BASE = /^(?:dev|train\/)/;
const SHA40 = /^[0-9a-f]{40}$/i;

const PLATFORM_SENSITIVE: readonly RegExp[] = [
  /^tooling\//,
  /^packages\/(?:core|fs-node|cli|codegen|create-figatellultimate|messages|next16|scaffold|content-collections|pagefind)\//,
  /^(?:package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|turbo\.json|\.gitattributes|\.node-version)$/,
  /^\.github\/(?:workflows|actions)\//,
  /^(?:vitest(?:\.[^/]+)?\.config\.ts|tsconfig(?:\.[^/]+)?\.json)$/,
];

/**
 * Checks whether a repository-relative file path requires the full 4x OS x Node matrix.
 *
 * @param path - POSIX path relative to the repository root.
 * @returns `true` if the path is platform- or toolchain-sensitive.
 *
 * @example
 * isPlatformSensitive('tooling/train.ts'); // true
 */
export function isPlatformSensitive(path: string): boolean {
  const normalized = path.replaceAll('\\', '/').trim();

  return normalized === '' || PLATFORM_SENSITIVE.some((pattern) => pattern.test(normalized));
}

/**
 * Selects the CI test matrix fail-closed from event metadata and changed file paths.
 *
 * @param input - Workflow event metadata and changed files (`undefined` when diff failed).
 * @returns Selected matrix cells and `fullMatrix` flag.
 *
 * @example
 * selectCiMatrix({ eventName: 'pull_request', headRef: 'feature/docs', baseRef: 'dev', changedFiles: ['docs/README.md'] });
 */
export function selectCiMatrix(input: MatrixPlanInput): MatrixSelection {
  if (input.eventName !== 'pull_request') return { fullMatrix: true, include: FULL_MATRIX };

  if (input.prAuthor === 'dependabot[bot]') return { fullMatrix: true, include: FULL_MATRIX };

  if (input.headRef === undefined || !LIGHT_BRANCH.test(input.headRef))
    return { fullMatrix: true, include: FULL_MATRIX };

  if (input.baseRef === undefined || !LIGHT_BASE.test(input.baseRef)) return { fullMatrix: true, include: FULL_MATRIX };

  if (input.changedFiles === undefined || input.changedFiles.length === 0)
    return { fullMatrix: true, include: FULL_MATRIX };

  if (input.changedFiles.some(isPlatformSensitive)) return { fullMatrix: true, include: FULL_MATRIX };

  return { fullMatrix: false, include: LIGHT_MATRIX };
}

function readChangedFiles(baseSha: string | undefined, headSha: string | undefined): readonly string[] | undefined {
  if (baseSha === undefined || headSha === undefined || !SHA40.test(baseSha) || !SHA40.test(headSha)) return undefined;

  const result = spawnSync('git', ['diff', '--name-only', '--no-renames', '-z', `${baseSha}...${headSha}`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });

  if (result.status !== 0 || result.error !== undefined) return undefined;

  return result.stdout.split('\0').filter((file) => file !== '');
}

if (import.meta.main) {
  const eventName = process.env['EVENT_NAME'];
  const headRef = process.env['HEAD_REF'];
  const baseRef = process.env['BASE_REF'];
  const prAuthor = process.env['PR_AUTHOR'];

  const changedFiles =
    eventName === 'pull_request' ? readChangedFiles(process.env['BASE_SHA'], process.env['HEAD_SHA']) : undefined;

  const selection = selectCiMatrix({ eventName, headRef, baseRef, prAuthor, changedFiles });

  process.stdout.write(`test_matrix=${JSON.stringify({ include: selection.include })}\n`);
  process.stdout.write(`full_matrix=${selection.fullMatrix ? 'true' : 'false'}\n`);
}
