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
 *     - Scored by groups: what an entry relates to depends on its language and its terms alone, so the entries that
 *       have the same ones are scored once, against the other groups. A blog with few tags has thousands of posts and
 *       few sets of them: entry by entry, its cost grew with the square of the posts (2.2 s for 10,000 a language).
 *       When no set comes back, each group holds one entry, and the cost is that of scoring entries. Rejected: a
 *       cache of the rankings, which kept that square for each set, and a choice of method by the collection's size,
 *       a threshold to tune for the same result.
 *     - At build time, pure: the generated index carries each entry's related URLs; nothing is computed on a page.
 *
 * Invariants, checked by `related.test.ts`:
 *     - Manual order and empty overrides win over scoring; the limit applies to every mode.
 *     - Automatic ranking is deterministic: shared terms' weight, then the most recent among equals.
 *     - Scoring by groups gives what scoring each entry against every other gives.
 *     - An automatic entry never lists itself, another language, a reserved entry or a part of its own series.
 */
import type { Collection } from '../declarations/collection.js';
import type { Taxonomy } from '../declarations/taxonomy.js';
import { publishedTimeOf } from './published-time.js';
import { compareText } from '../shared/diagnostics.js';
import { explicitRelatedOf, seriesFieldsOf, type Entry } from './assemble.js';
import { relatedTargetOf } from './related-key.js';

/** What `relatedOf` reads: a collection's kept entries, its declaration, and the taxonomies its fields reference. */
export interface RelatedInput {
  readonly entries: readonly Entry[];
  /** The kept entries of every collection, which an explicit list may name; default `entries`. */
  readonly all?: readonly Entry[] | undefined;
  readonly collection: Collection;
  readonly taxonomies: Readonly<Record<string, Taxonomy>>;
}

/** The entries with the same language and the same terms: related to the same others, but for themselves. */
interface TermGroup {
  /** One of them, for the terms they share. */
  readonly sample: Entry;
  /** Those that can be related to (not reserved), by their place among equal scores. */
  readonly members: number[];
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

  const ordered = seriesFieldsOf(collection, taxonomies);

  const weightEntries = Object.entries(related.weights);
  const dateField = collection.metadata.publishedTime;

  const dated = entries.map((entry, index) => {
    const value = dateField === undefined ? undefined : entry.data[dateField];

    return { index, entry, raw: typeof value === 'string' ? value : '', time: publishedTimeOf(entry, collection) };
  });

  // Each entry's place among equal scores, computed once: the comparison of two candidates is then one of numbers.
  const places = new Uint32Array(entries.length);

  const byPlace = [...dated].sort((a, b) =>
    a.time !== b.time
      ? b.time - a.time
      : compareText(b.raw, a.raw) || compareText(a.entry.descriptor.key, b.entry.descriptor.key),
  );

  // Every term counts, repeated ones too, in no particular order.
  const groupedFields = [...new Set([...weightEntries.map(([field]) => field), ...ordered])];

  const groupKeyOf = (entry: Entry): string =>
    [
      entry.descriptor.locale,
      ...groupedFields.map((field) => {
        const terms = entry.terms[field] ?? [];

        return (terms.length < 2 ? terms : [...terms].sort(compareText)).join('\u0000');
      }),
    ].join('\u0001');

  const groups: TermGroup[] = [];
  const groupByKey = new Map<string, number>();
  const groupOfEntry = new Uint32Array(entries.length);

  for (const [place, { index, entry }] of byPlace.entries()) {
    const key = groupKeyOf(entry);
    const known = groupByKey.get(key);
    const group = known ?? groups.length;

    if (known === undefined) {
      groupByKey.set(key, group);
      groups.push({ sample: entry, members: [] });
    }

    places[index] = place;
    groupOfEntry[index] = group;

    if (!entry.descriptor.reserved) groups[group]?.members.push(index);
  }

  const firstPlaces = Uint32Array.from(groups, ({ members }) => places[members[0] ?? 0] ?? 0);

  // Inverted index: `(locale, field, term) -> groups`, so that scoring only visits groups sharing a term.
  const byTerm = new Map<string, number[]>();

  for (const [group, { sample, members }] of groups.entries()) {
    if (members.length === 0) continue;

    for (const [field] of weightEntries) {
      for (const term of new Set(sample.terms[field] ?? [])) {
        const key = `${sample.descriptor.locale}\u0000${field}\u0000${term}`;
        const bucket = byTerm.get(key);

        if (bucket === undefined) byTerm.set(key, [group]);
        else bucket.push(group);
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

  // One score per group, reused from a group to the next: a large collection can have millions of pairs to score.
  const scores = new Float64Array(groups.length);

  /** The entries a group relates to, best first: one more than the limit, since each of its own leaves itself out. */
  const rankingOf = (group: TermGroup): readonly number[] => {
    const visited: number[] = [];

    for (const [field, weight] of weightEntries) {
      for (const term of group.sample.terms[field] ?? []) {
        for (const other of byTerm.get(`${group.sample.descriptor.locale}\u0000${field}\u0000${term}`) ?? []) {
          const score = scores[other] ?? 0;

          if (score === 0) visited.push(other);

          scores[other] = score + weight;
        }
      }
    }

    const best: { readonly index: number; readonly score: number; readonly place: number }[] = [];

    for (const other of visited) {
      const score = scores[other] ?? 0;
      const last = best.length > related.limit ? best.at(-1) : undefined;

      scores[other] = 0;

      if (score <= 0) continue;

      // Most groups stop here, on two numbers: their first member is already too far.
      if (
        last !== undefined &&
        (score < last.score || (score === last.score && (firstPlaces[other] ?? 0) > last.place))
      )
        continue;

      const candidates = groups[other];

      if (candidates === undefined || sharesOrdered(group.sample, candidates.sample)) continue;

      for (const index of candidates.members) {
        const candidate = { index, score, place: places[index] ?? 0 };
        const worst = best.length > related.limit ? best.at(-1) : undefined;

        // Members come by place: once one is too far, so are the next.
        if (worst !== undefined && compareCandidates(candidate, worst) >= 0) break;

        if (worst !== undefined) best.pop();

        best.push(candidate);
        best.sort(compareCandidates);
      }
    }

    return best.map(({ index }) => index);
  };

  const rankings = new Map<number, readonly number[]>();

  for (const [index, entry] of entries.entries()) {
    const explicit = explicitOf(entry);

    if (explicit !== undefined || related.mode === 'manual') {
      result.set(entry, explicit ?? []);
      continue;
    }

    const id = groupOfEntry[index] ?? 0;
    const group = groups[id];
    const ranking = rankings.get(id) ?? (group === undefined ? [] : rankingOf(group));

    rankings.set(id, ranking);

    result.set(
      entry,
      ranking
        .filter((other) => other !== index)
        .slice(0, related.limit)
        .flatMap((other) => entries[other] ?? []),
    );
  }

  return result;
}
