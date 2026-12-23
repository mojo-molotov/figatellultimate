/**
 * What a blog's feed can hold, and the names it is filtered by: read by the route that serves it (`routes.ts`) and by
 * the pages that announce one of their own (`kit/create-blog.tsx`), so that no page announces an address that answers
 * 404 or an empty channel.
 *
 * Invariants, checked by `contracts.test.tsx`:
 *     - A term only posts marked `noindex` carry has no feed: neither announced nor served.
 *
 * Limitations: in a collection declared `indexed: false`, the generated list does not tell a post's own `noindex` from
 * the collection's: every post counts there, and such a term's feed can be empty.
 */
import type { MetadataFields, MountedUrl } from '@figatellultimate/site';

/** What a feed filters on: the listing's facets, and a series, which has its own page. */
export const FEED_FACETS = ['authors', 'series', 'tags'] as const;

/** The terms a feed is narrowed to, per filter: `{ authors: ['ada'] }`. Any other name would give the whole blog's. */
export type FeedTerms = Readonly<Partial<Record<(typeof FEED_FACETS)[number], readonly string[] | undefined>>>;

/**
 * Which posts a feed can hold, by address.
 *
 * @param urls - Every mounted URL (generated `mountedUrls`).
 * @param fields - The collection's metadata fields and indexing default.
 * @returns Whether the post at an address is one: `false` for those marked `noindex`.
 */
export function feedable(urls: readonly MountedUrl[], fields: MetadataFields): (url: string) => boolean {
  if (fields.indexed === false) return () => true;

  const hidden = new Set(urls.filter((page) => page.indexed === false).map((page) => page.url));

  return (url) => !hidden.has(url);
}
