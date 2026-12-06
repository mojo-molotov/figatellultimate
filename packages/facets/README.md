# @figatellultimate/facets

Faceted collections for figatellultimate:

- **`@figatellultimate/facets`**: pure, URL-driven engine (`defineFacetedCollection`, `read`, `view`, `transition`, `write`, pagination, split-index and batch helpers).
- **`@figatellultimate/facets/react`**: React hooks (`useFacetedCollection`, `usePagedCollection`, `useResponsiveBatches`, `useBatchPagination`, `useHistoryUrl`), accessible unstyled components (`FacetOptions`, `SortSelect`, `Pagination`, `PageSelect`, `ListingOptions`, `FacetsReset`, `ResponsiveBatchList`, `BatchPagination`, `LazyBatchPagination`, `BatchPaginationPreload`), resilient lazy helpers (`lazyResilient`, `IdlePreload`), and serializable pagination label helpers (`paginationLabelsFrom`, `formatPaginationLabels`).

```sh
pnpm add @figatellultimate/facets
```

```tsx
import { defineFacetedCollection } from '@figatellultimate/facets';
import { FacetOptions, Pagination, useFacetedCollection, useHistoryUrl } from '@figatellultimate/facets/react';
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
