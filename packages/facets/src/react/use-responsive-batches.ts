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
 *       desktop never triggers scroll-loading on arrival, then syncs with `window.matchMedia(phoneMedia)`.
 *     - Shared batch cache across both modes: a batch loaded while paging on desktop is reused if the viewport shrinks,
 *       and vice versa; relies on the caller's `load` (typically `createIndexLoader`) to deduplicate requests and retry
 *       failed fetches.
 *     - A batch that fails is a status (`'error'`), never a silent blank: the page shown or the batches appended stay,
 *       and `retry` fetches the failed one again. Never retried on its own, which would loop while the network is
 *       gone; on a phone the observer is rebuilt with the next batch, so scrolling on resumes once it has loaded.
 *
 * Invariants (`use-responsive-batches.test.tsx`): observer inactive on desktop; `selectPage(2)` loads batch 0 and
 * exposes it as `activeDesktopBatch`; `prefetchPage(2)` caches batch 0 without changing `page`; on phone viewports
 * intersecting the sentinel appends batches sequentially until `hasMoreScroll` turns `false`; a failed batch, on a
 * desktop or a phone, is `'error'` until `retry` loads it.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

/** Default phone breakpoint matching `@figatellultimate/themes/base.css`. */
export const DEFAULT_PHONE_MEDIA = '(max-width: 36rem)';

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
  const [phone, setPhone] = useState(false);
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

  // Reset cached batches when the list identity changes on a reused component instance.
  const urlsKey = `${String(initialPage)}\u0000${firstBatchUrl ?? ''}\u0000${batchUrls.join('\u0000')}`;
  const prevUrlsKey = useRef(urlsKey);

  useEffect(() => {
    if (prevUrlsKey.current === urlsKey) return;

    prevUrlsKey.current = urlsKey;
    requestId.current += 1;
    setBatches({});
    setPage(initialPage);
    setRenderedPage(initialPage);
    setStatus('idle');
    setFailed(undefined);
  }, [urlsKey, initialPage]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const urlForPage = useCallback(
    (targetPage: number): string | undefined => (targetPage === 1 ? firstBatchUrl : batchUrls[targetPage - 2]),
    [batchUrls, firstBatchUrl],
  );

  /** Fetches a page's batch, the status following: `'loading'`, then `'idle'`, or `'error'` when it fails. */
  const fetchPage = useCallback(
    (targetPage: number): void => {
      const url = urlForPage(targetPage);

      if (url === undefined) return;

      const id = ++requestId.current;

      setStatus('loading');
      setFailed(undefined);
      load(url).then(
        (items) => {
          if (!mountedRef.current) return;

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
    [urlForPage, load],
  );

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;

    const query = window.matchMedia(phoneMedia);
    const update = (): void => {
      setPhone(query.matches);
    };

    update();
    query.addEventListener('change', update);

    return () => {
      query.removeEventListener('change', update);
    };
  }, [phoneMedia]);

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
      if (initialPage === 1 && typeof window.matchMedia === 'function' && window.matchMedia(phoneMedia).matches) return;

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

  const loadMore = useCallback((): void => {
    if (hasMoreScroll && status !== 'loading') fetchPage(nextScrollIndex + 2);
  }, [hasMoreScroll, status, nextScrollIndex, fetchPage]);

  useEffect(() => {
    if (!hasMoreScroll) return;

    const target = sentinelRef.current;

    if (target === null || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || statusRef.current === 'loading') return;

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
  }, [hasMoreScroll, nextScrollIndex, fetchPage, rootMargin]);

  const loadedScrollBatches = useMemo(() => {
    const count = nextScrollIndex === -1 ? batchUrls.length : nextScrollIndex;

    return batchUrls.slice(0, count).flatMap((_, index) => {
      const items = batches[index + 2];

      return items === undefined ? [] : [items];
    });
  }, [batchUrls, batches, nextScrollIndex]);
  const activeDesktopBatch = renderedPage === initialPage ? undefined : batches[renderedPage];

  return {
    phone,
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
