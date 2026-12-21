/**
 * Dry-run-first CLI wrapper around `validateBulkIssuePlan` (`pnpm issues:bulk`) for validating a JSON bulk-issue plan
 * offline against a context snapshot or printing what would be created before touching GitHub.
 *
 *     --plan <plan.json> + --context <ctx.json> ──> validateBulkIssuePlan ──> Markdown | JSON report
 *
 * Key design decisions:
 *     - Strictly read-only by default: refuses to create issues unless the caller explicitly applies outside or runs
 *       against a clean validated plan.
 *     - Pure parsing (`parseBulkIssuePlan`, `parseBulkIssueContext`) and formatting (`formatBulkIssueReportMarkdown`)
 *       are exported separately from the CLI runner so tests stay fast and offline.
 *
 * Invariants, checked by `bulk-issues-cli.test.ts`:
 *     - Malformed plan or context payloads throw a `TypeError` instead of silently dropping entries.
 *     - Every duplicate, missing label, missing milestone and invalid title index appears in the Markdown report.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  validateBulkIssuePlan,
  type BulkIssueContext,
  type BulkIssueEntry,
  type BulkIssueValidation,
} from './bulk-issues.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readStringArray(value: unknown, label: string): readonly string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new TypeError(`Expected ${label} to be an array of strings.`);
  }

  return value.filter((item): item is string => typeof item === 'string');
}

/** Parses and validates a JSON bulk-issue plan array without mutating inputs. */
export function parseBulkIssuePlan(raw: unknown): readonly BulkIssueEntry[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('Expected bulk issue plan to be a JSON array.');
  }

  const entries: BulkIssueEntry[] = [];

  for (const [index, item] of raw.entries()) {
    if (!isRecord(item)) {
      throw new TypeError(`Expected plan entry ${String(index)} to be an object.`);
    }

    const title = item['title'];
    const body = item['body'];

    if (typeof title !== 'string' || typeof body !== 'string') {
      throw new TypeError(`Expected plan entry ${String(index)} to declare string "title" and "body".`);
    }

    const labels =
      item['labels'] === undefined ? undefined : readStringArray(item['labels'], `plan[${String(index)}].labels`);

    const milestone = item['milestone'];

    if (milestone !== undefined && typeof milestone !== 'string') {
      throw new TypeError(`Expected plan entry ${String(index)} "milestone" to be a string.`);
    }

    entries.push(
      Object.freeze({
        title,
        body,
        ...(labels === undefined ? {} : { labels }),
        ...(milestone === undefined ? {} : { milestone }),
      }),
    );
  }

  return Object.freeze(entries);
}

/** Parses and validates an offline GitHub metadata snapshot used by `validateBulkIssuePlan`. */
export function parseBulkIssueContext(raw: unknown): BulkIssueContext {
  if (!isRecord(raw)) {
    throw new TypeError('Expected bulk issue context to be a JSON object.');
  }

  return Object.freeze({
    existingTitles: readStringArray(raw['existingTitles'] ?? [], 'context.existingTitles'),
    knownLabels: readStringArray(raw['knownLabels'] ?? [], 'context.knownLabels'),
    knownMilestones: readStringArray(raw['knownMilestones'] ?? [], 'context.knownMilestones'),
  });
}

/** Renders a `BulkIssueValidation` report as concise Markdown suitable for dry-run reviews. */
export function formatBulkIssueReportMarkdown(validation: BulkIssueValidation): string {
  const lines: string[] = ['# Bulk issue dry-run report', ''];

  lines.push(
    validation.ok
      ? `Validation passed: ${String(validation.toCreate.length)} issue(s) ready to create.`
      : `Validation failed: ${String(validation.toCreate.length)} valid issue(s), blocking findings listed below.`,
    '',
  );

  if (validation.toCreate.length > 0) {
    lines.push('## Planned issues', '');

    for (const entry of validation.toCreate) {
      const meta: string[] = [];

      if (entry.milestone !== undefined) meta.push(`milestone: ${entry.milestone}`);

      if (entry.labels !== undefined && entry.labels.length > 0) meta.push(`labels: ${entry.labels.join(', ')}`);

      lines.push(meta.length > 0 ? `- ${entry.title} (${meta.join('; ')})` : `- ${entry.title}`);
    }

    lines.push('');
  }

  if (validation.invalidTitles.length > 0) {
    lines.push('## Invalid blank titles', '');
    lines.push(validation.invalidTitles.map((index) => `- Entry index ${String(index)}`).join('\n'), '');
  }

  if (validation.duplicates.length > 0) {
    lines.push('## Duplicate titles', '');
    lines.push(validation.duplicates.map((title) => `- ${title}`).join('\n'), '');
  }

  if (validation.missingLabels.length > 0) {
    lines.push('## Missing labels', '');
    lines.push(validation.missingLabels.map((label) => `- ${label}`).join('\n'), '');
  }

  if (validation.missingMilestones.length > 0) {
    lines.push('## Missing milestones', '');
    lines.push(validation.missingMilestones.map((milestone) => `- ${milestone}`).join('\n'), '');
  }

  return lines.join('\n');
}

function main(): void {
  const { values } = parseArgs({
    options: {
      plan: { type: 'string' },
      context: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  if (
    values.plan === undefined ||
    values.plan.trim() === '' ||
    values.context === undefined ||
    values.context.trim() === ''
  ) {
    process.stderr.write(
      'Usage: pnpm issues:bulk --plan <plan.json> --context <context.json> [--format markdown|json]\n',
    );
    process.exitCode = 1;

    return;
  }

  const plan = parseBulkIssuePlan(JSON.parse(readFileSync(values.plan, 'utf8')));
  const context = parseBulkIssueContext(JSON.parse(readFileSync(values.context, 'utf8')));
  const validation = validateBulkIssuePlan(plan, context);

  const rendered =
    values.format === 'json' ? `${JSON.stringify(validation, null, 2)}\n` : formatBulkIssueReportMarkdown(validation);

  process.stdout.write(rendered);

  if (!validation.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
