'use client';

/**
 * Responsive batch loader for static lists whose first batch is prerendered in HTML:
 *
 *     batchUrls (batch 1, 2, …) ──> useResponsiveBatches({ batchUrls, load })
 *         ├─ phone (`max-width: 36rem`): IntersectionObserver on `sentinelRef` appends batches on scroll
 *         └─ desktop (`> 36rem`): observer stays off; `selectPage` and `prefetchPage` drive classic pagination
 *
 * Key design decisions:
 *     - Same static HTML for every device (no `User-Agent` detection): `phone` starts `false` during SSR/hydration so
 *       desktop never triggers scroll-loading on arrival, then follows `phoneMedia` (`useMedia`).
 *     - A list the browser mounts by itself (a navigation, a script of its own) knows its mode from the first render:
 *       desktop controls drawn once on a phone would have their menus fetched for nothing.
 *     - Shared batch cache across both modes: a batch loaded while paging on desktop is reused if the viewport shrinks,
 *       and vice versa; relies on the caller's `load` (typically `createIndexLoader`) to deduplicate requests and retry
 *       failed fetches.
 *     - A batch that fails is a status (`'error'`), never a silent blank: the page shown or the batches appended stay,
 *       and `retry` fetches the failed one again. Never retried on its own, which would loop while the network is
 *       gone; on a phone the observer is rebuilt with the next batch, so scrolling on resumes once it has loaded.
 *     - Where the reader was is another module's concern (`use-batch-restoration.ts`): this one only loads the batches
 *       it asks for again.
 *
 * Invariants, checked by `use-responsive-batches.test.tsx`:
 *     - The scroll observer is off on a desktop; a phone appends batches until none remain.
 *     - A late response can fill a batch only for the list instance that requested it.
 *     - Another list never shows the batches of the one before, not even for one commit.
 *     - A failed batch stays `'error'` until `retry` loads it.
 *     - Back to a phone's list, its batches and its place are restored; a link opens the next page at its top.
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';

import { useMedia } from './media.js';
import { useBatchRestoration, type RestoreOutcome } from './use-batch-restoration.js';

/** Default phone breakpoint matching `@figatellultimate/themes/base.css`. */
export const DEFAULT_PHONE_MEDIA = '(max-width: 36rem)';

/** The subscription of a value that only hydration changes. */
const nothingToFollow = (): (() => void) => () => undefined;

/** Options of `useResponsiveBatches`. */
export interface ResponsiveBatchesOptions<T> {
  /** URLs of batches beyond page 1 (`batchUrls[0]` corresponds to page 2). */
  readonly batchUrls: readonly string[];
  /** Loader for one batch URL (typically `createIndexLoader` with schema validation). */
  readonly load: (url: string) => Promise<T>;
  /** 1-based page number already prerendered in initial HTML; default `1`. Pages `>= 2` stay paginated on phones. */
  readonly initialPage?: number | undefined;
  /** Static JSON URL for page 1, used when `initialPage > 1` and the reader navigates back to page 1. */
  readonly firstBatchUrl?: string | undefined;
  /** Media query identifying phone viewports (scroll-loading mode); default `DEFAULT_PHONE_MEDIA`. */
  readonly phoneMedia?: string | undefined;
  /** `IntersectionObserver` root margin for phone scroll-loading; default `'200px'`. */
  readonly rootMargin?: string | undefined;
}

/** What `useResponsiveBatches` returns. */
export interface ResponsiveBatches<T> {
  /** Whether the current viewport matches `phoneMedia`. */
  readonly phone: boolean;
  /** Whether the browser has resolved `phoneMedia`; false during SSR and the first hydration render. */
  readonly mediaResolved: boolean;
  /** Whether scroll-loading mode is active (`phone && initialPage === 1 && batchUrls.length > 0`). */
  readonly scrollMode: boolean;
  /** Active page number, starting at `initialPage`. */
  readonly page: number;
  /** 1-based page number whose items are currently ready to render (lags `page` only while a batch is loading). */
  readonly renderedPage: number;
  /** Loaded batches in order (for phone scroll-loading). */
  readonly loadedScrollBatches: readonly T[];
  /** Active batch when `page !== initialPage` (`undefined` on `initialPage` or while loading). */
  readonly activeDesktopBatch: T | undefined;
  /** Whether phone scroll-loading still has unloaded batches to observe. */
  readonly hasMoreScroll: boolean;
  /** Current network status: `'error'` when the last batch asked for failed, until `retry` loads it. */
  readonly status: 'idle' | 'loading' | 'error';
  /** Ref to attach to the scroll sentinel element rendered while `hasMoreScroll || status === 'loading'`. */
  readonly sentinelRef: RefObject<HTMLDivElement | null>;
  /** Loads the next scroll batch manually (for keyboard/AT users in scroll mode when `hasMoreScroll` is true). */
  readonly loadMore: () => void;
  /** Switches pagination to `nextPage` (fetching its batch when `nextPage !== initialPage` and not yet cached). */
  readonly selectPage: (nextPage: number) => void;
  /** Prefetches a page's batch (`nextPage !== initialPage`) without changing `page`. */
  readonly prefetchPage: (nextPage: number) => void;
  /** Fetches the batch that failed again (`status === 'error'`); does nothing otherwise. */
  readonly retry: () => void;
}

/**
 * Coordinates mobile scroll-loading and desktop pagination over one set of static JSON batch URLs.
 *
 * @param options - Batch URLs beyond page 1, batch loader, and optional initial page, first batch URL, phone media
 *   query and root margin.
 * @returns Viewport mode, loaded batches, sentinel ref, status and page controls.
 *
 * @example
 * const batches = useResponsiveBatches({ batchUrls, load: loadSectionBatch });
 */
export function useResponsiveBatches<T>(options: ResponsiveBatchesOptions<T>): ResponsiveBatches<T> {
  const {
    batchUrls,
    load,
    initialPage = 1,
    firstBatchUrl,
    phoneMedia = DEFAULT_PHONE_MEDIA,
    rootMargin = '200px',
  } = options;

  // Keyed by 1-based page number so page 1 (`firstBatchUrl`) and pages 2..N (`batchUrls`) share one cache.
  const [batches, setBatches] = useState<Readonly<Record<number, T>>>({});
  const [page, setPage] = useState(initialPage);
  const [renderedPage, setRenderedPage] = useState(initialPage);
  const phone = useMedia(phoneMedia);

  const mediaResolved = useSyncExternalStore(
    nothingToFollow,
    () => true,
    () => false,
  );

  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  // The page whose batch failed, fetched again by `retry`.
  const [failed, setFailed] = useState<number | undefined>(undefined);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);
  const mountedRef = useRef(true);
  const batchesRef = useRef(batches);
  const statusRef = useRef(status);

  useEffect(() => {
    batchesRef.current = batches;
  }, [batches]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const urlsKey = `${String(initialPage)}\u0000${firstBatchUrl ?? ''}\u0000${batchUrls.join('\u0000')}`;
  const [listed, setListed] = useState(urlsKey);

  // Another list starts over before it is drawn: reset by an effect, it would show the last one's batches for a commit.
  if (listed !== urlsKey) {
    setListed(urlsKey);
    setBatches({});
    setPage(initialPage);
    setRenderedPage(initialPage);
    setStatus('idle');
    setFailed(undefined);
  }

  // A new identity also invalidates requests from the first visit if the component returns to the same URLs.
  const activeList = useRef({ key: urlsKey });

  // The new controls can receive input before passive effects run. Accept their requests
  // as soon as the list commits, while still rejecting responses from its predecessor.
  useLayoutEffect(() => {
    if (activeList.current.key === urlsKey) return;

    activeList.current = { key: urlsKey };
    requestId.current += 1;
  }, [urlsKey]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const pageUrls = useMemo(() => urlsKey.split('\u0000'), [urlsKey]);

  const urlForPage = useCallback(
    (targetPage: number): string | undefined => {
      if (targetPage < 1) return undefined;

      const url = pageUrls[targetPage];

      return url === undefined || url === '' ? undefined : url;
    },
    [pageUrls],
  );

  /** Fetches a page's batch, the status following: `'loading'`, then `'idle'`, or `'error'` when it fails. */
  const fetchPage = useCallback(
    (targetPage: number): void => {
      const url = urlForPage(targetPage);
      const list = activeList.current;

      if (url === undefined || list.key !== urlsKey) return;

      const id = ++requestId.current;

      setStatus('loading');
      setFailed(undefined);
      load(url).then(
        (items) => {
          if (!mountedRef.current || activeList.current !== list) return;

          setBatches((previous) => (previous[targetPage] === items ? previous : { ...previous, [targetPage]: items }));

          if (id === requestId.current) {
            setRenderedPage(targetPage);
            setStatus('idle');
          }
        },
        () => {
          if (!mountedRef.current || id !== requestId.current) return;

          setFailed(targetPage);
          setStatus('error');
        },
      );
    },
    [urlForPage, load, urlsKey],
  );

  const selectPage = useCallback(
    (nextPage: number): void => {
      setPage(nextPage);

      if (nextPage === initialPage || batchesRef.current[nextPage] !== undefined) {
        requestId.current += 1;
        setRenderedPage(nextPage);
        setFailed(undefined);
        setStatus('idle');

        return;
      }

      fetchPage(nextPage);
    },
    [fetchPage, initialPage],
  );

  const prefetchPage = useCallback(
    (nextPage: number): void => {
      if (nextPage === initialPage) return;

      // Never prefetch desktop pages on a phone viewport in scroll mode, where batches are revealed on scroll only.
      if (initialPage === 1 && window.matchMedia(phoneMedia).matches) return;

      const url = urlForPage(nextPage);

      if (url !== undefined) void load(url).catch(() => undefined);
    },
    [initialPage, urlForPage, load, phoneMedia],
  );

  const retry = useCallback((): void => {
    if (failed !== undefined) fetchPage(failed);
  }, [failed, fetchPage]);

  const scrollMode = phone && initialPage === 1 && batchUrls.length > 0;
  const nextScrollIndex = batchUrls.findIndex((_, index) => batches[index + 2] === undefined);
  const hasMoreScroll = scrollMode && nextScrollIndex !== -1;
  const loadedCount = nextScrollIndex === -1 ? batchUrls.length : nextScrollIndex;

  /** Loads the first `count` scroll batches again, from the loader's cache, the status following. */
  const restoreBatches = useCallback(
    (count: number): Promise<RestoreOutcome> => {
      const id = ++requestId.current;

      queueMicrotask(() => {
        if (mountedRef.current && id === requestId.current) setStatus('loading');
      });

      return Promise.all(batchUrls.slice(0, count).map((url) => load(url))).then(
        (loaded) => {
          if (!mountedRef.current || id !== requestId.current) return 'superseded';

          setBatches((previous) => {
            const next: Record<number, T> = { ...previous };

            loaded.forEach((items, index) => {
              next[index + 2] = items;
            });

            return next;
          });
          setStatus('idle');

          return 'restored';
        },
        () => {
          if (!mountedRef.current || id !== requestId.current) return 'superseded';

          if (nextScrollIndex >= 0) setFailed(nextScrollIndex + 2);

          setStatus('error');

          return 'failed';
        },
      );
    },
    [batchUrls, load, nextScrollIndex],
  );

  const placing = useBatchRestoration({
    listKey: urlsKey,
    scrollable: initialPage === 1 && batchUrls.length > 0,
    phoneMedia,
    mediaResolved,
    scrollMode,
    loadedCount,
    restoreBatches,
  });

  const loadMore = useCallback((): void => {
    if (hasMoreScroll && status !== 'loading' && placing.current === undefined) fetchPage(nextScrollIndex + 2);
  }, [hasMoreScroll, status, nextScrollIndex, fetchPage, placing]);

  useEffect(() => {
    if (!hasMoreScroll || status !== 'idle') return;

    const target = sentinelRef.current;

    if (target === null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          !entries.some((entry) => entry.isIntersecting) ||
          statusRef.current === 'loading' ||
          statusRef.current === 'error' ||
          placing.current !== undefined
        )
          return;

        // Once per batch: a failure waits for `retry`, never asks again on its own.
        observer.disconnect();
        fetchPage(nextScrollIndex + 2);
      },
      { rootMargin },
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [hasMoreScroll, nextScrollIndex, fetchPage, rootMargin, status, placing]);

  const loadedScrollBatches = useMemo(() => {
    return batchUrls.slice(0, loadedCount).flatMap((_, index) => {
      const items = batches[index + 2];

      return items === undefined ? [] : [items];
    });
  }, [batchUrls, batches, loadedCount]);

  const activeDesktopBatch = renderedPage === initialPage ? undefined : batches[renderedPage];

  return {
    phone,
    mediaResolved,
    scrollMode,
    page,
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
  };
}
