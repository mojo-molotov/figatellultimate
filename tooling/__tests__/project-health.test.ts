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
      assignmentDrift: {
        unassignedInProgress: [],
        staleAssignedIssues: [],
        unassignedCompletedIssues: [],
        unassignedReadyPullRequests: [],
      },
    });
    expect(Object.isFrozen(report)).toBe(true);
    expect(Object.isFrozen(report.missingFromProject)).toBe(true);
    expect(Object.isFrozen(report.assignmentDrift)).toBe(true);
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
      assignmentDrift: {
        unassignedInProgress: [],
        staleAssignedIssues: [],
        unassignedCompletedIssues: [],
        unassignedReadyPullRequests: [],
      },
    });
  });

  it('detects assignment drift while exempting blocked, user-testing, open-PR, and not-planned items', () => {
    const report = checkProjectHealth({
      now: '2026-12-27T00:00:00Z',
      staleClaimDays: 14,
      issues: [
        { number: 20, state: 'open', assignees: [] },
        { number: 21, state: 'open', assignees: ['mojo-molotov'], updatedAt: '2026-12-01T00:00:00Z' },
        { number: 22, state: 'open', assignees: ['mojo-molotov'], updatedAt: '2026-12-20T00:00:00Z' },
        {
          number: 23,
          state: 'open',
          assignees: ['mojo-molotov'],
          updatedAt: '2026-11-01T00:00:00Z',
          labels: ['state:blocked'],
        },
        {
          number: 24,
          state: 'open',
          assignees: ['mojo-molotov'],
          updatedAt: '2026-11-01T00:00:00Z',
          labels: ['user-testing'],
        },
        {
          number: 25,
          state: 'open',
          assignees: ['mojo-molotov'],
          updatedAt: '2026-11-01T00:00:00Z',
          hasOpenPr: true,
        },
        { number: 30, state: 'closed', stateReason: 'completed', assignees: [] },
        { number: 31, state: 'closed', stateReason: 'not_planned', assignees: [] },
        { number: 32, state: 'closed', stateReason: 'completed', assignees: ['mojo-molotov'] },
      ],
      projectItems: [
        { issueNumber: 20, fields: { Status: 'In Progress' } },
        { issueNumber: 20, fields: { Status: 'In Progress' } },
        { issueNumber: 21, fields: { Status: 'In Progress' } },
      ],
      requiredFields: ['Status'],
      pullRequests: [
        { number: 100, state: 'open', draft: false, assignees: [] },
        { number: 101, state: 'open', draft: true, assignees: [] },
        { number: 102, state: 'open', draft: false, assignees: ['mojo-molotov'] },
        { number: 103, state: 'closed', draft: false, assignees: [] },
      ],
    });

    expect(report.assignmentDrift).toEqual({
      unassignedInProgress: [20],
      staleAssignedIssues: [21],
      unassignedCompletedIssues: [30],
      unassignedReadyPullRequests: [100],
    });
    expect(Object.isFrozen(report.assignmentDrift.staleAssignedIssues)).toBe(true);
  });
});
