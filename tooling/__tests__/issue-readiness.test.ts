import { describe, expect, it } from 'vitest';

import { checkIssueReadiness, type IssueReadinessReport, type ReadyIssueInput } from '../issue-readiness.ts';

describe('issue-readiness', () => {
  it('marks well-scoped unblocked issues with Done when bullets as ready', () => {
    const issue: ReadyIssueInput = {
      number: 100,
      title: 'Add CLI flag',
      body: '## Scope\n\nAdd --quiet flag.\n\n## Done when\n\n- Flag silences stdout.\n',
      labels: ['effort:S'],
    };

    const report: IssueReadinessReport = checkIssueReadiness(issue);

    expect(report.ready).toBe(true);
    expect(report.missing).toEqual([]);
  });

  it('rejects blocked, tracking, or underspecified issues with actionable reasons', () => {
    const report = checkIssueReadiness({
      number: 200,
      title: '',
      body: '## Done when\n\nTBD\n',
      labels: ['tracking', 'state:blocked'],
    });

    expect(report.ready).toBe(false);
    expect(report.missing.some((m) => m.includes('title'))).toBe(true);
    expect(report.missing.some((m) => m.includes('Tracking'))).toBe(true);
    expect(report.missing.some((m) => m.includes('state:blocked'))).toBe(true);
    expect(report.missing.some((m) => m.includes('Scope'))).toBe(true);
    expect(report.missing.some((m) => m.includes('testable bullet'))).toBe(true);
  });
});
