/**
 * `@figatellultimate/next16/listing-index`, a server entry: the route of the listings' indexes. A listing paginated in
 * its path holds its slice only. Its index (every item, and whatever else its page needs, such as its cards) is one
 * static JSON file, which the browser loads on the first selection or sort (`usePagedCollection` and
 * `createIndexLoader` of `@figatellultimate/facets/react`).
 *
 *     app/[locale]/listing/[...folder]/route.ts
 *       export const dynamic = 'force-static';           ← written in the route: Next reads them as literals
 *       export const dynamicParams = false;
 *       export const { GET, generateStaticParams } = listingIndexRoute({ listings, params, build });
 *
 * Key design decisions:
 *     - The app says what a listing is and what its index holds (`listings`, `build`); the route does the rest: one
 *       prerendered JSON per listing, a 404 for anything else, never rendered on demand.
 *     - The params are the app's own (its route's segments), matched exactly, arrays element by element.
 *     - The segment config (`dynamic`, `dynamicParams`) stays in the route file: Next only reads it there, as literals.
 *
 *     - Batches without an index: a folder of folders has nothing to filter, but its pages are batched alike
 *       (`pages.listings`), under the same route.
 *     - A split index's cards in chunks (`chunks`), under the same route: the app says how many each listing has, 0 for
 *       a whole index, so that the strategy stays the app's, chosen by volume at build time.
 *
 * Invariants, checked by `listing-index.test.ts`:
 *     - Each index and each batch is built from its own range only.
 *     - Unknown params answer 404 and build nothing.
 */
import { PAGES_PER_BATCH, batchesOf, batchItems, batchPath, chunkPath } from '@figatellultimate/facets';
import { splitSectionBatches } from '@figatellultimate/site';
import { chunkCountOf, type BlogListing, type BlogReference } from '@figatellultimate/site/blog';

/** A route's params: its dynamic segments, a catch-all as an array (omitted when optional and empty). */
type Params = Readonly<Record<string, string | readonly string[] | undefined>>;

/** What `listingIndexRoute` takes. */
export interface ListingIndexRouteOptions<L, P extends Params> {
  /** Every listing with an index (e.g. the first pages of the paginated folders). */
  readonly listings: () => readonly L[];
  /** A listing's params in the route, e.g. `{ locale, folder: [...segments] }`. */
  readonly params: (listing: L) => P;
  /** A listing's index: its items and anything else its page needs, serializable as JSON. */
  readonly build: (listing: L) => unknown;
  /**
   * The listing's batches (`batchesOf` of `@figatellultimate/facets`): its default view's pages in runs of `size`, each
   * a static JSON the browser loads to show those pages itself (`usePagedCollection`'s `batches`). None without it.
   */
  readonly pages?: ListingBatches<L, P> | undefined;
  /**
   * The cards of a split index (`indexStrategyOf` of `@figatellultimate/facets`), in chunks by default position: each
   * a static JSON the browser loads for the views that need it. None without it.
   */
  readonly chunks?: ListingChunks<L, P> | undefined;
}

/** What a split index's chunks are made of: their count, each one's params and content. */
export interface ListingChunks<L, P extends Params> {
  /** The listing's count of chunks: 0 for a whole index, which holds its cards. */
  readonly count: (listing: L) => number;
  /** A chunk's params in the route, e.g. the listing's and `chunkPath(chunk)`: `{ locale, folder: [...segments, 'cards', '3'] }`. */
  readonly params: (listing: L, chunk: number) => P;
  /** A chunk's content: the cards of its run of positions, built from that run alone (never the whole listing). */
  readonly build: (listing: L, chunk: number) => unknown;
}

/** What a listing's batches are made of: its count of pages, each batch's params and content. */
export interface ListingBatches<L, P extends Params> {
  /**
   * The listings with batches, when they are not those with an index: e.g. every paginated folder, a folder of folders
   * having nothing to filter. Default: `listings`.
   */
  readonly listings?: (() => readonly L[]) | undefined;
  /** The listing's count of pages, its default view's. */
  readonly count: (listing: L) => number;
  /** Pages per batch; default `PAGES_PER_BATCH`. */
  readonly size?: number | undefined;
  /** A batch's params in the route, e.g. the listing's and `batchPath(from)`: `{ locale, folder: [...segments, 'pages', '11'] }`. */
  readonly params: (listing: L, from: number) => P;
  /** A batch's content: its pages' keys in the default order, and what the browser needs to show them. */
  readonly build: (listing: L, range: { readonly from: number; readonly to: number }) => unknown;
}

/** The route's handlers, to export from the route file. */
export interface ListingIndexRoute<P extends Params> {
  /** One set of params per listing: each index prerendered. */
  readonly generateStaticParams: () => P[];
  /** A listing's index as JSON; 404 for params no listing has. */
  readonly GET: (request: Request, context: { readonly params: Promise<Params> }) => Promise<Response>;
}

/** Canonical lookup key for a route's params so `GET` resolves in O(1) instead of scanning every static param. */
function paramsKey(value: Params): string {
  const entries = Object.entries(value)
    .filter(([, item]) => item !== undefined && (!Array.isArray(item) || item.length > 0))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

  return JSON.stringify(entries);
}

/**
 * The route of the listings' indexes: one static JSON per listing.
 *
 * @param options - The listings, each one's params in the route, and each one's index.
 * @returns `generateStaticParams` and `GET`, to export from the route file beside its literal segment config.
 *
 * @example
 * export const dynamic = 'force-static';
 * export const dynamicParams = false;
 * export const { GET, generateStaticParams } = listingIndexRoute({
 *   listings: () => pagedFolders,
 *   params: (folder) => ({ locale: folder.locale, folder: Object.values(folder.segments) }),
 *   build: async (folder) => ({ items: itemsOf(await postsOf(folder.entries)) }),
 * });
 */
export function listingIndexRoute<L, P extends Params>(options: ListingIndexRouteOptions<L, P>): ListingIndexRoute<P> {
  const { listings, params, build, pages, chunks } = options;

  // Every file the route serves: each listing's index, then the batches of each listing with batches.
  const files = (): { readonly params: P; readonly content: () => unknown }[] => [
    ...listings().map((listing) => ({ params: params(listing), content: () => build(listing) })),
    ...(pages === undefined
      ? []
      : (pages.listings ?? listings)().flatMap((listing) =>
          batchesOf(pages.count(listing), pages.size ?? PAGES_PER_BATCH).map((range) => ({
            params: pages.params(listing, range.from),
            content: () => pages.build(listing, range),
          })),
        )),
    ...(chunks === undefined
      ? []
      : listings().flatMap((listing) =>
          Array.from({ length: Math.max(0, chunks.count(listing)) }, (_, chunk) => ({
            params: chunks.params(listing, chunk),
            content: () => chunks.build(listing, chunk),
          })),
        )),
  ];

  let index: Map<string, () => unknown> | undefined;

  const byParams = (): ReadonlyMap<string, () => unknown> => {
    index ??= new Map(files().map((file) => [paramsKey(file.params), file.content]));

    return index;
  };

  return {
    generateStaticParams: () => {
      const built = files();

      index = new Map(built.map((file) => [paramsKey(file.params), file.content]));

      return built.map((file) => file.params);
    },
    GET: async (_, context) => {
      const asked = await context.params;
      const content = byParams().get(paramsKey(asked));

      if (content === undefined) return new Response(null, { status: 404 });

      return Response.json(await content());
    },
  };
}

/** The generated fields shared by folder and author listing descriptors. */
interface BlogPage<L extends string> {
  readonly locale: L;
  readonly pages: number;
  readonly perPage?: number | undefined;
  readonly entries: readonly BlogReference[];
}

/**
 * Serves a blog's static indexes, card chunks and paginated batches from its generated descriptors.
 *
 * @param options - The generated listings, their data source, catch-all segment, and optional subfolder sections builder.
 * @returns `generateStaticParams` and `GET` handlers for the catch-all route.
 *
 * @example
 * export const { GET, generateStaticParams } = blogListingRoute({ listings: authorsListingIndexes, listing: blogListing, segment: 'term' });
 */
export function blogListingRoute<
  L extends string,
  Page extends BlogPage<L> & ({ readonly term: string } | { readonly segments: Readonly<Record<string, string>> }),
>(options: {
  readonly listings: () => readonly Page[];
  readonly batches?: (() => readonly Page[]) | undefined;
  readonly listing: Pick<BlogListing<L, never>, 'index' | 'chunk' | 'batch'>;
  readonly segment: string;
  readonly collection?: string | undefined;
  readonly sections?: (
    page: Page,
    range: { readonly from: number; readonly to: number },
  ) => Promise<unknown> | undefined;
}): ListingIndexRoute<Params> {
  const params = (page: Page, extra: readonly string[] = []): Params => ({
    locale: page.locale,
    [options.segment]: [...('term' in page ? [page.term] : Object.values(page.segments)), ...extra],
  });

  const author = (page: Page): string | undefined => ('term' in page ? page.term : undefined);

  const entriesOf = (page: Page): readonly BlogReference[] => {
    const { collection } = options;

    if (collection === undefined) return page.entries;

    return page.entries.filter(
      (entry) => !('collection' in entry) || entry.collection === undefined || entry.collection === collection,
    );
  };

  const pageCountOf = (page: Page): number => {
    if (options.collection === undefined || !('term' in page) || page.perPage === undefined) return page.pages;

    return Math.max(1, Math.ceil(entriesOf(page).length / page.perPage));
  };

  return listingIndexRoute({
    listings: options.listings,
    params: (page) => params(page),
    build: (page) => options.listing.index(entriesOf(page), page.locale, author(page)),
    chunks: {
      count: (page) => chunkCountOf(entriesOf(page).length),
      params: (page, chunk) => params(page, chunkPath(chunk)),
      build: (page, chunk) => options.listing.chunk(entriesOf(page), page.locale, chunk, author(page)),
    },
    pages: {
      listings: options.batches,
      count: (page) => pageCountOf(page),
      params: (page, from) => params(page, batchPath(from)),
      build: (page, range) =>
        options.sections?.(page, range) ??
        options.listing.batch(batchItems(entriesOf(page), range, page.perPage), page.locale, author(page)),
    },
  });
}

/**
 * Serves static JSON batches for multi-page navigation sections (`app/[locale]/section-batches/[...slug]/route.ts`).
 *
 * @param options - Batch params producer, URL builder, section items loader, card predicate and batch size.
 * @returns `generateStaticParams` and `GET` handlers.
 *
 * @example
 * export const { GET, generateStaticParams } = sectionBatchesRoute({ listings: allSectionBatchParams, urlOf, itemsOf: sectionItemsOf, isCard: (item) => item.kind === 'card', batchSize: 4 });
 */
export function sectionBatchesRoute<L extends string, I>(options: {
  readonly listings: () => readonly { readonly locale: L; readonly slug: readonly string[] }[];
  readonly urlOf: (locale: L, segments: readonly string[]) => string;
  readonly itemsOf: (locale: L, url: string) => Promise<readonly I[]> | readonly I[];
  readonly isCard: (item: I) => boolean;
  readonly batchSize: number;
}): ListingIndexRoute<Params> {
  return listingIndexRoute({
    listings: options.listings,
    params: ({ locale, slug }) => ({ locale, slug }),
    build: async ({ locale, slug }) => {
      const batchIndex = Number(slug.at(-1));
      const url = options.urlOf(locale, slug.slice(0, -1));
      const items = await options.itemsOf(locale, url);

      const batches = splitSectionBatches(
        items.map((item) => ({ item, card: options.isCard(item) })),
        options.batchSize,
      );

      return (batches[batchIndex] ?? []).map((entry) => entry.item);
    },
  });
}
