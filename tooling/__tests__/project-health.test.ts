import { describe, expect, it } from 'vitest';

import { checkProjectHealth } from '../project-health.ts';
import type {
  HealthIssue,
  HealthProjectItem,
  HealthTrackingIssue,
  MissingFieldsFinding,
  ProjectHealthInput,
  ProjectHealthReport,
  TrackingDriftFinding,
} from '../project-health.ts';

describe('checkProjectHealth', () => {
  it('returns an empty frozen report when project items match open issues and tracking plans', () => {
    const issues: readonly HealthIssue[] = [
      { number: 1, state: 'open' },
      { number: 2, state: 'closed' },
    ];

    const projectItems: readonly HealthProjectItem[] = [{ issueNumber: 1, fields: { Status: 'Todo', Horizon: 'Now' } }];

    const trackingIssues: readonly HealthTrackingIssue[] = [
      { number: 10, plannedSubIssues: [1, 2], actualSubIssues: [2, 1] },
    ];

    const input: ProjectHealthInput = {
      issues,
      projectItems,
      requiredFields: ['Status', 'Horizon'],
      trackingIssues,
    };

    const report: ProjectHealthReport = checkProjectHealth(input);

    expect(report).toEqual({
      missingFromProject: [],
      missingFields: [],
      orphanedItems: [],
      trackingDrift: [],
    });
    expect(Object.isFrozen(report)).toBe(true);
    expect(Object.isFrozen(report.missingFromProject)).toBe(true);
  });

  it('detects missing issues, missing required fields, orphaned items and tracking drift', () => {
    const report = checkProjectHealth({
      issues: [
        { number: 12, state: 'open' },
        { number: 5, state: 'open' },
        { number: 7, state: 'closed' },
      ],
      projectItems: [
        { issueNumber: 5, fields: { Status: 'In Progress', Horizon: '   ' } },
        { issueNumber: 7, fields: { Status: 'Done', Horizon: 'Now' } },
        { issueNumber: 99, fields: { Status: 'Todo' } },
      ],
      requiredFields: ['Status', 'Horizon'],
      trackingIssues: [{ number: 50, plannedSubIssues: [5, 8], actualSubIssues: [5, 12] }],
    });

    const expectedMissing: readonly MissingFieldsFinding[] = [
      { issueNumber: 5, missing: ['Horizon'] },
      { issueNumber: 99, missing: ['Horizon'] },
    ];

    const expectedDrift: readonly TrackingDriftFinding[] = [
      { trackingIssue: 50, missingFromPlan: [12], missingFromSubIssues: [8] },
    ];

    expect(report).toEqual({
      missingFromProject: [12],
      missingFields: expectedMissing,
      orphanedItems: [7, 99],
      trackingDrift: expectedDrift,
    });
  });
});
