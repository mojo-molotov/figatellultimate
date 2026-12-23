'use client';

/**
 * A pagination with its menus loaded on demand, and their desktop-only idle preloader: Radix Select and DropdownMenu
 * stay out of a page's first script, which a phone never needs. Whole for a static batch list (`LazyBatchPagination`),
 * or its two controls apart for a list that places them itself (`LazyPageSelect`, `LazyPagination`).
 *
 *     the links             drawn at once, working before any menu arrives
 *     the page select       its look at once (`page-select-fallback`) ──> `PageSelect`
 *     each ellipsis         its look at once ──────────────────────────> `PaginationEllipsis`
 *
 * Key design decisions:
 *     - What stands for a menu while it loads is visible and looks the same: a framework may draw the controls again in
 *       the browser (Next does, under `useSearchParams`), and an empty place there would make every control of the
 *       server's page vanish, then come back. Rejected: an invisible placeholder keeping the room, which did just that.
 *     - The server's page holds that look, and the menus replace it in the browser: they open nothing without scripts.
 *       Rejected: `Suspense` around a lazy component, for which React sends each menu apart, with a script of its own
 *       that weighs more than they do.
 *     - Only the menus are loaded later, not the links: a chunk that fails to load costs the page select and the hidden
 *       pages' menu, never the pagination.
 *     - They load once the browser is idle, and not at all when the controls are gone by then: a phone draws them until
 *       it knows it scrolls instead.
 *
 * Invariants, checked by `responsive-batch-list.test.tsx`:
 *     - The links are drawn, and work, while the menus load.
 *     - A menu that loads replaces what stood for it; a single page draws nothing.
 *     - After a load that failed, no select is drawn that would not open; the next controls drawn try again.
 */
import { useSyncExternalStore, type ReactNode } from 'react';

import { useIdlePreload, type IdlePreloadOptions } from '../use-idle-preload.js';
import { BatchPaginationLayout, type BatchPaginationProps } from './batch-pagination-layout.js';
import type { PageSelectProps } from './page-select.js';
import { PaginationLinks, type PaginationEllipsisPages, type PaginationProps } from './pagination-links.js';
import type * as PaginationMenus from './pagination-menus.js';

type Menus = typeof PaginationMenus;

/** The menus once loaded, for every pagination of the visit: `undefined` until then. */
let menus: Menus | 'failed' | undefined;

const readers = new Set<() => void>();

function arrived(result: Menus | 'failed'): void {
  menus = result;

  for (const read of readers) read();
}

async function loadMenus(): Promise<void> {
  if (menus !== undefined && menus !== 'failed') return;

  try {
    arrived(await import('./pagination-menus.js'));
  } catch {
    arrived('failed');
  }
}

function follow(read: () => void): () => void {
  readers.add(read);

  return () => {
    readers.delete(read);
  };
}

/** What a control asks for as soon as it stays: at once where the browser has no idle time to tell. */
const AS_IT_STAYS: IdlePreloadOptions = { skipMedia: null, fallbackDelay: 0 };

function useMenus(): Menus | 'failed' | undefined {
  useIdlePreload(loadMenus, AS_IT_STAYS);

  return useSyncExternalStore(
    follow,
    () => menus,
    () => undefined,
  );
}

function LazyEllipsis(props: PaginationEllipsisPages): ReactNode {
  const loaded = useMenus();

  if (loaded !== undefined && loaded !== 'failed') return <loaded.PaginationEllipsis {...props} />;

  // Decorative, since it opens nothing yet.
  return (
    <span data-slot="pagination-ellipsis" aria-hidden>
      …
    </span>
  );
}

/**
 * `PageSelect`, loaded on demand and drawn the same until then.
 *
 * @param props - Forwarded `PageSelectProps`.
 * @returns The select; nothing for a single page.
 *
 * @example
 * <LazyPageSelect binding={binding} labels={labels.pageSelect} locale="en" />
 */
export function LazyPageSelect(props: PageSelectProps): ReactNode {
  const loaded = useMenus();
  const { binding, labels } = props;
  const { pages } = binding.view;

  if (pages <= 1 || loaded === 'failed') return null;

  if (loaded !== undefined) return <loaded.PageSelect {...props} />;

  return (
    <span data-slot="page-select-fallback" aria-hidden>
      <span>{labels.current(binding.state.page, pages)}</span>
      <span data-slot="page-select-icon" />
    </span>
  );
}

const MENUS = { select: LazyPageSelect, ellipsis: LazyEllipsis } as const;

/**
 * `Pagination`, its links drawn at once and the menus of its ellipses loaded on demand.
 *
 * @param props - Forwarded `PaginationProps`.
 * @returns The navigation landmark; nothing for a single page.
 *
 * @example
 * <LazyPagination binding={binding} labels={labels.pagination} locale="en" />
 */
export function LazyPagination(props: PaginationProps): ReactNode {
  return <PaginationLinks {...props} ellipsis={LazyEllipsis} />;
}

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
