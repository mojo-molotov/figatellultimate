/**
 * allure-vitest's one false alarm in real browsers, silenced: it instruments every `expect` to make it a report's step,
 * and an `expect` run by a `waitFor` (polled every 50 ms) finds no test to attach to, so each poll printed
 * "no vitest context is detected" (thousands a run, burying the warnings that matter). That message alone is dropped;
 * every other error still prints. Set in the browser configuration, after `console.setup.ts`.
 *
 *     allure's false alarm ──> dropped here
 *     any other error      ──> the console guard (`console.setup.ts`), which fails the test
 *
 * Key design decision: the filter wraps whatever console each test starts with, after the guard's own wrapper, so that
 * the false alarm never reaches the guard; and the console between tests, where no guard listens.
 */
import { afterEach, beforeEach } from 'vitest';

const MISSING_CONTEXT = 'no vitest context is detected.';

/** The console's `error`, the false alarm dropped. */
function filtered(error: (...args: unknown[]) => void): (...args: unknown[]) => void {
  return (...args) => {
    if (typeof args[0] === 'string' && args[0].startsWith(MISSING_CONTEXT)) return;

    error(...args);
  };
}

console.error = filtered(console.error.bind(console));

let before: typeof console.error | undefined;

beforeEach(() => {
  before = console.error;
  console.error = filtered(before);
});

afterEach(() => {
  if (before !== undefined) console.error = before;
});
