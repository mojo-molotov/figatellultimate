/**
 * The file where what waits for the user is kept while they are away: which one, and what is written in it.
 *
 *     first use ──> a to-do file that git ignores ──> or a new AFK.md, ignored ──> or one file for all
 *
 * Key design decisions:
 *     - The choice is kept in `~/.agent-guard/afk.json`, per repository, or per folder outside of one, and
 *       `/afk setup` changes it. A repository's worktrees share the file of the main one.
 *     - Whatever is chosen, git must ignore it: a question can name private things, and must never be pushed. A new
 *       file is ignored through the repository's own `info/exclude`, which changes nothing for the others.
 *     - Paths are written with `/`, on Windows too, as git gives them.
 *
 * Invariants, checked by `tooling/__tests__/agent-guard-mod.test.ts`:
 *     - No file that git tracks, and none that agents obey, ever receives a question.
 *     - What the file held is kept, what another session writes at the same moment too, and nothing is written twice.
 *
 * Limitation: a file that git already tracks is refused, since ignoring it would have no effect.
 */
import type { Engine, Question } from './engine.ts';

/** What to-do files are called, best first. */
const KNOWN = ['TODO.md', 'todo.md', 'TODO.txt', 'TODO', 'AFK.md', 'NOTES.md', 'notes.md'];
const NEW = 'AFK.md';
const GLOBAL = '.agent-guard/questions.md';
const CONFIG = '.agent-guard/afk.json';

/** What an agent obeys is no place for a question: its text would become an instruction. */
const OBEYED = /^(?:CLAUDE(?:\.local)?|AGENTS|GEMINI|SKILL)\.md$/i;

/** How each entry starts, to count those left. */
const ENTRY = '- When you are back, ';

/** The section that receives the entries, as a heading or as a line in bold. */
const SECTION = /^(?:#{1,6}\s+|\*\*)waiting for (?:the user|you|me)\b.*$/im;
const NEXT_SECTION = /^(?:#{1,6}\s+\S|\*\*[^*\n]+\*\*\s*$)/m;

/** The file where the choices wait. */
export interface Waiting {
  readonly path: string;
  /** As a person reads it: from the repository, or from the home folder. */
  readonly name: string;
  /** Whether it was just chosen, for the person to be told. */
  readonly isNew: boolean;
}

interface Here {
  readonly home: string;
  readonly folder: string;
  /** The main worktree of the repository, if the session runs in one. */
  readonly root: string | undefined;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

async function git($: Engine, folder: string, args: readonly string[]): Promise<string | undefined> {
  try {
    const { exitCode, stdout } = await $.process.run(['git', '-C', folder, ...args], { timeoutMs: 10_000 });

    return exitCode === 0 ? stdout.trim() : undefined;
  } catch {
    return undefined;
  }
}

/** A path as git writes it, whatever the system. */
const slashed = (path: string): string => path.replaceAll('\\', '/');

async function whereAmI($: Engine): Promise<Here> {
  const home = slashed((await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE')) ?? '');
  const folder = slashed(await $.session.root());
  const common = await git($, folder, ['rev-parse', '--path-format=absolute', '--git-common-dir']);
  const root = common?.endsWith('/.git') ? common.slice(0, -5) : await git($, folder, ['rev-parse', '--show-toplevel']);

  return { home, folder, root: root === '' ? undefined : root };
}

const nameOf = (path: string, { home, folder, root }: Here): string => {
  const base = root ?? folder;

  if (path.startsWith(`${base}/`)) return path.slice(base.length + 1);

  return path.startsWith(`${home}/`) ? `~/${path.slice(home.length + 1)}` : path;
};

/** The to-do files at the root that git ignores. */
async function ignoredIn($: Engine, root: string): Promise<readonly string[]> {
  const ignored = (await git($, root, ['check-ignore', '--', ...KNOWN]))?.split('\n') ?? [];
  const found: string[] = [];

  for (const name of KNOWN)
    // One file can answer to two names, where the case does not count.
    if (ignored.includes(name) && !found.some((other) => other.toLowerCase() === name.toLowerCase()))
      if (await $.fs.exists(`${root}/${name}`)) found.push(name);

  return found;
}

/** The closest folder of a path that git knows, and where it stands in its repository: `''` at the root. */
async function repositoryOf($: Engine, path: string): Promise<{ folder: string; prefix: string } | undefined> {
  for (let end = path.lastIndexOf('/'); end > 0; end = path.lastIndexOf('/', end - 1)) {
    const folder = path.slice(0, end);
    const prefix = await git($, folder, ['rev-parse', '--show-prefix']);

    if (prefix !== undefined) return { folder, prefix };
  }

  return undefined;
}

/** Makes sure that git ignores the file, in whichever repository it is, and says whether it does. */
async function keepOutOfGit($: Engine, path: string, { root }: Here): Promise<boolean> {
  const repository = await repositoryOf($, path);

  if (repository === undefined) return root === undefined || !path.startsWith(`${root}/`);

  const { folder, prefix } = repository;
  const name = path.slice(folder.length + 1);
  const isIgnored = async () => (await git($, folder, ['check-ignore', '--', name])) !== undefined;

  if (await isIgnored()) return true;

  if ((await git($, folder, ['ls-files', '--error-unmatch', '--', name])) !== undefined) return false;

  const exclude = await git($, folder, ['rev-parse', '--path-format=absolute', '--git-path', 'info/exclude']);

  if (exclude === undefined) return false;

  const former = (await $.fs.exists(exclude)) ? await $.fs.read(exclude) : '';

  await $.fs.write(exclude, `${former === '' || former.endsWith('\n') ? former : `${former}\n`}/${prefix}${name}\n`);

  return isIgnored();
}

async function choices($: Engine, home: string): Promise<Record<string, unknown>> {
  try {
    const kept: unknown = JSON.parse(await $.fs.read(`${home}/${CONFIG}`));

    return isRecord(kept) ? kept : {};
  } catch {
    return {};
  }
}

async function keep($: Engine, here: Here, path: string): Promise<void> {
  const kept = { ...(await choices($, here.home)), [here.root ?? here.folder]: path };

  await $.fs.write(`${here.home}/${CONFIG}`, `${JSON.stringify(kept, undefined, 2)}\n`);
}

/**
 * The file of this session: the one chosen, or else the best one found, then kept.
 *
 * @param $ - The engine.
 * @returns The file, and whether it was just chosen.
 *
 * @example
 * const { path } = await waitingFile($);
 */
export async function waitingFile($: Engine): Promise<Waiting> {
  const here = await whereAmI($);
  const chosen = (await choices($, here.home))[here.root ?? here.folder];

  if (typeof chosen === 'string' && (await keepOutOfGit($, chosen, here)))
    return { path: chosen, name: nameOf(chosen, here), isNew: false };

  const everywhere = `${here.home}/${GLOBAL}`;
  const best = here.root === undefined ? everywhere : `${here.root}/${(await ignoredIn($, here.root))[0] ?? NEW}`;
  const path = (await keepOutOfGit($, best, here)) ? best : everywhere;

  await keep($, here, path);

  return { path, name: nameOf(path, here), isNew: true };
}

/** Why this file cannot receive questions, or its full path. */
async function checked($: Engine, typed: string, here: Here): Promise<{ path: string } | { why: string }> {
  const base = here.root ?? here.folder;
  const given = slashed(typed);
  const isWhole = /^(?:[a-z]:)?\//i.test(given);
  const path = given.startsWith('~/') ? `${here.home}/${given.slice(2)}` : isWhole ? given : `${base}/${given}`;
  const name = path.slice(path.lastIndexOf('/') + 1);

  if (path.split('/').includes('..') || ![base, here.home].some((folder) => path.startsWith(`${folder}/`)))
    return { why: 'the file must be in this project or in your home folder' };

  if (OBEYED.test(name)) return { why: `${name} is read by agents as instructions` };

  if (!/\.(?:md|txt)$/i.test(name) && name !== 'TODO') return { why: 'the file must end with .md or .txt' };

  if (!(await keepOutOfGit($, path, here))) return { why: `git tracks ${name}, so the questions would be pushed` };

  return { path };
}

/**
 * `/afk setup`: asks where to keep the questions, or takes the file typed after it.
 *
 * @param $ - The engine.
 * @param typed - The file typed, or nothing.
 * @param pick - Shows the choices and gives the one taken.
 * @returns What to tell the person.
 *
 * @example
 * await setUp($, 'docs/later.md', pick);
 */
export async function setUp(
  $: Engine,
  typed: string,
  pick: (question: string, options: readonly string[]) => Promise<string>,
): Promise<string> {
  const here = await whereAmI($);
  const paths = new Map<string, string>();

  if (here.root === undefined) paths.set(`${NEW}, in this folder`, `${here.folder}/${NEW}`);
  else
    for (const name of [...new Set([...(await ignoredIn($, here.root)).slice(0, 2), NEW])])
      paths.set(`${name}, in this repository, ignored by git`, `${here.root}/${name}`);

  paths.set(`One file for all projects, ~/${GLOBAL}`, `${here.home}/${GLOBAL}`);

  const answer = typed === '' ? await pick('Where should questions wait for you?', [...paths.keys()]) : typed;
  const result = await checked($, (paths.get(answer) ?? answer).trim(), here);

  if ('why' in result) return `Not changed: ${result.why}.`;

  await keep($, here, result.path);

  return `Questions wait in ${nameOf(result.path, here)}.`;
}

/** The text with the entries at the end of its section, which is added when there is none. */
function withEntries(text: string, entries: readonly string[]): string {
  const added = entries.join('\n');
  const section = SECTION.exec(text);

  if (section === null)
    return `${text.trimEnd()}${text.trim() === '' ? '' : '\n\n'}## Waiting for the user\n\n${added}\n`;

  const start = section.index + section[0].length;
  const next = NEXT_SECTION.exec(text.slice(start));
  const end = next === null ? text.length : start + next.index;

  const former = text
    .slice(start, end)
    .replace(/^nothing(?: right now| for now| yet)?\.?[ \t]*$/im, '')
    .trim();

  return `${text.slice(0, start)}\n\n${former === '' ? '' : `${former}\n\n`}${added}\n${next === null ? '' : `\n${text.slice(end)}`}`;
}

const oneLine = (text: string): string => text.replaceAll(/\s+/g, ' ').trim();

/**
 * A question of Claude's, as the file keeps it.
 *
 * @param question - The question and its choices.
 * @param when - The date and time it was asked.
 * @returns The entry, its choices under it.
 *
 * @example
 * questionEntry({ question: 'Blue?', options: [] }, '2026-12-24 10:00');
 */
export const questionEntry = ({ question, options }: Question, when: string): string =>
  [
    `${ENTRY}a question of ${when}: ${oneLine(question)}`,
    ...options.map(
      ({ label, description }) =>
        `  - ${oneLine(label)}${description === undefined || description === '' ? '' : `: ${oneLine(description)}`}`,
    ),
  ].join('\n');

/**
 * A plan of Claude's to approve, as the file keeps it.
 *
 * @param when - The date and time it was shown.
 * @returns The entry.
 *
 * @example
 * planEntry('2026-12-24 10:00');
 */
export const planEntry = (when: string): string => `${ENTRY}a plan of ${when} to approve: ask Claude to show it again.`;

/** What a line of the journal holds; nothing for one cut short, which hides none of the others. */
const lineOf = (line: string): unknown => {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
};

/**
 * The commands the guard refused since the mode was turned on, each once.
 *
 * @param $ - The engine.
 * @param since - When the mode was turned on, in milliseconds.
 * @returns An entry for each.
 *
 * @example
 * await write($, await refusedSince($, since));
 */
export async function refusedSince($: Engine, since: number): Promise<readonly string[]> {
  const { home } = await whereAmI($);
  const entries = new Set<string>();

  const journal = await $.fs.read(`${home}/.agent-guard/afk.log`).catch(() => '');

  for (const line of journal.split('\n')) {
    const kept = lineOf(line);

    if (!isRecord(kept) || typeof kept['at'] !== 'string' || typeof kept['command'] !== 'string') continue;

    if (Date.parse(kept['at']) < since - 1000) continue;

    entries.add(
      `${ENTRY}a refused command, it ${String(kept['why'])}: ${oneLine(kept['command']).replaceAll('`', "'")}`,
    );
  }

  return [...entries];
}

/** How many times a write starts again when another session wrote meanwhile. */
const TURNS = 20;

/** The version a file stands at, 0 without one, and its own path where a link leads to it: a link is not written. */
async function standing($: Engine, path: string): Promise<{ path: string; version: number | undefined }> {
  const found = await $.fs.stat(path, { resolve: true }).catch(() => undefined);

  if (found === undefined) return { path, version: 0 };

  if (!found.isLink || found.realPath === undefined) return { path, version: found.version };

  return { path: found.realPath, version: (await $.fs.stat(found.realPath)).version };
}

/**
 * Writes the entries that the file does not have yet. Two sessions can write at the same moment: each writes only on
 * the text it read, or reads again.
 *
 * @param $ - The engine.
 * @param entries - The entries.
 * @returns The file.
 *
 * @example
 * await write($, [planEntry('2026-12-24 10:00')]);
 */
export async function write($: Engine, entries: readonly string[]): Promise<Waiting> {
  const file = await waitingFile($);

  for (let turn = 0; turn < TURNS; turn += 1) {
    const { version, path } = await standing($, file.path);
    const text = version === 0 ? '' : await $.fs.read(path);
    // To the end of its line: a command can be the start of another.
    const lines = `${text.replaceAll('\r\n', '\n')}\n`;
    const missing = entries.filter((entry) => !lines.includes(`${entry}\n`));

    if (missing.length === 0) return file;

    const next = withEntries(text, missing);

    const written = await (version === undefined
      ? $.fs.write(path, next)
      : $.fs.write(path, next, { ifVersion: version }));

    if (written?.isSet !== false) return file;
  }

  throw new Error(`${file.path} changes too often to be written`);
}

/**
 * How many entries still wait in the file.
 *
 * @param $ - The engine.
 * @param file - The file.
 * @returns Their number.
 *
 * @example
 * await left($, await waitingFile($));
 */
export async function left($: Engine, { path }: Waiting): Promise<number> {
  if (!(await $.fs.exists(path))) return 0;

  return (await $.fs.read(path)).split('\n').filter((line) => line.startsWith(ENTRY)).length;
}
