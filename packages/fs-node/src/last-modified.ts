/**
 * Node adapters for reading content last-modified dates from Git history and the filesystem.
 *
 *     git history (full clone) ──> readGitLastModified / readGitLastModifiedMap ──> ISO-8601 date(s)
 *     shallow clone            ──> undefined / { dates after the cut, truncated }  ──> a warning, then fallback
 *     no git / error           ──> undefined / { dates: empty, truncated: empty }  ──> explicit fallback
 *
 * Key design decisions:
 *     - Shallow clones are detected via `git rev-parse --is-shallow-repository` and never return incomplete commit
 *       dates as authoritative. A shallow history starts at a commit shown without parents, which lists every file
 *       as if it had just been written: a file whose newest commit is that one has no known date, and is reported in
 *       `truncated`; a file changed after it keeps its date, so a clone a few dozen commits deep loses little.
 *     - Only the modification date comes from git: the creation date, which orders listings, is the frontmatter's,
 *       so a typo fixed months later never moves an old article up, and a rename (a modification too) needs no
 *       `--follow`.
 *     - `readGitLastModifiedMap` reads commit dates in a single `git log` invocation so large sites avoid spawning
 *       one subprocess per content file.
 *     - Errors are contained cleanly and return `undefined` or an empty map rather than failing builds.
 */
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';

/** Options for Git last-modified helpers with an injectable command runner for deterministic tests. */
export interface GitLastModifiedOptions {
  readonly cwd?: string | undefined;
  readonly run?: ((args: readonly string[], cwd: string) => string) | undefined;
}

/** Batch result returned by `readGitLastModifiedMap`. */
export interface GitLastModifiedBatch {
  /** Repository root (POSIX path) when Git is available; `undefined` otherwise. */
  readonly root: string | undefined;
  /** `true` when Git reported a shallow clone (`--is-shallow-repository`). */
  readonly shallow: boolean;
  /** Map from repo-relative POSIX file path to its newest commit ISO-8601 date, when that date is known. */
  readonly dates: ReadonlyMap<string, string>;
  /**
   * Repo-relative POSIX paths of the committed files whose date a shallow clone cuts off: their newest commit is
   * where its history starts. Empty on a full clone.
   */
  readonly truncated: ReadonlySet<string>;
}

const defaultGitRun = (args: readonly string[], cwd: string): string =>
  execFileSync('git', [...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

function validDateString(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;

  const trimmed = value.trim();

  if (trimmed === '' || Number.isNaN(Date.parse(trimmed))) return undefined;

  return trimmed;
}

function toPosix(value: string): string {
  return value.replaceAll('\\', '/');
}

/**
 * Reads the last commit ISO-8601 date for one file from Git history.
 *
 * @param filePath - Path relative to `cwd` (or absolute inside the repository).
 * @param options - Optional working directory and injectable Git runner for tests.
 * @returns Valid ISO-8601 commit date string, or `undefined` on shallow clones or Git errors.
 *
 * @example
 * const modified = readGitLastModified('README.md');
 */
export function readGitLastModified(filePath: string, options: GitLastModifiedOptions = {}): string | undefined {
  const cwd = options.cwd ?? process.cwd();
  const run = options.run ?? defaultGitRun;

  try {
    const shallow = run(['rev-parse', '--is-shallow-repository'], cwd).trim();

    if (shallow === 'true') return undefined;

    return validDateString(run(['log', '-1', '--format=%cI', '--', filePath], cwd));
  } catch {
    return undefined;
  }
}

/**
 * Reads the newest Git commit ISO-8601 date for every tracked file under `cwd` in a single `git log` invocation.
 *
 * @param cwd - Working directory inside the Git repository.
 * @param options - Optional injectable Git runner for deterministic tests.
 * @returns Frozen batch metadata: `root`, `shallow`, the repo-relative POSIX path -> ISO date map, and the files a
 *     shallow clone leaves undated.
 *
 * @example
 * const batch = readGitLastModifiedMap(process.cwd());
 */
export function readGitLastModifiedMap(cwd: string, options: GitLastModifiedOptions = {}): GitLastModifiedBatch {
  const run = options.run ?? defaultGitRun;
  const emptyDates = new Map<string, string>();

  try {
    const shallow = run(['rev-parse', '--is-shallow-repository'], cwd).trim() === 'true';
    const rootRaw = run(['rev-parse', '--show-toplevel'], cwd).trim();
    const root = rootRaw === '' ? undefined : toPosix(rootRaw);
    const raw = run(['log', '--format=%x1e%cI%x1f%P', '--name-only', '--'], cwd);
    const dates = new Map<string, string>();
    const truncated = new Set<string>();

    for (const chunk of raw.split('\u001e')) {
      const trimmed = chunk.trim();

      if (trimmed === '') continue;

      const lines = trimmed.split(/\r?\n/);
      const [stamp, parents = ''] = (lines[0] ?? '').split('\u001f');
      const date = validDateString(stamp);

      if (date === undefined) continue;

      // On a shallow clone, a commit without parents is where the fetched history starts, not a file's creation.
      const cut = shallow && parents.trim() === '';

      for (let i = 1; i < lines.length; i += 1) {
        const line = lines[i]?.trim();

        if (line === undefined || line === '') continue;

        const key = toPosix(line);

        if (dates.has(key) || truncated.has(key)) continue;

        if (cut) truncated.add(key);
        else dates.set(key, date);
      }
    }

    return Object.freeze({ root, shallow, dates, truncated });
  } catch {
    return Object.freeze({ root: undefined, shallow: false, dates: emptyDates, truncated: new Set<string>() });
  }
}

/**
 * Reads a file's filesystem mtime as an ISO-8601 string, returning `undefined` if unavailable.
 *
 * @param filePath - Absolute or cwd-relative path to inspect.
 * @returns ISO-8601 mtime string, or `undefined` if the file cannot be stated.
 *
 * @example
 * const mtime = readFilesystemLastModified('content/pages/index.mdx');
 */
export function readFilesystemLastModified(filePath: string): string | undefined {
  try {
    return statSync(filePath).mtime.toISOString();
  } catch {
    return undefined;
  }
}
