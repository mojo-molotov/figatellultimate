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
  readonly assignees?: readonly string[] | undefined;
  readonly labels?: readonly string[] | undefined;
  readonly stateReason?: 'completed' | 'not_planned' | 'reopened' | null | undefined;
  readonly updatedAt?: string | undefined;
  readonly hasOpenPr?: boolean | undefined;
}

/** Minimal pull request record consumed by `checkProjectHealth` assignment-drift checks. */
export interface HealthPullRequest {
  readonly number: number;
  readonly state: 'open' | 'closed' | 'merged';
  readonly draft: boolean;
  readonly assignees: readonly string[];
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
  readonly pullRequests?: readonly HealthPullRequest[] | undefined;
  /** Reference ISO timestamp for stale-claim evaluation; stale checks are skipped when omitted. */
  readonly now?: string | undefined;
  /** Age in days after which an assigned open issue without an open PR is flagged stale. Defaults to 14. */
  readonly staleClaimDays?: number | undefined;
  /** Labels exempting an assigned open issue from stale-claim drift. Defaults to `['state:blocked', 'user-testing']`. */
  readonly staleClaimExemptLabels?: readonly string[] | undefined;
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

/** Assignment hygiene findings returned inside `ProjectHealthReport`. */
export interface AssignmentDriftReport {
  readonly unassignedInProgress: readonly number[];
  readonly staleAssignedIssues: readonly number[];
  readonly unassignedCompletedIssues: readonly number[];
  readonly unassignedReadyPullRequests: readonly number[];
}

/** Frozen report returned by `checkProjectHealth`. */
export interface ProjectHealthReport {
  readonly missingFromProject: readonly number[];
  readonly missingFields: readonly MissingFieldsFinding[];
  readonly orphanedItems: readonly number[];
  readonly trackingDrift: readonly TrackingDriftFinding[];
  readonly assignmentDrift: AssignmentDriftReport;
}

const DEFAULT_STALE_CLAIM_DAYS = 14;
const DEFAULT_STALE_CLAIM_EXEMPT_LABELS = Object.freeze(['state:blocked', 'user-testing']);
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const sortNumbers = (values: Iterable<number>): readonly number[] => Object.freeze([...values].sort((a, b) => a - b));

/**
 * Checks a GitHub Project snapshot against repository issues and tracking plans without mutating state.
 *
 * @param input - Repository issues, project items, required field names and optional tracking issue plans.
 * @returns A frozen report listing missing issues, missing required fields, orphaned items, tracking drift and assignment drift.
 *
 * @example
 * const report = checkProjectHealth({ issues: [], projectItems: [], requiredFields: ['Status'] });
 */
export function checkProjectHealth(input: ProjectHealthInput): ProjectHealthReport {
  const issueStates = new Map<number, 'open' | 'closed'>();
  const issuesByNumber = new Map<number, HealthIssue>();

  for (const issue of input.issues) {
    issueStates.set(issue.number, issue.state);
    issuesByNumber.set(issue.number, issue);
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

  const unassignedInProgress = sortNumbers(
    input.projectItems
      .filter((item) => {
        if (item.fields['Status']?.trim().toLowerCase() !== 'in progress') return false;

        const issue = issuesByNumber.get(item.issueNumber);

        return issue?.state === 'open' && issue.assignees !== undefined && issue.assignees.length === 0;
      })
      .map((item) => item.issueNumber),
  );

  const nowMs = input.now === undefined ? Number.NaN : Date.parse(input.now);
  const staleThresholdMs = (input.staleClaimDays ?? DEFAULT_STALE_CLAIM_DAYS) * MS_PER_DAY;
  const exemptLabels = new Set(input.staleClaimExemptLabels ?? DEFAULT_STALE_CLAIM_EXEMPT_LABELS);

  const staleAssignedIssues = Number.isNaN(nowMs)
    ? Object.freeze([])
    : sortNumbers(
        input.issues
          .filter((issue) => {
            if (issue.state !== 'open') return false;

            if (issue.assignees === undefined || issue.assignees.length === 0) return false;

            if (issue.hasOpenPr === true) return false;

            if ((issue.labels ?? []).some((label) => exemptLabels.has(label))) return false;

            if (issue.updatedAt === undefined) return false;

            const updatedMs = Date.parse(issue.updatedAt);

            return !Number.isNaN(updatedMs) && nowMs - updatedMs >= staleThresholdMs;
          })
          .map((issue) => issue.number),
      );

  const unassignedCompletedIssues = sortNumbers(
    input.issues
      .filter(
        (issue) =>
          issue.state === 'closed' &&
          issue.stateReason === 'completed' &&
          issue.assignees !== undefined &&
          issue.assignees.length === 0,
      )
      .map((issue) => issue.number),
  );

  const unassignedReadyPullRequests = sortNumbers(
    (input.pullRequests ?? [])
      .filter((pr) => pr.state === 'open' && !pr.draft && pr.assignees.length === 0)
      .map((pr) => pr.number),
  );

  return Object.freeze({
    missingFromProject,
    missingFields: Object.freeze(missingFields),
    orphanedItems,
    trackingDrift: Object.freeze(trackingDrift),
    assignmentDrift: Object.freeze({
      unassignedInProgress,
      staleAssignedIssues,
      unassignedCompletedIssues,
      unassignedReadyPullRequests,
    }),
  });
}
