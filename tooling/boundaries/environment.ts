/**
 * No environment detection: code never asks whether it runs on a server, in a browser or in a test. One rule set,
 * shared by the workspace's configuration (`eslint.ts`) and the example app's (`examples/next/eslint.config.ts`).
 *
 * Key design decisions:
 *     - A component reading the browser goes through `useSyncExternalStore`, whose server snapshot is explicit: the
 *       server and the hydration render the same thing, then the browser's value follows. A `typeof window` read while
 *       rendering gives two different trees, and a mismatch. Effects and event handlers only run in a browser: they
 *       need no guard.
 *     - Guards on APIs every supported browser has (`matchMedia`, `ResizeObserver`, `IntersectionObserver`) are refused
 *       too: they only ever served an incomplete test environment, which is the test's to complete.
 *     - An API that some supported browsers lack (`requestIdleCallback`, `navigator.share`) may still be tested for:
 *       that is a feature of the browser, not a guess about where the code runs.
 *     - Syntax selectors, not a rule of our own: every form refused is a shape of the code, with no type to read.
 *
 * Invariants, checked by `__tests__/environment.test.ts`:
 *     - Every form of detection is reported, and neither a feature test nor an ordinary `typeof` is.
 *
 * Limitation: a "mounted" state set in an effect is the same workaround in another shape; `react-hooks`'
 * `set-state-in-effect` reports it in the packages.
 */
import type { Linter } from 'eslint';

/** Globals whose presence tells a server, a browser or a test environment apart. */
const ENVIRONMENT =
  '/^(window|document|navigator|self|globalThis|process|localStorage|sessionStorage|matchMedia|(Resize|Intersection|Mutation)Observer)$/';

/** The objects that carry the browser's globals. */
const HOST = '/^(window|globalThis|self)$/';

const MESSAGE =
  'No environment detection: read the browser through useSyncExternalStore (with its server snapshot), an effect or an event handler.';

const SELECTORS: readonly string[] = [
  // typeof window, typeof ResizeObserver
  `UnaryExpression[operator="typeof"][argument.type="Identifier"][argument.name=${ENVIRONMENT}]`,
  // typeof window.matchMedia
  `UnaryExpression[operator="typeof"][argument.type="MemberExpression"][argument.object.name=${HOST}]`,
  // 'window' in globalThis
  `BinaryExpression[operator="in"][left.value=${ENVIRONMENT}]`,
  // window === undefined
  `BinaryExpression[operator=/^[!=]==?$/][left.name=${HOST}]`,
  // globalThis.window, globalThis.document
  `MemberExpression[object.name="globalThis"][property.name=${ENVIRONMENT}]`,
  // window?.location
  `MemberExpression[optional=true][object.name=${HOST}]`,
];

/**
 * The no-environment-detection configuration for the given files.
 *
 * @param files - The globs it applies to.
 * @returns A flat config object: ESLint's `no-restricted-syntax` with the refused forms.
 *
 * @example
 * export default [environment(['**\/*.{ts,tsx}'])];
 */
export function environment(files: readonly string[]): Linter.Config {
  return {
    name: 'figatellultimate/no-environment-detection',
    files: [...files],
    rules: {
      'no-restricted-syntax': ['error', ...SELECTORS.map((selector) => ({ selector, message: MESSAGE }))],
    },
  };
}
