'use client';

/**
 * `BatchPagination` with its menus loaded on demand, and their desktop-only idle preloader: Radix Select and
 * DropdownMenu stay out of a page's first script, which a phone never needs.
 *
 *     LazyBatchPagination
 *       ├─ the links             drawn at once, working before any menu arrives
 *       ├─ the page select       its look at once (`page-select-fallback`) ──> `PageSelect`
 *       └─ each ellipsis         its look at once ──────────────────────────> `PaginationEllipsis`
 *
 * Key design decisions:
 *     - What stands for a menu while it loads is visible and looks the same: a framework may draw the controls again in
 *       the browser (Next does, under `useSearchParams`), and an empty place there would make every control of the
 *       server's page vanish, then come back. Rejected: an invisible placeholder keeping the room, which did just that.
 *     - Only the menus are loaded later, not the links: a chunk that fails to load costs the page select and the hidden
 *       pages' menu, never the pagination.
 *
 * Invariants, checked by `responsive-batch-list.test.tsx`:
 *     - The links are drawn, and work, while the menus load.
 *     - A menu that loads replaces what stood for it; a single page draws nothing.
 */
import { Suspense, type ReactNode } from 'react';

import { lazyResilient } from '../lazy-resilient.js';
import { useIdlePreload, type IdlePreloadOptions } from '../use-idle-preload.js';
import { BatchPaginationLayout, type BatchPaginationProps } from './batch-pagination-layout.js';
import type { PageSelectProps } from './page-select.js';
import type { PaginationEllipsisPages } from './pagination-links.js';

const loadMenus = () => import('./pagination-menus.js');

const LoadedSelect = lazyResilient(loadMenus, (module) => module.PageSelect);

const LoadedEllipsis = lazyResilient(
  loadMenus,
  (module) => module.PaginationEllipsis,
  () => <EllipsisLook />,
);

/** An ellipsis without its menu: decorative, since it opens nothing yet. */
function EllipsisLook(): ReactNode {
  return (
    <span data-slot="pagination-ellipsis" aria-hidden>
      …
    </span>
  );
}

function LazyEllipsis(props: PaginationEllipsisPages): ReactNode {
  return (
    <Suspense fallback={<EllipsisLook />}>
      <LoadedEllipsis {...props} />
    </Suspense>
  );
}

function LazyPageSelect(props: PageSelectProps): ReactNode {
  const { binding, labels } = props;
  const { pages } = binding.view;

  if (pages <= 1) return null;

  return (
    <Suspense
      fallback={
        <span data-slot="page-select-fallback" aria-hidden>
          <span>{labels.current(binding.state.page, pages)}</span>
          <span data-slot="page-select-icon" />
        </span>
      }
    >
      <LoadedSelect {...props} />
    </Suspense>
  );
}

const MENUS = { select: LazyPageSelect, ellipsis: LazyEllipsis } as const;

/**
 * `BatchPagination`, its links drawn at once and its menus (the page select's, the ellipses') loaded on demand, each
 * drawn the same until then.
 *
 * @param props - Forwarded `BatchPaginationProps`.
 * @returns The controls; nothing when there is only one page.
 *
 * @example
 * <LazyBatchPagination totalItems={total} batchSize={4} url={url} locale="en" onPageChange={selectPage} onPrefetchPage={prefetchPage} selectLabels={pageSelect} paginationLabels={pagination} part="pagination" />
 */
export function LazyBatchPagination(props: BatchPaginationProps): ReactNode {
  return <BatchPaginationLayout {...props} menus={MENUS} />;
}

/**
 * Renderless component that preloads the pagination's menus once the browser is idle on non-phone viewports.
 *
 * @param props - Optional `skipMedia` and `fallbackDelay` overrides (`IdlePreloadOptions`).
 * @returns `null`.
 *
 * @example
 * <BatchPaginationPreload />
 */
export function BatchPaginationPreload(props: IdlePreloadOptions = {}): null {
  useIdlePreload(loadMenus, props);

  return null;
}
