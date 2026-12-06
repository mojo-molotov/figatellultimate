/**
 * Server-rendered chronological archive pages: renders static `<Archive>` when everything fits in one batch, or
 * upgrades multi-batch archives to `<NextArchiveList>` with static JSON batches (scroll-loaded on phones, paginated
 * on desktops).
 */
import type { PaginationIcons, ResponsiveBatchListLabels } from '@figatellultimate/facets-react';
import type { PaginationLabelsInput } from '@figatellultimate/facets-react/blog';
import { groupArchiveItems, type ArchiveBatchItem } from '@figatellultimate/site';
import { Archive } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import type { ReactNode } from 'react';

import { NextArchiveList, type ArchiveToggleLabels } from './archive-list.js';

/** Props of `NextArchivePages`. */
export interface NextArchivePagesProps<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Pre-split chronological batches for the active locale (e.g. from `archiveBatches.batchesOf(locale)`). */
  readonly batches: readonly (readonly ArchiveBatchItem[])[];
  /** Archive URL (page 1). */
  readonly url: string;
  /** Current 1-based page number (`1` by default). */
  readonly page?: number | undefined;
  /** URL segment used for paginated pages (`pageSegment`). */
  readonly pageSegment: string;
  /** Number of entries per batch. */
  readonly batchSize: number;
  /** Resolves the static JSON batch URL for a 0-based batch index. */
  readonly batchUrl: (batchIndex: number) => string;
  /** Active locale code. */
  readonly locale: string;
  /** Writing direction of the locale. */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Serializable precompiled pagination labels (e.g. from `paginationLabelsFrom`). */
  readonly paginationLabels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
  /** Batch loading / retry / load-more status labels. */
  readonly batchLabels: ResponsiveBatchListLabels;
  /** Desktop "Show all" / "Paginate" mode toggle labels. */
  readonly toggleLabels: ArchiveToggleLabels;
  /** Optional custom previous/next pagination icons. */
  readonly paginationIcons?: PaginationIcons | undefined;
}

/**
 * Renders a chronological archive: static `<Archive>` when everything fits in one batch, or `<NextArchiveList>` when
 * it spans multiple pages.
 *
 * @param props - Pre-split archive batches, pagination metadata, locale and labels.
 * @returns The rendered archive, or `null` when empty.
 *
 * @example
 * <NextArchivePages batches={batches} url="/archive" page={page} pageSegment="page" batchSize={50} batchUrl={(i) => `/archive-batches/${i}`} locale="fr" paginationLabels={paginationLabels} batchLabels={batchLabels} />
 */
export function NextArchivePages<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>({
  batches,
  url,
  page = 1,
  pageSegment,
  batchSize,
  batchUrl,
  locale,
  dir,
  paginationLabels,
  batchLabels,
  toggleLabels,
  paginationIcons,
}: NextArchivePagesProps<KPage, KPageOf, KRange>): ReactNode {
  if (batches.length === 0) return null;

  const initial = batches[page - 1] ?? [];

  if (batches.length <= 1) return <Archive years={groupArchiveItems(initial)} locale={locale} />;

  const totalItems = batches.reduce((sum, batch) => sum + batch.length, 0);

  return (
    <NextArchiveList
      first={url}
      page={page}
      pageSegment={pageSegment}
      initial={initial}
      firstBatchUrl={batchUrl(0)}
      batchUrls={batches.slice(1).map((_, index) => batchUrl(index + 1))}
      totalItems={totalItems}
      batchSize={batchSize}
      locale={locale}
      dir={dir}
      paginationLabels={paginationLabels}
      batchLabels={batchLabels}
      toggleLabels={toggleLabels}
      paginationIcons={paginationIcons}
    />
  );
}
