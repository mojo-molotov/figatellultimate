/**
 * An author's index: every post they wrote in a locale, as the items its listing's engine filters and sorts and as
 * their cards' data, one static JSON per author and locale (`/author-listing/igor`, `/en/author-listing/igor`). An
 * author's page carries only its slice; the browser fetches this on the first filter or sort, as a subcategory's
 * (`../../listing/[[...folder]]/route.ts`). The route itself is `listingIndexRoute` of `@figatellultimate/next16`.
 */
import { batchItems, batchPath, chunkPath } from '@figatellultimate/facets';
import { listingIndexRoute } from '@figatellultimate/next16/listing-index';

import { authorsListingIndexes } from '#figatellultimate/terms';

import { cardDataOf, chunkCountOf, listingChunkOf, listingIndexOf, postsOf } from '../../../../blog/posts-data';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = listingIndexRoute({
  // The paginated authors, from the config (`pages.index`): each one's first page in each locale.
  listings: authorsListingIndexes,
  // A catch-all, so that its batches live under it: `/author-listing/igor`, `/author-listing/igor/pages/11`.
  params: (page) => ({ locale: page.locale, term: [page.term] }),
  // Whole or split by the author's volume (`listingIndexOf`), its cards in chunks when split.
  build: async (page) => listingIndexOf(await postsOf(page.entries.map((entry) => entry.item)), page.locale, page.term),
  chunks: {
    count: (page) => chunkCountOf(page.entries.length),
    params: (page, chunk) => ({ locale: page.locale, term: [page.term, ...chunkPath(chunk)] }),
    build: async (page, chunk) =>
      listingChunkOf(
        page.entries.map((entry) => entry.item),
        page.locale,
        chunk,
        page.term,
      ),
  },
  pages: {
    count: (page) => page.pages,
    params: (page, from) => ({ locale: page.locale, term: [page.term, ...batchPath(from)] }),
    build: async (page, range) => {
      const posts = await postsOf(batchItems(page.entries, range, page.perPage).map((entry) => entry.item));

      return { keys: posts.map((post) => post.url), cards: await cardDataOf(posts, page.locale, page.term) };
    },
  },
});
