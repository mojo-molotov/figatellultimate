# @figatellultimate/facets-react

The React layer of faceted collections: bindings (`useFacetedCollection`, `usePagedCollection`, `useResponsiveBatches`, `useBatchPagination`), a History API URL adapter, unstyled, accessible components (`FacetOptions`, `SortSelect`, `Pagination`, `PageSelect`, `ResponsiveBatchList`, `BatchPagination`, `LazyBatchPagination`, `BatchPaginationPreload`, `FacetsReset`), resilient lazy-loading and section-batch helpers (`loadSectionBatch`, `lazyResilient`, `IdlePreload`), and turnkey blog listing views, conventional label builders and formatters, and zero-dependency index/batch loaders (`@figatellultimate/facets-react/blog`: `BlogListingView`, `BlogFolderSectionsView`, `paginationLabelsFrom`, `blogListingLabelsFrom`, `formatBlogListingLabels`, `formatPaginationLabels`, `loadListingIndex`, `loadListingChunk`, `loadListingBatch`, `loadFolderBatch`).

```sh
pnpm add @figatellultimate/facets-react @figatellultimate/facets react radix-ui cmdk
```

```tsx
import { FacetOptions, Pagination, useFacetedCollection, useHistoryUrl } from '@figatellultimate/facets-react';
import { BlogListingView } from '@figatellultimate/facets-react/blog';

const binding = useFacetedCollection(engine, useHistoryUrl());
<FacetOptions binding={binding} facet="tags" labels={labels.tags} locale="fr" />
<Pagination binding={binding} labels={labels.pagination} locale="fr" />
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
