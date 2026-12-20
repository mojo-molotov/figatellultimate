import { describe, expect, it } from 'vitest';

import { validateBulkIssuePlan } from '../bulk-issues.ts';
import type { BulkIssueContext, BulkIssueEntry, BulkIssueValidation } from '../bulk-issues.ts';

describe('validateBulkIssuePlan', () => {
  const context: BulkIssueContext = {
    existingTitles: ['Already exists'],
    knownLabels: ['enhancement', 'effort:S'],
    knownMilestones: ['Agentic workflows'],
  };

  it('approves valid new issues and freezes the dry-run report', () => {
    const plan: readonly BulkIssueEntry[] = [
      {
        title: '  New task  ',
        body: 'Clear scope',
        labels: ['enhancement', 'effort:S'],
        milestone: 'Agentic workflows',
      },
    ];

    const result: BulkIssueValidation = validateBulkIssuePlan(plan, context);

    expect(result.ok).toBe(true);
    expect(result.toCreate).toHaveLength(1);
    expect(result.toCreate[0]?.title).toBe('New task');
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.toCreate)).toBe(true);
  });

  it('flags blank titles, existing/in-plan duplicates, missing labels and missing milestones', () => {
    const result = validateBulkIssuePlan(
      [
        { title: '   ', body: 'Empty' },
        { title: 'already exists', body: 'Dup with GitHub' },
        { title: 'Fresh', body: 'First', labels: ['enhancement', 'missing:label'], milestone: 'Unknown' },
        { title: 'fresh', body: 'Dup in plan' },
      ],
      context,
    );

    expect(result.ok).toBe(false);
    expect(result.invalidTitles).toEqual([0]);
    expect(result.duplicates).toEqual(['already exists', 'fresh']);
    expect(result.missingLabels).toEqual(['missing:label']);
    expect(result.missingMilestones).toEqual(['Unknown']);
    expect(result.toCreate).toHaveLength(1);
  });
});
