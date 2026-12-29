# Search and listings

## Local search

- After the framework's build, `figatellultimate search --site .next/server/app --out public/pagefind --locale-folders` indexes every searchable page, one Pagefind bundle per language. It reads the element marked `data-pagefind-body`, which `SearchableContent` of `@figatellultimate/search/react` emits on the server with `trail` and `cover` metadata. With a route per base, `--site` is repeated, one folder each, found by `prerenderedSites`.
- `formatTrail` and `parseTrail` of `@figatellultimate/site` format and split breadcrumb trails for the search's metadata.
- `createSearch({ locale, collections })` of `@figatellultimate/search` queries the index.
- `SearchDialog`, `searchLabelsFrom` and `formatSearchLabels` of `@figatellultimate/search/react` wire the accessible box (⌘K / Ctrl+K) and its `ui.search.*` labels; `searchShortcutScript` of `@figatellultimate/search/scripts`, right after the trigger, shows the reader's keys before the first paint. Pass `filter` (`{ label, collections }` or `{ label, scopes }`), or `search.filter` in `createNextSite`, to let the reader filter by part of the site. `initial` (`search.initial` in `createNextSite`), `{ filter: ['docs'], sort }`, checks options and picks a sort on each opening; nothing prefills the field.
- A scope is declared in the configuration, `search: { filters: { docs: { collection: 'pages', include: ['docs', 'docs/*'] } } }`, then offered in the box under the same name (`scopes: [{ value: 'docs', label }]`). Nothing compares the two: rename both together, and index again, or the toggle finds nothing.
- With a deployment adapter, `prerenderedSites` and `copyIntoOutput` of `@figatellultimate/next16/build` find the pages and copy the index.

## Faceted listings

- `defineFacetedCollection({ items, key, facets, sorts, perPage })` of `@figatellultimate/facets` is a pure engine (`read`, `view`, `transition`, `write`) whose whole state is in the URL.
- `<NextUrlBoundary>{(url) => <Listing url={url} />}</NextUrlBoundary>` gives the URL's adapter in a static page, its first view prerendered, and `useFacetedCollection(engine, url)` binds it in `Listing`. `useNextUrl()` gives the same adapter inside a `<Suspense>` of your own. `NextUrlBoundary`, `useNextUrl` and `usePagedLocaleLinks` come from `@figatellultimate/next16/facets`.
- `FacetOptions`, `SortSelect`, `Pagination`, `PageSelect` and `ListingOptions` of `@figatellultimate/facets/react` render it.
- The query's page and sort are `page` and `sort` unless `params: { page, sort }` names them. With another page segment (`urls.page`, generated as `pageSegment` of `#figatellultimate/urls`) or page parameter, pass `segment` and `param` to `useNextUrl`, `NextUrlBoundary` and `usePagedLocaleLinks`.
- For a listing paginated in its path (`first`), pass `selects` to `useNextUrl` or `NextUrlBoundary`: a constant array of the facets' names and the sort's parameter (`['tags', 'sort']`, `[]` without filters). A shared link with `?fbclid=…` or `?utm_source=…` then keeps its page; without it, any parameter reads as a filter and the reader lands on page 1. `isDefaultView` and `pagedSearch` take it too.

## Blog building blocks

- **Data**, field-agnostic, in `@figatellultimate/site/blog`: `blogCardsOf`, `blogSectionsOf`, `blogArchiveOf`, `blogSeriesOf`, `blogSeriesBadgeOf`, `authorPillOf`, `defineBlogListing`, `pagedListingOf`, `pagedFolderOf`, `postsEngine`, `listingFacets`, `subfolderKey`.
- **Loaders**, in `@figatellultimate/next16/kit/blog`: `loadListingIndex`, `loadListingChunk`, `loadListingBatch`, `loadFolderBatch`.
- **Labels**: on the server `paginationLabelsFrom` and `blogListingLabelsFrom`, paired with `precompiledFor` of `@figatellultimate/use-intl/precompile`; on the client `formatBlogListingLabels` and `formatPaginationLabels`, which take `createPrecompiledFormatter` of `@figatellultimate/use-intl/format` directly.
- **Views**: `BlogListingView` and `BlogFolderSectionsView`.
- **Routes**: `blogListingRoute` and `sectionBatchesRoute` of `@figatellultimate/next16/listing-index`, on top of `listingIndexRoute`.

## Paginated listings and batches

- A paginated listing (`folderPages.perPage` with `index`) uses `usePagedCollection` and `createIndexLoader`, and splits by volume at build time (`indexStrategyOf`, beyond `SPLIT_INDEX_AT` items): items as numbers (`termsOf`, sorts as `ranksOf`), cards in chunks of `CARD_CHUNK` (`chunkPath`), loaded per view by `useIndexChunks` and `chunksOf`.
- Section lists split their cards into static JSON batches with `sectionBatchItemsOf`, `splitSectionBatches` and `pagedSectionsOf` of `@figatellultimate/site`, loaded by `loadSectionBatch` of `@figatellultimate/next16/kit/sections`.
- On a phone, a blog's listings (`BlogListingView`), filtered or not, load as the reader scrolls; an address with a page in it (`/page/2`, `?page=2`) stays paginated.
- Section lists load on scroll on a phone too, and paginate on a desktop: `lazyResilient`, `IdlePreload`, `ResponsiveBatchList`, `BatchPagination`, `LazyBatchPagination` and `BatchPaginationPreload` of `@figatellultimate/facets/react`, with `part="select"` or `part="pagination"` to place each control. `LazyBatchPagination` draws its links at once and loads its menus on demand, each shown the same until then.
