import { defineConfig, type ViteUserConfig } from 'vitest/config';

import { TEST_TIMEOUTS } from './tooling/timeouts.ts';
import base, { packageProjects } from './vitest.config.ts';

// The coverage (`pnpm test:coverage`): every package's tests in one run, a Turborepo task of its own (`turbo.json`), the
// tooling's beside it. A configuration rather than `--project=!tooling`: with that filter, vitest reads `include` from
// each project's folder, matches nothing and reports an empty coverage without failing.
const config: ViteUserConfig = defineConfig({
  ...base,
  test: {
    ...base.test,
    ...TEST_TIMEOUTS,
    projects: packageProjects,
    // Branches included, on the pure code only. Adapters and components are covered by other families (the CLI's
    // surface, real browsers, the example's build), ports have no runtime logic. Entry points are measured: some hold a
    // whole package (`toc`, `search`), and one that only re-exports has nothing to measure (checked by
    // `tooling/__tests__/coverage-config.test.ts`).
    // A report without a threshold, so that no test is written only to raise the number.
    coverage: {
      enabled: true,
      provider: 'v8',
      include: ['packages/{core,facets,site,toc,dismiss,messages,codegen,search,scaffold}/src/**'],
      exclude: ['**/__tests__/**', '**/ports.ts'],
      // `json-summary`: read by `tooling/coverage-summary.ts` for the CI job's summary.
      reporter: ['text-summary', 'html', 'lcov', 'json-summary'],
    },
  },
});

export default config;
