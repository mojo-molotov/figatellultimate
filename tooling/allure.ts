/**
 * The reporters shared by every vitest configuration: vitest's own, and Allure's official one, which writes every
 * family's results to `allure-results/` for `pnpm allure` to render.
 *
 * Key design decisions:
 *     - Allure's documented options only. Its tree follows the folders, the files and the `describe` blocks; a test's
 *       severity is read from the end of its title (`@allure.label.severity:critical`).
 *     - Every result carries its runner's system and Node version, which `allurerc.mjs` turns into environments.
 *     - Matchers are not reported as steps: a `waitFor` retrying an assertion every 50 ms would record each attempt,
 *       and under load slow a test past its timeout.
 */
import { join } from 'node:path';

import type { AllureVitestReporterConfig } from 'allure-vitest/reporter';

/** The `reporters` of a vitest configuration. */
export const REPORTERS: ['default', ['allure-vitest/reporter', Record<string, unknown>]] = [
  'default',
  [
    'allure-vitest/reporter',
    {
      // Absolute: a package's `test` script runs vitest from the package's folder.
      resultsDir: join(import.meta.dirname, '..', 'allure-results'),
      reportMatchers: false,
      globalLabels: { os: process.platform, node: process.versions.node.split('.')[0] ?? '' },
    } satisfies AllureVitestReporterConfig,
  ],
];
