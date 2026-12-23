/**
 * The files renamed since another one joined the repository, read from git: what the CLI needs to say which pages
 * changed address since the site keeps a redirect table.
 *
 *     commit adding `since` ──> git log -M ──> renames, oldest first ──┐
 *     staged or edited      ──> git diff -M HEAD ──────────────────────┴─> each old path with its path today
 *
 * Key design decisions:
 *     - Counted from the commit that added `since`: what was renamed before is not the table's business, and a site
 *       that starts one is not told of its whole past.
 *     - Renames follow each other: a file renamed twice gives both old paths, each with today's.
 *     - A file is followed, not a path: its deletion ends it, since another one may take its path later.
 *     - git's own detection (`-M`, half of the content alike): a file rewritten while it moves is a new one.
 *     - Without git, or before `since` is committed, only what HEAD does not hold yet is read, or nothing.
 *
 * Invariants, checked by `renames.test.ts`:
 *     - A rename made before `since` joined the repository is left out; one after it is kept, committed or not.
 *     - A path is given as it is written on disk, accents and spaces included.
 *
 * Limitations: a rename git does not track yet (the new file never added) is seen once it is; a shallow clone only
 * knows the renames it holds; a file that takes, in one commit, the path another leaves is a modified file for git.
 */
import { execFileSync } from 'node:child_process';

/** A file's old path and its path today, POSIX, from the folder asked about. */
export interface GitRename {
  readonly from: string;
  readonly to: string;
}

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] });

/** A file renamed, or deleted: `to` is `null`. */
interface Change {
  readonly from: string;
  readonly to: string | null;
}

/** The changes of a `--name-status -z` output: `R096`, the old path, the new one; or `D`, the path. */
function changesIn(output: string): Change[] {
  const fields = output.split('\0').map((field) => field.replace(/^\n+/, ''));
  const changes: Change[] = [];

  for (let at = 0; at < fields.length; at += 1) {
    const [status = '', from = '', to = ''] = fields.slice(at, at + 3);

    if (/^R\d+$/.test(status)) {
      changes.push({ from, to });
      at += 2;
    } else if (status === 'D') {
      changes.push({ from, to: null });
      at += 1;
    }
  }

  return changes;
}

/**
 * Reads the files renamed since another file joined the repository.
 *
 * @param directory - The project's folder: every path is given and read from it.
 * @param since - The file whose arrival starts the count, for instance `redirects.json`.
 * @param folders - The folders to read; the project's other files are left out.
 * @returns Each old path with the file's path today; empty without git.
 *
 * @example
 * readGitRenames('/site', 'redirects.json', ['content/blog']);
 * // [{ from: 'content/blog/news/launch.mdx', to: 'content/blog/news/first-version.mdx' }]
 */
export function readGitRenames(directory: string, since: string, folders: readonly string[]): readonly GitRename[] {
  if (folders.length === 0) return [];

  const options = ['-z', '-M', '--diff-filter=RD', '--name-status', '--relative'];

  try {
    // `--root`: the first commit lists its files whatever the machine's `log.showRoot`.
    const added = git(directory, 'log', '--root', '-1', '--diff-filter=A', '--format=%H', '--', since).trim();

    const committed =
      added === ''
        ? []
        : changesIn(git(directory, 'log', '--reverse', '--format=', ...options, `${added}..HEAD`, '--', ...folders));

    const today = new Map<string, string>();

    for (const { from, to } of [
      ...committed,
      ...changesIn(git(directory, 'diff', ...options, 'HEAD', '--', ...folders)),
    ]) {
      for (const [old, current] of today) {
        if (current !== from) continue;

        if (to === null) today.delete(old);
        else today.set(old, to);
      }

      if (to !== null) today.set(from, to);
    }

    return [...today].map(([from, to]) => ({ from, to })).filter(({ from, to }) => from !== to);
  } catch {
    return [];
  }
}
