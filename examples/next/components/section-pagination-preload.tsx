'use client';

/**
 * Lazy loader and desktop-only idle preloader for `section-pagination.tsx`: delegates idle scheduling and phone skip
 * to `useIdlePreload` of `@figatellultimate/facets-react`.
 */
import { useIdlePreload } from '@figatellultimate/facets-react';

/** Shared dynamic import for both `React.lazy` in `section-list.tsx` and desktop idle preloading. */
export const loadSectionPagination = () => import('./section-pagination');

/** Preloads the desktop section-pagination chunk once the page is idle on non-phone viewports. */
export function SectionPaginationPreload(): null {
  useIdlePreload(loadSectionPagination);

  return null;
}
