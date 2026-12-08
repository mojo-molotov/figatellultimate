/**
 * Robots directive helpers shared by core, codegen, site and the search pipeline so every consumer excludes the exact
 * same entries from sitemaps, feeds and search.
 *
 * Invariants, checked by `__tests__/robots.test.ts`:
 *     - Recognizes `noindex` and `none` in any case and spacing.
 *     - Ignores unrelated directives and non-string values.
 */

/**
 * Whether robots directives forbid indexing (`noindex`, or `none`, which also implies `nofollow`).
 *
 * @param robots - An entry's raw robots field, if any.
 * @returns `true` when the value is a string containing `noindex` or `none` (case-insensitive, comma-separated).
 *
 * @example
 * forbidsIndexing('noindex, follow'); // true
 * forbidsIndexing('index, follow'); // false
 */
export function forbidsIndexing(robots: unknown): boolean {
  return (
    typeof robots === 'string' &&
    robots.split(',').some((directive) => {
      const token = directive.trim().toLowerCase();

      return token === 'noindex' || token === 'none';
    })
  );
}
