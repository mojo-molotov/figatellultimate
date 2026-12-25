/**
 * Finds the lines of `TODO.md` that say something no longer true: what the user is told to do and cannot do yet, and a
 * task still open whose pull requests and issues are all closed.
 *
 *     node .claude/skills/session-handoff/scripts/todo.mts          (from the checkout that holds TODO.md)
 *     node .claude/skills/session-handoff/scripts/todo.mts --copy   (before and after each edit)
 *
 * With `--copy`, it keeps a copy in `.tmp/todo-copies/` and names what the last edit lost: Git keeps no history of
 * this file, and a request folded into another task's line, then removed with it, is seen by nobody.
 *
 * Key design decisions:
 *     - It names, it never corrects: a closed pull request can be one step of a task that goes on.
 *     - What waits is told by its words (`LATER`), since the file is prose. Better one line too many to reread than
 *       one the user reads for nothing.
 *
 * Invariants, checked by `tooling/__tests__/todo-check.test.ts`:
 *     - Nothing under "Waiting for the user" is done, depends on something to come, or is a try, which the conversation
 *       asks; a line without a number is read too. A command to type there fits on one line of a terminal.
 *     - A task that names no pull request nor issue is never called finished.
 *     - An open task or a link of the last copy is either still in the list, or named as lost, even when its number went
 *       to another. A task whose words changed for the most part is named too: one line too many to reread.
 *
 * Limitations:
 *     - A request that never became a line, nor named a link, is not seen: rereading the messages is the only way.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** What a line says when the user cannot act on it yet. */
const LATER = /\b(?:later|once|after|when|until|not (?:yet )?(?:written|ready)|will be)\b/i;

/** A try, answered in the conversation: its line would outlive the answer. */
const TRY = /^(?:\d+\w*\. )?(?:⬜ )?(?:try|test|check)\b/iu;

/** How a step begins for someone away: theirs to do at once on their return, so it is no later step. */
const BACK = /\bwhen you are back: /i;

/** The longest command given to type: beyond it, a terminal wraps or scrolls it, and it is copied in part. */
const TYPED = 60;

const WAITING = '**Waiting for the user**';

/** Where the copies go, ignored by git, and how many are kept: the oldest leave by themselves. */
const COPIES = '.tmp/todo-copies';

const KEPT = 40;

/** Where the lines of finished tasks go when they leave the list. */
const DONE = '.tmp/todo-notes/done.md';

/**
 * Reads the list for lines that are no longer true.
 *
 * @param todo - The whole file.
 * @param closed - The numbers of the pull requests and issues merged or closed.
 * @returns A sentence per line to correct, in the order of the file.
 *
 * @example
 * staleLines('1. 🔄 Menus, #12', new Set([12])); // ['1. 🔄 Menus, #12: all it names is closed']
 */
export function staleLines(todo: string, closed: ReadonlySet<number>): readonly string[] {
  const at = todo.lastIndexOf(WAITING);
  const items = (text: string): string[] => text.split('\n').filter((line) => /^\d+\w*\. (?:⬜|🔄|✅)/u.test(line));
  const short = (line: string): string => (line.length > 100 ? `${line.slice(0, 99)}…` : line);

  const isOver = (line: string): boolean => {
    const named = [...line.matchAll(/#(\d+)\b/g)].map(([, number]) => Number(number));

    return named.length > 0 && named.every((number) => closed.has(number));
  };

  const finished = items(at < 0 ? todo : todo.slice(0, at)).filter(
    (line) => !/^\d+\w*\. ✅/u.test(line) && isOver(line),
  );

  const waiting = at < 0 ? [] : todo.slice(at + WAITING.length).split('\n');

  return [
    ...finished.map((line) => `${short(line)}: all it names is closed`),
    ...waiting.flatMap((line) => {
      if (/^\d+\w*\. ✅/u.test(line)) return [`${short(line)}: done, the user need not read it`];

      if (isOver(line)) return [`${short(line)}: all it names is closed`];

      if ([...line.matchAll(/`([!/][^`]*)`/g)].some(([, typed = '']) => typed.length > TYPED))
        return [`${short(line)}: too long to copy, put it in a script`];

      const step = line.replace(BACK, '');

      if (TRY.test(step)) return [`${short(line)}: a try, asked in the conversation`];

      return LATER.test(step) ? [`${short(line)}: not doable now, it belongs to its task`] : [];
    }),
  ];
}

/** A numbered line of the list. */
interface Task {
  readonly line: string;
  readonly number: string;
  readonly isOpen: boolean;
  readonly text: string;
}

const tasksOf = (list: string): readonly Task[] =>
  [...list.matchAll(/^(\d+\w*)\. (⬜|🔄|✅) ?(.*)$/gmu)].map(([line, number = '', state, text = '']) => ({
    ...{ line, number, text },
    isOpen: state !== '✅',
  }));

/** What tells a task from another: its words, short ones aside, and the numbers of its pull requests. */
const wordsOf = ({ text }: Task): ReadonlySet<string> => new Set(text.toLowerCase().match(/#\d+|[\p{L}\d]{4,}/gu));

/** Whether two tasks share half the words of the shorter one: a single word such as "with" joins any two. */
const isSame = (one: ReadonlySet<string>, other: ReadonlySet<string>): boolean =>
  2 * [...one].filter((word) => other.has(word)).length >= Math.max(1, Math.min(one.size, other.size));

/**
 * Compares the list with its last copy.
 *
 * @param before - The last copy.
 * @param now - The list.
 * @param done - The lines of the finished tasks taken out of it, over time: a number may be there several times.
 * @returns A sentence per open task or link that is nowhere any more, then per number given twice.
 *
 * @example
 * lostLines('1. ⬜ Menus', ''); // ['1. ⬜ Menus: open in the last copy, gone']
 */
export function lostLines(before: string, now: string, done = ''): readonly string[] {
  const numbers = tasksOf(now).map(({ number }) => number);
  const all = [...tasksOf(now), ...tasksOf(done)];
  const former = tasksOf(before);
  const isNew = (task: Task): boolean => !former.some(({ text }) => text === task.text);

  // Kept word for word, whatever its number; or under its number, by a line that no other task had.
  const isKept = (task: Task): boolean =>
    all.some(({ text }) => text === task.text) ||
    all.some((other) => other.number === task.number && isNew(other) && isSame(wordsOf(task), wordsOf(other)));

  const links = (text: string): string[] =>
    [...text.matchAll(/https?:\/\/[^\s)>`"'’”]+/g)].map(([link]) => link.replace(/[.,;:]+$/, ''));

  const kept = new Set(links(`${now}\n${done}`));

  return [
    ...former
      .filter((task) => task.isOpen && !isKept(task))
      .map(({ line }) => `${line.slice(0, 100)}: open in the last copy, gone`),
    ...[...new Set(links(before))]
      .filter((link) => !kept.has(link))
      .map((link) => `${link}: named in the last copy, gone`),
    ...[...new Set(numbers.filter((number, index) => numbers.indexOf(number) !== index))].map(
      (number) => `${number}: given to two tasks`,
    ),
  ];
}

/** Keeps a copy of the list, and says what it lost since the last one. */
function copy(): void {
  mkdirSync(COPIES, { recursive: true });

  const read = (path: string): string => {
    try {
      return readFileSync(path, 'utf8');
    } catch {
      return '';
    }
  };

  const copies = readdirSync(COPIES)
    .filter((name) => /^\d{4}-\d{2}-\d{2}T/.test(name))
    .sort();

  const todo = readFileSync('TODO.md', 'utf8');
  const last = read(join(COPIES, copies.at(-1) ?? 'none'));
  const lost = lostLines(last, todo, read(DONE));

  for (const line of lost) console.log(line);

  if (last !== todo) writeFileSync(join(COPIES, `${new Date().toISOString().replaceAll(':', '-')}.md`), todo);

  for (const name of copies.slice(0, Math.max(0, copies.length + 1 - KEPT))) rmSync(join(COPIES, name));

  console.log(`${String(lost.length)} lost since the last copy${last === '' ? ', the first one' : ''}.`);
}

/**
 * Extracts every unique positive `#<n>` issue or pull request number referenced anywhere in `TODO.md`.
 *
 * @param todo - Full `TODO.md` text.
 * @returns Sorted unique issue/PR numbers.
 *
 * @example
 * referencedNumbers('1. 🔄 Fix #12 and #4, see #12'); // [4, 12]
 */
export function referencedNumbers(todo: string): readonly number[] {
  return [...new Set([...todo.matchAll(/#([1-9]\d*)\b/g)].map(([, digits]) => Number(digits)))].sort((a, b) => a - b);
}

/**
 * Fetches the closed/merged subset of ONLY the specific issue/PR numbers present in `TODO.md` using batched GraphQL
 * lookups instead of listing thousands of historical closed items. Missing `#<n>` numbers returning GraphQL
 * `NOT_FOUND` errors are ignored without aborting valid numbers in the same batch.
 *
 * @param numbers - Unique issue/PR numbers from `referencedNumbers(todo)`.
 * @param runGh - Runs `gh` CLI arguments and returns `{ status, stdout, stderr }` (or stdout string for tests).
 * @returns Set of numbers whose state on GitHub is `CLOSED` or `MERGED`.
 *
 * @example
 * fetchClosedNumbers([], () => ''); // Set {}
 */
export function fetchClosedNumbers(
  numbers: readonly number[],
  runGh: (
    args: readonly string[],
  ) => string | { readonly status: number | null; readonly stdout: string; readonly stderr: string } = (args) => {
    const res = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });

    if (res.error !== undefined) return { status: 1, stdout: '', stderr: res.error.message };

    return { status: res.status, stdout: res.stdout, stderr: res.stderr };
  },
): ReadonlySet<number> {
  if (numbers.length === 0) return new Set();

  const invoke = (args: readonly string[]) => {
    const res = runGh(args);

    return typeof res === 'string' ? { status: 0, stdout: res, stderr: '' } : res;
  };

  const repoRes = invoke(['repo', 'view', '--json', 'owner,name']);

  if (repoRes.status !== 0) throw new Error(`gh repo view failed: ${repoRes.stderr.trim()}`);

  const repoRaw: unknown = JSON.parse(repoRes.stdout);
  const ownerObj: unknown = typeof repoRaw === 'object' && repoRaw !== null ? Reflect.get(repoRaw, 'owner') : undefined;
  const owner = typeof ownerObj === 'object' && ownerObj !== null ? Reflect.get(ownerObj, 'login') : undefined;
  const name = typeof repoRaw === 'object' && repoRaw !== null ? Reflect.get(repoRaw, 'name') : undefined;

  if (typeof owner !== 'string' || typeof name !== 'string')
    throw new Error('Could not resolve repository owner/name via gh repo view.');

  const closed = new Set<number>();
  const CHUNK = 50;

  for (let start = 0; start < numbers.length; start += CHUNK) {
    const slice = numbers.slice(start, start + CHUNK);

    const fields = slice
      .map(
        (n) =>
          `n${String(n)}: issueOrPullRequest(number: ${String(n)}) { ... on Issue { state } ... on PullRequest { state } }`,
      )
      .join(' ');

    const query = `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { ${fields} } }`;
    const gqlRes = invoke(['api', 'graphql', '-f', `query=${query}`, '-f', `owner=${owner}`, '-f', `name=${name}`]);

    let response: unknown;

    try {
      response = JSON.parse(gqlRes.stdout);
    } catch {
      throw new Error(`gh api graphql failed: ${gqlRes.stderr.trim() || gqlRes.stdout.trim()}`);
    }

    const errors: unknown =
      typeof response === 'object' && response !== null ? Reflect.get(response, 'errors') : undefined;

    const onlyNotFound =
      Array.isArray(errors) &&
      errors.every(
        (entry) => typeof entry === 'object' && entry !== null && Reflect.get(entry, 'type') === 'NOT_FOUND',
      );

    if (gqlRes.status !== 0 && !onlyNotFound)
      throw new Error(`gh api graphql failed: ${gqlRes.stderr.trim() || gqlRes.stdout.trim()}`);

    const data: unknown = typeof response === 'object' && response !== null ? Reflect.get(response, 'data') : undefined;
    const repo: unknown = typeof data === 'object' && data !== null ? Reflect.get(data, 'repository') : undefined;

    if (typeof repo !== 'object' || repo === null) continue;

    for (const n of slice) {
      const node: unknown = Reflect.get(repo, `n${String(n)}`);
      const state: unknown = typeof node === 'object' && node !== null ? Reflect.get(node, 'state') : undefined;

      if (state === 'CLOSED' || state === 'MERGED') closed.add(n);
    }
  }

  return closed;
}

if (import.meta.main && process.argv.includes('--copy')) copy();
else if (import.meta.main) {
  const todo = readFileSync('TODO.md', 'utf8');
  const referenced = referencedNumbers(todo);
  const closed = fetchClosedNumbers(referenced);
  const lines = staleLines(todo, closed);

  for (const line of lines) console.log(line);

  console.log(
    `${String(lines.length)} to reread, ${String(closed.size)} closed of ${String(referenced.length)} referenced pull requests and issues.`,
  );
}
