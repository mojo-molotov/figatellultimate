/**
 * The ESLint configuration, built from the package roles: typescript-eslint `strictTypeChecked`, the role boundaries,
 * no cycles, no extraneous dependencies, no type assertions (`as const` aside), no DOM queries in React code (refs
 * instead), no environment detection (`environment.ts`), no module of Node in a test that browsers replay
 * (`browser-tests.ts`), no caller's handler replacing the component's own (`own-handlers.ts`), no console output in
 * library packages (`no-console`), no whole-range coverage ignore. Run with `--max-warnings 0`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import js from '@eslint/js';
import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import reactHooks from 'eslint-plugin-react-hooks';
import { configs as tsConfigs } from 'typescript-eslint';

import { airy } from './airy.ts';
import { BROWSER_PACKAGES, browserTests } from './browser-tests.ts';
import { environment } from './environment.ts';
import { fragments } from './fragments.ts';
import { ownHandlers } from './own-handlers.ts';
import { discoverPackages, forbiddenPackagesFor, NODE_BUILTINS, UNIVERSAL_ROLES } from './roles.ts';

/**
 * Comments that exclude a whole range or file from coverage. `v8 ignore next` stays allowed.
 * Matched by `no-warning-comments`, which only looks at the start of a comment.
 */
const COVERAGE_RANGE_IGNORES: string[] = [
  'v8 ignore start',
  'v8 ignore file',
  'c8 ignore start',
  'c8 ignore file',
  'istanbul ignore file',
];

/** Files of a package that are not shipped (tests and their scenarios, config files): they may use root devDependencies. */
const NON_SHIPPED_FILES: string[] = ['**/__tests__/**/*.{ts,tsx}', '*.config.ts'];

function readManifest(root: string, dir: string): Readonly<Record<string, unknown>> {
  const parsed: unknown = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8'));

  return typeof parsed === 'object' && parsed !== null ? Object.fromEntries(Object.entries(parsed)) : {};
}

/**
 * Dependency declaration rules: shipped package code may only import its own package's dependencies (plus any private
 * internal workspace package it declares in `devDependencies` to inline at build time); tests and config files may
 * also use the root devDependencies.
 */
function dependencyConfigs(root: string): Linter.Config[] {
  const packages = discoverPackages(root);
  const manifests = new Map(packages.map((pkg) => [pkg.name, readManifest(root, pkg.dir)]));

  const privatePackages = new Set(
    packages.filter((pkg) => manifests.get(pkg.name)?.['private'] === true).map((pkg) => pkg.name),
  );

  return packages.flatMap((pkg) => {
    const devDeps = manifests.get(pkg.name)?.['devDependencies'];

    const bundledPrivate =
      typeof devDeps === 'object' && devDeps !== null
        ? Object.keys(devDeps).filter((name) => privatePackages.has(name))
        : [];

    return [
      {
        name: `figatellultimate/dependencies/${pkg.name}`,
        files: [`${pkg.dir}/**/*.{ts,tsx}`],
        rules: {
          'import-x/no-extraneous-dependencies': [
            'error',
            {
              devDependencies: false,
              optionalDependencies: false,
              packageDir: [join(root, pkg.dir)],
              ...(bundledPrivate.length > 0 ? { whitelist: bundledPrivate } : {}),
            },
          ],
        },
      },
      {
        name: `figatellultimate/dependencies/${pkg.name}/non-shipped`,
        files: NON_SHIPPED_FILES.map((glob) => `${pkg.dir}/${glob}`),
        rules: {
          'import-x/no-extraneous-dependencies': [
            'error',
            { devDependencies: true, packageDir: [join(root, pkg.dir), root] },
          ],
        },
      },
    ];
  });
}

/** Per-package boundary rules, derived from each package's declared role. */
function boundaryConfigs(root: string): Linter.Config[] {
  const packages = discoverPackages(root);

  return packages.map((pkg) => {
    const forbidden = forbiddenPackagesFor(pkg, packages);
    const universal = UNIVERSAL_ROLES.includes(pkg.role);

    const patterns = forbidden.map((other) => ({
      group: [other.name, `${other.name}/*`],
      message: `A "${pkg.role}" package must not import "${other.name}" (role "${other.role}"). See tooling/boundaries/roles.ts.`,
    }));

    const paths = universal
      ? NODE_BUILTINS.map((name) => ({
          name,
          message: `A "${pkg.role}" package must run anywhere: no Node builtins (use a port).`,
        }))
      : [];

    const config: Linter.Config = {
      name: `figatellultimate/boundaries/${pkg.name}`,
      files: [`${pkg.dir}/**/*.{ts,tsx}`],
      // Package boundaries protect shipped code; tests may wire several adapters together (integration tests).
      ignores: [`${pkg.dir}/**/__tests__/**`],
      rules: {
        'no-restricted-imports': ['error', { paths, patterns }],
      },
    };

    if (universal) {
      config.rules = {
        ...config.rules,
        'no-restricted-globals': [
          'error',
          { name: 'process', message: 'Universal packages must not read `process`: inject the environment.' },
        ],
        'no-restricted-properties': [
          'error',
          {
            object: 'globalThis',
            property: 'process',
            message: 'Universal packages must not read `globalThis.process`: inject the environment.',
          },
        ],
      };
    }

    return config;
  });
}

/**
 * The whole ESLint configuration of the workspace rooted at `root` (also used by the boundary fixture tests).
 *
 * @param root - The workspace root.
 * @param ignores - Extra ignored globs.
 * @returns The flat config: recommended, typed and boundary rules.
 */
export function createEslintConfig(root: string, ignores: readonly string[] = []): Linter.Config[] {
  return defineConfig(
    globalIgnores(['**/dist/**', '**/coverage/**', ...ignores]),
    js.configs.recommended,
    tsConfigs.strictTypeChecked,
    {
      languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: root } },
    },
    importX.flatConfigs.recommended,
    importX.flatConfigs.typescript,
    {
      name: 'figatellultimate/base',
      settings: {
        'import-x/resolver-next': [
          // Workspace packages resolve each other through their sources (`@figatellultimate/source` export condition).
          createTypeScriptImportResolver({
            conditionNames: ['@figatellultimate/source', 'types', 'import', 'node', 'require', 'default'],
          }),
        ],
      },
      rules: {
        '@typescript-eslint/consistent-type-imports': 'error',
        // No type assertions: narrow with guards, never tell the checker what it cannot prove. `as const` stays.
        '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
        'import-x/no-cycle': 'error',
        'import-x/no-extraneous-dependencies': ['error', { packageDir: [root] }],
        'no-warning-comments': ['error', { terms: COVERAGE_RANGE_IGNORES, location: 'start' }],
      },
    },
    airy(['**/*.{ts,tsx}']),
    fragments(['**/*.tsx']),
    environment(['**/*.{ts,tsx}']),
    browserTests(BROWSER_PACKAGES.map((name) => `packages/${name}`)),
    ownHandlers(['packages/*/src/**/*.tsx']),
    {
      // React's rules of hooks and compiler-backed checks, wherever React code lives.
      name: 'figatellultimate/react-hooks',
      files: [
        '**/*.tsx',
        'packages/facets/src/react/**/*.ts',
        'packages/search/src/react/**/*.ts',
        'packages/ui/**/*.ts',
        'packages/dismiss/**/*.ts',
        'packages/visual-effects/**/*.ts',
        'packages/next16/**/*.ts',
        'packages/use-intl/**/*.ts',
      ],
      extends: [reactHooks.configs.flat['recommended-latest']],
    },
    {
      // React code reaches its own elements through refs, never by querying the DOM; tests may query what they render.
      name: 'figatellultimate/react-no-dom-queries',
      files: [
        'packages/ui/src/**/*.{ts,tsx}',
        'packages/facets/src/react/**/*.{ts,tsx}',
        'packages/search/src/react/**/*.{ts,tsx}',
        'packages/next16/src/**/*.{ts,tsx}',
      ],
      ignores: ['**/__tests__/**'],
      rules: {
        'no-restricted-properties': [
          'error',
          ...['querySelector', 'querySelectorAll', 'closest'].map((property) => ({
            property,
            message: 'Use a ref to the element instead of querying the DOM.',
          })),
        ],
      },
    },
    {
      // Library packages are silent: diagnostics are returned values, and only the CLIs print to stdout/stderr.
      name: 'figatellultimate/silent-libraries',
      files: ['packages/*/src/**/*.{ts,tsx}'],
      ignores: ['packages/cli/**', 'packages/create-figatellultimate/**', '**/__tests__/**'],
      rules: {
        'no-console': 'error',
      },
    },
    dependencyConfigs(root),
    boundaryConfigs(root),
    {
      // Run by hand or in CI, on the output of `gh`, npm, V8 or Lighthouse: its shape is declared where it is parsed.
      name: 'figatellultimate/skill-and-release-scripts',
      files: ['.claude/skills/*/scripts/*.mts', 'tooling/release/{check-tarballs,smoke-consumer}.mts'],
      rules: {
        '@typescript-eslint/no-unsafe-assignment': 'off',
        '@typescript-eslint/no-unsafe-return': 'off',
      },
    },
    {
      name: 'figatellultimate/plain-js',
      files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
      extends: [tsConfigs.disableTypeChecked],
    },
  );
}
