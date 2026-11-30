/**
 * Each entry's related entries: those of its collection and language sharing the most of its terms, as the
 * collection weighs them (`related` in its declaration).
 *
 *     an entry ──> every other entry of its language ──> Σ weight × terms shared ──> the best `limit`, recent first
 *
 * Key design decisions:
 *     - A score from the reference fields only, weighed as declared (`{ tags: 2, authors: 1 }`): taxonomies are what
 *       the content says it is about; its words are not compared (no text similarity to tune nor to explain).
 *     - Never a part of its own series (a term of an ordered taxonomy shared): the series' box and pager link it
 *       already.
 *     - Never a reserved entry (its dedicated page is no article), another language, nor a score of zero: a
 *       related entry has something in common.
 *     - Equal scores: the most recent first (the collection's `publishedTime` field), then by key, so that every
 *       build gives the same order.
 *     - At build time, pure: the generated index carries each entry's related URLs; nothing is computed on a page.
 *
 * Invariants (`related.test.ts`): ranked by the weight of shared terms; the limit kept, the most recent first among
 * equals, deterministic; never itself, an entry sharing nothing, another language, a reserved entry or a part of its
 * series; nothing without a declaration.
 */
import type { Collection } from '../declarations/collection.js';
import type { Taxonomy } from '../declarations/taxonomy.js';
import { compareText } from '../shared/diagnostics.js';
import type { Entry } from './assemble.js';

/** What `relatedOf` reads: a collection's kept entries, its declaration, and the taxonomies its fields reference. */
export interface RelatedInput {
  readonly entries: readonly Entry[];
  readonly collection: Collection;
  readonly taxonomies: Readonly<Record<string, Taxonomy>>;
}

/**
 * Each entry's related entries.
 *
 * @param input - The collection's kept entries, its declaration and the taxonomies.
 * @returns Every entry's related entries, best first, at most the declared limit; none without a declaration.
 *
 * @example
 * relatedOf({ entries, collection: config.collections.blog, taxonomies: config.taxonomies }).get(post);
 * // [the post sharing two tags, the one sharing a tag, …]
 */
export function relatedOf(input: RelatedInput): ReadonlyMap<Entry, readonly Entry[]> {
  const { entries, collection, taxonomies } = input;
  const result = new Map<Entry, readonly Entry[]>();
  const related = collection.related;

  if (related === null) {
    for (const entry of entries) result.set(entry, []);

    return result;
  }

  // The fields of an ordered taxonomy (a series): an entry sharing one of their terms is a part of the same series.
  const ordered = Object.entries(collection.references)
    .filter(([, taxonomy]) => (taxonomies[taxonomy]?.ordered ?? null) !== null)
    .map(([field]) => field);
  const dateOf = (entry: Entry): string => {
    const field = collection.metadata.publishedTime;
    const value = field === undefined ? undefined : entry.data[field];

    return typeof value === 'string' ? value : '';
  };
  const shares = (a: Entry, b: Entry, field: string): number => {
    const theirs = new Set(b.terms[field] ?? []);

    return (a.terms[field] ?? []).filter((term) => theirs.has(term)).length;
  };

  for (const entry of entries) {
    const scored = entries
      .filter(
        (other) =>
          other !== entry &&
          other.descriptor.locale === entry.descriptor.locale &&
          !other.descriptor.reserved &&
          ordered.every((field) => shares(entry, other, field) === 0),
      )
      .map((other) => ({
        other,
        score: Object.entries(related.weights).reduce(
          (sum, [field, weight]) => sum + weight * shares(entry, other, field),
          0,
        ),
      }))
      .filter(({ score }) => score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          compareText(dateOf(b.other), dateOf(a.other)) ||
          compareText(a.other.descriptor.key, b.other.descriptor.key),
      );

    result.set(
      entry,
      scored.slice(0, related.limit).map(({ other }) => other),
    );
  }

  return result;
}
