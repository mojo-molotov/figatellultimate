/**
 * Pure project-field derivation and diff helpers: compute derived `area`, `effort`, `milestone` and `wave` fields
 * from repository metadata while never overwriting manual fields like reviewed priorities.
 *
 *     issue metadata + wave map ──> deriveProjectFields ──> DerivedProjectFields
 *     current fields + derived  ──> diffProjectFields   ──> frozen ProjectFieldChange[]
 *
 * Key design decisions:
 *     - Deterministic and idempotent: running `deriveProjectFields` and `diffProjectFields` twice on the updated
 *       values produces zero changes.
 *     - Manual fields (such as `priority`, `horizon`, `status`) are outside the derived key set and therefore never
 *       emitted as diffs or overwritten.
 *
 * Invariants, checked by `project-fields.test.ts`:
 *     - Applying the returned diff and diffing again always yields an empty list.
 *     - Missing labels or milestones yield `undefined` rather than fabricated defaults.
 */

/** Minimal issue input consumed by `deriveProjectFields`. */
export interface FieldSourceIssue {
  readonly number: number;
  readonly state: 'open' | 'closed';
  readonly labels: readonly string[];
  readonly milestone?: string | undefined;
}

/** Derived GitHub Project fields computed from repository metadata. */
export interface DerivedProjectFields {
  readonly area?: string | undefined;
  readonly effort?: string | undefined;
  readonly milestone?: string | undefined;
  readonly wave?: string | undefined;
}

/** One derived field whose value changed relative to the current project item. */
export interface ProjectFieldChange {
  readonly field: keyof DerivedProjectFields;
  readonly from: string | undefined;
  readonly to: string | undefined;
}

const DERIVED_KEYS: readonly (keyof DerivedProjectFields)[] = ['area', 'effort', 'milestone', 'wave'];

function firstPrefixedValue(labels: readonly string[], prefix: string): string | undefined {
  const match = labels.find((label) => label.startsWith(prefix));

  return match === undefined ? undefined : match.slice(prefix.length);
}

/**
 * Derives `area`, `effort`, `milestone` and optional `wave` fields from an issue's labels and milestone.
 *
 * @param issue - Issue metadata snapshot from the repository.
 * @param waveByIssue - Optional lookup mapping issue numbers to tracking-issue wave labels.
 * @returns A frozen `DerivedProjectFields` object with only present derived values.
 *
 * @example
 * const fields = deriveProjectFields({ number: 12, state: 'open', labels: ['area:core', 'effort:S'] });
 */
export function deriveProjectFields(
  issue: FieldSourceIssue,
  waveByIssue: ReadonlyMap<number, string> = new Map(),
): DerivedProjectFields {
  const area = firstPrefixedValue(issue.labels, 'area:');
  const effort = firstPrefixedValue(issue.labels, 'effort:');
  const milestone = issue.milestone;
  const wave = waveByIssue.get(issue.number);

  return Object.freeze({
    ...(area === undefined ? {} : { area }),
    ...(effort === undefined ? {} : { effort }),
    ...(milestone === undefined ? {} : { milestone }),
    ...(wave === undefined ? {} : { wave }),
  });
}

/**
 * Computes the minimal list of derived-field updates without touching manual fields (e.g. `priority`, `horizon`).
 *
 * @param current - Existing field map on the GitHub Project item.
 * @param derived - Result of `deriveProjectFields`.
 * @returns Frozen list of field changes; empty when already up to date.
 *
 * @example
 * const changes = diffProjectFields({ priority: 'P1' }, { area: 'core' });
 */
export function diffProjectFields(
  current: Readonly<Record<string, string | undefined>>,
  derived: DerivedProjectFields,
): readonly ProjectFieldChange[] {
  const changes: ProjectFieldChange[] = [];

  for (const field of DERIVED_KEYS) {
    const from = current[field];
    const to = derived[field];

    if (from !== to) {
      changes.push(Object.freeze({ field, from, to }));
    }
  }

  return Object.freeze(changes);
}
