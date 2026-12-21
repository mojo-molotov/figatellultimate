/**
 * Deterministic last-modified date resolver: picks the canonical modification date following the documented source
 * precedence (frontmatter first, then Git history, then filesystem mtime).
 *
 *     { frontmatter, git, filesystem } ──> resolveLastModified ──> { date, source } | undefined
 *
 * Key design decisions:
 *     - Pure and deterministic across machines: takes explicit candidate strings rather than shelling out to `git`
 *       or reading filesystem metadata.
 *     - Marks the winning source explicitly (`'frontmatter' | 'git' | 'filesystem'`) so callers can surface
 *       shallow-clone fallbacks in logs and reports.
 *
 * Invariants, checked by `last-modified.test.ts`:
 *     - Frontmatter always wins over Git and filesystem; Git always wins over filesystem.
 *     - Blank or invalid date strings are skipped cleanly instead of throwing.
 *     - Returned objects are frozen.
 */

/** Source that supplied the chosen last-modified date. */
export type LastModifiedSource = 'frontmatter' | 'git' | 'filesystem';

/** Candidate modification dates for one content file. */
export interface LastModifiedCandidates {
  readonly frontmatter?: string | undefined;
  readonly git?: string | undefined;
  readonly filesystem?: string | undefined;
}

/** Resolved modification date and the source that provided it. */
export interface ResolvedLastModified {
  readonly date: string;
  readonly source: LastModifiedSource;
}

function validDateString(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;

  const trimmed = value.trim();

  if (trimmed === '' || Number.isNaN(Date.parse(trimmed))) return undefined;

  return trimmed;
}

/**
 * Resolves the last-modified date using deterministic precedence: frontmatter -> git -> filesystem.
 *
 * @param candidates - Optional candidate date strings from each source.
 * @returns Frozen `{ date, source }` for the highest-priority valid candidate, or `undefined` if none are valid.
 *
 * @example
 * const resolved = resolveLastModified({ git: '2026-12-01', filesystem: '2026-12-20' });
 */
export function resolveLastModified(candidates: LastModifiedCandidates): ResolvedLastModified | undefined {
  const ordered: readonly (readonly [LastModifiedSource, string | undefined])[] = [
    ['frontmatter', candidates.frontmatter],
    ['git', candidates.git],
    ['filesystem', candidates.filesystem],
  ];

  for (const [source, raw] of ordered) {
    const date = validDateString(raw);

    if (date !== undefined) {
      return Object.freeze({ date, source });
    }
  }

  return undefined;
}
