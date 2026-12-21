/**
 * Deterministic last-modified date resolver: picks the canonical modification date following the documented source
 * precedence (frontmatter first, then Git history, then filesystem mtime).
 *
 *     { frontmatter, git, mtime } ──> resolveLastModified ──> { date, source } | undefined
 *
 * Key design decisions:
 *     - Pure and deterministic across machines: takes explicit candidate strings/dates rather than shelling out to
 *       `git` or calling `fs.stat`.
 *     - Marks shallow-clone or missing-Git fallbacks explicitly via `source: 'filesystem'` so callers can surface
 *       reduced determinism in CI logs.
 *
 * Invariants, checked by `last-modified.test.ts`:
 *     - Frontmatter always wins over Git and filesystem; Git always wins over filesystem.
 *     - Blank or invalid date strings are skipped cleanly instead of throwing.
 *     - Shallow clones and failing Git commands return `undefined` so callers fall back explicitly.
 */
import { execFileSync } from 'node:child_process';

/** Source that supplied the chosen last-modified date. */
export type LastModifiedSource = 'frontmatter' | 'git' | 'filesystem';

/** Candidate modification dates for one content file. */
export interface LastModifiedCandidates {
  readonly frontmatter?: string | undefined;
  readonly git?: string | undefined;
  readonly filesystem?: string | undefined;
}

/** Resolved modification date and the source that provided it. */
export interface ResolvedLastModified {
  readonly date: string;
  readonly source: LastModifiedSource;
}

function validDateString(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;

  const trimmed = value.trim();

  if (trimmed === '' || Number.isNaN(Date.parse(trimmed))) return undefined;

  return trimmed;
}

/** Options for `readGitLastModified` with an injectable command runner for deterministic tests. */
export interface GitLastModifiedOptions {
  readonly cwd?: string | undefined;
  readonly run?: ((args: readonly string[], cwd: string) => string) | undefined;
}

const defaultGitRun = (args: readonly string[], cwd: string): string =>
  execFileSync('git', [...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

/**
 * Reads the last commit ISO date for a file from Git history, returning `undefined` on shallow clones or errors so
 * callers can explicitly fall back to filesystem mtime (`source: 'filesystem'`).
 *
 * @param filePath - Path relative to `cwd` (or absolute inside the repository).
 * @param options - Optional working directory and injectable Git runner for tests.
 * @returns Valid ISO-8601 date string from Git, or `undefined` when unavailable or running in a shallow clone.
 *
 * @example
 * const gitDate = readGitLastModified('README.md');
 */
export function readGitLastModified(filePath: string, options: GitLastModifiedOptions = {}): string | undefined {
  const cwd = options.cwd ?? process.cwd();
  const run = options.run ?? defaultGitRun;

  try {
    const shallow = run(['rev-parse', '--is-shallow-repository'], cwd).trim();

    if (shallow === 'true') return undefined;

    const raw = run(['log', '-1', '--format=%cI', '--', filePath], cwd);

    return validDateString(raw);
  } catch {
    return undefined;
  }
}

/**
 * Resolves the last-modified date using deterministic precedence: frontmatter -> git -> filesystem.
 *
 * @param candidates - Optional candidate date strings from each source.
 * @returns Frozen `{ date, source }` for the highest-priority valid candidate, or `undefined` if none are valid.
 *
 * @example
 * const resolved = resolveLastModified({ git: '2026-12-01', filesystem: '2026-12-20' });
 */
export function resolveLastModified(candidates: LastModifiedCandidates): ResolvedLastModified | undefined {
  const ordered: readonly (readonly [LastModifiedSource, string | undefined])[] = [
    ['frontmatter', candidates.frontmatter],
    ['git', candidates.git],
    ['filesystem', candidates.filesystem],
  ];

  for (const [source, raw] of ordered) {
    const date = validDateString(raw);

    if (date !== undefined) {
      return Object.freeze({ date, source });
    }
  }

  return undefined;
}
