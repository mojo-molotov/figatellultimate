/**
 * Pure duplicate-work detector: checks whether a candidate issue/file set collides with already-active PRs or
 * branches claimed by developers or other agents before starting implementation.
 *
 *     candidate + activeClaims[] ──> detectWorkCollisions ──> frozen WorkCollisionReport
 *
 * Invariants, checked by `tooling/__tests__/work-claim-check.test.ts`:
 *     - Any shared issue number or overlapping file path produces a collision finding.
 *     - Returned report and arrays are frozen and inputs are never mutated.
 */

/** One active branch or pull request claiming issues and file paths. */
export interface WorkClaim {
  readonly id: string;
  readonly owner: string;
  readonly issues: readonly number[];
  readonly files: readonly string[];
}

/** One collision detected against an existing claim. */
export interface WorkCollision {
  readonly claimId: string;
  readonly owner: string;
  readonly sharedIssues: readonly number[];
  readonly sharedFiles: readonly string[];
}

/** Frozen collision report returned by `detectWorkCollisions`. */
export interface WorkCollisionReport {
  readonly collisions: readonly WorkCollision[];
  readonly ok: boolean;
}

const normalizePath = (file: string): string => file.replaceAll('\\', '/').replace(/^\.\//, '').trim();

/** Detects issue and file collisions between `candidate` and `activeClaims`. */
export function detectWorkCollisions(
  candidate: { readonly issues: readonly number[]; readonly files: readonly string[] },
  activeClaims: readonly WorkClaim[],
): WorkCollisionReport {
  const targetIssues = new Set(candidate.issues);
  const targetFiles = new Set(candidate.files.map(normalizePath));
  const collisions: WorkCollision[] = [];

  for (const claim of activeClaims) {
    const sharedIssues = [...new Set(claim.issues.filter((num) => targetIssues.has(num)))].sort((a, b) => a - b);
    const sharedFiles = [...new Set(claim.files.map(normalizePath).filter((file) => targetFiles.has(file)))].sort();

    if (sharedIssues.length === 0 && sharedFiles.length === 0) continue;

    collisions.push(
      Object.freeze({
        claimId: claim.id,
        owner: claim.owner,
        sharedIssues: Object.freeze(sharedIssues),
        sharedFiles: Object.freeze(sharedFiles),
      }),
    );
  }

  collisions.sort((a, b) => a.claimId.localeCompare(b.claimId));

  return Object.freeze({
    collisions: Object.freeze(collisions),
    ok: collisions.length === 0,
  });
}
