/**
 * What a component's test may not import, since the same file runs in happy-dom and in three real browsers: a module of
 * Node, `react-dom/server` included. Imported at the top, it stops every test of the file there, while the pull
 * request, which runs happy-dom alone, stays green.
 *
 * Key design decisions:
 *     - Refused by lint, on every pull request. Rejected: relying on the browsers' run, weekly, or on the reminder to
 *       start it before pushing, which did not prevent the fault.
 *     - A dynamic `import()` passes: a test skipped in browsers never reaches it.
 *
 * Invariant, checked by `browser-tests.test.ts`: only the imports that a browser would load are refused.
 */
import type { Linter } from 'eslint';

/** The packages whose component tests real browsers replay (`vitest.browser.config.ts`). */
export const BROWSER_PACKAGES = ['visual-effects', 'facets', 'search', 'ui'] as const;

const MESSAGE =
  'Real browsers run this file too, and cannot load this module: import it in the test that needs it, skipped there (`it.skipIf(inBrowser)`, `await import(…)`).';

/**
 * The rule on the imports of the tests that browsers replay.
 *
 * @param files - The globs of those tests.
 * @returns A flat config object: ESLint's `no-restricted-imports` with the modules of Node.
 *
 * @example
 * browserTests(['packages/ui/src/**\/__tests__/**\/*.test.tsx']);
 */
export function browserTests(files: readonly string[]): Linter.Config {
  return {
    name: 'figatellultimate/browser-tests',
    files: [...files],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['react-dom/server', 'react-dom/server.node'].map((name) => ({ name, message: MESSAGE })),
          patterns: [{ group: ['node:*'], message: MESSAGE }],
        },
      ],
    },
  };
}
