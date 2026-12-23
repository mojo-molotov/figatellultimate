/**
 * Finds the lines of `TODO.md` that say something no longer true: what the user is told to do and cannot do yet, and a
 * task still open whose pull requests and issues are all closed.
 *
 *     node .claude/skills/session-handoff/scripts/todo.mts   (from the checkout that holds TODO.md)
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
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** What a line says when the user cannot act on it yet. */
const LATER = /\b(?:later|once|after|when|until|not (?:yet )?(?:written|ready)|will be)\b/i;

/** A try, answered in the conversation: its line would outlive the answer. */
const TRY = /^(?:\d+\w*\. )?(?:⬜ )?(?:try|test|check)\b/iu;

/** How a step begins for someone away: theirs to do at once on their return, so it is no later step. */
const BACK = /\bwhen you are back: /i;

/** The longest command given to type: beyond it, a terminal wraps or scrolls it, and it is copied in part. */
const TYPED = 60;

const WAITING = '**Waiting for the user**';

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

if (import.meta.main) {
  const closed = new Set(
    ['pr', 'issue'].flatMap((kind) =>
      execFileSync(
        'gh',
        [kind, 'list', '--state', 'closed', '--limit', '3000', '--json', 'number', '-q', '.[].number'],
        { encoding: 'utf8' },
      )
        .split('\n')
        .filter((line) => line !== '')
        .map(Number),
    ),
  );

  const lines = staleLines(readFileSync('TODO.md', 'utf8'), closed);

  for (const line of lines) console.log(line);

  console.log(`${String(lines.length)} to reread, ${String(closed.size)} closed pull requests and issues known.`);
}
