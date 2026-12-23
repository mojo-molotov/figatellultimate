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
 *     - Nothing under "Waiting for the user" is done, or depends on something to come.
 *     - A task that names no pull request nor issue is never called finished.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** What a line says when the user cannot act on it yet. */
const LATER = /\b(?:later|once|after|when|until|not (?:yet )?(?:written|ready)|will be)\b/i;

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

  const finished = items(at < 0 ? todo : todo.slice(0, at)).filter((line) => {
    const named = [...line.matchAll(/#(\d+)\b/g)].map(([, number]) => Number(number));

    return !/^\d+\w*\. ✅/u.test(line) && named.length > 0 && named.every((number) => closed.has(number));
  });

  return [
    ...finished.map((line) => `${short(line)}: all it names is closed`),
    ...items(at < 0 ? '' : todo.slice(at)).flatMap((line) => {
      if (/^\d+\w*\. ✅/u.test(line)) return [`${short(line)}: done, the user need not read it`];

      return LATER.test(line) ? [`${short(line)}: not doable now, it belongs to its task`] : [];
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
