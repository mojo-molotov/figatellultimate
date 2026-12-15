'use client';

/**
 * The binding of a static batch list's pagination: a key-only faceted collection over `totalItems` / `batchSize`,
 * whose page changes and prefetches go to the batch store (`useResponsiveBatches`, or any other).
 *
 * Key design decisions:
 *     - Framework-free URL adapter (`url`): works with `NextUrlBoundary` of `@figatellultimate/next16/facets`,
 *       `useHistoryUrl`, or any custom `UrlAdapter` without coupling `@figatellultimate/facets/react` to Next.js.
 *     - Prefetch interception: wraps `url.prefetch` so hovering or focusing a pagination link warms the batch cache
 *       via `onPrefetchPage` instead of fetching a server route.
 *
 * Invariants, checked by `responsive-batch-list.test.tsx`:
 *     - Hovering or focusing a page from 2 prefetches it.
 */
import { readPage, type Action, type UrlAdapter } from '../index.js';
import { useEffect, useMemo } from 'react';

import type { FacetedCollectionBinding } from './use-faceted-collection.js';

/** Options of `useBatchPagination`. */
export interface BatchPaginationOptions {
  /** Total number of items across every batch. */
  readonly totalItems: number;
  /** Number of items per batch / page (positive integer). */
  readonly batchSize: number;
  /** URL adapter owning the `?page=N` state (e.g. from `NextUrlBoundary` or `useHistoryUrl`). */
  readonly url: UrlAdapter;
  /** Called whenever the active 1-based page changes. */
  readonly onPageChange: (page: number) => void;
  /** Called when pagination prefetches a page (`>= 2`). */
  readonly onPrefetchPage: (page: number) => void;
  /** Query parameter name for the page number; default `'page'`. */
  readonly param?: string | undefined;
}

const EMPTY_FACETS: Readonly<Record<string, readonly string[]>> = Object.freeze({});
const EMPTY_COUNTS: Readonly<Record<string, Readonly<Record<string, number>>>> = Object.freeze({});
const EMPTY_KEYS: readonly string[] = Object.freeze([]);
const DEFAULT_SORTS: readonly string[] = Object.freeze(['given']);

/**
 * Builds a lightweight O(1) `FacetedCollectionBinding` over a static batch count and syncs page changes and prefetches
 * with a batch loader (`useResponsiveBatches`).
 *
 * @param options - Total item count, batch size, URL adapter, page-change and prefetch callbacks.
 * @returns A binding ready to pass to `PageSelect` and `Pagination`.
 *
 * @example
 * const binding = useBatchPagination({ totalItems: 11, batchSize: 4, url, onPageChange, onPrefetchPage });
 */
export function useBatchPagination(options: BatchPaginationOptions): FacetedCollectionBinding {
  const { totalItems, batchSize, url, onPageChange, onPrefetchPage, param = 'page' } = options;
  const total = Math.max(0, totalItems);
  const pages = batchSize > 0 && total > 0 ? Math.ceil(total / batchSize) : 1;
  const page = Math.min(Math.max(1, readPage(url.search, param)), pages);

  const binding = useMemo<FacetedCollectionBinding>(() => {
    const clamp = (value: number): number => {
      const normalized = Number.isFinite(value) ? Math.trunc(value) : 1;

      return Math.min(Math.max(1, normalized), pages);
    };

    const searchOf = (target: number): string => (target <= 1 ? '' : `?${encodeURIComponent(param)}=${String(target)}`);
    const targetOf = (action: Action): number => (action.type === 'page' ? clamp(action.page) : 1);

    return {
      state: { facets: EMPTY_FACETS, sort: 'given', page },
      view: { keys: EMPTY_KEYS, total, pages, counts: EMPTY_COUNTS },
      dispatch: (action) => {
        const nextSearch = searchOf(targetOf(action));

        url.navigate(nextSearch, { mode: 'push', local: true });
      },
      hrefFor: (action) => {
        const nextSearch = searchOf(targetOf(action));

        return url.href === undefined ? (nextSearch === '' ? '?' : nextSearch) : url.href(nextSearch);
      },
      prefetchFor: (action) => {
        const target = targetOf(action);

        if (Number.isInteger(target) && target >= 1) onPrefetchPage(target);
      },
      sorts: DEFAULT_SORTS,
    };
  }, [page, total, pages, param, url, onPrefetchPage]);

  useEffect(() => {
    onPageChange(page);
  }, [page, onPageChange]);

  return binding;
}
