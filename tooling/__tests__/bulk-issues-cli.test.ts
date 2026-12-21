import { describe, expect, it } from 'vitest';

import { formatBulkIssueReportMarkdown, parseBulkIssueContext, parseBulkIssuePlan } from '../bulk-issues-cli.ts';
import { validateBulkIssuePlan } from '../bulk-issues.ts';

describe('bulk-issues CLI helpers', () => {
  it('parses valid plan and context payloads and rejects malformed inputs', () => {
    const plan = parseBulkIssuePlan([
      { title: 'Add smoke test', body: 'Details', labels: ['effort:S'], milestone: 'Test reliability' },
    ]);

    const context = parseBulkIssueContext({
      existingTitles: ['Old issue'],
      knownLabels: ['effort:S'],
      knownMilestones: ['Test reliability'],
    });

    expect(plan).toHaveLength(1);
    expect(context.knownLabels).toEqual(['effort:S']);
    expect(() => parseBulkIssuePlan({})).toThrow(TypeError);
    expect(() => parseBulkIssuePlan([{ title: 123, body: 'x' }])).toThrow(TypeError);
    expect(() => parseBulkIssuePlan([{ title: 'x', body: 'y', labels: [1] }])).toThrow(TypeError);
    expect(() => parseBulkIssueContext('bad')).toThrow(TypeError);
  });

  it('formats passing and failing dry-run reports clearly', () => {
    const passing = validateBulkIssuePlan([{ title: 'Ship docs', body: 'Body', labels: ['docs'], milestone: 'DX' }], {
      existingTitles: [],
      knownLabels: ['docs'],
      knownMilestones: ['DX'],
    });

    const passingMd = formatBulkIssueReportMarkdown(passing);

    expect(passingMd).toContain('Validation passed: 1 issue(s) ready to create.');
    expect(passingMd).toContain('- Ship docs (milestone: DX; labels: docs)');

    const failing = validateBulkIssuePlan(
      [
        { title: '   ', body: 'Blank' },
        { title: 'Existing', body: 'Dup' },
        { title: 'New', body: 'Missing meta', labels: ['unknown-label'], milestone: 'Unknown' },
      ],
      { existingTitles: ['existing'], knownLabels: [], knownMilestones: [] },
    );

    const failingMd = formatBulkIssueReportMarkdown(failing);

    expect(failingMd).toContain('Validation failed:');
    expect(failingMd).toContain('Entry index 0');
    expect(failingMd).toContain('- Existing');
    expect(failingMd).toContain('- unknown-label');
    expect(failingMd).toContain('- Unknown');
  });
});
