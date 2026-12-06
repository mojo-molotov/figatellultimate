'use client';

/**
 * Code-split, failure-resilient wrapper around `BatchPagination` and its desktop-only idle preloader: keeps Radix
 * Select and Pagination out of initial client chunks while allowing desktop clients to warm the chunk on idle.
 */
import { Suspense, type ReactNode } from 'react';

import { lazyResilient } from '../lazy-resilient.js';
import { useIdlePreload, type IdlePreloadOptions } from '../use-idle-preload.js';
import type { BatchPaginationProps } from './batch-pagination.js';

const loadBatchPagination = () => import('./batch-pagination.js');

const Lazy = lazyResilient(loadBatchPagination, (module) => module.BatchPagination);

/**
 * Code-split, failure-resilient wrapper around `BatchPagination`: downloads `PageSelect` and `Pagination` on demand
 * and degrades to rendering nothing if the chunk fails to load.
 *
 * @param props - Forwarded `BatchPaginationProps`.
 * @returns `BatchPagination` wrapped in `<Suspense fallback={null}>`.
 *
 * @example
 * <LazyBatchPagination totalItems={total} batchSize={4} url={url} locale="en" onPageChange={selectPage} onPrefetchPage={prefetchPage} selectLabels={pageSelect} paginationLabels={pagination} part="pagination" />
 */
export function LazyBatchPagination(props: BatchPaginationProps): ReactNode {
  return (
    <Suspense fallback={null}>
      <Lazy {...props} />
    </Suspense>
  );
}

/**
 * Renderless component that preloads the `BatchPagination` chunk once the browser is idle on non-phone viewports.
 *
 * @param props - Optional `skipMedia` and `fallbackDelay` overrides (`IdlePreloadOptions`).
 * @returns `null`.
 *
 * @example
 * <BatchPaginationPreload />
 */
export function BatchPaginationPreload(props: IdlePreloadOptions = {}): null {
  useIdlePreload(loadBatchPagination, props);

  return null;
}
