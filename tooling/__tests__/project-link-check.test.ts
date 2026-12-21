import { describe, expect, it } from 'vitest';

import {
  checkProjectRepoLinks,
  formatProjectLinkReportMarkdown,
  parseProjectSnapshots,
  type GitHubProjectSnapshot,
  type ProjectLinkFinding,
  type ProjectLinkReport,
} from '../project-link-check.ts';

describe('project-link-check', () => {
  it('passes when every project is linked to the expected repository', () => {
    const projects: readonly GitHubProjectSnapshot[] = [
      {
        number: 3,
        title: 'Roadmap',
        owner: 'mojo-molotov',
        linkedRepositories: ['Mojo-Molotov/figatellultimate'],
      },
    ];

    const report: ProjectLinkReport = checkProjectRepoLinks(projects, 'mojo-molotov/figatellultimate');

    expect(report.ok).toBe(true);
    expect(report.findings).toEqual([]);
    expect(formatProjectLinkReportMarkdown(report)).toContain('All inspected projects are linked');
  });

  it('reports floating and mislinked projects with repair commands', () => {
    const projects: readonly GitHubProjectSnapshot[] = [
      { number: 7, title: 'Floating', owner: 'mojo-molotov', linkedRepositories: [] },
      { number: 4, title: 'Other', owner: 'mojo-molotov', linkedRepositories: ['mojo-molotov/other'] },
    ];

    const report: ProjectLinkReport = checkProjectRepoLinks(projects, 'mojo-molotov/figatellultimate');
    const first: ProjectLinkFinding | undefined = report.findings[0];

    expect(report.ok).toBe(false);
    expect(report.findings.map((f) => f.number)).toEqual([4, 7]);
    expect(first?.repairCommand).toBe('gh project link 4 --owner mojo-molotov --repo figatellultimate');

    const md = formatProjectLinkReportMarkdown(report);

    expect(md).toContain('Project #7 (Floating) — linked: none');
    expect(md).toContain('gh project link 7 --owner mojo-molotov --repo figatellultimate');
  });

  it('parses valid snapshots and rejects malformed payloads', () => {
    const parsed = parseProjectSnapshots([
      { number: 3, title: 'Roadmap', owner: 'mojo-molotov', linkedRepositories: ['mojo-molotov/figatellultimate'] },
    ]);

    expect(parsed).toHaveLength(1);
    expect(() => parseProjectSnapshots({})).toThrow(TypeError);
    expect(() => parseProjectSnapshots([{ number: '3', title: 'Bad', owner: 'o', linkedRepositories: [] }])).toThrow(
      TypeError,
    );
  });
});
