/**
 * Each entry's related entries: those of its collection and language sharing the most of its terms, as the
 * collection weighs them (`related` in its declaration), or those its author lists, of any collection.
 *
 *     an entry ──> every other entry of its language ──> Σ weight × terms shared ──> the best `limit`, recent first
 *
 * Key design decisions:
 *     - `manual` keeps only the entry's explicit keys, in their written order; `override` uses that list when present,
 *       an empty list included, and the automatic score otherwise. Explicit keys resolve in the entry's own locale,
 *       in its collection or the one they name (`pages:docs/setup`): an author's choice has no reason to stop at a
 *       collection, a score does, since two collections share neither their fields nor their weights.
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
import { relatedTargetOf } from './related-key.js';

/** What `relatedOf` reads: a collection's kept entries, its declaration, and the taxonomies its fields reference. */
export interface RelatedInput {
  readonly entries: readonly Entry[];
  /** The kept entries of every collection, which an explicit list may name; default `entries`. */
  readonly all?: readonly Entry[] | undefined;
  readonly collection: Collection;
  readonly taxonomies: Readonly<Record<string, Taxonomy>>;
}

/** The highest score first, then the place among equals. */
const compareCandidates = (
  a: { readonly score: number; readonly place: number },
  b: { readonly score: number; readonly place: number },
): number => b.score - a.score || a.place - b.place;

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
    for (const entry of input.all ?? entries) {
      const { collection: name, locale, key } = entry.descriptor;

      explicitByKey.set(`${locale}\u0000${name}\u0000${key}`, entry);
    }
  }

  const explicitOf = (entry: Entry): readonly Entry[] | undefined => {
    const keys = explicitRelatedOf(collection, entry.data)?.value;

    if (!Array.isArray(keys)) return undefined;

    return keys
      .flatMap((key) => {
        if (typeof key !== 'string') return [];

        const target = relatedTargetOf(key, entry.descriptor.collection);
        const other = explicitByKey.get(`${entry.descriptor.locale}\u0000${target.collection}\u0000${target.key}`);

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

  const dated = entries.map((entry, index) => {
    const value = dateField === undefined ? undefined : entry.data[dateField];

    return { index, entry, raw: typeof value === 'string' ? value : '', time: publishedTimeOf(entry, collection) };
  });

  // Each entry's place among equal scores, computed once: the comparison of two candidates is then one of numbers.
  const places = new Uint32Array(entries.length);

  [...dated]
    .sort((a, b) =>
      a.time !== b.time
        ? b.time - a.time
        : compareText(b.raw, a.raw) || compareText(a.entry.descriptor.key, b.entry.descriptor.key),
    )
    .forEach(({ index }, place) => {
      places[index] = place;
    });

  // Inverted index per locale: `(field, term) -> non-reserved entries` so scoring only visits entries sharing a term.
  const byLocale = new Map<string, Map<string, number[]>>();

  for (const [index, entry] of entries.entries()) {
    if (entry.descriptor.reserved) continue;

    let localeIndex = byLocale.get(entry.descriptor.locale);

    if (localeIndex === undefined) {
      localeIndex = new Map<string, number[]>();
      byLocale.set(entry.descriptor.locale, localeIndex);
    }

    for (const [field] of weightEntries) {
      const uniqueTerms = new Set(entry.terms[field] ?? []);

      for (const term of uniqueTerms) {
        const key = `${field}\u0000${term}`;
        const bucket = localeIndex.get(key);

        if (bucket === undefined) localeIndex.set(key, [index]);
        else bucket.push(index);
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

  // One score per entry, reused from an entry to the next: a large collection has millions of pairs to score.
  const scores = new Float64Array(entries.length);

  for (const [index, entry] of entries.entries()) {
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

    const visited: number[] = [];

    for (const [field, weight] of weightEntries) {
      for (const term of entry.terms[field] ?? []) {
        for (const other of localeIndex.get(`${field}\u0000${term}`) ?? []) {
          const score = scores[other] ?? 0;

          if (score === 0) visited.push(other);

          scores[other] = score + weight;
        }
      }
    }

    const best: { readonly index: number; readonly score: number; readonly place: number }[] = [];

    for (const other of visited) {
      const candidate = { index: other, score: scores[other] ?? 0, place: places[other] ?? 0 };
      const last = best.at(-1);

      scores[other] = 0;

      if (other === index || candidate.score <= 0 || related.limit === 0) continue;

      const full = best.length === related.limit;

      if (full && last !== undefined && compareCandidates(candidate, last) >= 0) continue;

      const otherEntry = entries[other];

      if (otherEntry === undefined || sharesOrdered(entry, otherEntry)) continue;

      if (full) best.pop();

      best.push(candidate);
      best.sort(compareCandidates);
    }

    result.set(
      entry,
      best.flatMap((candidate) => entries[candidate.index] ?? []),
    );
  }

  return result;
}
