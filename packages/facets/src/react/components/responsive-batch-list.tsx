'use client';

/**
 * Hybrid static batch list (`ResponsiveBatchList`): prerenders the first batch directly in the DOM (outside any
 * `<Suspense>`), appends further static JSON batches on scroll on phones (`IntersectionObserver` + spinner), and
 * switches batches through desktop pagination controls on wider screens.
 *
 *     initial (SSR batch 0) ──> <ul data-slot="folder-list">          (always painted on frame 1)
 *     batchUrls (1..N)      ──> useResponsiveBatches({ batchUrls, load })
 *         ├─ phone (`<= 36rem`): sentinel + spinner, pagination unmounted
 *         └─ desktop (`> 36rem`): `renderPagination({ onPageChange, onPrefetchPage })`
 *
 * Key design decisions:
 *     - Renders the list synchronously. A custom desktop layout that loads controls through `<Suspense>` can use
 *       the list as its fallback so the first batch stays visible.
 *     - Unmounts desktop pagination controls on phone viewports so they never prefetch desktop pages or consume
 *       memory on phones.
 *     - Imports only `useResponsiveBatches` (no Radix UI), so desktop pagination controls (`BatchPagination`) can be
 *       lazy-loaded in a separate chunk by the caller.
 *     - A batch that fails to load is told (`labels.unavailable`, an alert) with a button that fetches it again
 *       (`labels.retry`): never a blank list, nor a spinner turning forever. No text of its own.
 *
 * Invariants (`responsive-batch-list.test.tsx`): renders initial items immediately on every viewport; appends batches
 * on scroll on phones without mounting pagination; mounts pagination and swaps pages on desktop without mounting the
 * scroll sentinel; a failed batch told on either, its button loading it.
 */
import { useRef, type ReactNode } from 'react';

import { useResponsiveBatches } from '../use-responsive-batches.js';
import { BatchFailure, BatchStatus, useScrollBatchFocus, type BatchFailureLabels } from './batch-status.js';

/** One already-rendered item of the initial server batch or a rendered loaded item. */
export interface ResponsiveBatchItem {
  readonly key: string;
  readonly node: ReactNode;
}

/** Callbacks handed to `renderPagination` so desktop pagination controls drive `ResponsiveBatchList`. */
export interface ResponsiveBatchControls {
  /** Switches desktop pagination to `nextPage` (1-based). */
  readonly onPageChange: (nextPage: number) => void;
  /** Prefetches a desktop page (`>= 2`) into the batch loader cache. */
  readonly onPrefetchPage: (nextPage: number) => void;
  /** 1-based page number whose items are currently rendered in the list. */
  readonly renderedPage: number;
}

/** The texts of `ResponsiveBatchList`: only for a batch that fails to load (`BatchFailure`'s). */
export type ResponsiveBatchListLabels = BatchFailureLabels;

/** Props of `ResponsiveBatchList`. */
export interface ResponsiveBatchListProps<TItem> {
  /** Texts shown when a batch fails to load. */
  readonly labels: ResponsiveBatchListLabels;
  /** Server-rendered initial page items, always painted synchronously on first paint. */
  readonly initial: readonly ResponsiveBatchItem[];
  /** Static JSON batch URLs beyond page 1 (`batchUrls[0]` corresponds to page 2). */
  readonly batchUrls: readonly string[];
  /** 1-based page number already prerendered in `initial`; default `1`. Pages `>= 2` keep pagination on phones. */
  readonly initialPage?: number | undefined;
  /** Static JSON URL for page 1, used when `initialPage > 1` and the reader navigates back to page 1. */
  readonly firstBatchUrl?: string | undefined;
  /** Validated batch loader (typically `createIndexLoader` with a schema). */
  readonly load: (url: string) => Promise<readonly TItem[]>;
  /** Renders one item from a fetched batch into a keyed `ReactNode`. */
  readonly renderItem: (item: TItem) => ResponsiveBatchItem;
  /**
   * Renders desktop pagination controls (e.g. `BatchPagination`, optionally inside `<Suspense>` and `NextUrlBoundary`).
   * Automatically omitted on phone viewports.
   */
  readonly renderPagination?: ((controls: ResponsiveBatchControls) => ReactNode) | undefined;
  /** Places desktop pagination around the list. Takes precedence over `renderPagination` on paginated views. */
  readonly renderLayout?: ((list: ReactNode, controls: ResponsiveBatchControls) => ReactNode) | undefined;
  /** Media query identifying phone scroll-loading viewports; default `DEFAULT_PHONE_MEDIA`. */
  readonly phoneMedia?: string | undefined;
  /** `IntersectionObserver` root margin for phone scroll-loading; default `'200px'`. */
  readonly rootMargin?: string | undefined;
  /** `data-slot` on the outer wrapper; default `'section-list'`. */
  readonly slot?: string | undefined;
  /** `data-slot` on the `<ul>` element; default `'folder-list'`. */
  readonly listSlot?: string | undefined;
}

/**
 * Renders a static batch list that reveals batches on scroll on phones and paginates them on desktops.
 *
 * @param props - Initial server items, batch URLs, batch loader, item renderer, the texts told when a batch fails, and
 *   optional desktop pagination slot.
 * @returns The wrapper holding the `<ul>`, the scroll status sentinel/spinner when needed, a failed batch's alert and
 *   its retry button, and desktop pagination.
 *
 * @example
 * <ResponsiveBatchList initial={initial} batchUrls={batchUrls} load={loadBatch} renderItem={renderCard} labels={{ unavailable, retry }} />
 */
export function ResponsiveBatchList<TItem>({
  labels,
  initial,
  batchUrls,
  initialPage = 1,
  firstBatchUrl,
  load,
  renderItem,
  renderPagination,
  renderLayout,
  phoneMedia,
  rootMargin,
  slot = 'section-list',
  listSlot = 'folder-list',
}: ResponsiveBatchListProps<TItem>): ReactNode {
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
  } = useResponsiveBatches({ batchUrls, load, initialPage, firstBatchUrl, phoneMedia, rootMargin });
  const listRef = useRef<HTMLUListElement>(null);
  const scrollCount = initial.length + loadedScrollBatches.reduce((sum, batch) => sum + batch.length, 0);
  const focus = useScrollBatchFocus({
    itemCount: scrollCount,
    hasMoreScroll,
    status,
    loadMore,
    retry,
    itemAt: (index) => listRef.current?.children[index],
  });

  const renderBatch = (items: readonly TItem[]): ReactNode =>
    items.map((item) => {
      const rendered = renderItem(item);

      return <li key={rendered.key}>{rendered.node}</li>;
    });

  const list = (
    <ul ref={listRef} data-slot={listSlot}>
      {scrollMode || renderedPage === initialPage ? initial.map((item) => <li key={item.key}>{item.node}</li>) : null}
      {scrollMode ? loadedScrollBatches.flatMap((items) => renderBatch(items)) : null}
      {!scrollMode && renderedPage !== initialPage && activeDesktopBatch !== undefined
        ? renderBatch(activeDesktopBatch)
        : null}
    </ul>
  );
  const controls = { onPageChange: selectPage, onPrefetchPage: prefetchPage, renderedPage };

  return (
    <div data-slot={slot} data-scroll-batches={initialPage === 1 && batchUrls.length > 0 ? '' : undefined}>
      {!scrollMode && renderLayout !== undefined ? renderLayout(list, controls) : list}
      {hasMoreScroll || status === 'loading' ? (
        <BatchStatus
          ref={sentinelRef}
          status={status}
          onMore={hasMoreScroll || status === 'loading' ? focus.onLoadMore : undefined}
          moreLabel={labels.more}
          moreRef={focus.moreRef}
          onMoreFocus={focus.onMoreFocus}
          onMoreBlur={focus.onMoreBlur}
        />
      ) : null}
      {status === 'error' ? <BatchFailure labels={labels} onRetry={focus.onRetry} retryRef={focus.retryRef} /> : null}
      {scrollMode || renderLayout !== undefined ? null : renderPagination?.(controls)}
    </div>
  );
}
