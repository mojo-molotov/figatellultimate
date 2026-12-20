/**
 * Dispatches generation of each custom report family's dedicated interactive dashboard (`<family>/dashboard/index.html`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderBenchmarksDashboard } from './benchmarks.ts';
import { renderExampleDashboard } from './example.ts';
import { renderGraphsDashboard } from './graphs.ts';
import { renderLighthouseDashboard } from './lighthouse.ts';
import { renderLoadDashboard } from './load.ts';
import { renderRoadmapDashboard } from './roadmap.ts';

export interface BuildDashboardInput {
  readonly family: string;
  readonly markdown: string;
  readonly assetsDir?: string | undefined;
}

function readJsonFile(path: string): unknown {
  if (!existsSync(path)) return undefined;

  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
}

/**
 * Generates the dedicated interactive dashboard HTML for supported custom report families.
 *
 * @param input - Family identifier, Markdown report content, and optional extracted `files/` directory.
 * @returns Complete HTML document string, or `undefined` when the family has no dedicated dashboard or lacks data.
 */
export function buildFamilyDashboard(input: BuildDashboardInput): string | undefined {
  switch (input.family) {
    case 'benchmarks': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'benchmark.json'));

      return data === undefined ? undefined : renderBenchmarksDashboard(data);
    }

    case 'load': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'load-test.json'));

      return data === undefined ? undefined : renderLoadDashboard(data);
    }

    case 'graphs': {
      const data = input.assetsDir === undefined ? undefined : readJsonFile(join(input.assetsDir, 'graphs.json'));

      return data === undefined ? undefined : renderGraphsDashboard(data);
    }

    case 'lighthouse':
      return renderLighthouseDashboard(input.markdown);

    case 'example':
      return renderExampleDashboard(input.markdown);

    case 'roadmap':
      return renderRoadmapDashboard(input.markdown);

    default:
      return undefined;
  }
}
