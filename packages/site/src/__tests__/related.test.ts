import { array, assert, constantFrom, option, pre, property, record, stringMatching, uniqueArray } from 'fast-check';
import { describe, expect, it } from 'vitest';

import { suggestRelatedArticles, type ArticleSummary } from '../related.js';

const articleArb = record({
  slug: stringMatching(/^[a-z0-9-]{1,12}$/),
  tags: array(constantFrom('mdx', 'i18n', 'seo', 'ts', 'css', 'a11y', '  MDX  '), { maxLength: 4 }),
  series: option(constantFrom('guides', 'deep-dive'), { nil: undefined }),
  date: option(constantFrom('2026-01-01', '2026-02-01', '2026-03-01'), { nil: undefined }),
});

describe('suggestRelatedArticles', () => {
  it('excludes self, per-article opt-outs, and explicit exclusions deterministically', () => {
    const target: ArticleSummary = { slug: 'a', tags: ['mdx', 'i18n'], series: 'guides', date: '2026-01-01' };

    const candidates: readonly ArticleSummary[] = [
      target,
      { slug: 'excluded-flag', tags: ['mdx', 'i18n'], series: 'guides', date: '2026-06-01', excludeRelated: true },
      { slug: 'excluded-opt', tags: ['mdx', 'i18n'], series: 'guides', date: '2026-05-01' },
      { slug: 'unrelated', tags: ['rust'], date: '2026-05-01' },
      { slug: 'tag-older', tags: ['mdx'], date: '2026-02-01' },
      { slug: 'tag-newer', tags: ['mdx'], date: '2026-03-01' },
      { slug: 'series-match', tags: ['i18n'], series: 'guides', date: '2026-01-15' },
    ];

    const related = suggestRelatedArticles(target, candidates, { limit: 3, exclude: ['excluded-opt'] });

    expect(related.map((entry) => entry.slug)).toEqual(['series-match', 'tag-newer', 'tag-older']);
    expect(related[0]?.sameSeries).toBe(true);
    expect(related[0]?.score).toBe(3);
    expect(Object.isFrozen(related)).toBe(true);
  });

  it('produces identical results regardless of candidate permutation (stability)', () => {
    assert(
      property(articleArb, uniqueArray(articleArb, { selector: (a) => a.slug, maxLength: 10 }), (target, list) => {
        const forward = suggestRelatedArticles(target, list, 5);
        const reversed = suggestRelatedArticles(target, [...list].reverse(), 5);

        expect(reversed).toEqual(forward);
        expect(forward.some((entry) => entry.slug === target.slug)).toBe(false);
      }),
    );
  });

  it('computes symmetric scores between distinct articles', () => {
    assert(
      property(articleArb, articleArb, (a, b) => {
        pre(a.slug !== b.slug);
        const ab = suggestRelatedArticles(a, [b], 5)[0];
        const ba = suggestRelatedArticles(b, [a], 5)[0];

        expect(ab?.score ?? 0).toBe(ba?.score ?? 0);
        expect(ab?.sharedTags ?? []).toEqual(ba?.sharedTags ?? []);
        expect(ab?.sameSeries ?? false).toBe(ba?.sameSeries ?? false);
      }),
    );
  });
});
