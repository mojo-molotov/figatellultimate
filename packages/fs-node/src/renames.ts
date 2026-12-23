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
 *     - A file is followed, not a path: its deletion ends it, since another one may take its path later. Undone, by a
 *       revert (the same content back at its path) or by a merge that keeps the file, it ends nothing.
 *     - git's own detection (`-M`, half of the content alike): a file rewritten while it moves is a new one.
 *     - Without git, or before `since` is committed, only what HEAD does not hold yet is read, or nothing.
 *
 * Invariants, checked by `renames.test.ts`:
 *     - A file deleted since takes its renames with it, unless it came back.
 *     - A rename made before `since` joined the repository is left out; one after it is kept, committed or not.
 *     - A path is given as it is written on disk, accents and spaces included.
 *
 * Limitations: a rename git does not track yet (the new file never added) is seen once it is; a shallow clone only
 * knows the renames it holds; a file that takes, in one commit, the path another leaves is a modified file for git.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** A file's old path and its path today, POSIX, from the folder asked about. */
export interface GitRename {
  readonly from: string;
  readonly to: string;
}

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] });

/** A file renamed (`from`, `to`), deleted (`from` alone) or added (`to` alone), with git's name for its content. */
interface Change {
  readonly from: string | null;
  readonly to: string | null;
  readonly content: string;
}

/**
 * The changes of a `--raw -z` output: `:<modes> <content before> <content after> <status>`, then the path, and the new
 * one after it for a rename.
 */
function changesIn(output: string): Change[] {
  const fields = output.split('\0').map((field) => field.replace(/^\n+/, ''));
  const changes: Change[] = [];

  for (let at = 0; at < fields.length; at += 1) {
    const [head = '', path = '', renamed = ''] = fields.slice(at, at + 3);
    const [, before = '', after = '', status = ''] = /^:\d+ \d+ (\w+) (\w+) ([RDA])\d*$/.exec(head) ?? [];

    if (status === 'R') changes.push({ from: path, to: renamed, content: after });
    else if (status === 'D') changes.push({ from: path, to: null, content: before });
    else if (status === 'A') changes.push({ from: null, to: path, content: after });

    if (status !== '') at += status === 'R' ? 2 : 1;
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

  const options = ['-z', '-M', '--diff-filter=RDA', '--raw', '--no-abbrev', '--relative'];

  try {
    // `--root`: the first commit lists its files whatever the machine's `log.showRoot`.
    const added = git(directory, 'log', '--root', '-1', '--diff-filter=A', '--format=%H', '--', since).trim();

    const committed =
      added === ''
        ? []
        : changesIn(git(directory, 'log', '--reverse', '--format=', ...options, `${added}..HEAD`, '--', ...folders));

    const today = new Map<string, string>();
    const deleted = new Map<string, { readonly content: string; readonly olds: readonly string[] }>();

    const bringBack = (path: string): void => {
      for (const old of deleted.get(path)?.olds ?? []) if (!today.has(old)) today.set(old, path);
    };

    for (const { from, to, content } of [
      ...committed,
      ...changesIn(git(directory, 'diff', ...options, 'HEAD', '--', ...folders)),
    ]) {
      const olds = [...today].flatMap(([old, current]) => (current === from ? [old] : []));

      if (from !== null && to === null) {
        for (const old of olds) today.delete(old);

        deleted.set(from, { content, olds });
      } else if (to !== null) {
        if (from !== null) for (const old of [...olds, from]) today.set(old, to);
        else if (deleted.get(to)?.content === content) bringBack(to);

        // Whatever is at this path now, what was deleted there is settled.
        deleted.delete(to);
      }
    }

    // A merge that keeps a file one side deleted adds nothing: the file is there, and no commit says so.
    for (const path of deleted.keys()) if (existsSync(join(directory, path))) bringBack(path);

    return [...today].map(([from, to]) => ({ from, to })).filter(({ from, to }) => from !== to);
  } catch {
    return [];
  }
}
