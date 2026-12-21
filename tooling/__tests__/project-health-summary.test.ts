import { describe, expect, it } from 'vitest';

import {
  formatProjectSignalsMarkdown,
  parseHealthSignals,
  summarizeProjectSignals,
  type HealthSignal,
  type HealthSignalStatus,
  type ProjectSignalSummary,
} from '../project-health-summary.ts';

describe('project-health-summary', () => {
  it('reports healthy when all signals are passing', () => {
    const status: HealthSignalStatus = 'passing';

    const signals: readonly HealthSignal[] = [
      { area: 'ci', name: 'CI', status, url: 'https://example.com/ci' },
      { area: 'release', name: 'Release', status },
    ];

    const summary: ProjectSignalSummary = summarizeProjectSignals(signals);

    expect(summary.overall).toBe('healthy');
    expect(formatProjectSignalsMarkdown(summary)).toContain('[CI](https://example.com/ci): `passing`');
  });

  it('reports degraded for pending/unknown and failing when any signal fails', () => {
    const degraded = summarizeProjectSignals([
      { area: 'ci', name: 'CI', status: 'passing' },
      { area: 'user-testing', name: 'Mobile', status: 'unknown' },
    ]);

    const failing = summarizeProjectSignals([
      { area: 'ci', name: 'CI', status: 'failing' },
      { area: 'release', name: 'Release', status: 'pending' },
    ]);

    expect(degraded.overall).toBe('degraded');
    expect(failing.overall).toBe('failing');
    expect(formatProjectSignalsMarkdown(failing)).toContain('# Operational health: `failing`');
  });

  it('parses valid health signal arrays and rejects malformed entries', () => {
    const parsed = parseHealthSignals([{ area: 'ci', name: 'CI', status: 'passing' }]);

    expect(parsed).toHaveLength(1);
    expect(() => parseHealthSignals({})).toThrow(TypeError);
    expect(() => parseHealthSignals([{ area: 'bad', name: 'CI', status: 'passing' }])).toThrow(TypeError);
  });
});
