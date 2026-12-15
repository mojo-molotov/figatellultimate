import { defineConfig, type ViteUserConfig } from 'vitest/config';

import { REPORTERS } from './tooling/allure.ts';
import { TEST_TIMEOUTS } from './tooling/timeouts.ts';

// Conformance: the example's feed and sitemap, read by a feed reader, validators and a crawler in containers
// (`tooling/conformance`), run by `pnpm test:conformance` and a scheduled CI job. Docker must be running.
const config: ViteUserConfig = defineConfig({
  test: {
    reporters: REPORTERS,
    ...TEST_TIMEOUTS,
    include: ['tooling/conformance/__tests__/*.conformance.test.ts'],
  },
});

export default config;
