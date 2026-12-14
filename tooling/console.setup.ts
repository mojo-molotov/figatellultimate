/**
 * No error or warning in the console goes unnoticed: a test during which something writes `console.error` or
 * `console.warn` fails, with what was written. React's warnings (a missing key, an update outside `act`), happy-dom's
 * (a stylesheet it would not load) and a library's own are each a fault the test did not see, even when it passes.
 *
 *     the tests' console (vitest's)  ──┐
 *     Node's own (`node:console`)    ──┼──> recorded, still printed ──> the test fails at its end
 *       where happy-dom writes       ──┘
 *
 * Key design decisions:
 *     - Both consoles: vitest gives the tests a console of its own, while happy-dom keeps Node's, which it was handed
 *       before; Node's is reached only where there is one (not in a real browser).
 *     - A wrapper, still printing: the message shows where it was written, and the test fails at its end.
 *     - A test that expects a message says so by mocking the console itself (`vi.spyOn(console, 'error')
 *       .mockImplementation(…)`): its mock replaces the wrapper, and that level's messages, Node's console's too
 *       (happy-dom's, which a test cannot reach), are not counted for that test.
 *     - Set in the scenario and browser configurations, never by a test file.
 *
 * Invariant (`tooling/__tests__/setup.test.ts`): every configuration of components runs this setup.
 */
import { afterEach, beforeEach, expect, vi } from 'vitest';

type Level = 'error' | 'warn';

const LEVELS: readonly Level[] = ['error', 'warn'];
const written: { readonly level: Level; readonly text: string }[] = [];
// Node's own console, where there is one: happy-dom writes there.
// eslint-disable-next-line no-restricted-syntax -- this setup also runs in real browsers, which have no Node console.
const inNode = typeof process !== 'undefined' && typeof process.versions.node === 'string';
const nodeConsole: Console | undefined = inNode ? (await import('node:console')).default : undefined;
const consoles = [...new Set([console, ...(nodeConsole === undefined ? [] : [nodeConsole])])];

const originals = new Map(
  consoles.map(
    (target) =>
      // eslint-disable-next-line @typescript-eslint/unbound-method -- kept as is, to be put back as is; called on its console (`apply`).
      [target, new Map(LEVELS.map((level) => [level, target[level]]))] as const,
  ),
);

/** One argument as it reads in the console: an error's name and message, anything else as text. */
function textOf(value: unknown): string {
  if (value instanceof Error) return `${value.name}: ${value.message}`;

  return typeof value === 'string' ? value : String(value);
}

/** A message as the console prints it: its `%s`, `%d`, `%o` filled with the arguments that follow (React's warnings). */
function messageOf(values: readonly unknown[]): string {
  const [first, ...rest] = values;

  if (typeof first !== 'string') return values.map(textOf).join(' ');

  const left = [...rest];
  const filled = first.replace(/%[sdifoOc]/g, () => (left.length > 0 ? textOf(left.shift()) : ''));

  return [filled, ...left.map(textOf)].join(' ');
}

beforeEach(() => {
  written.length = 0;

  for (const [target, levels] of originals)
    for (const [level, original] of levels) {
      const wrapper = (...values: unknown[]): void => {
        // Counted unless the test mocks that level on its console: then a message it expects, wherever it is written.
        if (!vi.isMockFunction(Reflect.get(console, level))) written.push({ level, text: messageOf(values) });

        original.apply(target, values);
      };

      target[level] = wrapper;
    }
});

afterEach(() => {
  for (const [target, levels] of originals) for (const [level, original] of levels) target[level] = original;

  expect(
    written.map(({ level, text }) => `console.${level}: ${text}`),
    'the console got an error or a warning: fix its cause, or mock the console where the test expects it',
  ).toEqual([]);
});
