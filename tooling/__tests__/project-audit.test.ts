import { describe, expect, it } from 'vitest';

import { formatProjectAuditMarkdown, renderProjectAudit, runProjectAudit } from '../project-audit.ts';
import type { IssueFieldDiff, ProjectAuditResult, ProjectAuditSnapshot } from '../project-audit.ts';

describe('project-audit', () => {
  it('reports ok when snapshot has zero drift and up-to-date derived fields', () => {
    const snapshot: ProjectAuditSnapshot = {
      issues: [{ number: 1, state: 'open', labels: ['area:core', 'effort:S'], milestone: 'SEO' }],
      projectItems: [
        {
          issueNumber: 1,
          fields: { Status: 'Todo', Horizon: 'Now', area: 'core', effort: 'S', milestone: 'SEO' },
        },
      ],
      requiredFields: ['Status', 'Horizon'],
    };

    const result: ProjectAuditResult = runProjectAudit(snapshot);

    expect(result.ok).toBe(true);
    expect(result.fieldDiffs).toEqual([]);
    expect(renderProjectAudit(snapshot, 'summary')).toBe(
      `## Project health

| Check | Findings |
| --- | ---: |
| Open issues missing from the project | 0 |
| Items missing required fields | 0 |
| Orphaned items | 0 |
| Tracking plans with drift | not checked |
| Issues with pending field updates | 0 |
| Projects missing repository links | not checked |
`,
    );
    expect(formatProjectAuditMarkdown(result)).toContain('No project drift');
  });

  it('summarizes health drift and pending derived-field updates without mutating manual fields', () => {
    const snapshot: ProjectAuditSnapshot = {
      issues: [
        { number: 1, state: 'open', labels: ['area:core', 'effort:S'], milestone: 'SEO' },
        { number: 2, state: 'open', labels: ['area:dx'] },
        { number: 3, state: 'closed', labels: [] },
      ],
      projectItems: [
        {
          issueNumber: 1,
          fields: { Status: 'Todo', Horizon: 'Now', priority: 'P1', area: 'dx', effort: 'S' },
        },
        {
          issueNumber: 3,
          fields: { Status: 'Done' },
        },
      ],
      requiredFields: ['Status', 'Horizon'],
      trackingIssues: [{ number: 10, plannedSubIssues: [1], actualSubIssues: [1, 2] }],
      waveByIssue: { '1': 'wave-1' },
    };

    const result = runProjectAudit(snapshot);

    const expectedDiffs: readonly IssueFieldDiff[] = [
      {
        issueNumber: 1,
        changes: [
          { field: 'area', from: 'dx', to: 'core' },
          { field: 'milestone', from: undefined, to: 'SEO' },
          { field: 'wave', from: undefined, to: 'wave-1' },
        ],
      },
    ];

    expect(result.ok).toBe(false);
    expect(result.fieldDiffs).toEqual(expectedDiffs);

    const markdown = formatProjectAuditMarkdown(result);

    expect(markdown).toContain('## Open issues missing from project');
    expect(markdown).toContain('- #2');
    expect(markdown).toContain('## Orphaned project items');
    expect(markdown).toContain('- #3');
    expect(markdown).toContain('## Tracking issue drift');
    expect(markdown).toContain('#10: missing from plan: #2');
    expect(markdown).toContain('## Pending derived-field updates');
    expect(markdown).toContain('area: dx -> core');
    expect(markdown).not.toContain('priority');

    const summary = renderProjectAudit(snapshot, 'summary');

    expect(summary).toContain('| Open issues missing from the project | 1 |');
    expect(summary).toContain('| Items missing required fields | 1 |');
    expect(summary).toContain('| Orphaned items | 1 |');
    expect(summary).toContain('| Tracking plans with drift | 1 |');
    expect(summary).toContain('| Issues with pending field updates | 1 |');
    expect(summary).not.toContain('wave-1');
  });

  it('includes repository link findings when projects are supplied in the snapshot', () => {
    const base: ProjectAuditSnapshot = {
      issues: [],
      projectItems: [],
      requiredFields: ['Status'],
      expectedRepo: 'mojo-molotov/figatellultimate',
    };

    const linked = runProjectAudit({
      ...base,
      projects: [
        {
          number: 5,
          title: 'Repository audit',
          owner: 'mojo-molotov',
          linkedRepositories: ['mojo-molotov/figatellultimate'],
        },
      ],
    });

    expect(linked.ok).toBe(true);
    expect(linked.linkReport?.ok).toBe(true);

    const snapshot = {
      ...base,
      projects: [{ number: 9, title: 'Floating board', owner: 'mojo-molotov', linkedRepositories: [] }],
    };

    const floating = runProjectAudit(snapshot);
    const summary = renderProjectAudit(snapshot, 'summary');

    expect(summary).toContain('| Projects missing repository links | 1 |');
    expect(summary).not.toContain('Floating board');
    expect(summary).not.toContain('gh project link');
    expect(() => renderProjectAudit(snapshot, 'sumary')).toThrow('Expected markdown, json or summary.');
    expect(floating.ok).toBe(false);
    expect(floating.linkReport?.findings).toHaveLength(1);

    const markdown = formatProjectAuditMarkdown(floating);

    expect(markdown).toContain('## Projects missing repository link');
    expect(markdown).toContain('Project #9 (Floating board), linked: none');
    expect(markdown).not.toContain('\u2014');
    expect(markdown).toContain('gh project link 9 --owner mojo-molotov --repo figatellultimate');
  });
});
