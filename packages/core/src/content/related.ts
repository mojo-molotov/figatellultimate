/**
 * Each entry's related entries: those of its collection and language sharing the most of its terms, as the
 * collection weighs them (`related` in its declaration).
 *
 *     an entry ──> every other entry of its language ──> Σ weight × terms shared ──> the best `limit`, recent first
 *
 * Key design decisions:
 *     - `manual` keeps only the entry's explicit keys, in their written order; `override` uses that list when present,
 *       an empty list included, and the automatic score otherwise. Explicit keys resolve in the entry's own locale.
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
 * Invariants, checked by `related.test.ts`:
 *     - Manual order and empty overrides win over scoring; the limit applies to every mode.
 *     - Automatic ranking is deterministic: shared terms' weight, then the most recent among equals.
 *     - An automatic entry never lists itself, another language, a reserved entry or a part of its own series.
 */
import type { Collection } from '../declarations/collection.js';
import type { Taxonomy } from '../declarations/taxonomy.js';
import { publishedTimeOf } from './published-time.js';
import { compareText } from '../shared/diagnostics.js';
import { explicitRelatedOf, type Entry } from './assemble.js';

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

  const explicitByKey = new Map<string, Entry>();

  if (related.mode !== 'auto') {
    for (const entry of entries) explicitByKey.set(`${entry.descriptor.locale}\u0000${entry.descriptor.key}`, entry);
  }

  const explicitOf = (entry: Entry): readonly Entry[] | undefined => {
    const keys = explicitRelatedOf(collection, entry.data)?.value;

    if (!Array.isArray(keys)) return undefined;

    return keys
      .flatMap((key) => {
        if (typeof key !== 'string') return [];

        const other = explicitByKey.get(`${entry.descriptor.locale}\u0000${key}`);

        return other === undefined ? [] : [other];
      })
      .slice(0, related.limit);
  };

  // The fields of an ordered taxonomy (a series): an entry sharing one of their terms is a part of the same series.
  const ordered = Object.entries(collection.references)
    .filter(([, taxonomy]) => (taxonomies[taxonomy]?.ordered ?? null) !== null)
    .map(([field]) => field);

  const weightEntries = Object.entries(related.weights);
  const dateField = collection.metadata.publishedTime;
  const dateInfo = new Map<Entry, { readonly raw: string; readonly time: number }>();

  for (const entry of entries) {
    const value = dateField === undefined ? undefined : entry.data[dateField];
    const raw = typeof value === 'string' ? value : '';

    dateInfo.set(entry, { raw, time: publishedTimeOf(entry, collection) });
  }

  // Inverted index per locale: `(field, term) -> non-reserved entries` so scoring only visits entries sharing a term.
  const byLocale = new Map<string, Map<string, Entry[]>>();

  for (const entry of entries) {
    if (entry.descriptor.reserved) continue;

    let localeIndex = byLocale.get(entry.descriptor.locale);

    if (localeIndex === undefined) {
      localeIndex = new Map<string, Entry[]>();
      byLocale.set(entry.descriptor.locale, localeIndex);
    }

    for (const [field] of weightEntries) {
      const uniqueTerms = new Set(entry.terms[field] ?? []);

      for (const term of uniqueTerms) {
        const key = `${field}\u0000${term}`;
        const bucket = localeIndex.get(key);

        if (bucket === undefined) localeIndex.set(key, [entry]);
        else bucket.push(entry);
      }
    }
  }

  const sharesOrdered = (a: Entry, b: Entry): boolean => {
    for (const field of ordered) {
      const aTerms = a.terms[field];
      const bTerms = b.terms[field];

      if (aTerms === undefined || aTerms.length === 0 || bTerms === undefined || bTerms.length === 0) continue;

      for (const term of aTerms) if (bTerms.includes(term)) return true;
    }

    return false;
  };

  for (const entry of entries) {
    const explicit = explicitOf(entry);

    if (explicit !== undefined) {
      result.set(entry, explicit);
      continue;
    }

    if (related.mode === 'manual') {
      result.set(entry, []);
      continue;
    }

    const localeIndex = byLocale.get(entry.descriptor.locale);

    if (localeIndex === undefined) {
      result.set(entry, []);
      continue;
    }

    const scores = new Map<Entry, number>();

    for (const [field, weight] of weightEntries) {
      for (const term of entry.terms[field] ?? []) {
        const bucket = localeIndex.get(`${field}\u0000${term}`);

        if (bucket === undefined) continue;

        for (const other of bucket) {
          if (other === entry) continue;

          scores.set(other, (scores.get(other) ?? 0) + weight);
        }
      }
    }

    const scored: { readonly other: Entry; readonly score: number }[] = [];

    for (const [other, score] of scores) {
      if (score > 0 && !sharesOrdered(entry, other)) scored.push({ other, score });
    }

    const compare = (
      a: { readonly other: Entry; readonly score: number },
      b: { readonly other: Entry; readonly score: number },
    ): number => {
      const diff = b.score - a.score;

      if (diff !== 0) return diff;

      const aDate = dateInfo.get(a.other);
      const bDate = dateInfo.get(b.other);
      const aTime = aDate?.time ?? Number.NEGATIVE_INFINITY;
      const bTime = bDate?.time ?? Number.NEGATIVE_INFINITY;

      if (aTime !== bTime) return bTime - aTime;

      return (
        compareText(bDate?.raw ?? '', aDate?.raw ?? '') || compareText(a.other.descriptor.key, b.other.descriptor.key)
      );
    };

    const best: { readonly other: Entry; readonly score: number }[] = [];

    for (const candidate of scored) {
      if (related.limit === 0) break;

      if (best.length < related.limit) {
        best.push(candidate);
        best.sort(compare);
      } else if (compare(candidate, best.at(-1) ?? candidate) < 0) {
        best[best.length - 1] = candidate;
        best.sort(compare);
      }
    }

    result.set(
      entry,
      best.map(({ other }) => other),
    );
  }

  return result;
}
