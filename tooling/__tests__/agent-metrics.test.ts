import { describe, expect, it } from 'vitest';

import {
  computeAgentMetrics,
  formatAgentMetricsMarkdown,
  parseAgentRunSamples,
  type AgentMetricsSummary,
  type AgentRunSample,
} from '../agent-metrics.ts';

describe('agent-metrics', () => {
  it('returns zeroed metrics for empty samples without NaN', () => {
    const summary: AgentMetricsSummary = computeAgentMetrics([]);

    expect(summary).toEqual({
      count: 0,
      medianCycleMinutes: 0,
      firstRunPassRate: 0,
      avgReworkCommits: 0,
    });
  });

  it('computes median cycle time, pass rate, and average rework commits', () => {
    const samples: readonly AgentRunSample[] = [
      { pr: 1, cycleMinutes: 20, firstRunPassed: true, reworkCommits: 0 },
      { pr: 2, cycleMinutes: 10, firstRunPassed: false, reworkCommits: 2 },
      { pr: 3, cycleMinutes: 30, firstRunPassed: true, reworkCommits: 1 },
    ];

    const summary: AgentMetricsSummary = computeAgentMetrics(samples);

    expect(summary.count).toBe(3);
    expect(summary.medianCycleMinutes).toBe(20);
    expect(summary.firstRunPassRate).toBeCloseTo(2 / 3);
    expect(summary.avgReworkCommits).toBe(1);

    const md = formatAgentMetricsMarkdown(summary);

    expect(md).toContain('| PRs measured | 3 |');
    expect(md).toContain('| Median cycle (min) | 20.0 |');
  });

  it('parses valid sample arrays and rejects malformed entries', () => {
    const parsed = parseAgentRunSamples([{ pr: 1, cycleMinutes: 5, firstRunPassed: true, reworkCommits: 0 }]);

    expect(parsed).toHaveLength(1);
    expect(() => parseAgentRunSamples({})).toThrow(TypeError);
    expect(() => parseAgentRunSamples([{ pr: '1', cycleMinutes: 5, firstRunPassed: true, reworkCommits: 0 }])).toThrow(
      TypeError,
    );
  });
});
