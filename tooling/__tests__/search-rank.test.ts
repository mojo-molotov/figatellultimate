import { describe, expect, it } from 'vitest';

import {
  rankSearchResults,
  type RankedSearchResult,
  type SearchableDoc,
  type SearchRankOptions,
} from '../search-rank.ts';

describe('search-rank', () => {
  it('weights title > tag > body and normalizes French accents', () => {
    const docs: readonly SearchableDoc[] = [
      { id: 'body-hit', title: 'Other', body: 'Guide sur la sécurité web', tags: [] },
      { id: 'tag-hit', title: 'Other', body: 'Notes', tags: ['sécurité'] },
      { id: 'title-hit', title: 'Sécurité', body: 'Notes', tags: [] },
    ];

    const results: readonly RankedSearchResult[] = rankSearchResults(docs, 'securite');

    expect(results.map((r) => r.id)).toEqual(['title-hit', 'tag-hit', 'body-hit']);
    expect(results.map((r) => r.score)).toEqual([5, 3, 1]);
  });

  it('applies required tag filters and handles empty queries', () => {
    const docs: readonly SearchableDoc[] = [
      { id: 'a', title: 'Guide', body: 'MDX', tags: ['fr', 'mdx'] },
      { id: 'b', title: 'Guide', body: 'MDX', tags: ['en', 'mdx'] },
    ];

    const options: SearchRankOptions = { tags: ['fr'], limit: 5 };

    expect(rankSearchResults(docs, 'guide', options).map((r) => r.id)).toEqual(['a']);
    expect(rankSearchResults(docs, '   ')).toEqual([]);
  });
});
