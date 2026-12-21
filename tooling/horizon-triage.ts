/**
 * Pure backlog horizon classifier for `Now` / `Next` / `Later` triage: applies deterministic rules to issue labels
 * and milestones so triage reviews stay reproducible before updating GitHub Projects.
 *
 *     TriageIssue[] ──> classifyHorizon ──> 'Now' | 'Next' | 'Later'
 *                   └─> buildHorizonTriageTable ──> Markdown triage table
 *
 * Invariants, checked by `tooling/__tests__/horizon-triage.test.ts`:
 *     - Blocked items, tracking epics, and `effort:L` speculative items never land in `Now` unless explicitly active.
 *     - Bugs and unblocked `effort:S` items in non-later milestones default to `Now` or `Next` deterministically.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Planning horizon bucket used on the roadmap board. */
export type PlanningHorizon = 'Now' | 'Next' | 'Later';

/** Minimal issue metadata consumed by `classifyHorizon`. */
export interface TriageIssue {
  readonly number: number;
  readonly title: string;
  readonly labels: readonly string[];
  readonly milestone?: string | undefined;
}

/** Classified triage row returned by `classifyBacklogHorizons`. */
export interface ClassifiedIssue {
  readonly number: number;
  readonly title: string;
  readonly horizon: PlanningHorizon;
  readonly reason: string;
}

const LATER_MILESTONES = new Set(['figatellultimate studio', 'Ecosystem and migration']);

/** Classifies a single issue into `Now`, `Next`, or `Later` with a short deterministic reason. */
export function classifyHorizon(issue: TriageIssue): ClassifiedIssue {
  const labels = new Set(issue.labels);

  if (labels.has('tracking')) {
    return Object.freeze({
      number: issue.number,
      title: issue.title,
      horizon: 'Later',
      reason: 'Tracking issue',
    });
  }

  if (labels.has('state:blocked')) {
    return Object.freeze({
      number: issue.number,
      title: issue.title,
      horizon: 'Later',
      reason: 'Blocked',
    });
  }

  if (issue.milestone !== undefined && LATER_MILESTONES.has(issue.milestone)) {
    return Object.freeze({
      number: issue.number,
      title: issue.title,
      horizon: 'Later',
      reason: `Long-horizon milestone (${issue.milestone})`,
    });
  }

  if (labels.has('bug') || labels.has('effort:S')) {
    return Object.freeze({
      number: issue.number,
      title: issue.title,
      horizon: 'Now',
      reason: labels.has('bug') ? 'Bug fix' : 'Small effort quick win',
    });
  }

  if (labels.has('effort:M')) {
    return Object.freeze({
      number: issue.number,
      title: issue.title,
      horizon: 'Next',
      reason: 'Medium effort candidate',
    });
  }

  return Object.freeze({
    number: issue.number,
    title: issue.title,
    horizon: 'Later',
    reason: 'Large or unestimated effort',
  });
}

/** Classifies every issue in `issues` and sorts deterministically by horizon then issue number. */
export function classifyBacklogHorizons(issues: readonly TriageIssue[]): readonly ClassifiedIssue[] {
  const order: Readonly<Record<PlanningHorizon, number>> = { Now: 0, Next: 1, Later: 2 };

  return Object.freeze(
    issues.map(classifyHorizon).sort((a, b) => order[a.horizon] - order[b.horizon] || a.number - b.number),
  );
}

/** Formats classified issues as a reviewable Markdown table. */
export function formatHorizonTriageMarkdown(classified: readonly ClassifiedIssue[]): string {
  const lines: string[] = ['| Issue | Horizon | Title | Reason |', '| --- | --- | --- | --- |'];

  for (const row of classified) {
    lines.push(`| #${String(row.number)} | ${row.horizon} | ${row.title} | ${row.reason} |`);
  }

  lines.push('');

  return lines.join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON array of `TriageIssue` objects without type assertions. */
export function parseTriageIssues(raw: unknown): readonly TriageIssue[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('Expected triage issues to be a JSON array.');
  }

  const out: TriageIssue[] = [];

  for (const [index, item] of raw.entries()) {
    if (!isRecord(item)) {
      throw new TypeError(`Expected triage issue at index ${String(index)} to be an object.`);
    }

    const num = item['number'];
    const title = item['title'];
    const labels = item['labels'];
    const milestone = item['milestone'];

    if (
      typeof num !== 'number' ||
      typeof title !== 'string' ||
      !Array.isArray(labels) ||
      labels.some((label) => typeof label !== 'string') ||
      (milestone !== undefined && typeof milestone !== 'string')
    ) {
      throw new TypeError(`Invalid triage issue at index ${String(index)}.`);
    }

    out.push(
      Object.freeze({
        number: num,
        title,
        labels: Object.freeze(labels.filter((label): label is string => typeof label === 'string')),
        ...(milestone === undefined ? {} : { milestone }),
      }),
    );
  }

  return Object.freeze(out);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      input: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  if (values.input === undefined || values.input.trim() === '') {
    process.stderr.write('Usage: node tooling/horizon-triage.ts --input <issues.json> [--format markdown|json]\n');
    process.exitCode = 1;

    return;
  }

  const issues = parseTriageIssues(JSON.parse(readFileSync(values.input, 'utf8')));
  const classified = classifyBacklogHorizons(issues);

  process.stdout.write(
    values.format === 'json' ? `${JSON.stringify(classified, null, 2)}\n` : formatHorizonTriageMarkdown(classified),
  );
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
