import { describe, expect, it } from 'vitest';

import {
  classifyBacklogHorizons,
  classifyHorizon,
  formatHorizonTriageMarkdown,
  parseTriageIssues,
  type ClassifiedIssue,
  type PlanningHorizon,
  type TriageIssue,
} from '../horizon-triage.ts';

describe('horizon-triage', () => {
  it('routes bugs and small items to Now, medium to Next, and blocked/studio to Later', () => {
    const issues: readonly TriageIssue[] = [
      { number: 1, title: 'Studio tour', labels: ['effort:S'], milestone: 'figatellultimate studio' },
      { number: 2, title: 'Medium task', labels: ['effort:M'], milestone: 'Developer experience' },
      { number: 3, title: 'Quick win', labels: ['effort:S'], milestone: 'Developer experience' },
      { number: 4, title: 'Blocked task', labels: ['bug', 'state:blocked'] },
      { number: 5, title: 'Tracking epic', labels: ['tracking'] },
      { number: 6, title: 'Large task', labels: ['effort:L'] },
    ];

    const classified: readonly ClassifiedIssue[] = classifyBacklogHorizons(issues);
    const expected: readonly PlanningHorizon[] = ['Now', 'Next', 'Later', 'Later', 'Later', 'Later'];

    expect(classified.map((c) => c.horizon)).toEqual(expected);
    expect(classified[0]?.number).toBe(3);
    expect(classifyHorizon({ number: 9, title: 'Crash', labels: ['bug'] }).horizon).toBe('Now');

    const table = formatHorizonTriageMarkdown(classified);

    expect(table).toContain('| #3 | Now | Quick win | Small effort quick win |');
    expect(table).toContain('| #4 | Later | Blocked task | Blocked |');
  });

  it('parses valid triage issue arrays and rejects malformed payloads', () => {
    const parsed = parseTriageIssues([{ number: 1, title: 'Fix', labels: ['bug'] }]);

    expect(parsed).toHaveLength(1);
    expect(() => parseTriageIssues({})).toThrow(TypeError);
    expect(() => parseTriageIssues([{ number: '1', title: 'Bad', labels: [] }])).toThrow(TypeError);
  });
});
