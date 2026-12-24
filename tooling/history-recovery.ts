/**
 * Finds the code hidden anywhere in a repository's history, and rebuilds that history without it, on a copy.
 *
 *     pnpm recover:history               every branch, tag and pull request ──> a new folder ──> what hides, and where
 *     pnpm recover:history <copy> <plan> the copy, its bad files replaced ──> every commit made again ──> read again
 *
 * Key design decisions:
 *     - Every version of every file is read, on every branch, tag and pull request: GitHub's search reads the default
 *       branch alone, and a branch forgotten there puts the malware back at its next merge.
 *     - A plan written by a person says what replaces each bad file: another version of it, or nothing. Rejected:
 *       cutting the payload out by itself, since the commit that brought it may hold honest work on the same file.
 *     - Git alone rebuilds, by `fast-export` and `fast-import`: nothing to install in the middle of an incident.
 *       A commit made before the first bad one keeps its SHA, which shows what was not touched.
 *     - Only a copy made here is rebuilt, told by a mark in its configuration: the former commits are lost for good,
 *       and a clone named by mistake would lose the work of whoever typed it.
 *     - Nothing is ever pushed: the copy is compared first, and a person pushes it. The order of the whole recovery is
 *       in the agent-code-review skill (`references/recovery.md`): a clean history does not hold while a stolen token
 *       or an infected machine can still push.
 *
 * Invariants, checked by `__tests__/history-recovery.test.ts`:
 *     - A bad file is found on a branch nobody merged, in a merge itself, and in a commit that a later one repaired.
 *     - After a rebuild, the copy holds no object of a bad file, and honest work done after it is still there.
 *     - A history with nothing to replace is rebuilt commit for commit, SHA for SHA, the signatures of its commits and
 *       of its tags included.
 *
 * Limitations:
 *     - The patterns are those of `agent-code.ts`: a loader written otherwise is not found, and the plan accepts any
 *       other version of a file that a person recognized.
 *     - A commit or a tag made again loses its signature, which said something else. The rebuild asks for a git that
 *       carries signatures (tried with 2.54), and an older one refuses the option.
 *     - A tag of a tag is always made again: git gives the inner one the name of the outer when it tells them.
 *     - GitHub keeps a pull request's commits, and forks and clones keep theirs: none of them is cleaned from here.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { hiddenIn } from './agent-code.ts';

/** A version of a file that hides something. */
export interface HiddenVersion {
  /** Its object, which the plan names. */
  readonly blob: string;
  readonly path: string;
  readonly reasons: readonly string[];
  /** The commits that bring it. */
  readonly commits: readonly string[];
  /** The branches, tags and pull requests that hold it in their files today. */
  readonly present: readonly string[];
  /** Those that hold it in their past. */
  readonly past: readonly string[];
}

/** A branch, a tag or a pull request made again. */
export interface Rebuilt {
  readonly ref: string;
  /** The files that differ at its head, none when only its past held a bad one. */
  readonly files: readonly string[];
}

/** For each bad object, the one that replaces it, or `remove`. */
export type Plan = Readonly<Record<string, string>>;

const BIG = 2 ** 31 - 1;

const git = (repository: string, args: readonly string[], input?: Buffer | string): Buffer =>
  execFileSync('git', ['-c', 'core.hooksPath=/dev/null', '-C', repository, ...args], {
    input,
    maxBuffer: BIG,
    stdio: ['pipe', 'pipe', 'inherit'],
  });

const linesFrom = (output: Buffer): readonly string[] => output.toString('utf8').split('\n').filter(Boolean);

/** Each version of each file, with its paths and the commits that bring it, merges compared with each parent. */
function versionsOf(repository: string): ReadonlyMap<string, ReadonlyMap<string, readonly string[]>> {
  const versions = new Map<string, Map<string, string[]>>();
  const log = ['log', '--all', '-m', '--root', '--raw', '--no-renames', '--no-abbrev', '-z', '--format=%x01%H'];
  const fields = git(repository, log).toString('utf8').split('\0');
  let commit = '';

  for (let at = 0; at < fields.length; at += 1) {
    const text = (fields[at] ?? '').replace(/^\n/, '');

    if (text.startsWith('\u0001')) commit = text.slice(1);

    const [, mode, blob] = /^:\d{6} (\d{6}) [\da-f]+ ([\da-f]+) [A-Z]\d*$/.exec(text) ?? [];

    if (mode === undefined || blob === undefined) continue;

    // The next field is a name, passed over: a file may be called anything, a commit's line included.
    at += 1;

    // A submodule's object is not here, and a removal has none.
    if (mode === '160000' || /^0+$/.test(blob)) continue;

    const path = fields[at] ?? '';
    const paths = versions.get(blob) ?? new Map<string, string[]>();

    paths.set(path, [...(paths.get(path) ?? []), commit]);
    versions.set(blob, paths);
  }

  return versions;
}

/** Reads objects a few hundred at a time, so that a long history does not fill the memory. */
function* contentsOf(repository: string, blobs: readonly string[]): Generator<readonly [string, Buffer]> {
  for (let start = 0; start < blobs.length; start += 400) {
    const output = git(repository, ['cat-file', '--batch'], `${blobs.slice(start, start + 400).join('\n')}\n`);
    let at = 0;

    while (at < output.length) {
      const end = output.indexOf('\n', at);
      const [blob = '', , size = '0'] = output.subarray(at, end).toString('utf8').split(' ');

      yield [blob, output.subarray(end + 1, end + 1 + Number(size))];
      at = end + 1 + Number(size) + 1;
    }
  }
}

/**
 * What hides anywhere in a history.
 *
 * @param repository - A copy that holds every branch, tag and pull request to read.
 * @returns Each bad version of a file, with who brings it and who still holds it.
 * @throws When git cannot read the copy.
 *
 * @example
 * hiddenVersions('/tmp/history-recovery-a1b2c3').map(({ path, present }) => [path, present]);
 */
export function hiddenVersions(repository: string): readonly HiddenVersion[] {
  const versions = versionsOf(repository);
  const found: HiddenVersion[] = [];

  for (const [blob, content] of contentsOf(repository, [...versions.keys()]))
    for (const [path, commits] of versions.get(blob) ?? []) {
      const refused = hiddenIn(path, content).filter(({ level }) => level === 'stop');
      const reasons = [...new Set(refused.map(({ reason }) => reason))];

      if (reasons.length === 0) continue;

      const past = new Set(
        commits.flatMap((commit) =>
          linesFrom(git(repository, ['for-each-ref', `--contains=${commit}`, '--format=%(refname)'])),
        ),
      );

      const present = [...past].filter((ref) =>
        git(repository, ['ls-tree', ref, '--', path]).toString('utf8').includes(blob),
      );

      found.push({
        ...{ blob, path, reasons, commits: [...new Set(commits)], present },
        past: [...past].filter((ref) => !present.includes(ref)),
      });
    }

  return found;
}

/** A command of `fast-export`, with the bytes that follow it when it announces some. */
interface Step {
  readonly line: string;
  readonly bytes: Buffer;
}

function* stepsOf(history: Buffer): Generator<Step> {
  let at = 0;

  while (at < history.length) {
    const found = history.indexOf('\n', at);
    const end = found === -1 ? history.length : found + 1;
    const line = history.subarray(at, end).toString('latin1');
    // A message is passed over whole: it may well look like a command.
    const next = end + Number(/^data (\d+)\n$/.exec(line)?.[1] ?? 0);

    yield { line, bytes: history.subarray(at, next) };
    at = next;
  }
}

/** A tag's message without the signature at its end, its length told again. */
function unsigned(bytes: Buffer): Buffer {
  const text = bytes.toString('latin1');
  const [, message = ''] = /^data \d+\n([\s\S]*)$/.exec(text) ?? [];

  const kept = message.replace(
    /^-----BEGIN (?:PGP SIGNATURE|PGP MESSAGE|SSH SIGNATURE|SIGNED MESSAGE)-----[\s\S]*/m,
    '',
  );

  return kept === message ? bytes : Buffer.from(`data ${String(kept.length)}\n${kept}`, 'latin1');
}

/**
 * The history as `fast-export` tells it, each bad object replaced where a commit names it. A commit or a tag loses its
 * signature when it changes, itself or by what it comes from, and only then.
 */
function planned(history: Buffer, plan: Plan): Buffer {
  const parts: Buffer[] = [];
  const changed = new Set<string>();
  let block: Step[] = [];

  const close = (): void => {
    const lines = block.map(({ line }) => line);

    const isChanged =
      lines.some((line) => plan[/^M \d+ ([\da-f]+) /.exec(line)?.[1] ?? ''] !== undefined) ||
      lines.some((line) => changed.has(/^(?:from|merge) (:\d+)\n$/.exec(line)?.[1] ?? ''));

    const mark = /^mark (:\d+)\n$/.exec(lines[1] ?? '')?.[1];

    // A branch's own line has none.
    if (isChanged && mark !== undefined) changed.add(mark);

    for (const [index, { line, bytes }] of block.entries()) {
      const [, mode = '', blob = '', path = ''] = /^M (\d+) ([\da-f]+) ([\s\S]+)$/.exec(line) ?? [];
      const by = plan[blob];

      // Its line, its bytes, and the empty line that follows bytes with no end of line of their own, as GitHub's.
      const isSignature =
        line.startsWith('gpgsig ') ||
        (lines[index - 1] ?? '').startsWith('gpgsig ') ||
        (line === '\n' && (lines[index - 2] ?? '').startsWith('gpgsig '));

      if (by !== undefined)
        parts.push(Buffer.from(by === 'remove' ? `D ${path}` : `M ${mode} ${by} ${path}`, 'latin1'));
      else if (isChanged && lines[0]?.startsWith('tag ') === true && line.startsWith('data '))
        parts.push(unsigned(bytes));
      else if (!isChanged || !isSignature) parts.push(bytes);
    }

    block = [];
  };

  for (const step of stepsOf(history)) {
    if (/^(?:commit|tag|reset) /.test(step.line)) close();

    block.push(step);
  }

  close();

  return Buffer.concat(parts);
}

/**
 * Makes every commit of a copy again without its bad files, then forgets the former ones.
 *
 * @param repository - A copy made by `copyOf`: its former history is lost.
 * @param plan - What replaces each bad object.
 * @returns The branches, tags and pull requests whose SHA changed, and what differs in each.
 * @throws When the repository is no copy of ours, the plan names an object that it does not hold, or git refuses the
 *   result. Nothing is changed by the first two.
 *
 * @example
 * rebuild(copy, { [bad]: healthy, [planted]: 'remove' }); // [{ ref: 'refs/heads/dev', files: ['next.config.js'] }, …]
 */
export function rebuild(repository: string, plan: Plan): readonly Rebuilt[] {
  if (git(repository, ['config', '--local', '--default', '', '--get', MARK]).toString('utf8').trim() !== 'true')
    throw new Error(
      `"${repository}" is not a copy made by this command, and a rebuild loses the former history. Run pnpm recover:history alone, and give the folder it prints.`,
    );

  for (const object of Object.entries(plan).flat())
    if (object !== 'remove' && !/^[\da-f]{40,64}$/.test(object))
      throw new Error(`"${object}" is not a whole object name. Give the one that the reading printed, or "remove".`);
    else if (object !== 'remove') git(repository, ['cat-file', '-e', object]);

  const refs = (): ReadonlyMap<string, string> =>
    new Map(
      linesFrom(git(repository, ['for-each-ref', '--format=%(refname) %(objectname)'])).map((line) => {
        const [ref = '', object = ''] = line.split(' ');

        return [ref, object];
      }),
    );

  const before = refs();
  const signed = '--signed-commits=verbatim';
  const options = ['--all', '--no-data', signed, '--signed-tags=verbatim', '--mark-tags', '--reencode=no'];

  git(
    repository,
    // Windows' git refuses a name that Windows cannot write. This copy writes no file, and the name has to be kept.
    ['-c', 'core.protectNTFS=false', 'fast-import', '--force', '--quiet', signed],
    planned(git(repository, ['fast-export', ...options]), plan),
  );

  // Compared now: the former commits are gone after the next two.
  const rebuilt = [...refs()].flatMap(([ref, object]): readonly Rebuilt[] => {
    const former = before.get(ref);

    if (former === undefined || former === object) return [];

    const files = git(repository, ['diff', '--name-only', '--no-renames', '-z', former, object]).toString('utf8');

    return [{ ref, files: files.split('\0').filter(Boolean) }];
  });

  git(repository, ['reflog', 'expire', '--expire=now', '--all']);
  git(repository, ['gc', '--quiet', '--prune=now']);

  return rebuilt;
}

/** What tells a copy made here from a clone someone works in. */
const MARK = 'history-recovery.copy';

/**
 * A copy of its own of every branch, tag and pull request, where nothing runs.
 *
 * @param remote - The repository's address, or its folder.
 * @returns A new bare repository, in the system's temporary folder.
 * @throws When git cannot read the repository.
 *
 * @example
 * hiddenVersions(copyOf('https://github.com/me/site.git'));
 */
export function copyOf(remote: string): string {
  const folder = mkdtempSync(join(tmpdir(), 'history-recovery-'));
  const refs = ['+refs/heads/*:refs/heads/*', '+refs/tags/*:refs/tags/*', '+refs/pull/*/head:refs/pull/*/head'];

  git(folder, ['init', '--quiet', '--bare', '--template=']);
  git(folder, ['config', MARK, 'true']);
  git(folder, ['fetch', '--quiet', '--no-tags', '--', remote, ...refs]);

  return folder;
}

const print = (line: string): void => {
  process.stdout.write(`${line}\n`);
};

function report(repository: string): number {
  const found = hiddenVersions(repository);

  for (const { blob, path, reasons, commits, present, past } of found) {
    print(`${JSON.stringify(path)}: ${reasons.join('; ')}`);
    print(`  object ${blob}, brought by ${commits.join(', ')}`);
    print(`  in the files of: ${present.join(', ') || 'none'}`);
    print(`  in the past of: ${past.join(', ') || 'no other'}`);
  }

  print(`${String(found.length)} bad versions in ${repository}. A clean reading does not prove a history safe.`);

  return found.length;
}

if (import.meta.main) {
  const [copy, plan] = process.argv.slice(2);

  if (copy !== undefined && plan !== undefined) {
    const read: unknown = JSON.parse(readFileSync(plan, 'utf8'));

    const entries = Object.entries(typeof read === 'object' && read !== null ? read : {}).map(
      ([bad, by]: [string, unknown]) => [bad, String(by)] as const,
    );

    const changed = rebuild(copy, Object.fromEntries(entries));

    for (const { ref, files } of changed)
      print(`${ref}: ${files.map((file) => JSON.stringify(file)).join(', ') || 'the same files, another past'}`);

    print(`${String(changed.length)} rebuilt. Nothing was pushed: compare them with the copy set aside before you do.`);
  }

  // A copy given needs no address, and may be read from anywhere.
  const read = copy ?? copyOf(execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim());

  if (report(read) > 0) process.exitCode = 1;
}
