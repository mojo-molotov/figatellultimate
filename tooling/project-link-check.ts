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

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON array of `GitHubProjectSnapshot` entries without type assertions. */
export function parseProjectSnapshots(raw: unknown): readonly GitHubProjectSnapshot[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('Expected project snapshots to be a JSON array.');
  }

  const out: GitHubProjectSnapshot[] = [];

  for (const [index, entry] of raw.entries()) {
    if (!isRecord(entry)) {
      throw new TypeError(`Expected project snapshot at index ${String(index)} to be an object.`);
    }

    const num = entry['number'];
    const title = entry['title'];
    const owner = entry['owner'];
    const linked = entry['linkedRepositories'];

    if (typeof num !== 'number' || typeof title !== 'string' || typeof owner !== 'string') {
      throw new TypeError(
        `Expected project snapshot at index ${String(index)} to declare numeric "number" and string "title"/"owner".`,
      );
    }

    if (!Array.isArray(linked) || linked.some((item) => typeof item !== 'string')) {
      throw new TypeError(`Expected project snapshot at index ${String(index)} "linkedRepositories" to be strings.`);
    }

    out.push(
      Object.freeze({
        number: num,
        title,
        owner,
        linkedRepositories: Object.freeze(linked.filter((item): item is string => typeof item === 'string')),
      }),
    );
  }

  return Object.freeze(out);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      input: { type: 'string' },
      repo: { type: 'string', default: 'mojo-molotov/figatellultimate' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  if (values.input === undefined || values.input.trim() === '') {
    process.stderr.write(
      'Usage: node tooling/project-link-check.ts --input <projects.json> [--repo owner/name] [--format markdown|json]\n',
    );
    process.exitCode = 1;

    return;
  }

  const snapshots = parseProjectSnapshots(JSON.parse(readFileSync(values.input, 'utf8')));
  const report = checkProjectRepoLinks(snapshots, values.repo);

  process.stdout.write(
    values.format === 'json' ? `${JSON.stringify(report, null, 2)}\n` : formatProjectLinkReportMarkdown(report),
  );

  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
