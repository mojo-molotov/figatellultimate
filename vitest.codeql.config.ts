import { defineConfig, type ViteUserConfig } from 'vitest/config';

import { REPORTERS } from './tooling/allure.ts';
import { TEST_TIMEOUTS } from './tooling/timeouts.ts';

// CodeQL's results as tests, one per rule: run by the Security workflow only, which has them.
const config: ViteUserConfig = defineConfig({
  test: { reporters: REPORTERS, ...TEST_TIMEOUTS, include: ['tooling/__tests__/*.codeql.test.ts'] },
});

export default config;
