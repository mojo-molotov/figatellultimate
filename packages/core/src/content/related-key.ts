/**
 * An explicit related key, as an author writes it: `news/launch` for an entry of the same collection,
 * `pages:docs/setup` for one of another.
 *
 * Key design decision: the collection is a prefix before a colon, which no folder or file name may hold: a key never
 * reads two ways, and one without a prefix keeps meaning its own collection.
 *
 * Invariants, checked by `assemble.test.ts` and `related.test.ts`:
 *     - An entry's own collection written as a prefix is the same key as without it.
 */

/** The entry a related key names. */
interface RelatedTarget {
  readonly collection: string;
  readonly key: string;
}

/**
 * Reads a related key.
 *
 * @param written - The key as written in the frontmatter.
 * @param own - The collection of the entry writing it.
 * @returns The collection and the key it names, whether they exist or not.
 *
 * @example
 * relatedTargetOf('pages:docs/setup', 'blog'); // { collection: 'pages', key: 'docs/setup' }
 */
export function relatedTargetOf(written: string, own: string): RelatedTarget {
  const colon = written.indexOf(':');

  return colon === -1
    ? { collection: own, key: written }
    : { collection: written.slice(0, colon), key: written.slice(colon + 1) };
}
