/**
 * Dispatches generation of each custom report family's dedicated interactive dashboard (`<family>/index.html`).
 *
 * Key design decision: a dashboard without a report (never published, or reset) has a page all the same, written when
 * the site is assembled (`missingDashboard`), since the other dashboards' menu leads to it. Rejected: a `404.html` for
 * the whole site, which could not say which workflow to run, and leaving the entry out of the menu, which every
 * dashboard draws when it is rendered, whatever is published later.
 *
 * Invariants, checked by the test each one names:
 *     - Every dashboard of the menu has a page in the assembled site: `reports-publish.test.ts`.
 *     - The workflow named for a dashboard is the one that publishes it: `reports-index.test.ts`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { benchmarkHistory, benchmarkSnapshot } from './benchmark-history.ts';
import { renderBenchmarksDashboard } from './benchmarks.ts';
import { renderExampleDashboard } from './example.ts';
import { renderGitflowDashboard } from './gitflow.ts';
import { renderGraphsDashboard } from './graphs.ts';
import { renderDashboardPage, type DashboardRun } from './kit.ts';
import { renderLighthouseDashboard } from './lighthouse.ts';
import { renderLoadDashboard } from './load.ts';
import { packageHistory } from './package-history.ts';
import { renderPackagesDashboard } from './packages.ts';
import { renderRoadmapDashboard } from './roadmap.ts';
import { renderScaffoldingDashboard } from './scaffolding.ts';

export interface BuildDashboardInput extends DashboardRun {
  readonly family: string;
  readonly markdown: string;
  readonly assetsDir?: string | undefined;
  readonly history?: readonly { readonly name: string; readonly markdown: string }[] | undefined;
}

function readJsonFile(path: string): unknown {
  if (!existsSync(path)) return undefined;

  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
}

/** Adds this run's figures to the archive of the previous publication, before its heavy assets are replaced. */
export function nextBenchmarkHistory(previous: string, assets: string, run: string, published: string) {
  return benchmarkHistory(
    readJsonFile(join(previous, 'benchmark-history.json')),
    benchmarkSnapshot(readJsonFile(join(assets, 'benchmark.json')), run, published),
  );
}

/**
 * The packages' weights over time, this run's added to those already published.
 *
 * @param previous - The folder of the published dashboard's data.
 * @param assets - The folder of this run's data.
 * @param run - The run's id.
 * @param published - When it is published.
 * @returns The history; empty without the run's report.
 *
 * @example
 * nextPackageHistory('previous/files', 'files', '42', '2026-12-23T10:00:00Z');
 */
export function nextPackageHistory(previous: string, assets: string, run: string, published: string) {
  const data = readJsonFile(join(assets, 'packages.json'));

  if (data === undefined) return [];

  return packageHistory(readJsonFile(join(previous, 'package-history.json')), data, run, published);
}

function readTextFile(path: string): string | undefined {
  if (!existsSync(path)) return undefined;

  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

/** The workflow publishing each dashboard: its file under `.github/workflows/` and its name on GitHub. */
export const DASHBOARD_WORKFLOWS = {
  'arch-graphs': { file: 'graphs.yml', name: 'Graphs' },
  benchmarks: { file: 'benchmarks.yml', name: 'Benchmarks' },
  example: { file: 'example.yml', name: 'Example app' },
  gitflow: { file: 'gitflow.yml', name: 'Gitflow' },
  lighthouse: { file: 'lighthouse.yml', name: 'Lighthouse' },
  load: { file: 'load.yml', name: 'Load test' },
  packages: { file: 'packages.yml', name: 'Packages' },
  roadmap: { file: 'roadmap.yml', name: 'Roadmap' },
  scaffolding: { file: 'scaffold.yml', name: 'Scaffolding' },
} as const;

/** The dashboards a tool draws itself, published as they are, with the workflow publishing each. */
export const TOOL_DASHBOARDS = {
  ocarina: { file: 'example.yml', name: 'Example app' },
} as const;

/** The families whose report is a dashboard, ours or a tool's; every other one publishes an Allure report. */
export const DASHBOARD_FAMILIES: ReadonlySet<string> = new Set([
  ...Object.keys(DASHBOARD_WORKFLOWS),
  ...Object.keys(TOOL_DASHBOARDS),
]);

/**
 * The page of a dashboard that has no report yet: what to run to get one, in the look and with the menu of the others.
 *
 * @param family - The dashboard's family.
 * @param workflow - The workflow publishing it (`DASHBOARD_WORKFLOWS`): its file and its name.
 * @returns Complete HTML document string.
 *
 * @example
 * missingDashboard('benchmarks', DASHBOARD_WORKFLOWS.benchmarks);
 */
export function missingDashboard(
  family: string,
  { file, name }: { readonly file: string; readonly name: string },
): string {
  return renderDashboardPage({
    family,
    title: name,
    subtitle: 'No report published.',
    tabs: [],
    kpis: [],
    data: {},
    clientFns: [],
    notice: {
      heading: 'Nothing has been generated yet',
      text: `Run the ${name} workflow on the dev branch: its report takes the place of this page once it is published.`,
      action: {
        label: `Open the ${name} workflow`,
        href: `https://github.com/mojo-molotov/figatellultimate/actions/workflows/${file}`,
      },
      command: `gh workflow run ${file} --ref dev`,
    },
  });
}

/**
 * Generates the dedicated interactive dashboard HTML for supported custom report families.
 *
 * @param input - Family identifier, Markdown report content, optional `files/` dir, run number, back root, and runs.
 * @returns Complete HTML document string, or `undefined` when the family has no dedicated dashboard or lacks data.
 */
export function buildFamilyDashboard(input: BuildDashboardInput): string | undefined {
  const opts: DashboardRun = {
    run: input.run,
    backRoot: input.backRoot,
    previousRuns: input.previousRuns,
    latestRun: input.latestRun,
    published: input.published,
  };

  switch (input.family) {
    case 'benchmarks': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'benchmark.json'));

      const history =
        input.assetsDir === undefined
          ? []
          : benchmarkHistory(readJsonFile(join(input.assetsDir, 'benchmark-history.json')), undefined);

      return data === undefined ? undefined : renderBenchmarksDashboard(data, { ...opts, history });
    }

    case 'load': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'load-test.json'));

      return data === undefined ? undefined : renderLoadDashboard(data, opts);
    }

    case 'arch-graphs': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'graphs.json'));

      const history =
        input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'graph-history.json'));

      const archMd = input.assetsDir === undefined ? undefined : readTextFile(join(input.assetsDir, 'architecture.md'));

      return data === undefined ? undefined : renderGraphsDashboard(data, { ...opts, history, architectureMd: archMd });
    }

    case 'packages': {
      const [data, history] = ['packages.json', 'package-history.json'].map((file) =>
        input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, file)),
      );

      return renderPackagesDashboard(data, history, opts);
    }

    case 'lighthouse':
      return renderLighthouseDashboard(input.markdown, { ...opts, history: input.history });

    case 'example':
      return renderExampleDashboard(input.markdown, opts);

    case 'gitflow':
      return renderGitflowDashboard(
        input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'gitflow.json')),
        opts,
      );

    case 'roadmap':
      return renderRoadmapDashboard(input.markdown, opts);

    case 'scaffolding':
      return renderScaffoldingDashboard(input.markdown, opts);

    default:
      return undefined;
  }
}
