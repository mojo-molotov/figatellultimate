'use client';

/**
 * Paginated and scroll-loaded section list for Next.js 16: binds `ResponsiveBatchList`, `NextPagination`,
 * `NextUrlBoundary`, `Collector`, `EntryCard`, Heroicons arrows and `createPrecompiledFormatter`.
 */
import { Collector } from '@figatellultimate/visual-effects';
import {
  ResponsiveBatchList,
  type PaginationIcons,
  type PaginationLabelsInput,
  type ResponsiveBatchItem,
  type ResponsiveBatchListLabels,
} from '@figatellultimate/facets/react';
import { EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import type { ReactNode } from 'react';

import { NextUrlBoundary } from '../facets.js';
import { NextPagination, useNextPaginationLabels } from './pagination.js';
import { loadSectionBatch } from './section-loaders.js';

/** Nothing to filter: every parameter but the page's is a stranger's. */
const NO_SELECTION: readonly string[] = [];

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
  readonly totalCards: number;
  readonly batchSize: number;
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  readonly labels: EntryCardLabels;
  /** Serializable precompiled pagination labels from `paginationLabelsFrom`. */
  readonly paginationLabels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
  readonly batchLabels: ResponsiveBatchListLabels;
  /** Optional custom previous/next pagination icons (defaults to Heroicons arrows). */
  readonly paginationIcons?: PaginationIcons | undefined;
}

/**
 * Interactive section list: scroll-loaded on narrow viewports, paginated on desktop, sharing static JSON batches.
 *
 * @param props - Section URL, initial batch, batch URLs, locale, labels and optional icons.
 * @returns `ResponsiveBatchList` with lazy desktop `NextPagination`.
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
  paginationIcons,
}: NextSectionListProps<KPage, KPageOf, KRange>): ReactNode {
  const { pageSelect, pagination } = useNextPaginationLabels(paginationLabels, locale);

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
        <NextUrlBoundary first={first} page={page} segment={pageSegment} selects={NO_SELECTION}>
          {(url) => (
            <>
              <NextPagination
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
              <NextPagination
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
