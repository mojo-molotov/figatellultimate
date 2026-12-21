/**
 * Pure agent issue-readiness checker: verifies that a GitHub issue has clear scope, testable `Done when` criteria,
 * no blocker label, and is not a tracking epic before an agent starts implementation.
 *
 *     ReadyIssueInput ──> checkIssueReadiness ──> frozen IssueReadinessReport
 *
 * Invariants, checked by `tooling/__tests__/issue-readiness.test.ts`:
 *     - Tracking epics, blocked issues, missing scope, or missing `Done when` bullets always return `ready: false`.
 *     - Returned report and missing list are frozen and inputs are never mutated.
 */

/** Minimal issue fields evaluated for agent pickup readiness. */
export interface ReadyIssueInput {
  readonly number: number;
  readonly title: string;
  readonly body: string;
  readonly labels: readonly string[];
}

/** Frozen readiness evaluation returned by `checkIssueReadiness`. */
export interface IssueReadinessReport {
  readonly number: number;
  readonly ready: boolean;
  readonly missing: readonly string[];
}

/** Evaluates whether an issue is ready to be picked up autonomously by an agent. */
export function checkIssueReadiness(issue: ReadyIssueInput): IssueReadinessReport {
  const labels = new Set(issue.labels);
  const missing: string[] = [];

  if (issue.title.trim() === '') missing.push('Non-empty title');

  if (labels.has('tracking')) missing.push('Tracking issue cannot be executed directly');

  if (labels.has('state:blocked')) missing.push('Blocker label (state:blocked) must be cleared');

  if (!/##\s+Scope\b/i.test(issue.body)) {
    missing.push('Missing "## Scope" section');
  }

  const doneMatch = /##\s+Done when\b([\s\S]*?)(\n##\s+|$)/i.exec(issue.body);

  if (doneMatch === null) {
    missing.push('Missing "## Done when" section');
  } else {
    const bullets = (doneMatch[1] ?? '').match(/^\s*-\s+\S+/gm) ?? [];

    if (bullets.length === 0) {
      missing.push('At least one testable bullet under "## Done when"');
    }
  }

  return Object.freeze({
    number: issue.number,
    ready: missing.length === 0,
    missing: Object.freeze(missing),
  });
}
