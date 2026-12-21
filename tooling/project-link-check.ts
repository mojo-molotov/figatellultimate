/**
 * Pure verifier checking that every GitHub Project created for a repository is linked to that repository so floating
 * projects are caught before they disappear from the repository's Projects tab.
 *
 *     projects + expectedRepo ──> checkProjectRepoLinks ──> frozen ProjectLinkReport + repair commands
 *
 * Invariants, checked by `tooling/__tests__/project-link-check.test.ts`:
 *     - Every unlinked or wrong-repository project produces a finding with its exact `gh project link` repair command.
 *     - Returned report and arrays are frozen and inputs are never mutated.
 */

/** Minimal GitHub Project snapshot inspected for repository linkage. */
export interface GitHubProjectSnapshot {
  readonly number: number;
  readonly title: string;
  readonly owner: string;
  readonly linkedRepositories: readonly string[];
}

/** One unlinked or mislinked project finding. */
export interface ProjectLinkFinding {
  readonly number: number;
  readonly title: string;
  readonly expectedRepo: string;
  readonly linkedRepositories: readonly string[];
  readonly repairCommand: string;
}

/** Frozen result returned by `checkProjectRepoLinks`. */
export interface ProjectLinkReport {
  readonly expectedRepo: string;
  readonly findings: readonly ProjectLinkFinding[];
  readonly ok: boolean;
}

/** Checks that every project in `projects` links to `expectedRepo` (case-insensitive `owner/repo`). */
export function checkProjectRepoLinks(
  projects: readonly GitHubProjectSnapshot[],
  expectedRepo: string,
): ProjectLinkReport {
  const normalizedExpected = expectedRepo.trim().toLowerCase();
  const [, repoName = ''] = expectedRepo.trim().split('/');
  const findings: ProjectLinkFinding[] = [];

  for (const project of projects) {
    const linked = project.linkedRepositories.map((repo) => repo.trim().toLowerCase());

    if (linked.includes(normalizedExpected)) continue;

    findings.push(
      Object.freeze({
        number: project.number,
        title: project.title,
        expectedRepo: expectedRepo.trim(),
        linkedRepositories: Object.freeze([...project.linkedRepositories]),
        repairCommand: `gh project link ${String(project.number)} --owner ${project.owner} --repo ${repoName}`,
      }),
    );
  }

  findings.sort((a, b) => a.number - b.number);

  return Object.freeze({
    expectedRepo: expectedRepo.trim(),
    findings: Object.freeze(findings),
    ok: findings.length === 0,
  });
}

/** Formats a `ProjectLinkReport` as concise Markdown with copyable repair commands. */
export function formatProjectLinkReportMarkdown(report: ProjectLinkReport): string {
  const lines: string[] = ['# GitHub Project link check', ''];

  if (report.ok) {
    lines.push(`All inspected projects are linked to \`${report.expectedRepo}\`.`, '');

    return lines.join('\n');
  }

  lines.push(`Found ${String(report.findings.length)} project(s) missing link to \`${report.expectedRepo}\`:`, '');

  for (const finding of report.findings) {
    const current = finding.linkedRepositories.length > 0 ? finding.linkedRepositories.join(', ') : 'none';

    lines.push(`- Project #${String(finding.number)} (${finding.title}) — linked: ${current}`);
    lines.push(`  Repair: \`${finding.repairCommand}\``);
  }

  lines.push('');

  return lines.join('\n');
}
