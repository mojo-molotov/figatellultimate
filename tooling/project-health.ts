/**
 * Pure, read-only project health checker: compares open repository issues, project board items and tracking issue
 * plans to surface drift without ever mutating GitHub state.
 *
 *     issues + project items + tracking plans ──> checkProjectHealth ──> frozen ProjectHealthReport
 *
 * Key design decisions:
 *     - Read-only and pure: takes plain JSON snapshots so it is deterministic and testable offline on sample data.
 *     - Surfaces four concrete drift classes: open issues missing from the project, items missing required fields,
 *       orphaned items pointing to unknown/closed issues, and tracking issues whose listed plan differs from actual
 *       sub-issues.
 *
 * Invariants, checked by `project-health.test.ts`:
 *     - Inputs are never mutated and every list in the returned report is sorted and frozen.
 *     - A clean snapshot returns zero findings in every category.
 */

/** Minimal issue record consumed by `checkProjectHealth`. */
export interface HealthIssue {
  readonly number: number;
  readonly state: 'open' | 'closed';
}

/** Minimal project board item record consumed by `checkProjectHealth`. */
export interface HealthProjectItem {
  readonly issueNumber: number;
  readonly fields: Readonly<Record<string, string | undefined>>;
}

/** Comparison record for a tracking issue's planned vs. actual sub-issues. */
export interface HealthTrackingIssue {
  readonly number: number;
  readonly plannedSubIssues: readonly number[];
  readonly actualSubIssues: readonly number[];
}

/** Input snapshot for `checkProjectHealth`. */
export interface ProjectHealthInput {
  readonly issues: readonly HealthIssue[];
  readonly projectItems: readonly HealthProjectItem[];
  readonly requiredFields: readonly string[];
  readonly trackingIssues?: readonly HealthTrackingIssue[] | undefined;
}

/** Drift details for one project item missing required fields. */
export interface MissingFieldsFinding {
  readonly issueNumber: number;
  readonly missing: readonly string[];
}

/** Drift details for one tracking issue whose plan differs from its actual sub-issues. */
export interface TrackingDriftFinding {
  readonly trackingIssue: number;
  readonly missingFromPlan: readonly number[];
  readonly missingFromSubIssues: readonly number[];
}

/** Frozen report returned by `checkProjectHealth`. */
export interface ProjectHealthReport {
  readonly missingFromProject: readonly number[];
  readonly missingFields: readonly MissingFieldsFinding[];
  readonly orphanedItems: readonly number[];
  readonly trackingDrift: readonly TrackingDriftFinding[];
}

const sortNumbers = (values: Iterable<number>): readonly number[] => Object.freeze([...values].sort((a, b) => a - b));

/**
 * Checks a GitHub Project snapshot against repository issues and tracking plans without mutating state.
 *
 * @param input - Repository issues, project items, required field names and optional tracking issue plans.
 * @returns A frozen report listing missing issues, missing required fields, orphaned items and tracking drift.
 *
 * @example
 * const report = checkProjectHealth({ issues: [], projectItems: [], requiredFields: ['Status'] });
 */
export function checkProjectHealth(input: ProjectHealthInput): ProjectHealthReport {
  const issueStates = new Map<number, 'open' | 'closed'>();

  for (const issue of input.issues) {
    issueStates.set(issue.number, issue.state);
  }

  const projectIssueNumbers = new Set(input.projectItems.map((item) => item.issueNumber));

  const missingFromProject = sortNumbers(
    input.issues
      .filter((issue) => issue.state === 'open' && !projectIssueNumbers.has(issue.number))
      .map((issue) => issue.number),
  );

  const missingFields: MissingFieldsFinding[] = [];

  for (const item of input.projectItems) {
    const missing = input.requiredFields.filter((field) => {
      const value = item.fields[field];

      return value === undefined || value.trim() === '';
    });

    if (missing.length > 0) {
      missingFields.push(Object.freeze({ issueNumber: item.issueNumber, missing: Object.freeze([...missing]) }));
    }
  }

  missingFields.sort((a, b) => a.issueNumber - b.issueNumber);

  const orphanedItems = sortNumbers(
    input.projectItems.filter((item) => issueStates.get(item.issueNumber) !== 'open').map((item) => item.issueNumber),
  );

  const trackingDrift: TrackingDriftFinding[] = [];

  for (const tracking of input.trackingIssues ?? []) {
    const planned = new Set(tracking.plannedSubIssues);
    const actual = new Set(tracking.actualSubIssues);
    const missingFromPlan = sortNumbers([...actual].filter((num) => !planned.has(num)));
    const missingFromSubIssues = sortNumbers([...planned].filter((num) => !actual.has(num)));

    if (missingFromPlan.length > 0 || missingFromSubIssues.length > 0) {
      trackingDrift.push(
        Object.freeze({
          trackingIssue: tracking.number,
          missingFromPlan,
          missingFromSubIssues,
        }),
      );
    }
  }

  trackingDrift.sort((a, b) => a.trackingIssue - b.trackingIssue);

  return Object.freeze({
    missingFromProject,
    missingFields: Object.freeze(missingFields),
    orphanedItems,
    trackingDrift: Object.freeze(trackingDrift),
  });
}
