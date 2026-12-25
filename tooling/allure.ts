/**
 * The reporters shared by every vitest configuration: vitest's own, and Allure's official one, enabled in CI or when
 * `ALLURE=1` is set (and explicitly disabled whenever `ALLURE=0`) so normal local test runs and coverage-only jobs
 * do not accumulate megabytes in `allure-results/`.
 *
 * Key design decisions:
 *     - Allure's documented options only. Its tree follows the folders, the files and the `describe` blocks; a test's
 *       severity is read from the end of its title (`@allure.label.severity:critical`).
 *     - Local runs omit the Allure reporter unless `CI` or `ALLURE=1` is set, preventing unbounded local disk bloat
 *       while keeping CI reports and explicit `ALLURE=1 pnpm test` / `pnpm allure` runs complete.
 *     - Every result carries its runner's system and Node version, which `allurerc.mjs` turns into environments.
 *     - The reporter adds a package area just before writing each result, after Allure reads the title's own tags.
 *       A title can add a behavior across areas, such as accessibility. Test selection and history IDs stay intact.
 *     - Type tests get a separate tag because Vitest includes them even in runs filtered by test name.
 *     - Matchers are not reported as steps: a `waitFor` retrying an assertion every 50 ms would record each attempt,
 *       and under load slow a test past its timeout.
 *
 * Invariants, checked by `workspace.test.ts`:
 *     - Every package has the same area in a package run and a workspace run.
 *     - Tags are additive and unique, with the original severity and runner labels preserved.
 *     - Allure reporter is omitted locally when neither `CI` nor `ALLURE=1` is set, enabled when either is set, and
 *       forced off whenever `ALLURE=0` (even in CI).
 */
import { join } from 'node:path';

import type { AllureVitestReporterConfig } from 'allure-vitest/reporter';

/** Default area of each package. Cross-cutting behaviors belong on the test that exercises them. */
const AREAS = new Map([
  ['cli', 'build'],
  ['codegen', 'build'],
  ['content-collections', 'content'],
  ['core', 'content'],
  ['create-figatellultimate', 'scaffold'],
  ['dismiss', 'ui'],
  ['facets', 'navigation'],
  ['fs-node', 'build'],
  ['messages', 'i18n'],
  ['next16', 'ui'],
  ['pagefind', 'search'],
  ['scaffold', 'scaffold'],
  ['search', 'search'],
  ['site', 'site'],
  ['themes', 'ui'],
  ['toc', 'navigation'],
  ['ui', 'ui'],
  ['use-intl', 'i18n'],
  ['visual-effects', 'ui'],
]);

/**
 * Adds the area and, for a type test, the type tag to an Allure result.
 *
 * @param result - The reporter's title path and labels, including any tags from the test title.
 * @returns Nothing. The reporter writes the enriched labels along with the result.
 */
export function addTestTags(result: {
  readonly titlePath?: readonly string[] | undefined;
  readonly labels: { name: string; value: string }[];
}): void {
  const { titlePath = [], labels } = result;
  // Allure starts with the npm project, then the path relative to it. Coverage runs from the workspace root.
  const [project = '', folder, workspacePackage] = titlePath;
  const name = folder === 'packages' ? workspacePackage : project.replace(/^@figatellultimate\//, '');

  const add = (value: string): void => {
    if (!labels.some((label) => label.name === 'tag' && label.value === value)) labels.push({ name: 'tag', value });
  };

  add(AREAS.get(name ?? '') ?? 'tooling');

  const file = titlePath.find((part) => /\.test(?:-d)?\.tsx?$/.test(part));

  if (file?.includes('.test-d.')) add('types');
}

/** Type of the Vitest `reporters` list returned by `reportersFor`. */
export type VitestReporters = ['default'] | ['default', ['allure-vitest/reporter', Record<string, unknown>]];

const isCiEnabled = (value: string | undefined): boolean =>
  value !== undefined && value !== '' && value !== '0' && value.toLowerCase() !== 'false';

/**
 * Selects Vitest reporters for the given environment: `'default'` alone locally or whenever `ALLURE=0`, adding
 * `'allure-vitest/reporter'` in CI or when `ALLURE=1` is explicitly set.
 *
 * @param env - Environment variables to inspect (defaults to `process.env`).
 * @returns The `reporters` array for a Vitest configuration.
 *
 * @example
 * reportersFor({ CI: 'true' });
 */
export function reportersFor(env: Readonly<Record<string, string | undefined>> = process.env): VitestReporters {
  if (env['ALLURE'] === '0') return ['default'];

  const enableAllure = isCiEnabled(env['CI']) || env['ALLURE'] === '1';

  if (!enableAllure) return ['default'];

  return [
    'default',
    [
      'allure-vitest/reporter',
      {
        // Absolute: a package's `test` script runs vitest from the package's folder.
        resultsDir: join(import.meta.dirname, '..', 'allure-results'),
        reportMatchers: false,
        globalLabels: { os: process.platform, node: process.versions.node.split('.')[0] ?? '' },
        listeners: [{ beforeTestResultWrite: addTestTags }],
      } satisfies AllureVitestReporterConfig,
    ],
  ];
}

/** The `reporters` of a vitest configuration. */
export const REPORTERS: VitestReporters = reportersFor();
