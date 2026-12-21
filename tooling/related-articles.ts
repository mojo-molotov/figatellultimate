/**
 * Pure related-articles ranker: scores candidate articles against a target article by shared tags and matching
 * series, excludes the target itself, and breaks ties deterministically by date descending then slug.
 *
 *     target + candidates[] ──> suggestRelatedArticles ──> frozen RelatedArticle[]
 *
 * Invariants, checked by `tooling/__tests__/related-articles.test.ts`:
 *     - The target article is never included in its own recommendations.
 *     - Equal scores sort deterministically by date descending, then slug ascending.
 */

/** Minimal article metadata used to rank related recommendations. */
export interface ArticleSummary {
  readonly slug: string;
  readonly tags: readonly string[];
  readonly series?: string | undefined;
  readonly date?: string | undefined;
}

/** Ranked related article entry returned by `suggestRelatedArticles`. */
export interface RelatedArticle {
  readonly slug: string;
  readonly score: number;
  readonly sharedTags: readonly string[];
  readonly sameSeries: boolean;
}

/** Ranks related articles for `target` from `candidates`, returning up to `limit` positive-score matches. */
export function suggestRelatedArticles(
  target: ArticleSummary,
  candidates: readonly ArticleSummary[],
  limit = 3,
): readonly RelatedArticle[] {
  const targetTags = new Set(target.tags.map((tag) => tag.trim().toLowerCase()));
  const ranked: { readonly entry: RelatedArticle; readonly date: string }[] = [];

  for (const candidate of candidates) {
    if (candidate.slug === target.slug) continue;

    const sharedTags = [...new Set(candidate.tags.map((tag) => tag.trim().toLowerCase()))]
      .filter((tag) => targetTags.has(tag))
      .sort();

    const sameSeries = target.series !== undefined && candidate.series === target.series;
    const score = sharedTags.length + (sameSeries ? 2 : 0);

    if (score === 0) continue;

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

  return Object.freeze(ranked.slice(0, Math.max(0, limit)).map((item) => item.entry));
}
