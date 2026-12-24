/**
 * What a component's test may not import, since the same file runs in happy-dom and in three real browsers: a module of
 * Node, `react-dom/server` included. Imported at the top, it stops every test of the file there, while the pull
 * request, which runs happy-dom alone, stays green.
 *
 * Key design decisions:
 *     - Refused by lint, on every pull request. Rejected: relying on the browsers' run, weekly, or on the reminder to
 *       start it before pushing, which did not prevent the fault.
 *     - A dynamic `import()` passes: a test skipped in browsers never reaches it. So does a type, which is erased.
 *     - The helpers of these tests are read too: a module of Node there stops each test that imports them.
 *
 * Invariant, checked by `browser-tests.test.ts`: only the imports that a browser would load are refused.
 */
import type { Linter } from 'eslint';
import { plugin } from 'typescript-eslint';

import { NODE_BUILTINS } from './roles.ts';

/** The packages whose component tests real browsers replay (`vitest.browser.config.ts`). */
export const BROWSER_PACKAGES = ['visual-effects', 'facets', 'search', 'ui'] as const;

const MESSAGE =
  'Real browsers run this file too, and cannot load this module: import it in the test that needs it, skipped there (`it.skipIf(inBrowser)`, `await import(…)`).';

/**
 * The rule on the imports of the tests that browsers replay.
 *
 * @param packages - The folders of the packages, from the root.
 * @returns A flat config object: `no-restricted-imports` with the modules of Node.
 *
 * @example
 * browserTests(['packages/ui']);
 */
export function browserTests(packages: readonly string[]): Linter.Config {
  return {
    name: 'figatellultimate/browser-tests',
    plugins: { '@typescript-eslint': plugin },
    files: packages.map((folder) => `${folder}/src/**/__tests__/**/*.{ts,tsx}`),
    // Run by Node alone, or never run.
    ignores: ['**/*.test.ts', '**/*.test-d.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [...NODE_BUILTINS, 'react-dom/server', 'react-dom/server.node'].map((name) => ({
            name,
            message: MESSAGE,
            allowTypeImports: true,
          })),
        },
      ],
    },
  };
}
