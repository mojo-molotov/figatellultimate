/**
 * Deterministic related-articles ranker for build-time recommendations: scores candidate articles against a target
 * article by shared normalized tags and matching series, honoring per-article exclusions and deterministic tie-breaking.
 *
 *     target + candidates[] + options ──> suggestRelatedArticles ──> frozen RelatedArticle[]
 *
 * Invariants, checked by `related.test.ts`:
 *     - The target article, candidates marked `excludeRelated`, and slugs in `options.exclude` are never returned.
 *     - Identical candidate sets in any order yield the exact same recommendation order (permutation stability).
 *     - Shared-tag scores are symmetric between any two distinct articles sharing the same series weight.
 */

/** Minimal article metadata used to compute deterministic related recommendations. */
export interface ArticleSummary {
  readonly slug: string;
  readonly tags: readonly string[];
  readonly series?: string | undefined;
  readonly date?: string | undefined;
  /** When `true`, this article is excluded from other articles' related recommendations. */
  readonly excludeRelated?: boolean | undefined;
}

/** Ranked related article entry returned by `suggestRelatedArticles`. */
export interface RelatedArticle {
  readonly slug: string;
  readonly score: number;
  readonly sharedTags: readonly string[];
  readonly sameSeries: boolean;
}

/** Configuration options for `suggestRelatedArticles`. */
export interface SuggestRelatedOptions {
  /** Maximum number of recommendations to return (default `3`). */
  readonly limit?: number | undefined;
  /** Additional slugs excluded for this call (e.g. per-article or per-collection exclusions). */
  readonly exclude?: readonly string[] | undefined;
  /** Score bonus added when a candidate belongs to the same series as `target` (default `2`). */
  readonly seriesWeight?: number | undefined;
}

/**
 * Ranks related articles for `target` from `candidates` at build time, returning up to `limit` positive-score matches.
 *
 * @param target - The article for which recommendations are computed.
 * @param candidates - Candidate articles in the collection.
 * @param limitOrOptions - Either a numeric limit or a `SuggestRelatedOptions` object.
 * @returns Frozen list of matches sorted by score descending, date descending, then slug ascending.
 *
 * @example
 * const related = suggestRelatedArticles(post, allPosts, { limit: 4, exclude: ['/blog/draft'] });
 */
export function suggestRelatedArticles(
  target: ArticleSummary,
  candidates: readonly ArticleSummary[],
  limitOrOptions: number | SuggestRelatedOptions = 3,
): readonly RelatedArticle[] {
  const options: SuggestRelatedOptions =
    typeof limitOrOptions === 'number' ? { limit: limitOrOptions } : limitOrOptions;

  const limit = Math.max(0, options.limit ?? 3);
  const seriesWeight = options.seriesWeight ?? 2;
  const excluded = new Set(options.exclude ?? []);
  const targetTags = new Set(target.tags.map((tag) => tag.trim().toLowerCase()).filter((tag) => tag.length > 0));
  const ranked: { readonly entry: RelatedArticle; readonly date: string }[] = [];

  for (const candidate of candidates) {
    if (candidate.slug === target.slug || candidate.excludeRelated === true || excluded.has(candidate.slug)) continue;

    const sharedTags = [...new Set(candidate.tags.map((tag) => tag.trim().toLowerCase()).filter((t) => t.length > 0))]
      .filter((tag) => targetTags.has(tag))
      .sort();

    const sameSeries = target.series !== undefined && candidate.series === target.series;
    const score = sharedTags.length + (sameSeries ? seriesWeight : 0);

    if (score <= 0) continue;

    ranked.push({
      date: candidate.date ?? '',
      entry: Object.freeze({
        slug: candidate.slug,
        score,
        sharedTags: Object.freeze(sharedTags),
        sameSeries,
      }),
    });
  }

  ranked.sort(
    (a, b) => b.entry.score - a.entry.score || b.date.localeCompare(a.date) || a.entry.slug.localeCompare(b.entry.slug),
  );

  return Object.freeze(ranked.slice(0, limit).map((item) => item.entry));
}
