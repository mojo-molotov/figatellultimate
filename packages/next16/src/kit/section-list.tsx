'use client';

/**
 * Paginated and scroll-loaded section list for Next.js 16: binds `ResponsiveBatchList`, `LazyBatchPagination`,
 * `NextUrlBoundary`, `Collector`, `EntryCard`, Heroicons arrows and `createPrecompiledFormatter`.
 */
import { Collector } from '@figatellultimate/visual-effects';
import {
  formatPaginationLabels,
  LazyBatchPagination,
  ResponsiveBatchList,
  type PaginationIcons,
  type PaginationLabelsInput,
  type ResponsiveBatchItem,
  type ResponsiveBatchListLabels,
} from '@figatellultimate/facets/react';
import { EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import { createPrecompiledFormatter } from '@figatellultimate/use-intl/format';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { useMemo, type ReactNode } from 'react';

import { NextUrlBoundary } from '../facets.js';
import { loadSectionBatch } from './section-batch-loader.js';

const DEFAULT_PAGINATION_ICONS = {
  previous: <ArrowLeftIcon />,
  next: <ArrowRightIcon />,
} as const satisfies PaginationIcons;

/** Props of `NextSectionList`. */
export interface NextSectionListProps<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Section URL (first page). */
  readonly first: string;
  /** Current 1-based page number. */
  readonly page: number;
  /** URL segment used for paginated pages (e.g. `pageSegment` from `#figatellultimate/urls`). */
  readonly pageSegment: string;
  /** Server-rendered first batch of items. */
  readonly initial: readonly ResponsiveBatchItem[];
  /** Static JSON URL of the first batch. */
  readonly firstBatchUrl: string;
  /** Static JSON URLs of the remaining batches. */
  readonly batchUrls: readonly string[];
  /** Total number of cards across all batches. */
  readonly totalCards: number;
  /** Number of cards per batch. */
  readonly batchSize: number;
  /** Active locale code. */
  readonly locale: string;
  /** Writing direction of the locale. */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Card accessibility labels. */
  readonly labels: EntryCardLabels;
  /** Serializable precompiled pagination labels from `paginationLabelsFrom`. */
  readonly paginationLabels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
  /** Batch loading / retry status labels. */
  readonly batchLabels: ResponsiveBatchListLabels;
  /** Optional custom previous/next pagination icons (defaults to Heroicons arrows). */
  readonly paginationIcons?: PaginationIcons | undefined;
}

/**
 * Interactive section list: scroll-loaded on narrow viewports, paginated on desktop, sharing static JSON batches.
 *
 * @param props - Section URL, initial batch, batch URLs, locale, labels and optional icons.
 * @returns `ResponsiveBatchList` with lazy desktop `LazyBatchPagination`.
 *
 * @example
 * <NextSectionList
 *   first={url}
 *   page={1}
 *   pageSegment={pageSegment}
 *   initial={initial}
 *   firstBatchUrl={firstBatchUrl}
 *   batchUrls={batchUrls}
 *   totalCards={totalCards}
 *   batchSize={12}
 *   locale={locale}
 *   labels={cardLabels}
 *   paginationLabels={paginationLabels}
 *   batchLabels={batchLabels}
 * />
 */
export function NextSectionList<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>({
  first,
  page,
  pageSegment,
  initial,
  firstBatchUrl,
  batchUrls,
  totalCards,
  batchSize,
  locale,
  dir,
  labels,
  paginationLabels,
  batchLabels,
  paginationIcons = DEFAULT_PAGINATION_ICONS,
}: NextSectionListProps<KPage, KPageOf, KRange>): ReactNode {
  const { pageSelect, pagination } = useMemo(
    () => formatPaginationLabels(paginationLabels, createPrecompiledFormatter(locale)),
    [paginationLabels, locale],
  );

  return (
    <ResponsiveBatchList
      labels={batchLabels}
      initial={initial}
      initialPage={page}
      firstBatchUrl={firstBatchUrl}
      batchUrls={batchUrls}
      load={loadSectionBatch}
      renderItem={(item) => ({
        key: item.key,
        node:
          item.kind === 'heading' ? (
            <h2>{item.title}</h2>
          ) : (
            <Collector>
              <EntryCard
                href={item.href}
                title={item.title}
                {...(item.description === undefined ? {} : { description: item.description })}
                {...(item.image === undefined ? {} : { image: item.image })}
                locale={locale}
                labels={labels}
              />
            </Collector>
          ),
      })}
      renderLayout={(list, { onPageChange, onPrefetchPage, renderedPage }) => (
        <NextUrlBoundary first={first} page={page} segment={pageSegment}>
          {(url) => (
            <>
              <LazyBatchPagination
                totalItems={totalCards}
                batchSize={batchSize}
                url={url}
                locale={locale}
                {...(dir === undefined ? {} : { dir })}
                onPageChange={onPageChange}
                onPrefetchPage={onPrefetchPage}
                selectLabels={pageSelect}
                paginationLabels={pagination}
                icons={paginationIcons}
                part="select"
              />
              {list}
              <LazyBatchPagination
                totalItems={totalCards}
                batchSize={batchSize}
                url={url}
                locale={locale}
                {...(dir === undefined ? {} : { dir })}
                onPageChange={onPageChange}
                onPrefetchPage={onPrefetchPage}
                selectLabels={pageSelect}
                paginationLabels={pagination}
                icons={paginationIcons}
                renderedPage={renderedPage}
                part="pagination"
              />
            </>
          )}
        </NextUrlBoundary>
      )}
    />
  );
}
