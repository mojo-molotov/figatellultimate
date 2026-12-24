/**
 * The files renamed since another one joined the repository, read from git: what the CLI needs to say which pages
 * changed address since the site keeps a redirect table.
 *
 *     commit adding `since` ──> git log -M ──> changes, oldest first ──┐
 *     staged or edited      ──> git diff -M HEAD ──────────────────────┴─> each path's old names ──┐
 *     git ls-files, the disk ──> the paths that hold a file today ─────────────────────────────────┴─> renames
 *
 * Key design decisions:
 *     - Counted from the commit that added `since`: what was renamed before is not the table's business, and a site
 *       that starts one is not told of its whole past.
 *     - Renames follow each other: a file renamed twice gives both old paths, each with today's.
 *     - A path keeps its old names until another file takes it, and what git tracks on disk today says which paths
 *       count. Rejected: ending a file at its deletion. Git lists the commits of merged branches one after the other,
 *       so that what one branch deleted, the next commit may rename or edit, and a merge's choice is in no commit.
 *     - A deletion undone (the same content back at its path) gives the names back; other content is another file.
 *     - git's own detection (`-M`, half of the content alike): a file rewritten while it moves is a new one.
 *     - What git prints depends on the machine's settings: the options that would change it are given each time
 *       (`--root`, `--no-show-signature`).
 *     - Without git, or before `since` is committed, only what HEAD does not hold yet is read, or nothing.
 *
 * Invariants, checked by `renames.test.ts`:
 *     - A file deleted since takes its renames with it, unless it came back.
 *     - Whatever two merged branches did to a file, its old names lead to the path the merge kept.
 *     - A rename made before `since` joined the repository is left out; one after it is kept, committed or not.
 *     - Signed commits read the same where git shows their signatures.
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

/** What is known of a path: the old names of the file it holds or held, and how that file left it. */
interface Place {
  readonly olds: ReadonlySet<string>;
  readonly left: 'no' | 'renamed' | 'deleted';
  /** Git's names for the contents deleted there: each branch may have deleted its own. */
  readonly deleted: ReadonlySet<string>;
}

const UNKNOWN: Place = { olds: new Set(), left: 'no', deleted: new Set() };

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

/** The old names of each path, those its file left included, from the changes, oldest first. */
function placesAfter(changes: readonly Change[]): ReadonlyMap<string, ReadonlySet<string>> {
  const places = new Map<string, Place>();

  for (const { from, to, content } of changes) {
    const source = places.get(from ?? '') ?? UNKNOWN;

    if (from !== null && to === null) {
      // A branch that did not see the rename deletes nothing of what was renamed.
      const left = source.left === 'renamed' ? 'renamed' : 'deleted';

      places.set(from, { olds: source.olds, left, deleted: new Set([...source.deleted, content]) });
    } else if (to !== null) {
      const target = places.get(to) ?? UNKNOWN;
      const isBack = from === null && target.left === 'deleted' && target.deleted.has(content);
      // Not left since its last file came: two branches each brought one, and the merge kept one of them.
      const kept = isBack || (from !== null && target.left === 'no') ? target.olds : [];

      if (from !== null) places.set(from, { ...source, left: 'renamed' });

      places.set(to, { ...UNKNOWN, olds: new Set([...kept, ...(from === null ? [] : [...source.olds, from])]) });
    }
  }

  return new Map([...places].map(([path, { olds }]) => [path, olds]));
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
    const added = git(
      directory,
      'log',
      '--no-show-signature',
      '--root',
      '-1',
      '--diff-filter=A',
      '--format=%H',
      '--',
      since,
    ).trim();

    const committed =
      added === ''
        ? []
        : changesIn(
            git(
              directory,
              'log',
              '--no-show-signature',
              '--reverse',
              '--format=',
              ...options,
              `${added}..HEAD`,
              '--',
              ...folders,
            ),
          );

    const places = placesAfter([
      ...committed,
      ...changesIn(git(directory, 'diff', ...options, 'HEAD', '--', ...folders)),
    ]);

    // Tracked, so that a new file not added yet is not taken for the one deleted there; on disk, so that a file only
    // deleted there does not count.
    const isThere = (path: string): boolean => existsSync(join(directory, path));
    const tracked = git(directory, 'ls-files', '-z', '--', ...folders).split('\0');

    const today = new Map(
      tracked.filter(isThere).flatMap((to) => [...(places.get(to) ?? [])].map((from) => [from, to] as const)),
    );

    return [...today].map(([from, to]) => ({ from, to })).filter(({ from, to }) => from !== to);
  } catch {
    return [];
  }
}
