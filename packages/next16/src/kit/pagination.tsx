'use client';

/**
 * Pagination controls shared by Next's section and archive lists: one formatter and one lazy pagination slot, with
 * archive-specific grouping and show-all behavior left to `NextArchiveList`.
 */

import type { UrlAdapter } from '@figatellultimate/facets';
import {
  formatPaginationLabels,
  LazyBatchPagination,
  type PageSelectLabels,
  type PaginationIcons,
  type PaginationLabels,
  type PaginationLabelsInput,
} from '@figatellultimate/facets/react';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import { createPrecompiledFormatter } from '@figatellultimate/use-intl/format';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { useMemo, type ReactNode } from 'react';

/** Default previous and next icons of the kit's pagination controls. */
const DEFAULT_PAGINATION_ICONS = {
  previous: <ArrowLeftIcon />,
  next: <ArrowRightIcon />,
} as const satisfies PaginationIcons;

/**
 * Formats the pagination labels shared by section and archive listings.
 *
 * @param labels - Serializable precompiled pagination labels.
 * @param locale - Locale used to format their numeric values.
 * @returns Ready-to-use page-select and pagination labels.
 *
 * @example
 * const { pageSelect, pagination } = useNextPaginationLabels(labels, 'en');
 */
export function useNextPaginationLabels<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>(
  labels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>,
  locale: string,
): { readonly pageSelect: PageSelectLabels; readonly pagination: PaginationLabels } {
  return useMemo(() => formatPaginationLabels(labels, createPrecompiledFormatter(locale)), [labels, locale]);
}

/** One pagination slot of a static batch listing. */
export interface NextPaginationProps {
  readonly totalItems: number;
  readonly batchSize: number;
  readonly url: UrlAdapter;
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  readonly onPageChange: (page: number) => void;
  readonly onPrefetchPage: (page: number) => void;
  readonly renderedPage?: number | undefined;
  readonly selectLabels: PageSelectLabels;
  readonly paginationLabels: PaginationLabels;
  readonly icons?: PaginationIcons | undefined;
  readonly part: 'select' | 'pagination';
}

/**
 * Renders one lazy pagination slot with the kit's shared defaults.
 *
 * @param props - Batch geometry, URL adapter, locale, controls and formatted labels.
 * @returns A lazy page select or pagination element.
 *
 * @example
 * <NextPagination totalItems={20} batchSize={5} url={url} locale="en" onPageChange={change} onPrefetchPage={prefetch} selectLabels={select} paginationLabels={labels} part="pagination" />
 */
export function NextPagination({
  totalItems,
  batchSize,
  url,
  locale,
  dir,
  onPageChange,
  onPrefetchPage,
  renderedPage,
  selectLabels,
  paginationLabels,
  icons = DEFAULT_PAGINATION_ICONS,
  part,
}: NextPaginationProps): ReactNode {
  return (
    <LazyBatchPagination
      totalItems={totalItems}
      batchSize={batchSize}
      url={url}
      locale={locale}
      {...(dir === undefined ? {} : { dir })}
      onPageChange={onPageChange}
      onPrefetchPage={onPrefetchPage}
      selectLabels={selectLabels}
      paginationLabels={paginationLabels}
      icons={icons}
      renderedPage={renderedPage}
      part={part}
    />
  );
}
