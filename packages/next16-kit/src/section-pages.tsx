/**
 * Server-rendered section page grid: splits section items into batches, emits desktop LCP card preloads via
 * `preloadDesktopCards`, and upgrades multi-batch sections to `<NextSectionList>`.
 */
import { Collector } from '@figatellultimate/effects';
import type { PaginationIcons, ResponsiveBatchItem, ResponsiveBatchListLabels } from '@figatellultimate/facets-react';
import type { PaginationLabelsInput } from '@figatellultimate/facets-react/blog';
import { preloadDesktopCards } from '@figatellultimate/next16/images';
import { splitSectionBatches, type SectionBatchItem } from '@figatellultimate/site';
import { ENTRY_CARD_IMAGE_SIZES, EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import type { ReactNode } from 'react';

import { NextSectionList } from './section-list.js';

const DEFAULT_PRIORITY = { mobile: 1, desktop: 2 } as const;

/** Props of `NextSectionPages`. */
export interface NextSectionPagesProps<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Ordered headings and page cards for the section (e.g. from `sectionBatchItemsOf`). */
  readonly items: readonly SectionBatchItem[];
  /** Section URL (first page). */
  readonly url: string;
  /** Current 1-based page number (`1` by default). */
  readonly page?: number | undefined;
  /** URL segment used for paginated pages (`pageSegment`). */
  readonly pageSegment: string;
  /** Number of cards per batch. */
  readonly batchSize: number;
  /** Resolves the static JSON batch URL for a 0-based batch index. */
  readonly batchUrl: (batchIndex: number) => string;
  /** Active locale code. */
  readonly locale: string;
  /** Writing direction of the locale. */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Card accessibility labels (e.g. from `entryCardLabelsFrom`). */
  readonly cardLabels: EntryCardLabels;
  /** Serializable precompiled pagination labels (e.g. from `paginationLabelsFrom`). */
  readonly paginationLabels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
  /** Batch loading / retry status labels. */
  readonly batchLabels: ResponsiveBatchListLabels;
  /** Mobile eager and desktop preload card counts (defaults to `{ mobile: 1, desktop: 2 }`). */
  readonly priorityCount?: { readonly mobile: number; readonly desktop: number } | undefined;
  /** Optional custom previous/next pagination icons. */
  readonly paginationIcons?: PaginationIcons | undefined;
}

/**
 * Renders a section's pages and subfolder headings: static `<ul data-slot="folder-list">` when everything fits in one
 * batch, or `<NextSectionList>` with static JSON batches when it spans multiple pages.
 *
 * @param props - Section items, pagination metadata, locale, labels and optional priority counts.
 * @returns The rendered section grid, or `null` when `items` is empty.
 *
 * @example
 * <NextSectionPages
 *   items={items}
 *   url={url}
 *   page={page}
 *   pageSegment={pageSegment}
 *   batchSize={12}
 *   batchUrl={(index) => sectionBatchUrl(locale, url, index)}
 *   locale={locale}
 *   cardLabels={entryCardLabelsFrom(t)}
 *   paginationLabels={paginationLabelsFrom({ t, compile })}
 *   batchLabels={batchLabels}
 * />
 */
export function NextSectionPages<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>({
  items,
  url,
  page = 1,
  pageSegment,
  batchSize,
  batchUrl,
  locale,
  dir,
  cardLabels,
  paginationLabels,
  batchLabels,
  priorityCount = DEFAULT_PRIORITY,
  paginationIcons,
}: NextSectionPagesProps<KPage, KPageOf, KRange>): ReactNode {
  if (items.length === 0) return null;

  const batches = splitSectionBatches(
    items.map((item) => ({ item, card: item.kind === 'card' })),
    batchSize,
  );
  const current = batches[page - 1] ?? [];
  const cardImages = current.flatMap(({ item }) => (item.kind === 'card' ? [item.image] : []));

  preloadDesktopCards(cardImages, {
    mobile: priorityCount.mobile,
    desktop: priorityCount.desktop,
    sizes: ENTRY_CARD_IMAGE_SIZES,
  });

  const initial: ResponsiveBatchItem[] = [];
  let cardRank = 0;

  for (const { item } of current) {
    if (item.kind === 'heading') {
      initial.push({ key: item.key, node: <h2>{item.title}</h2> });
      continue;
    }

    const rank = cardRank;

    cardRank += 1;
    initial.push({
      key: item.key,
      node: (
        <Collector>
          <EntryCard
            priority={rank < priorityCount.mobile}
            href={item.href}
            title={item.title}
            {...(item.description === undefined ? {} : { description: item.description })}
            {...(item.image === undefined ? {} : { image: item.image })}
            locale={locale}
            labels={cardLabels}
          />
        </Collector>
      ),
    });
  }

  if (batches.length <= 1) {
    return (
      <ul data-slot="folder-list">
        {initial.map((item) => (
          <li key={item.key}>{item.node}</li>
        ))}
      </ul>
    );
  }

  const firstBatchUrl = batchUrl(0);
  const batchUrls = batches.slice(1).map((_, index) => batchUrl(index + 1));
  const totalCards = items.filter((item) => item.kind === 'card').length;

  return (
    <NextSectionList
      first={url}
      page={page}
      pageSegment={pageSegment}
      initial={initial}
      firstBatchUrl={firstBatchUrl}
      batchUrls={batchUrls}
      totalCards={totalCards}
      batchSize={batchSize}
      locale={locale}
      dir={dir}
      labels={cardLabels}
      paginationLabels={paginationLabels}
      batchLabels={batchLabels}
      paginationIcons={paginationIcons}
    />
  );
}
