'use client';

/**
 * A section's list of pages (`/docs`), delegating mobile scroll-loading and desktop pagination over static JSON
 * batches to `ResponsiveBatchList` and `createIndexLoader` of `@figatellultimate/facets-react`.
 *
 * Key design decisions:
 *     - The pagination is prerendered for every device (the same HTML, no `User-Agent`): its links to `/page/N` are in
 *       the page for crawlers and without JavaScript, and a phone hides them by CSS. A phone therefore hydrates them,
 *       fetching the pagination's small chunk once, before it knows it is a phone. Rejected: mounting it only once the
 *       media query is read, which would take those links out of the HTML (or mismatch it on hydration) to save that
 *       chunk.
 *     - The compact selector precedes the cards in the DOM, matching its visual position and the blog's Tab order.
 *       The list also serves as the fallback while pagination loads. A failed chunk leaves the list visible,
 *       and a batch that fails is told with its retry button
 *       (`labels` of `ResponsiveBatchList`): the first page's cards always stay.
 *
 * Invariants: `/docs` prerenders four cards directly inside `<main>` and writes its remaining batches as static JSON
 * (`scripts/verify.ts`); on a phone scrolling fetches every batch, on a desktop the pagination switches pages without
 * scroll-loading (`scripts/browse.ts`).
 */
import { Collector } from '@figatellultimate/effects';
import {
  createIndexLoader,
  ResponsiveBatchList,
  type ResponsiveBatchItem,
  type ResponsiveBatchListLabels,
} from '@figatellultimate/facets-react';
import { EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import { lazy, Suspense, type ReactNode } from 'react';
import * as v from 'valibot';

import type { Locale } from '#figatellultimate/locales';

import type { ListingLabels } from '../blog/listing-labels';
import type { SectionBatchItem } from '../lib/section-batches';
import type { SectionPagination as SectionPaginationComponent } from './section-pagination';
import { loadSectionPagination } from './section-pagination-preload';

// A chunk that fails to load renders no pagination: the first page's cards stay, rather than the page taken down.
const SectionPagination = lazy(async (): Promise<{ default: typeof SectionPaginationComponent }> => ({
  default: await loadSectionPagination().then(
    (module) => module.SectionPagination,
    () => () => null,
  ),
}));

/** An item rendered on the server for the initial batch. */
export type SectionInitialItem = ResponsiveBatchItem;

const BatchSchema = v.array(
  v.variant('kind', [
    v.object({ kind: v.literal('heading'), key: v.string(), title: v.string() }),
    v.object({
      kind: v.literal('card'),
      key: v.string(),
      href: v.string(),
      title: v.string(),
      description: v.optional(v.string()),
      image: v.optional(v.string()),
    }),
  ]),
);

const loadSectionBatch = createIndexLoader<readonly SectionBatchItem[]>((json) => v.parse(BatchSchema, json));

/**
 * A section's list of pages: scroll-loaded on a phone, paginated on a desktop, sharing the same static JSON batches.
 *
 * @param props - The server-rendered first batch, remaining JSON batch URLs, total card count, batch size, locale,
 *   labels, and the texts told when a batch fails to load.
 * @returns `ResponsiveBatchList` with lazy desktop `SectionPagination`.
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
  readonly paginationLabels: ListingLabels['pagination'];
  readonly batchLabels: ResponsiveBatchListLabels;
}): ReactNode {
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
        <>
          <Suspense fallback={null}>
            <SectionPagination
              first={first}
              page={page}
              pageSegment={pageSegment}
              totalCards={totalCards}
              batchSize={batchSize}
              locale={locale}
              labels={paginationLabels}
              onPageChange={onPageChange}
              onPrefetchPage={onPrefetchPage}
              part="select"
            />
          </Suspense>
          {list}
          <Suspense fallback={null}>
            <SectionPagination
              first={first}
              page={page}
              pageSegment={pageSegment}
              totalCards={totalCards}
              batchSize={batchSize}
              locale={locale}
              labels={paginationLabels}
              onPageChange={onPageChange}
              onPrefetchPage={onPrefetchPage}
              part="pagination"
            />
          </Suspense>
        </>
      )}
    />
  );
}
