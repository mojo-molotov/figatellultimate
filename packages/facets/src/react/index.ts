/**
 * The React layer of faceted collections (`@figatellultimate/facets/react`): the binding (`useFacetedCollection`),
 * the History API URL adapter, unstyled accessible components on Radix UI and cmdk (facet options, sort select,
 * pagination, page select, reset, responsive batch list), and serializable pagination label helpers.
 *
 * Layers: `@figatellultimate/facets` (pure engine) ──> a URL adapter ──> the binding (`usePagedCollection` when
 * paginated in its path, its index loaded on demand) ──> these components; styles come from the app or
 * `@figatellultimate/ui/styles.css`, through each part's `data-slot`.
 */

export * from './components/batch-pagination.js';
export * from './components/batch-status.js';
export * from './components/facet-options.js';
export * from './components/facet-options-parts.js';
export * from './components/facets-reset.js';
export * from './components/lazy-batch-pagination.js';
export * from './components/listing-options.js';
export * from './components/page-select.js';
export * from './components/pagination.js';
export * from './components/responsive-batch-list.js';
export * from './components/sort-select.js';
export * from './lazy-resilient.js';
export * from './media.js';
export * from './menu-navigation.js';
export * from './pagination-labels.js';
export * from './batch-scroll-context.js';
export * from './use-batch-pagination.js';
export * from './use-faceted-collection.js';
export * from './use-idle-preload.js';
export * from './use-index-chunks.js';
export * from './use-paged-collection.js';
export * from './use-responsive-batches.js';
