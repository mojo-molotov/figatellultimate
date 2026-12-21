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
