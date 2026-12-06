'use client';

/**
 * Desktop pagination controls for a section's list (`/docs`, `/docs/page/2`, …): `BatchPagination` of
 * `@figatellultimate/facets-react` wired to `NextUrlBoundary` with path-based `/page/N` URLs. Loaded as a lazy chunk by
 * `section-list.tsx` so pages without a section never ship Radix Select/DropdownMenu in their initial bundle.
 */
import { BatchPagination, type PaginationIcons } from '@figatellultimate/facets-react';
import { formatPaginationLabels } from '@figatellultimate/facets-react/blog';
import { NextUrlBoundary } from '@figatellultimate/next16/facets';
import { formatPrecompiled } from '@figatellultimate/use-intl/format';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';

import { localeInfo, type Locale } from '#figatellultimate/locales';

import type { PaginationLabels } from '../../lib/blog/labels';

const PAGINATION_ICONS = {
  previous: <ArrowLeftIcon />,
  next: <ArrowRightIcon />,
} as const satisfies PaginationIcons;

export interface SectionPaginationProps {
  readonly first: string;
  readonly page: number;
  /** The segment a listing's pages carry in their URLs (`pageSegment` of `#figatellultimate/urls`, read on the server). */
  readonly pageSegment: string;
  readonly totalCards: number;
  readonly batchSize: number;
  readonly locale: Locale;
  readonly labels: PaginationLabels;
  readonly onPageChange: (page: number) => void;
  readonly onPrefetchPage: (page: number) => void;
  readonly part?: 'select' | 'pagination' | undefined;
}

/**
 * `PageSelect` (aligned with the page's heading via CSS Grid) and `Pagination` (below the list), linking to real
 * prerendered `/page/N` routes and switching locally from static JSON batches.
 *
 * @param props - First page URL, landed page number, card count, batch size, locale, pagination labels and callbacks.
 * @returns `BatchPagination` inside `NextUrlBoundary` (hidden on phones on page 1 by `base.css`).
 */
export function SectionPagination({
  first,
  page,
  pageSegment,
  totalCards,
  batchSize,
  locale,
  labels,
  onPageChange,
  onPrefetchPage,
  part,
}: SectionPaginationProps): ReactNode {
  const dir = localeInfo[locale].dir;
  const { pageSelect, pagination } = formatPaginationLabels(labels, {
    page: (message, values) => formatPrecompiled(message, locale, values),
    pageOf: (message, values) => formatPrecompiled(message, locale, values),
    range: (message, values) => formatPrecompiled(message, locale, values),
  });

  return (
    <NextUrlBoundary first={first} page={page} segment={pageSegment}>
      {(url) => (
        <BatchPagination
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
          part={part}
        />
      )}
    </NextUrlBoundary>
  );
}
