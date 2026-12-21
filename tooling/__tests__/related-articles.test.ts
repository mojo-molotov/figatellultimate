import { describe, expect, it } from 'vitest';

import { suggestRelatedArticles, type ArticleSummary, type RelatedArticle } from '../related-articles.ts';

describe('related-articles', () => {
  it('excludes self, weights series and shared tags, and breaks ties deterministically', () => {
    const target: ArticleSummary = { slug: 'a', tags: ['mdx', 'i18n'], series: 'guides', date: '2026-01-01' };

    const candidates: readonly ArticleSummary[] = [
      target,
      { slug: 'unrelated', tags: ['rust'], date: '2026-05-01' },
      { slug: 'tag-older', tags: ['mdx'], date: '2026-02-01' },
      { slug: 'tag-newer', tags: ['mdx'], date: '2026-03-01' },
      { slug: 'series-match', tags: ['i18n'], series: 'guides', date: '2026-01-15' },
    ];

    const related: readonly RelatedArticle[] = suggestRelatedArticles(target, candidates, 3);

    expect(related.map((r) => r.slug)).toEqual(['series-match', 'tag-newer', 'tag-older']);
    expect(related[0]?.sameSeries).toBe(true);
    expect(related[0]?.score).toBe(3);
  });

  it('returns empty list when no candidates share tags or series', () => {
    expect(suggestRelatedArticles({ slug: 'a', tags: ['x'] }, [{ slug: 'b', tags: ['y'] }])).toEqual([]);
  });
});
