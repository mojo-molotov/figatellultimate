/**
 * Pure agentic workflow metrics calculator: summarizes PR cycle times, CI pass rate, and rework ratio from an
 * offline snapshot of merged/checked pull requests.
 *
 *     AgentRunSample[] ──> computeAgentMetrics ──> frozen AgentMetricsSummary
 *                                              └─> formatAgentMetricsMarkdown
 *
 * Invariants, checked by `tooling/__tests__/agent-metrics.test.ts`:
 *     - Empty samples yield zeroed metrics with `passRate: 0` (never `NaN`).
 *     - Median cycle time is computed on sorted values without mutating the input list.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** One pull request sample used to measure the agentic workflow. */
export interface AgentRunSample {
  readonly pr: number;
  readonly cycleMinutes: number;
  readonly firstRunPassed: boolean;
  readonly reworkCommits: number;
}

/** Frozen workflow metrics summary returned by `computeAgentMetrics`. */
export interface AgentMetricsSummary {
  readonly count: number;
  readonly medianCycleMinutes: number;
  readonly firstRunPassRate: number;
  readonly avgReworkCommits: number;
}

function medianOf(values: readonly number[]): number {
  if (values.length === 0) return 0;

  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) {
    return sorted[mid] ?? 0;
  }

  return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

/** Computes aggregate agentic workflow metrics from a list of PR run samples. */
export function computeAgentMetrics(samples: readonly AgentRunSample[]): AgentMetricsSummary {
  if (samples.length === 0) {
    return Object.freeze({ count: 0, medianCycleMinutes: 0, firstRunPassRate: 0, avgReworkCommits: 0 });
  }

  const passed = samples.filter((sample) => sample.firstRunPassed).length;
  const totalRework = samples.reduce((sum, sample) => sum + sample.reworkCommits, 0);

  return Object.freeze({
    count: samples.length,
    medianCycleMinutes: medianOf(samples.map((sample) => sample.cycleMinutes)),
    firstRunPassRate: passed / samples.length,
    avgReworkCommits: totalRework / samples.length,
  });
}

/** Formats an `AgentMetricsSummary` as a concise Markdown table. */
export function formatAgentMetricsMarkdown(summary: AgentMetricsSummary): string {
  return [
    '# Agentic workflow metrics',
    '',
    '| Metric | Value |',
    '| --- | ---: |',
    `| PRs measured | ${String(summary.count)} |`,
    `| Median cycle (min) | ${summary.medianCycleMinutes.toFixed(1)} |`,
    `| First-run CI pass rate | ${(summary.firstRunPassRate * 100).toFixed(1)}% |`,
    `| Avg rework commits | ${summary.avgReworkCommits.toFixed(2)} |`,
    '',
  ].join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON array of `AgentRunSample` objects without type assertions. */
export function parseAgentRunSamples(raw: unknown): readonly AgentRunSample[] {
  if (!Array.isArray(raw)) throw new TypeError('Expected agent run samples to be a JSON array.');

  const out: AgentRunSample[] = [];

  for (const [index, item] of raw.entries()) {
    if (!isRecord(item)) throw new TypeError(`Expected sample at index ${String(index)} to be an object.`);

    const pr = item['pr'];
    const cycleMinutes = item['cycleMinutes'];
    const firstRunPassed = item['firstRunPassed'];
    const reworkCommits = item['reworkCommits'];

    if (
      typeof pr !== 'number' ||
      typeof cycleMinutes !== 'number' ||
      typeof firstRunPassed !== 'boolean' ||
      typeof reworkCommits !== 'number'
    ) {
      throw new TypeError(`Invalid agent run sample at index ${String(index)}.`);
    }

    out.push(Object.freeze({ pr, cycleMinutes, firstRunPassed, reworkCommits }));
  }

  return Object.freeze(out);
}

function runCli(argv: readonly string[]): void {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      input: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  if (values.input === undefined || values.input === '') {
    process.stderr.write('Usage: node tooling/agent-metrics.ts --input <samples.json> [--format markdown|json]\n');
    process.exitCode = 1;

    return;
  }

  const summary = computeAgentMetrics(parseAgentRunSamples(JSON.parse(readFileSync(values.input, 'utf8'))));
  const out = values.format === 'json' ? `${JSON.stringify(summary, null, 2)}\n` : formatAgentMetricsMarkdown(summary);

  process.stdout.write(out);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli(process.argv.slice(2));
}
