'use client';

/**
 * A section's list of pages (`/docs`), delegating mobile scroll-loading and lazy desktop pagination over static JSON
 * batches to `ResponsiveBatchList`, `LazyBatchPagination` and `loadSectionBatch` of `@figatellultimate/facets-react`.
 */
import { Collector } from '@figatellultimate/effects';
import {
  LazyBatchPagination,
  loadSectionBatch,
  ResponsiveBatchList,
  type PaginationIcons,
  type ResponsiveBatchItem,
  type ResponsiveBatchListLabels,
} from '@figatellultimate/facets-react';
import { formatPaginationLabels } from '@figatellultimate/facets-react/blog';
import { NextUrlBoundary } from '@figatellultimate/next16/facets';
import { EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import { createPrecompiledFormatter } from '@figatellultimate/use-intl/format';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';

import { localeInfo, type Locale } from '#figatellultimate/locales';

import type { PaginationLabels } from '../../lib/blog/labels';

const PAGINATION_ICONS = {
  previous: <ArrowLeftIcon />,
  next: <ArrowRightIcon />,
} as const satisfies PaginationIcons;

/** An item rendered on the server for the initial batch. */
export type SectionInitialItem = ResponsiveBatchItem;

/**
 * A section's list of pages: scroll-loaded on a phone, paginated on a desktop, sharing the same static JSON batches.
 *
 * @param props - The server-rendered first batch, remaining JSON batch URLs, total card count, batch size, locale,
 *   labels, and the texts told when a batch fails to load.
 * @returns `ResponsiveBatchList` with lazy desktop `LazyBatchPagination`.
 */
export function SectionList({
  first,
  page,
  pageSegment,
  initial,
  firstBatchUrl,
  batchUrls,
  totalCards,
  batchSize,
  locale,
  labels,
  paginationLabels,
  batchLabels,
}: {
  readonly first: string;
  readonly page: number;
  /** The segment a listing's pages carry in their URLs (`pageSegment` of `#figatellultimate/urls`, read on the server). */
  readonly pageSegment: string;
  readonly initial: readonly SectionInitialItem[];
  readonly firstBatchUrl: string;
  readonly batchUrls: readonly string[];
  readonly totalCards: number;
  readonly batchSize: number;
  readonly locale: Locale;
  readonly labels: EntryCardLabels;
  readonly paginationLabels: PaginationLabels;
  readonly batchLabels: ResponsiveBatchListLabels;
}): ReactNode {
  const dir = localeInfo[locale].dir;
  const { pageSelect, pagination } = formatPaginationLabels(paginationLabels, createPrecompiledFormatter(locale));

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
      renderLayout={(list, { onPageChange, onPrefetchPage }) => (
        <NextUrlBoundary first={first} page={page} segment={pageSegment}>
          {(url) => (
            <>
              <LazyBatchPagination
                totalItems={totalCards}
                batchSize={batchSize}
                url={url}
                locale={locale}
                dir={dir}
                onPageChange={onPageChange}
                onPrefetchPage={onPrefetchPage}
                selectLabels={pageSelect}
                paginationLabels={pagination}
                icons={PAGINATION_ICONS}
                part="select"
              />
              {list}
              <LazyBatchPagination
                totalItems={totalCards}
                batchSize={batchSize}
                url={url}
                locale={locale}
                dir={dir}
                onPageChange={onPageChange}
                onPrefetchPage={onPrefetchPage}
                selectLabels={pageSelect}
                paginationLabels={pagination}
                icons={PAGINATION_ICONS}
                part="pagination"
              />
            </>
          )}
        </NextUrlBoundary>
      )}
    />
  );
}
