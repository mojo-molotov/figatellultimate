/**
 * Pure accent-insensitive local search ranker: filters documents by optional tag facets and scores matches across
 * title, tags, and body with deterministic tie-breaking.
 *
 *     docs[] + query + tagFilter ──> rankSearchResults ──> frozen RankedSearchResult[]
 *
 * Invariants, checked by `tooling/__tests__/search-rank.test.ts`:
 *     - Accent marks and casing are normalized so French queries match accented and unaccented text identically.
 *     - Title matches outrank tag matches, which outrank body-only matches.
 */

/** Minimal searchable document entry. */
export interface SearchableDoc {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly tags: readonly string[];
}

/** Ranked search hit returned by `rankSearchResults`. */
export interface RankedSearchResult {
  readonly id: string;
  readonly score: number;
}

/** Options controlling tag filtering and result count. */
export interface SearchRankOptions {
  readonly tags?: readonly string[];
  readonly limit?: number;
}

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const tokenize = (query: string): readonly string[] => [
  ...new Set(
    normalize(query)
      .split(/[^a-z0-9]+/)
      .filter((token) => token !== ''),
  ),
];

/** Filters and ranks `docs` against `query` using deterministic field weights. */
export function rankSearchResults(
  docs: readonly SearchableDoc[],
  query: string,
  options: SearchRankOptions = {},
): readonly RankedSearchResult[] {
  const tokens = tokenize(query);
  const requiredTags = (options.tags ?? []).map(normalize);
  const limit = options.limit ?? docs.length;

  if (tokens.length === 0 || limit <= 0) {
    return Object.freeze([]);
  }

  const hits: RankedSearchResult[] = [];

  for (const doc of docs) {
    const docTags = doc.tags.map(normalize);

    if (requiredTags.some((tag) => !docTags.includes(tag))) continue;

    const title = normalize(doc.title);
    const body = normalize(doc.body);
    let score = 0;

    for (const token of tokens) {
      if (title.includes(token)) score += 5;

      if (docTags.some((tag) => tag.includes(token))) score += 3;

      if (body.includes(token)) score += 1;
    }

    if (score === 0) continue;

    hits.push(Object.freeze({ id: doc.id, score }));
  }

  hits.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

  return Object.freeze(hits.slice(0, limit));
}
