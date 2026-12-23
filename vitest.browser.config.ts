import { join } from 'node:path';

import { playwright } from '@vitest/browser-playwright';
import { defineConfig, type ViteUserConfig } from 'vitest/config';

import { REPORTERS } from './tooling/allure.ts';
import { BROWSER_PACKAGES } from './tooling/boundaries/browser-tests.ts';
import { TEST_TIMEOUTS } from './tooling/timeouts.ts';

/**
 * The component tests, replayed unchanged in real browsers: layout, focus and keyboard as users get them.
 * Run by `pnpm test:browser` and the weekly `Browsers` workflow; happy-dom runs the same files on every pull request.
 * The next16 kit tests import Next.js server modules that depend on Node globals. The example's browser suite
 * exercises those integrations through the built Next.js server.
 */
const config: ViteUserConfig = defineConfig({
  resolve: { conditions: ['@figatellultimate/source'] },
  test: {
    reporters: REPORTERS,
    ...TEST_TIMEOUTS,
    projects: BROWSER_PACKAGES.map((name) => ({
      resolve: { conditions: ['@figatellultimate/source'] },
      // Not `extends: true`: each project repeats what it needs of the root, its timeouts included.
      test: {
        ...TEST_TIMEOUTS,
        setupFiles: [
          join(import.meta.dirname, 'tooling', 'async-timeout.setup.ts'),
          join(import.meta.dirname, 'tooling', 'react-act.setup.ts'),
          join(import.meta.dirname, 'tooling', 'console.setup.ts'),
          join(import.meta.dirname, 'tooling', 'allure-browser.setup.ts'),
        ],
        name: `${name} (browser)`,
        root: `packages/${name}`,
        include: ['src/**/__tests__/**/*.test.tsx'],
        browser: {
          enabled: true,
          headless: true,
          // A desktop window: below 48rem, the navbar's stylesheet hides its list behind the menu toggle.
          viewport: { width: 1280, height: 800 },
          provider: playwright(),
          instances: [{ browser: 'chromium' }, { browser: 'firefox' }, { browser: 'webkit' }],
        },
      },
    })),
  },
});

export default config;
