import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { defineConfig, type TestProjectConfiguration, type ViteUserConfig } from 'vitest/config';

import { REPORTERS } from './tooling/allure.ts';
import { workspaceSourceAliases } from './tooling/sources.ts';
import { TEST_TIMEOUTS } from './tooling/timeouts.ts';

/** The repository's root: every path below resolves from here, wherever vitest runs (the root, or a package). */
const ROOT = import.meta.dirname;

// One project per package, declared explicitly so that each one inherits the root
// `typecheck` settings (glob projects don't) and type-checks with its own tsconfig. A package's `test` script runs
// its own project (`--project <name>`), through Turborepo. The coverage runs them all (`vitest.coverage.config.ts`).
export const packageProjects: TestProjectConfiguration[] = readdirSync(join(ROOT, 'packages'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({
    extends: true,
    test: {
      name: entry.name,
      root: join(ROOT, 'packages', entry.name),
      typecheck: { tsconfig: './tsconfig.json' },
    },
  }));

const config: ViteUserConfig = defineConfig({
  root: ROOT,
  // Workspace packages resolve each other through their sources, by Vite only (`tooling/sources.ts`): no build
  // needed to test, and a tool loading a project from `node_modules` gets the built package, as a user's does.
  resolve: { alias: workspaceSourceAliases(ROOT) },
  test: {
    reporters: REPORTERS,
    ...TEST_TIMEOUTS,
    setupFiles: [
      join(ROOT, 'tooling', 'fast-check.setup.ts'),
      join(ROOT, 'tooling', 'async-timeout.setup.ts'),
      join(ROOT, 'tooling', 'react-act.setup.ts'),
      join(ROOT, 'tooling', 'console.setup.ts'),
    ],
    include: ['**/*.test.{ts,tsx}'],
    // `*.lab.test.ts`: the watch lab, run by `pnpm test:lab` only; `*.cli.test.ts`: the built CLI, `pnpm test:cli`;
    // `*.conformance.test.ts`: the conformance tests, `pnpm test:conformance`; `*.codeql.test.ts`: CodeQL's results.
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/fixtures/**',
      '**/*.lab.test.ts',
      '**/*.cli.test.ts',
      '**/*.conformance.test.ts',
      '**/*.codeql.test.ts',
    ],
    typecheck: {
      enabled: true,
      include: ['**/*.test-d.{ts,tsx}'],
    },
    projects: [...packageProjects, { extends: true, test: { name: 'tooling', root: join(ROOT, 'tooling') } }],
  },
});

export default config;
