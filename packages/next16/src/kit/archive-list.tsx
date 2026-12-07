'use client';

/**
 * Paginated and scroll-loaded chronological archive for Next.js 16: reveals further static JSON batches on scroll on
 * phones (merging consecutive items of the same year so a year spanning two batches never duplicates its heading) and
 * switches batches through desktop pagination controls on wider screens, with a desktop "Show all" / "Paginate" toggle.
 *
 * Key design decisions:
 *     - The desktop's "Show all" or "Paginate" choice is remembered (`localStorage`, `storageKey`), as the table of
 *       contents remembers its own: back on the archive, a reader who chose to see everything sees everything again.
 *       The prerendered page is the paginated one, the whole archive fetched once hydrated: its batches are static
 *       files, nothing a script before the first paint could show. Storage never throws: blocked, the choice lasts
 *       the page.
 *     - On a phone, an article opened from deep in the scroll-loaded list opens at its top, and back to the list its
 *       batches and the reader's place are given back (`useResponsiveBatches`): its links are the entries' own URLs.
 *
 * Invariants (`kit-views.test.tsx`): the whole archive fetched a few batches at a time, aborted once unmounted; the
 * reader's choice restored on the next visit, nothing fetched for a paginated one.
 */
import {
  BatchFailure,
  BatchStatus,
  formatPaginationLabels,
  LazyBatchPagination,
  useResponsiveBatches,
  useScrollBatchFocus,
  type PaginationIcons,
  type PaginationLabelsInput,
  type ResponsiveBatchListLabels,
} from '@figatellultimate/facets/react';
import { groupArchiveItems, type ArchiveBatchItem } from '@figatellultimate/site';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import { createPrecompiledFormatter } from '@figatellultimate/use-intl/format';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

import { NextUrlBoundary } from '../facets.js';
import { NextLink } from './next-interop.js';
import { loadArchiveBatch } from './section-batch-loader.js';

const DEFAULT_PAGINATION_ICONS = {
  previous: <ArrowLeftIcon />,
  next: <ArrowRightIcon />,
} as const satisfies PaginationIcons;

/** Maximum concurrent batch fetches when expanding the full archive on desktop. */
const LOAD_ALL_CONCURRENCY = 4;

/** Where the desktop's "Show all" or "Paginate" choice is remembered, by default. */
export const ARCHIVE_VIEW_STORAGE_KEY = 'figatellultimate-archive-view';

/** Whether the reader last chose to show the whole archive; `false` where storage is not allowed. */
function rememberedAll(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === 'all';
  } catch {
    return false;
  }
}

/** The storage is read once per render: another tab's choice applies at the next visit. */
const noSubscription = (): (() => void) => () => undefined;

/** Remembers the reader's choice where storage is allowed; nothing otherwise. */
function remember(key: string, all: boolean): void {
  try {
    window.localStorage.setItem(key, all ? 'all' : 'paginate');
  } catch {
    // Not allowed (private browsing, blocked storage): the choice lasts the page.
  }
}

/** Labels of the desktop "Show all" / "Paginate" mode toggle on `NextArchiveList`. */
export interface ArchiveToggleLabels {
  /** Label shown while paginated to switch into full-archive mode (e.g. `"Show all"`). */
  readonly showAll: string;
  /** Label shown while showing all entries to return to paginated mode (e.g. `"Paginate"`). */
  readonly paginate: string;
}

/** Props of `NextArchiveList`. */
export interface NextArchiveListProps<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Archive URL (page 1). */
  readonly first: string;
  /** Current 1-based page number. */
  readonly page: number;
  /** URL segment used for paginated pages (e.g. `pageSegment`). */
  readonly pageSegment: string;
  /** Server-rendered initial page items. */
  readonly initial: readonly ArchiveBatchItem[];
  /** Static JSON URL of page 1. */
  readonly firstBatchUrl: string;
  /** Static JSON URLs of pages 2..N. */
  readonly batchUrls: readonly string[];
  /** Total number of entries across all batches. */
  readonly totalItems: number;
  /** Number of entries per batch. */
  readonly batchSize: number;
  /** Active locale code. */
  readonly locale: string;
  /** Writing direction of the locale. */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Optional prefix for year heading `id`s (default `'archive-'`). */
  readonly idPrefix?: string | undefined;
  /** Serializable precompiled pagination labels from `paginationLabelsFrom`. */
  readonly paginationLabels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
  /** Batch loading / retry / load-more labels. */
  readonly batchLabels: ResponsiveBatchListLabels;
  /** Desktop "Show all" / "Paginate" toggle labels. */
  readonly toggleLabels: ArchiveToggleLabels;
  /** Optional custom previous/next pagination icons. */
  readonly paginationIcons?: PaginationIcons | undefined;
  /** Where the desktop's "Show all" or "Paginate" choice is remembered (default `ARCHIVE_VIEW_STORAGE_KEY`). */
  readonly storageKey?: string | undefined;
}

/** Finds the `index`-th archive list item across year `<section>` elements without DOM query selectors. */
function archiveItemAt(root: HTMLElement | null, index: number): Element | undefined {
  if (root === null) return undefined;

  let seen = 0;

  for (const section of root.children) {
    const list = section.lastElementChild;

    if (list === null) continue;

    const count = list.children.length;

    if (index < seen + count) return list.children[index - seen];

    seen += count;
  }

  return undefined;
}

/**
 * Interactive chronological archive: scroll-loaded on narrow viewports (merging consecutive batches of the same year
 * under one heading), paginated on desktop with a "Show all" / "Paginate" toggle, sharing static JSON batches.
 *
 * @param props - Archive URL, initial batch, batch URLs, totals, locale, labels and optional icons.
 * @returns The archive container with scroll status/retry, desktop show-all toggle and lazy desktop pagination.
 *
 * @example
 * <NextArchiveList first="/archive" page={1} pageSegment="page" initial={batch0} firstBatchUrl="/archive-batches/0" batchUrls={urls} totalItems={740} batchSize={50} locale="fr" paginationLabels={paginationLabels} batchLabels={batchLabels} toggleLabels={{ showAll: 'Tout afficher', paginate: 'Paginer' }} />
 */
export function NextArchiveList<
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
  totalItems,
  batchSize,
  locale,
  dir,
  idPrefix = 'archive-',
  paginationLabels,
  batchLabels,
  toggleLabels,
  paginationIcons = DEFAULT_PAGINATION_ICONS,
  storageKey = ARCHIVE_VIEW_STORAGE_KEY,
}: NextArchiveListProps<KPage, KPageOf, KRange>): ReactNode {
  const {
    scrollMode,
    renderedPage,
    loadedScrollBatches,
    activeDesktopBatch,
    hasMoreScroll,
    status,
    sentinelRef,
    loadMore,
    selectPage,
    prefetchPage,
    retry,
  } = useResponsiveBatches({ batchUrls, load: loadArchiveBatch, initialPage: page, firstBatchUrl });
  const batchIdentity = `${firstBatchUrl}\u0000${batchUrls.join('\u0000')}`;
  // The reader's choice on this page, the remembered one until then; the whole archive and its failure kept with the
  // batches they come from, so that new batches (a locale) load it again rather than show the old one.
  const [choice, setChoice] = useState<boolean | undefined>(undefined);
  const remembered = useSyncExternalStore(
    noSubscription,
    () => rememberedAll(storageKey),
    () => false,
  );
  const [all, setAll] = useState<{ readonly of: string; readonly items: readonly ArchiveBatchItem[] } | undefined>();
  const [failedOf, setFailedOf] = useState<string | undefined>(undefined);
  const archiveRef = useRef<HTMLDivElement>(null);
  const wantsAll = !scrollMode && (choice ?? remembered);
  const allItems = all?.of === batchIdentity ? all.items : undefined;
  const allFailed = wantsAll && failedOf === batchIdentity;
  const loadingAll = wantsAll && allItems === undefined && !allFailed;

  // Fetches every batch while the whole archive is wanted and missing: a few at a time, aborted once it no longer is
  // (the reader paginates again, new batches, unmounted).
  useEffect(() => {
    if (!loadingAll) return;

    const allUrls = [firstBatchUrl, ...batchUrls];
    const controller = new AbortController();
    const results: (readonly ArchiveBatchItem[])[] = Array.from({ length: allUrls.length }, () => []);
    let cursor = 0;

    const worker = async (): Promise<void> => {
      while (!controller.signal.aborted) {
        const index = cursor;

        cursor += 1;

        const url = allUrls[index];

        if (url === undefined) return;

        results[index] = index === page - 1 ? initial : await loadArchiveBatch(url);
      }
    };

    const workers = Array.from({ length: Math.min(LOAD_ALL_CONCURRENCY, allUrls.length) }, () => worker());

    void Promise.all(workers).then(
      () => {
        if (!controller.signal.aborted) setAll({ of: batchIdentity, items: results.flat() });
      },
      () => {
        if (!controller.signal.aborted) setFailedOf(batchIdentity);
      },
    );

    return () => {
      controller.abort();
    };
  }, [loadingAll, batchIdentity, firstBatchUrl, batchUrls, page, initial]);

  const retryAll = (): void => {
    setFailedOf(undefined);
  };
  const onToggleAll = (): void => {
    remember(storageKey, !wantsAll);
    setChoice(!wantsAll);
    setFailedOf(undefined);
  };

  const showingAll = wantsAll && allItems !== undefined;
  const visibleItems = showingAll
    ? allItems
    : scrollMode
      ? [...initial, ...loadedScrollBatches.flat()]
      : renderedPage === page
        ? initial
        : (activeDesktopBatch ?? initial);
  const focus = useScrollBatchFocus({
    itemCount: visibleItems.length,
    hasMoreScroll,
    status,
    loadMore,
    retry,
    itemAt: (index) => archiveItemAt(archiveRef.current, index),
  });
  const { pageSelect, pagination } = useMemo(
    () => formatPaginationLabels(paginationLabels, createPrecompiledFormatter(locale)),
    [paginationLabels, locale],
  );
  const groups = groupArchiveItems(visibleItems);
  const effectiveStatus = loadingAll ? 'loading' : status;
  const effectiveError = allFailed || status === 'error';

  const list = (
    <div ref={archiveRef} data-slot="archive" data-pagefind-ignore="all">
      {groups.map(({ year, entries }) => {
        const headingId = `${idPrefix}${String(year)}`;

        return (
          <section key={year} data-slot="archive-year" aria-labelledby={headingId}>
            <h2 data-slot="page-h2" id={headingId}>
              {year}
            </h2>
            <ol data-slot="archive-posts">
              {entries.map((entry) => (
                <li key={entry.url} data-slot="archive-post">
                  <time data-slot="archive-date" dateTime={entry.date}>
                    {entry.formattedDate}
                  </time>
                  <span>
                    <NextLink data-slot="archive-link" href={entry.url}>
                      {entry.title}
                    </NextLink>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );

  const toggleButton = (
    <button
      type="button"
      data-slot="archive-toggle"
      aria-pressed={showingAll}
      aria-busy={loadingAll || undefined}
      onClick={onToggleAll}
    >
      {showingAll ? toggleLabels.paginate : toggleLabels.showAll}
    </button>
  );

  return (
    <div data-slot="section-list" data-scroll-batches={page === 1 && batchUrls.length > 0 ? '' : undefined}>
      {scrollMode ? (
        list
      ) : (
        <NextUrlBoundary first={first} page={page} segment={pageSegment}>
          {(url) => (
            <>
              <div data-slot="archive-controls">
                {toggleButton}
                {showingAll ? null : (
                  <LazyBatchPagination
                    totalItems={totalItems}
                    batchSize={batchSize}
                    url={url}
                    locale={locale}
                    {...(dir === undefined ? {} : { dir })}
                    onPageChange={selectPage}
                    onPrefetchPage={prefetchPage}
                    selectLabels={pageSelect}
                    paginationLabels={pagination}
                    icons={paginationIcons}
                    part="select"
                  />
                )}
              </div>
              {list}
              {showingAll ? null : (
                <LazyBatchPagination
                  totalItems={totalItems}
                  batchSize={batchSize}
                  url={url}
                  locale={locale}
                  {...(dir === undefined ? {} : { dir })}
                  onPageChange={selectPage}
                  onPrefetchPage={prefetchPage}
                  selectLabels={pageSelect}
                  paginationLabels={pagination}
                  icons={paginationIcons}
                  renderedPage={renderedPage}
                  part="pagination"
                />
              )}
            </>
          )}
        </NextUrlBoundary>
      )}
      {hasMoreScroll || (scrollMode && status === 'loading') || loadingAll ? (
        <BatchStatus
          ref={sentinelRef}
          status={effectiveStatus}
          onMore={hasMoreScroll || (scrollMode && status === 'loading') ? focus.onLoadMore : undefined}
          moreLabel={batchLabels.more}
          moreRef={focus.moreRef}
          onMoreFocus={focus.onMoreFocus}
          onMoreBlur={focus.onMoreBlur}
        />
      ) : null}
      {effectiveError ? (
        <BatchFailure labels={batchLabels} onRetry={allFailed ? retryAll : focus.onRetry} retryRef={focus.retryRef} />
      ) : null}
    </div>
  );
}
