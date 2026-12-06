'use client';

/**
 * Desktop pagination controls for a section's list (`/docs`, `/docs/page/2`, …): `BatchPagination` of
 * `@figatellultimate/facets-react` wired to `NextUrlBoundary` with path-based `/page/N` URLs. Loaded as a lazy chunk by
 * `section-list.tsx` so pages without a section never ship Radix Select/DropdownMenu in their initial bundle.
 */
import { BatchPagination } from '@figatellultimate/facets-react';
import { NextUrlBoundary } from '@figatellultimate/next16/facets';
import type { ReactNode } from 'react';

import { localeInfo, type Locale } from '#figatellultimate/locales';

import type { ListingLabels } from '../blog/listing-labels';
import { PAGINATION_ICONS } from '../blog/pagination-icons';
import { pageSelectLabelsOf, paginationLabelsOf } from '../blog/pagination-labels';

export interface SectionPaginationProps {
  readonly first: string;
  readonly page: number;
  /** The segment a listing's pages carry in their URLs (`pageSegment` of `#figatellultimate/urls`, read on the server). */
  readonly pageSegment: string;
  readonly totalCards: number;
  readonly batchSize: number;
  readonly locale: Locale;
  readonly labels: ListingLabels['pagination'];
  readonly onPageChange: (page: number) => void;
  readonly onPrefetchPage: (page: number) => void;
  readonly children: ReactNode;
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
  children,
}: SectionPaginationProps): ReactNode {
  const dir = localeInfo[locale].dir;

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
          selectLabels={pageSelectLabelsOf(labels, locale)}
          paginationLabels={paginationLabelsOf(labels, locale)}
          icons={PAGINATION_ICONS}
        >
          {children}
        </BatchPagination>
      )}
    </NextUrlBoundary>
  );
}
