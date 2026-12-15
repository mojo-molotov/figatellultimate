'use client';

/**
 * Pagination controls for static batch lists (`BatchPagination`): a `PageSelect` and a `Pagination` over
 * `useBatchPagination`, their menus included. `LazyBatchPagination` draws the same controls and loads the menus later.
 *
 * Invariants, checked by `responsive-batch-list.test.tsx`:
 *     - A single page renders nothing.
 */
import type { ReactNode } from 'react';

import { BatchPaginationLayout, type BatchPaginationProps } from './batch-pagination-layout.js';
import { PageSelect } from './page-select.js';
import { PaginationEllipsis } from './pagination-ellipsis.js';

export type { BatchPaginationProps } from './batch-pagination-layout.js';

const MENUS = { select: PageSelect, ellipsis: PaginationEllipsis } as const;

/**
 * Renders both `PageSelect` and `Pagination` for a static batch list, wired to `useBatchPagination`.
 *
 * @param props - Batch counts, URL adapter, callbacks, locale, direction, labels and optional icons.
 * @returns `PageSelect`, the optional content, then `Pagination` (controls omitted when there is only one page).
 *
 * @example
 * <BatchPagination totalItems={11} batchSize={4} url={url} locale="en" onPageChange={selectPage} onPrefetchPage={prefetchPage} selectLabels={selectLabels} paginationLabels={paginationLabels} />
 */
export function BatchPagination(props: BatchPaginationProps): ReactNode {
  return <BatchPaginationLayout {...props} menus={MENUS} />;
}
