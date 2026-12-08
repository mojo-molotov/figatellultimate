'use client';

/**
 * A code-split wrapper around `BatchPagination` and its desktop-only idle preloader. It keeps Radix Select and
 * Pagination out of the initial client chunks, lets a desktop warm the chunk when idle, and reserves the pagination's
 * room while the chunk loads, so that hydration shifts no layout. A chunk that fails to load is survived.
 */
import { readPage } from '../../index.js';
import { Suspense, type ReactNode } from 'react';

import { lazyResilient } from '../lazy-resilient.js';
import { useIdlePreload, type IdlePreloadOptions } from '../use-idle-preload.js';
import type { BatchPaginationProps } from './batch-pagination.js';

const loadBatchPagination = () => import('./batch-pagination.js');

const Lazy = lazyResilient(
  loadBatchPagination,
  (module) => module.BatchPagination,
  ({ part, children }) => (part === undefined ? (children ?? null) : null),
);

function selectFallback(props: BatchPaginationProps, pages: number): ReactNode {
  const page = Math.min(Math.max(1, readPage(props.url.search, props.param)), pages);

  return (
    <span data-slot="page-select-fallback" aria-hidden>
      {props.selectLabels.current(page, pages)}
      <span data-slot="page-select-icon" />
    </span>
  );
}

function paginationFallback(props: BatchPaginationProps): ReactNode {
  const pages = props.batchSize > 0 ? Math.ceil(props.totalItems / props.batchSize) : 0;

  if (pages <= 1) return props.part === undefined ? (props.children ?? null) : null;

  if (props.part === 'select') return selectFallback(props, pages);

  if (props.part === 'pagination') return <div data-slot="pagination-fallback" aria-hidden />;

  return (
    <>
      {selectFallback(props, pages)}
      {props.children}
      <div data-slot="pagination-fallback" aria-hidden />
    </>
  );
}

/**
 * Code-split, failure-resilient wrapper around `BatchPagination`: downloads `PageSelect` and `Pagination` on demand,
 * reserves their layout space while loading to prevent hydration layout shifts, and degrades to rendering nothing if
 * the chunk fails to load.
 *
 * @param props - Forwarded `BatchPaginationProps`.
 * @returns `BatchPagination` wrapped in `<Suspense>` with geometry-preserving fallback slots when `totalItems > batchSize`.
 *
 * @example
 * <LazyBatchPagination totalItems={total} batchSize={4} url={url} locale="en" onPageChange={selectPage} onPrefetchPage={prefetchPage} selectLabels={pageSelect} paginationLabels={pagination} part="pagination" />
 */
export function LazyBatchPagination(props: BatchPaginationProps): ReactNode {
  return (
    <Suspense fallback={paginationFallback(props)}>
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
