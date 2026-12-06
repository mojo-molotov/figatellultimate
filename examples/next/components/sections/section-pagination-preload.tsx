'use client';

/**
 * Lazy loader and desktop-only idle preloader for `section-pagination.tsx`: delegates idle scheduling and phone skip
 * to `IdlePreload` of `@figatellultimate/facets-react`.
 */
import { IdlePreload } from '@figatellultimate/facets-react';
import type { ReactNode } from 'react';

/** Shared dynamic import for both `lazyResilient` in `section-list.tsx` and desktop idle preloading. */
export const loadSectionPagination = () => import('./section-pagination');

/** Preloads the desktop section-pagination chunk once the page is idle on non-phone viewports. */
export function SectionPaginationPreload(): ReactNode {
  return <IdlePreload load={loadSectionPagination} />;
}
