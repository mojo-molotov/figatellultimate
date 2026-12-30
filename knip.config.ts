import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  ignore: ['tooling/boundaries/__tests__/fixtures/**'],
  // System binaries invoked by the benchmark harness (macOS footprint, hyperfine 2, Windows tasklist),
  // plus the published CLI executed inside the disposable project in `.github/workflows/scaffold.yml`.
  ignoreBinaries: ['footprint', 'hyperfine', 'tasklist', 'figatellultimate'],
  // The example app is checked by its own `next build` and verification, in a scheduled workflow.
  ignoreWorkspaces: ['examples/*'],
  // Its plugin turns on with husky, which we do without: git's hooks name lint-staged and commitlint.
  husky: { config: ['.husky/{commit-msg,pre-commit,pre-push}'] },
  workspaces: {
    '.': {
      // `allurerc.mjs` is read by the Allure CLI (`allure generate`).
      // The agent skills' scripts are run by hand (`node .claude/skills/<skill>/scripts/<script>.mts`).
      entry: [
        'tooling/**/*.test.ts',
        'tooling/release/{check-tarballs,local-registry,sbom,smoke-consumer,verify-published}.mts',
        'tooling/site-a11y.ts',
        'tooling/site-dev.ts',
        'tooling/site-modes.ts',
        'tooling/site-parity.ts',
        'tooling/lighthouse-run.mts',
        'allurerc.mjs',
        '.claude/skills/*/scripts/*.mts',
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
