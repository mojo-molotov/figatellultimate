/**
 * Read-only CLI audit combining `checkProjectHealth` and `diffProjectFields` (`pnpm project:audit`) so project
 * board drift and stale derived fields can be reported on demand or in CI without mutating GitHub state.
 *
 *     --input <file.json> ──> checkProjectHealth + diffProjectFields ──> Markdown, audit summary or JSON
 *
 * Key design decisions:
 *     - Strictly read-only: reads a JSON snapshot offline (`--input <path>`) and writes Markdown or JSON to stdout
 *       (or `--output <path>`); never mutates GitHub issues, labels or project fields.
 *     - Pure formatting (`formatProjectAuditMarkdown`) is exported separately from the CLI runner so tests stay fast
 *       and deterministic.
 *
 * Invariants, checked by `project-audit.test.ts`:
 *     - A clean snapshot reports zero findings across every section.
 *     - Every drift item and derived-field diff appears in the rendered Markdown report.
 *     - The repository audit summary carries counts only and distinguishes missing inputs from clean checks.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  deriveProjectFields,
  diffProjectFields,
  type FieldSourceIssue,
  type ProjectFieldChange,
} from './project-fields.ts';
import {
  checkProjectHealth,
  type HealthProjectItem,
  type HealthTrackingIssue,
  type ProjectHealthReport,
} from './project-health.ts';
import { checkProjectRepoLinks, type GitHubProjectSnapshot, type ProjectLinkReport } from './project-link-check.ts';

/** Snapshot JSON consumed by `pnpm project:audit --input <path>`. */
export interface ProjectAuditSnapshot {
  readonly issues: readonly FieldSourceIssue[];
  readonly projectItems: readonly HealthProjectItem[];
  readonly requiredFields: readonly string[];
  readonly trackingIssues?: readonly HealthTrackingIssue[] | undefined;
  readonly waveByIssue?: Readonly<Record<string, string>> | undefined;
  readonly projects?: readonly GitHubProjectSnapshot[] | undefined;
  readonly expectedRepo?: string | undefined;
}

/** One issue's pending derived-field updates. */
export interface IssueFieldDiff {
  readonly issueNumber: number;
  readonly changes: readonly ProjectFieldChange[];
}

/** Full result computed by `runProjectAudit`. */
export interface ProjectAuditResult {
  readonly health: ProjectHealthReport;
  readonly fieldDiffs: readonly IssueFieldDiff[];
  readonly linkReport?: ProjectLinkReport | undefined;
  readonly ok: boolean;
}

/** Runs health and derived-field drift checks over an offline snapshot without mutating anything. */
export function runProjectAudit(snapshot: ProjectAuditSnapshot): ProjectAuditResult {
  const health = checkProjectHealth({
    issues: snapshot.issues,
    projectItems: snapshot.projectItems,
    requiredFields: snapshot.requiredFields,
    ...(snapshot.trackingIssues === undefined ? {} : { trackingIssues: snapshot.trackingIssues }),
  });

  const waves = new Map<number, string>(
    Object.entries(snapshot.waveByIssue ?? {}).map(([key, value]) => [Number(key), value]),
  );

  const itemsByIssue = new Map<number, HealthProjectItem>(
    snapshot.projectItems.map((item) => [item.issueNumber, item]),
  );

  const fieldDiffs: IssueFieldDiff[] = [];

  for (const issue of snapshot.issues) {
    if (issue.state !== 'open') continue;

    const item = itemsByIssue.get(issue.number);

    if (item === undefined) continue;

    const derived = deriveProjectFields(issue, waves);
    const changes = diffProjectFields(item.fields, derived);

    if (changes.length > 0) {
      fieldDiffs.push(Object.freeze({ issueNumber: issue.number, changes }));
    }
  }

  fieldDiffs.sort((a, b) => a.issueNumber - b.issueNumber);

  const linkReport =
    snapshot.projects === undefined
      ? undefined
      : checkProjectRepoLinks(snapshot.projects, snapshot.expectedRepo ?? 'mojo-molotov/figatellultimate');

  const ok =
    health.missingFromProject.length === 0 &&
    health.missingFields.length === 0 &&
    health.orphanedItems.length === 0 &&
    health.trackingDrift.length === 0 &&
    fieldDiffs.length === 0 &&
    (linkReport === undefined || linkReport.ok);

  return Object.freeze({
    health,
    fieldDiffs: Object.freeze(fieldDiffs),
    ...(linkReport === undefined ? {} : { linkReport }),
    ok,
  });
}

/** Renders a `ProjectAuditResult` as concise Markdown suitable for CI summaries or audit files. */
export function formatProjectAuditMarkdown(result: ProjectAuditResult): string {
  const { health, fieldDiffs, linkReport, ok } = result;
  const lines: string[] = ['# Project audit', ''];

  if (ok) {
    lines.push('No project drift or pending derived-field updates detected.', '');

    return lines.join('\n');
  }

  if (linkReport !== undefined && !linkReport.ok) {
    lines.push(`## Projects missing repository link (\`${linkReport.expectedRepo}\`)`, '');

    for (const finding of linkReport.findings) {
      const current = finding.linkedRepositories.length > 0 ? finding.linkedRepositories.join(', ') : 'none';

      lines.push(`- Project #${String(finding.number)} (${finding.title}) — linked: ${current}`);
      lines.push(`  Repair: \`${finding.repairCommand}\``);
    }

    lines.push('');
  }

  if (health.missingFromProject.length > 0) {
    lines.push('## Open issues missing from project', '');
    lines.push(health.missingFromProject.map((num) => `- #${String(num)}`).join('\n'), '');
  }

  if (health.missingFields.length > 0) {
    lines.push('## Items missing required fields', '');

    for (const item of health.missingFields) {
      lines.push(`- #${String(item.issueNumber)}: missing ${item.missing.join(', ')}`);
    }

    lines.push('');
  }

  if (health.orphanedItems.length > 0) {
    lines.push('## Orphaned project items', '');
    lines.push(health.orphanedItems.map((num) => `- #${String(num)}`).join('\n'), '');
  }

  if (health.trackingDrift.length > 0) {
    lines.push('## Tracking issue drift', '');

    for (const drift of health.trackingDrift) {
      const parts: string[] = [];

      if (drift.missingFromPlan.length > 0) {
        parts.push(`missing from plan: ${drift.missingFromPlan.map((n) => `#${String(n)}`).join(', ')}`);
      }

      if (drift.missingFromSubIssues.length > 0) {
        parts.push(`missing from sub-issues: ${drift.missingFromSubIssues.map((n) => `#${String(n)}`).join(', ')}`);
      }

      lines.push(`- #${String(drift.trackingIssue)}: ${parts.join('; ')}`);
    }

    lines.push('');
  }

  if (fieldDiffs.length > 0) {
    lines.push('## Pending derived-field updates', '');

    for (const diff of fieldDiffs) {
      const summary = diff.changes
        .map((change) => `${change.field}: ${change.from ?? 'unset'} -> ${change.to ?? 'unset'}`)
        .join(', ');

      lines.push(`- #${String(diff.issueNumber)}: ${summary}`);
    }

    lines.push('');
  }

  return lines.join('\n');
}

/** Counts for the repository audit. Keep free-form board text and repair commands in the local detail report. */
function formatProjectAuditSummary(snapshot: ProjectAuditSnapshot): string {
  const { health, fieldDiffs, linkReport } = runProjectAudit(snapshot);

  const count = (inputs: readonly unknown[] | undefined, findings: readonly unknown[] | undefined): string =>
    inputs === undefined || inputs.length === 0 || findings === undefined ? 'not checked' : String(findings.length);

  return [
    '## Project health',
    '',
    '| Check | Findings |',
    '| --- | ---: |',
    `| Open issues missing from the project | ${String(health.missingFromProject.length)} |`,
    `| Items missing required fields | ${count(snapshot.requiredFields, health.missingFields)} |`,
    `| Orphaned items | ${String(health.orphanedItems.length)} |`,
    `| Tracking plans with drift | ${count(snapshot.trackingIssues, health.trackingDrift)} |`,
    `| Issues with pending field updates | ${String(fieldDiffs.length)} |`,
    `| Projects missing repository links | ${count(snapshot.projects, linkReport?.findings)} |`,
    '',
  ].join('\n');
}

/** Reject unknown formats before a typo can send the detailed report to a summary destination. */
export function renderProjectAudit(snapshot: ProjectAuditSnapshot, format: string): string {
  if (!['markdown', 'json', 'summary'].includes(format)) throw new TypeError('Expected markdown, json or summary.');

  if (format === 'summary') return formatProjectAuditSummary(snapshot);

  const result = runProjectAudit(snapshot);

  return format === 'json' ? `${JSON.stringify(result, null, 2)}\n` : formatProjectAuditMarkdown(result);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      input: { type: 'string' },
      output: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  if (values.input === undefined || values.input.trim() === '') {
    process.stderr.write(
      'Usage: pnpm project:audit --input <snapshot.json> [--format markdown|summary|json] [--output <path>]\n',
    );
    process.exitCode = 1;

    return;
  }

  const parsed: unknown = JSON.parse(readFileSync(values.input, 'utf8'));

  if (typeof parsed !== 'object' || parsed === null) {
    throw new TypeError(`Expected ${values.input} to contain a JSON object snapshot.`);
  }

  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- validated object snapshot boundary
  const rendered = renderProjectAudit(parsed as ProjectAuditSnapshot, values.format);

  if (values.output !== undefined) {
    mkdirSync(dirname(values.output), { recursive: true });
    writeFileSync(values.output, rendered, 'utf8');
  } else {
    process.stdout.write(rendered);
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
