/**
 * Dispatches generation of each custom report family's dedicated interactive dashboard (`<family>/index.html`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderBenchmarksDashboard } from './benchmarks.ts';
import { renderExampleDashboard } from './example.ts';
import { renderGraphsDashboard } from './graphs.ts';
import { type PreviousRunLink } from './kit.ts';
import { renderLighthouseDashboard } from './lighthouse.ts';
import { renderLoadDashboard } from './load.ts';
import { renderRoadmapDashboard } from './roadmap.ts';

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

function readTextFile(path: string): string | undefined {
  if (!existsSync(path)) return undefined;

  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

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

      return data === undefined ? undefined : renderBenchmarksDashboard(data, opts);
    }

    case 'load': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'load-test.json'));

      return data === undefined ? undefined : renderLoadDashboard(data, opts);
    }

    case 'graphs': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'graphs.json'));
      const archMd = input.assetsDir === undefined ? undefined : readTextFile(join(input.assetsDir, 'architecture.md'));

      return data === undefined ? undefined : renderGraphsDashboard(data, { ...opts, architectureMd: archMd });
    }

    case 'lighthouse':
      return renderLighthouseDashboard(input.markdown, { ...opts, history: input.history });

    case 'example':
      return renderExampleDashboard(input.markdown, opts);

    case 'roadmap':
      return renderRoadmapDashboard(input.markdown, opts);

    default:
      return undefined;
  }
}
