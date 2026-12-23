/**
 * Node adapters for reading content last-modified dates from Git history and the filesystem.
 *
 *     git history (full clone) ──> readGitLastModified / readGitLastModifiedMap ──> ISO-8601 date(s)
 *     shallow clone            ──> undefined / { dates after the cut, truncated }  ──> a warning, then fallback
 *     no git / error           ──> undefined / { dates: empty, truncated: empty }  ──> explicit fallback
 *
 * Key design decisions:
 *     - Shallow clones are detected via `git rev-parse --is-shallow-repository` and never return incomplete commit
 *       dates as authoritative. A shallow history starts at boundary commits, listed in git's `shallow` file, each
 *       shown without parents and so listing every file as if it had just been written: a file no commit dated
 *       after its boundary touches has no known date (across a merge, the cut side may have changed it since), and
 *       is reported in `truncated`; a file changed after the cut keeps its date, so a clone a few dozen commits
 *       deep loses little. The file, not an empty parent list, names the boundaries: a real root (an unrelated
 *       history merged in) keeps dating its files.
 *     - Only the modification date comes from git: the creation date, which orders listings, is the frontmatter's,
 *       so a typo fixed months later never moves an old article up, and a rename (a modification too) needs no
 *       `--follow`.
 *     - `readGitLastModifiedMap` reads commit dates in a single `git log` invocation so large sites avoid spawning
 *       one subprocess per content file. The log names every file of every commit: it passes the 1 MiB Node keeps by
 *       default after some months of work, and every date would then be lost without a word, hence `MAX_OUTPUT`.
 *     - Paths are read as git stores them (`-z`): without it, git quotes and escapes one that holds an accent or a
 *       quote, a folder above the site's included, and no file under it would find its date.
 *     - `--no-show-signature`: a machine set to show signatures would print their check among the dates.
 *     - Where the folder is in the repository is asked from git (`prefix`), never computed from the two paths: git
 *       resolves links, so that a project reached through one shares no path with its own root.
 *     - Errors are contained cleanly and return `undefined` or an empty map rather than failing builds.
 *     - The CLI's build calls them, once per build: a site sets dates through its frontmatter and its clone's depth,
 *       never by calling them, so the skill published for users describes the dates and leaves these functions out.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

/** Options for Git last-modified helpers with an injectable command runner for deterministic tests. */
export interface GitLastModifiedOptions {
  readonly cwd?: string | undefined;
  readonly run?: ((args: readonly string[], cwd: string) => string) | undefined;
}

/** Batch result returned by `readGitLastModifiedMap`. */
export interface GitLastModifiedBatch {
  /** Repository root (POSIX path) when Git is available; `undefined` otherwise. */
  readonly root: string | undefined;
  /** Where `cwd` is inside the repository, as git gives it: `''` at its root, else `examples/next/`. */
  readonly prefix: string;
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

/** The most git may print, in bytes: a ceiling, only what is printed takes memory. */
const MAX_OUTPUT = 256 * 1024 * 1024;

const defaultGitRun = (args: readonly string[], cwd: string): string =>
  execFileSync('git', [...args], {
    cwd,
    encoding: 'utf8',
    maxBuffer: MAX_OUTPUT,
    stdio: ['ignore', 'pipe', 'ignore'],
  });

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

    return validDateString(run(['log', '--no-show-signature', '-1', '--format=%cI', '--', filePath], cwd));
  } catch {
    return undefined;
  }
}

/** The commits a shallow clone starts from, from git's `shallow` file; `undefined` when it cannot be read. */
function shallowBoundaries(
  run: (args: readonly string[], cwd: string) => string,
  cwd: string,
): Set<string> | undefined {
  try {
    const path = resolve(cwd, run(['rev-parse', '--git-path', 'shallow'], cwd).trim());

    return new Set(
      readFileSync(path, 'utf8')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== ''),
    );
  } catch {
    return undefined;
  }
}

/**
 * Reads the newest Git commit ISO-8601 date for every tracked file under `cwd` in a single `git log` invocation.
 *
 * @param cwd - Working directory inside the Git repository.
 * @param options - Optional injectable Git runner for deterministic tests.
 * @returns Frozen batch metadata: `root`, `prefix`, `shallow`, the repo-relative POSIX path -> ISO date map, and the files a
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
    const prefix = run(['rev-parse', '--show-prefix'], cwd).replace(/\r?\n$/, '');
    const boundaries = shallow ? shallowBoundaries(run, cwd) : undefined;

    // `--root`: a commit without parents lists its files whatever the machine's `log.showRoot`.
    const raw = run(
      ['log', '--no-show-signature', '--root', '--format=%x1e%H%x1f%cI%x1f%P', '--name-only', '-z', '--'],
      cwd,
    );

    const dates = new Map<string, string>();
    // Each file a boundary lists, with the newest such boundary's date.
    const cutOff = new Map<string, string>();

    for (const chunk of raw.split('\u001e')) {
      // The commit's own line, then its files: `<hash>…\0`, a line break, `<path>\0<path>\0`.
      const [header = '', ...paths] = chunk.split('\0');
      const [hash = '', stamp, parents = ''] = header.split('\u001f');
      const date = validDateString(stamp);

      if (date === undefined) continue;

      // Where the fetched history starts, not a file's change: without the file, a commit without parents.
      const cut = boundaries === undefined ? shallow && parents.trim() === '' : boundaries.has(hash.trim());

      for (const [i, path] of paths.entries()) {
        const key = toPosix(i === 0 ? path.replace(/^\n/, '') : path);

        if (key === '') continue;

        if (cut) {
          if (!cutOff.has(key)) cutOff.set(key, date);
        } else if (!dates.has(key)) dates.set(key, date);
      }
    }

    // Decided once every commit is read: `git log` orders by date, so across a merge a boundary can come first. A
    // file dated only before its boundary may have changed on the boundary's side, cut off: its date is unknown.
    const truncated = new Set(
      [...cutOff]
        .filter(([key, cutDate]) => {
          const known = dates.get(key);

          return known === undefined || Date.parse(known) < Date.parse(cutDate);
        })
        .map(([key]) => key),
    );

    for (const key of truncated) dates.delete(key);

    return Object.freeze({ root, prefix, shallow, dates, truncated });
  } catch {
    return Object.freeze({
      root: undefined,
      prefix: '',
      shallow: false,
      dates: emptyDates,
      truncated: new Set<string>(),
    });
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
