// Allure Report 3 configuration, read by `allure generate` (`pnpm allure`, and CI's reports-publish action).
// A plain object, not `defineConfig` from "allure": the CLI loads this file, which then imports nothing but Node's
// own modules.
//
// - `historyPath`: one JSONL file appended on every generation; CI keeps one per test family on its
//   `reports/<family>` branch (`.github/actions/reports-publish`), so trends span builds without mixing families.
// - `historyLimit`: the last 3 runs only, enough for a trend while keeping GitHub Pages reports light. Each run adds
//   ~20–30 MB of uncompressed history across environments; stored compressed (about 1–3 MB a run).
// - `environments`: one per system and Node version of the CI and macOS matrices, matched by the `os` and `node` labels
//   every result carries (`tooling/allure.ts`).
// - `variables`: the run the report comes from (commit, branch, trigger, its page), from GitHub Actions' variables.
// - `charts`: giving them replaces Allure's defaults, so they are all listed.
// - `categories`: failures sorted by kind, the way they are read.

import { env } from 'node:process';

// Allure offers every configured environment in the menu, even without results. The publisher sets FAMILY.
// Local runs can come from either matrix.
const ci = { linux: 'Linux', win32: 'Windows' };
const macos = { darwin: 'macOS' };
const OS = env.FAMILY === 'ci' ? ci : env.FAMILY === 'macos' ? macos : { ...ci, ...macos };
const NODES = ['24', '26'];

const has = (labels, name, value) => labels.some((label) => label.name === name && label.value === value);

const environments = Object.fromEntries(
  Object.entries(OS).flatMap(([id, os]) =>
    NODES.map((node) => [
      `${id}-node-${node}`,
      { name: `${os} · Node ${node}`, matcher: ({ labels }) => has(labels, 'os', id) && has(labels, 'node', node) },
    ]),
  ),
);

const run =
  env.GITHUB_RUN_ID === undefined
    ? { Run: 'local' }
    : {
        Commit: (env.GITHUB_SHA ?? '').slice(0, 7),
        Branch: env.GITHUB_REF_NAME ?? '',
        Trigger: env.GITHUB_EVENT_NAME ?? '',
        Workflow: env.GITHUB_WORKFLOW ?? '',
        Run: `${env.GITHUB_SERVER_URL ?? ''}/${env.GITHUB_REPOSITORY ?? ''}/actions/runs/${env.GITHUB_RUN_ID}`,
      };

const noHistory = env.ALLURE_NO_HISTORY === '1';

export default {
  name: 'figatellultimate',
  output: 'allure-report',
  ...(noHistory ? {} : { historyPath: './history.jsonl' }),
  historyLimit: 3,
  environments,
  variables: run,
  plugins: {
    awesome: {
      options: {
        reportName: 'figatellultimate',
        charts: [
          { type: 'currentStatus', title: 'Current status' },
          { type: 'statusDynamics', title: 'Status dynamics' },
          {
            type: 'testResultSeverities',
            title: 'Test results by severities',
            levels: ['blocker', 'critical', 'normal', 'minor', 'trivial'],
            statuses: ['passed', 'failed', 'broken', 'skipped', 'unknown'],
            includeUnset: true,
          },
          { type: 'statusTransitions', title: 'Status transitions' },
          { type: 'testBaseGrowthDynamics', title: 'Test base growth dynamics' },
          { type: 'coverageDiff', title: 'Coverage diff map' },
          { type: 'successRateDistribution', title: 'Success rate distribution' },
          { type: 'problemsDistribution', by: 'environment', title: 'Problems distribution by environment' },
          { type: 'durations', title: 'Durations histogram', groupBy: 'none' },
          { type: 'durationDynamics', title: 'Durations dynamics' },
          { type: 'statusAgePyramid', title: 'Status age pyramid' },
        ],
      },
    },
  },
  categories: {
    rules: [
      { name: 'Test defects', matchers: { statuses: ['broken'] } },
      { name: 'Type errors', matchers: { statuses: ['failed'], message: /TypeCheckError|Type '/ } },
      { name: 'Assertion errors', matchers: { statuses: ['failed'], message: /AssertionError|expected/ } },
      { name: 'Skipped', matchers: { statuses: ['skipped'] } },
    ],
  },
};
