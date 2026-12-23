'use client';

/**
 * A paginated, scroll-loaded chronological archive for Next.js 16. On phones it reveals further static JSON batches on
 * scroll, and merges consecutive items of the same year so that a year spanning two batches keeps a single heading. On
 * wider screens it switches batches through pagination controls, with a "Show all" / "Paginate" toggle.
 *
 * Key design decisions:
 *     - The desktop's "Show all" or "Paginate" choice is remembered (`localStorage`, `storageKey`), as the table of
 *       contents remembers its own: back on the archive, a reader who chose to see everything sees everything again.
 *       The prerendered page holds the first page's posts, the others fetched once hydrated. Storage never throws:
 *       blocked, the choice lasts the page.
 *     - A page's own address (`/archive/page/16`) is always paginated: it names a page, which wins over a remembered
 *       choice. The toggle works there as anywhere: "Show all" moves the address to the archive's own, where coming
 *       back (from an article, after a reload) shows everything again.
 *     - The controls change once, as the reader chooses, never as the posts arrive. On arrival they are right from the
 *       first paint: the prerendered first page is marked `data-archive-view="remembered"`, `archiveViewScript` says
 *       before it shows which view that is, and the toggle holds both labels, the stylesheet showing the right one.
 *     - On a phone, an article opened from deep in the scroll-loaded list opens at its top, and back to the list its
 *       batches and the reader's place are given back (`useResponsiveBatches`): its links are the entries' own URLs.
 *
 * Invariants, checked by `kit-sections.test.tsx`:
 *     - The whole archive fetched a few batches at a time, aborted once unmounted.
 *     - The reader's choice restored on the next visit, nothing fetched for a paginated one.
 *     - The address of a page opens paginated whatever was remembered; showing everything leaves that address.
 */
import type { UrlAdapter } from '@figatellultimate/facets';
import {
  BatchFailure,
  BatchStatus,
  useResponsiveBatches,
  useScrollBatchFocus,
  type PaginationIcons,
  type PaginationLabelsInput,
  type ResponsiveBatchListLabels,
} from '@figatellultimate/facets/react';
import { groupArchiveItems, type ArchiveBatchItem } from '@figatellultimate/site';
import { ARCHIVE_VIEW_STORAGE_KEY } from '@figatellultimate/ui/scripts';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

import { NextUrlBoundary } from '../facets.js';
import { NextLink } from './next-interop.js';
import { NextPagination, useNextPaginationLabels } from './pagination.js';
import { loadArchiveBatch } from './section-loaders.js';

/** Maximum concurrent batch fetches when expanding the full archive on desktop. */
const LOAD_ALL_CONCURRENCY = 4;

/** Nothing to filter: every parameter but the page's is a stranger's. */
const NO_SELECTION: readonly string[] = [];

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
  readonly totalItems: number;
  readonly batchSize: number;
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Optional prefix for year heading `id`s (default `'archive-'`). */
  readonly idPrefix?: string | undefined;
  /** Serializable precompiled pagination labels from `paginationLabelsFrom`. */
  readonly paginationLabels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
  readonly batchLabels: ResponsiveBatchListLabels;
  /** Desktop "Show all" / "Paginate" toggle labels. */
  readonly toggleLabels: ArchiveToggleLabels;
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
  paginationIcons,
  storageKey = ARCHIVE_VIEW_STORAGE_KEY,
}: NextArchiveListProps<KPage, KPageOf, KRange>): ReactNode {
  const {
    scrollMode,
    mediaResolved,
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

  // Unknown in the prerendered page, which the stylesheet draws from `archiveViewScript`'s mark meanwhile.
  const remembered = useSyncExternalStore(
    noSubscription,
    () => rememberedAll(storageKey),
    () => undefined,
  );

  const [all, setAll] = useState<{ readonly of: string; readonly items: readonly ArchiveBatchItem[] } | undefined>();
  const [failedOf, setFailedOf] = useState<string | undefined>(undefined);
  const archiveRef = useRef<HTMLDivElement>(null);
  // A page's own address asks for that page.
  const initialView = page === 1 ? remembered : false;
  const wantsAll = !scrollMode && (choice ?? initialView ?? false);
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

  const onToggleAll = (url: UrlAdapter): void => {
    remember(storageKey, !wantsAll);
    setChoice(!wantsAll);
    setFailedOf(undefined);

    // Everything is shown at the archive's own address, whichever page the reader was on.
    if (!wantsAll && url.search !== '') url.navigate('', { mode: 'replace', local: true });
    else if (wantsAll && page === 1 && renderedPage !== 1) selectPage(1);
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

  const { pageSelect, pagination } = useNextPaginationLabels(paginationLabels, locale);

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

  // Both labels, the one that does not apply hidden: the stylesheet can swap them before hydration, and give the button
  // the longer one's width.
  const toggleButton = (url: UrlAdapter): ReactNode => (
    <button
      type="button"
      data-slot="archive-toggle"
      aria-pressed={wantsAll}
      aria-busy={loadingAll || undefined}
      onClick={() => {
        onToggleAll(url);
      }}
    >
      <span data-label="show-all" hidden={wantsAll}>
        {toggleLabels.showAll}
      </span>
      <span data-label="paginate" hidden={!wantsAll}>
        {toggleLabels.paginate}
      </span>
    </button>
  );

  return (
    <div
      data-slot="section-list"
      data-scroll-batches={page === 1 && batchUrls.length > 0 ? '' : undefined}
      data-batch-mode={mediaResolved ? (scrollMode ? 'scroll' : 'paged') : undefined}
      data-archive-view={initialView === undefined ? 'remembered' : wantsAll ? 'all' : 'paginate'}
    >
      {scrollMode ? (
        list
      ) : (
        <NextUrlBoundary first={first} page={page} segment={pageSegment} selects={NO_SELECTION}>
          {(url) => (
            <>
              <div data-slot="archive-controls">
                {wantsAll ? null : (
                  <NextPagination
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
                {toggleButton(url)}
              </div>
              {list}
              {wantsAll ? null : (
                <NextPagination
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
