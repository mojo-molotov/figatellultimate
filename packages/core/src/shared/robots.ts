/**
 * Robots directives shared by codegen, metadata, feeds and search. A frontmatter exclusion applies to all of them.
 * A collection's default governs search engines and leaves feeds and local search to their own configuration.
 *
 * Invariants, checked by `__tests__/robots.test.ts`:
 *     - Recognizes `noindex` and `none` in any case and spacing.
 *     - An explicit exclusion wins. A false flag lifts only the collection's default.
 *     - The flag changes the indexing alone: the default's other directives stay, unless the entry writes its own.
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

/** Effective robots directives and the distinction between an entry's own exclusion and an inherited default. */
export interface EntryIndexing {
  readonly robots: string | undefined;
  readonly indexed: boolean;
  readonly entryNoindex: boolean;
}

/**
 * Resolves the indexing policy of one entry while preserving its other robots directives.
 *
 * @param robots - The entry's robots directives, if any.
 * @param noindex - The entry's boolean indexing override, if any.
 * @param defaultRobots - The default robots directives for the page.
 * @returns Effective directives and indexing flags. Only an entry's own exclusion affects local search and feeds.
 * @example
 * entryIndexing('nofollow', undefined, 'noindex');
 * // { robots: 'noindex, nofollow', indexed: false, entryNoindex: false }
 */
export function entryIndexing(robots: unknown, noindex: unknown, defaultRobots?: string): EntryIndexing {
  const declared = typeof robots === 'string' && robots !== '' ? robots : undefined;
  const entryNoindex = noindex === true || forbidsIndexing(declared);
  const indexed = !(entryNoindex || (noindex !== false && forbidsIndexing(defaultRobots)));
  const effective = declared ?? defaultRobots;

  if (indexed === !forbidsIndexing(effective)) return { robots: effective, indexed, entryNoindex };

  const directives = (effective ?? '').split(',').map((directive) => directive.trim());

  // Only a default can be lifted here, by `noindex: false`: what it says besides the indexing still holds.
  if (indexed) {
    const kept = new Set(
      directives
        .filter((directive) => directive !== '' && !/^noindex$/i.test(directive))
        .map((directive) => (/^none$/i.test(directive) ? 'nofollow' : directive)),
    );

    return { robots: kept.size === 0 ? undefined : [...kept].join(', '), indexed, entryNoindex };
  }

  const otherDirectives = directives.filter((directive) => directive !== '' && !/^(?:index|all)$/i.test(directive));

  return { robots: ['noindex', ...otherDirectives].join(', '), indexed, entryNoindex };
}
