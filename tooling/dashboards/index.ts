/**
 * Dispatches generation of each custom report family's dedicated interactive dashboard (`<family>/index.html`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { benchmarkHistory, benchmarkSnapshot } from './benchmark-history.ts';
import { renderBenchmarksDashboard } from './benchmarks.ts';
import { renderExampleDashboard } from './example.ts';
import { renderGraphsDashboard } from './graphs.ts';
import { f, str, type PreviousRunLink } from './kit.ts';
import { renderLighthouseDashboard } from './lighthouse.ts';
import { renderLoadDashboard } from './load.ts';
import { renderRoadmapDashboard } from './roadmap.ts';
import { renderScaffoldingDashboard } from './scaffolding.ts';

export interface BuildDashboardInput {
  readonly family: string;
  readonly markdown: string;
  readonly assetsDir?: string | undefined;
  readonly run?: string | undefined;
  readonly backRoot?: string | undefined;
  readonly previousRuns?: readonly PreviousRunLink[] | undefined;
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

/** Seed the first archive from the previous publication before replacing the heavy assets. */
export function nextBenchmarkHistory(previous: string, assets: string, run: string, published: string) {
  let recorded = readJsonFile(join(previous, 'benchmark-history.json'));

  if (recorded === undefined) {
    const meta = readJsonFile(join(previous, '..', '..', '_history', 'benchmarks.json'));
    const last = str(f(f(meta, 'run'), 'number'));

    if (last !== '')
      recorded = [benchmarkSnapshot(readJsonFile(join(previous, 'benchmark.json')), last, str(f(meta, 'published')))];
  }

  return benchmarkHistory(recorded, benchmarkSnapshot(readJsonFile(join(assets, 'benchmark.json')), run, published));
}

function readTextFile(path: string): string | undefined {
  if (!existsSync(path)) return undefined;

  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

/** The families whose report is a dashboard of ours; every other one publishes an Allure report. */
export const DASHBOARD_FAMILIES: ReadonlySet<string> = new Set([
  'benchmarks',
  'example',
  'graphs',
  'lighthouse',
  'load',
  'roadmap',
  'scaffolding',
]);

/**
 * Generates the dedicated interactive dashboard HTML for supported custom report families.
 *
 * @param input - Family identifier, Markdown report content, optional `files/` dir, run number, back root, and runs.
 * @returns Complete HTML document string, or `undefined` when the family has no dedicated dashboard or lacks data.
 */
export function buildFamilyDashboard(input: BuildDashboardInput): string | undefined {
  const opts = { run: input.run, backRoot: input.backRoot, previousRuns: input.previousRuns };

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

    case 'graphs': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'graphs.json'));

      const history =
        input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'graph-history.json'));

      const archMd = input.assetsDir === undefined ? undefined : readTextFile(join(input.assetsDir, 'architecture.md'));

      return data === undefined ? undefined : renderGraphsDashboard(data, { ...opts, history, architectureMd: archMd });
    }

    case 'lighthouse':
      return renderLighthouseDashboard(input.markdown, { ...opts, history: input.history });

    case 'example':
      return renderExampleDashboard(input.markdown, opts);

    case 'roadmap':
      return renderRoadmapDashboard(input.markdown, opts);

    case 'scaffolding':
      return renderScaffoldingDashboard(input.markdown, opts);

    default:
      return undefined;
  }
}
