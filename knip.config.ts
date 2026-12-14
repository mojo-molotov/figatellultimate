import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  ignore: ['tooling/boundaries/__tests__/fixtures/**'],
  // System binaries invoked by the benchmark harness (macOS footprint, hyperfine 2, Windows tasklist).
  ignoreBinaries: ['footprint', 'hyperfine', 'tasklist'],
  // The example app is checked by its own `next build` and verification, in a scheduled workflow.
  ignoreWorkspaces: ['examples/*'],
  workspaces: {
    '.': {
      // `allurerc.mjs` is read by the Allure CLI (`allure generate`); its types, `allurerc.d.mts`, are found by
      // TypeScript beside it, never imported by name.
      // The agent skills' scripts are run by hand (`node .claude/skills/<skill>/scripts/<script>.mjs`).
      entry: [
        'tooling/**/*.test.ts',
        'tooling/site-dev.ts',
        'allurerc.mjs',
        'allurerc.d.mts',
        '.claude/skills/*/scripts/*.mjs',
      ],
    },
    'packages/*': {},
    'packages/content-collections': {
      // Imported only by the Content Collections configs generated at test time, invisible to knip.
      ignoreDependencies: ['valibot', 'zod'],
    },
    'packages/cli': {
      // Imported only by the configs of the end-to-end project generated at test time, invisible to knip.
      ignoreDependencies: ['@content-collections/core', '@figatellultimate/content-collections', 'valibot'],
    },
  },
};

export default config;
