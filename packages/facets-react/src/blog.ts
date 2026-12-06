'use client';

/**
 * Static blog listing loaders and turnkey views (`@figatellultimate/facets-react/blog`).
 *
 * Combines the zero-dependency JSON payload loaders (`loadListingIndex`, `loadListingChunk`, `loadListingBatch`,
 * `loadFolderBatch`) with ready-to-wire React views (`BlogListingView`, `BlogFolderSectionsView`).
 */
export {
  formatBlogListingLabels,
  formatPaginationLabels,
  type BlogListingFormatFn,
  type BlogListingFormatter,
  type BlogListingLabelsInput,
  type FacetLabelsInput,
  type MessageFormatter,
  type PaginationFormatFn,
  type PaginationFormatter,
  type PaginationLabelsInput,
} from './blog-labels.js';
export {
  loadFolderBatch,
  loadListingBatch,
  loadListingChunk,
  loadListingIndex,
  type FolderBatch,
  type ListingBatch,
  type ListingChunk,
  type ListingIndex,
} from './blog-loaders.js';
export {
  BlogFolderSectionsView,
  BlogListingView,
  type BlogFolderSectionsViewLabels,
  type BlogFolderSectionsViewProps,
  type BlogListingViewLabels,
  type BlogListingViewProps,
} from './blog-views.js';
