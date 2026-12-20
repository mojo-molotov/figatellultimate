/**
 * Pure bulk-issue plan validator and dry-run reporter: checks a planned list of GitHub issues against existing
 * issue titles, known labels and known milestones before any issue is created.
 *
 *     plan + existing GitHub state ──> validateBulkIssuePlan ──> frozen BulkIssueValidation
 *
 * Key design decisions:
 *     - Read-only dry-run validation: reports every missing label, missing milestone, blank title and duplicate
 *       title upfront so nothing is silently created on GitHub.
 *     - Case-insensitive title matching prevents accidental duplicates when re-running the same plan.
 *
 * Invariants, checked by `bulk-issues.test.ts`:
 *     - Re-running validation against already-created titles flags them as duplicates instead of creating them.
 *     - Returned validation results and lists are frozen and inputs are never mutated.
 */

/** One planned issue entry in a bulk creation plan. */
export interface BulkIssueEntry {
  readonly title: string;
  readonly body: string;
  readonly labels?: readonly string[] | undefined;
  readonly milestone?: string | undefined;
}

/** Current GitHub metadata used to validate a bulk issue plan offline. */
export interface BulkIssueContext {
  readonly existingTitles: readonly string[];
  readonly knownLabels: readonly string[];
  readonly knownMilestones: readonly string[];
}

/** Frozen dry-run validation report returned by `validateBulkIssuePlan`. */
export interface BulkIssueValidation {
  readonly toCreate: readonly BulkIssueEntry[];
  readonly duplicates: readonly string[];
  readonly missingLabels: readonly string[];
  readonly missingMilestones: readonly string[];
  readonly invalidTitles: readonly number[];
  readonly ok: boolean;
}

const normalizeTitle = (title: string): string => title.trim().toLowerCase();

/**
 * Validates a bulk issue plan against existing titles, labels and milestones without modifying GitHub.
 *
 * @param plan - Planned issues to validate.
 * @param context - Snapshot of existing issue titles, repository labels and milestone titles.
 * @returns Frozen validation report summarizing what would be created and every blocking issue.
 *
 * @example
 * const result = validateBulkIssuePlan([], { existingTitles: [], knownLabels: [], knownMilestones: [] });
 */
export function validateBulkIssuePlan(plan: readonly BulkIssueEntry[], context: BulkIssueContext): BulkIssueValidation {
  const seenTitles = new Set(context.existingTitles.map(normalizeTitle));
  const knownLabels = new Set(context.knownLabels);
  const knownMilestones = new Set(context.knownMilestones);
  const toCreate: BulkIssueEntry[] = [];
  const duplicates: string[] = [];
  const missingLabels = new Set<string>();
  const missingMilestones = new Set<string>();
  const invalidTitles: number[] = [];

  for (const [index, entry] of plan.entries()) {
    const trimmedTitle = entry.title.trim();

    if (trimmedTitle === '') {
      invalidTitles.push(index);
      continue;
    }

    const key = normalizeTitle(trimmedTitle);

    if (seenTitles.has(key)) {
      duplicates.push(trimmedTitle);
      continue;
    }

    seenTitles.add(key);

    for (const label of entry.labels ?? []) {
      if (!knownLabels.has(label)) missingLabels.add(label);
    }

    if (entry.milestone !== undefined && !knownMilestones.has(entry.milestone)) {
      missingMilestones.add(entry.milestone);
    }

    toCreate.push(Object.freeze({ ...entry, title: trimmedTitle }));
  }

  const sortedLabels = Object.freeze([...missingLabels].sort());
  const sortedMilestones = Object.freeze([...missingMilestones].sort());
  const frozenInvalid = Object.freeze(invalidTitles);
  const frozenDuplicates = Object.freeze(duplicates);

  return Object.freeze({
    toCreate: Object.freeze(toCreate),
    duplicates: frozenDuplicates,
    missingLabels: sortedLabels,
    missingMilestones: sortedMilestones,
    invalidTitles: frozenInvalid,
    ok:
      frozenInvalid.length === 0 &&
      frozenDuplicates.length === 0 &&
      sortedLabels.length === 0 &&
      sortedMilestones.length === 0,
  });
}
