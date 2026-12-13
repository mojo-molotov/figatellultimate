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
 *     - Back to a scroll-loaded list, the reader finds it as they left it: the batches it had loaded and the place
 *       they were, remembered by its address as the list unmounts, given back only when the history brought them
 *       back (a `popstate` for that address). A list reached anew by a link starts afresh. Without it, the list came
 *       back with its first batch alone, too short for the browser to restore the place, the reader far above it.
 *       Remembered in memory, for the document's life: a client navigation's back; a page the browser reloads or
 *       keeps whole (its back-forward cache) needs none.
 *     - Left by a link on a phone (one of its own, the navbar's, the footer's), the next page opens at its top, a
 *       frame after it is laid out, whatever the router did. A phone's list grows far longer than the page a link
 *       leads to: WebKit on iOS, the page shrinking under the reader in the very frame the router scrolled it to its
 *       top, lost that scroll in some browsers (Brave) and left the new page at the list's place, its footer. Never
 *       for a link to a fragment, which has its own place, nor for the history's back and forward, which restore
 *       theirs. Rejected: a `#top` fragment on the list's links, which Safari honored but not every browser, and which
 *       had to be taken back out of the address.
 *     - A router that provides `BatchScrollContext` owns navigation scroll. The list gives it its loaded batch count
 *       and signals when the restored batches are laid out.
 *
 * Invariants, checked by `use-responsive-batches.test.tsx`:
 *     - The scroll observer is off on a desktop; a phone appends batches until none remain.
 *     - A late response can fill a batch only for the list instance that requested it.
 *     - A failed batch stays `'error'` until `retry` loads it.
 *     - Back to a phone's list, its batches and its place are restored; a link opens the next page at its top.
 */
import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { BatchScrollContext, type BatchScrollSnapshot, type BatchScrollVisit } from './responsive-batch-navigation.js';

/** What a scroll-loaded list left as the reader went on: how many batches it had loaded, and the page's place. */
/** The scroll-loaded lists left, by address and list (this document's life). */
const lefts = new Map<string, BatchScrollSnapshot>();
/** The address the history last brought the reader back to (`popstate`), until a list there takes its place back. */
let returnedTo: string | undefined;

function trackStandaloneTraversal(): void {
  returnedTo = window.location.pathname + window.location.search;
}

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

  const coordinateScroll = useContext(BatchScrollContext);
  const visit = useRef<BatchScrollVisit | undefined>(undefined);

  // Keyed by 1-based page number so page 1 (`firstBatchUrl`) and pages 2..N (`batchUrls`) share one cache.
  const [batches, setBatches] = useState<Readonly<Record<number, T>>>({});
  const [page, setPage] = useState(initialPage);
  const [renderedPage, setRenderedPage] = useState(initialPage);
  const [phone, setPhone] = useState(false);
  const [mediaResolved, setMediaResolved] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  // The page whose batch failed, fetched again by `retry`.
  const [failed, setFailed] = useState<number | undefined>(undefined);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);
  const mountedRef = useRef(true);
  const batchesRef = useRef(batches);
  const statusRef = useRef(status);
  // Back to this list through the history: what it had left, given back once scroll mode is known.
  const restoring = useRef<BatchScrollSnapshot | undefined>(undefined);
  // What it holds now, remembered as it unmounts.
  const holding = useRef<BatchScrollSnapshot>({ loaded: 0, scrollY: 0 });
  // While its batches come back: the place to give back once they are laid out, the sentinel holding still.
  const placing = useRef<BatchScrollSnapshot | undefined>(undefined);

  useEffect(() => {
    batchesRef.current = batches;
  }, [batches]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const urlsKey = `${String(initialPage)}\u0000${firstBatchUrl ?? ''}\u0000${batchUrls.join('\u0000')}`;
  // A new identity also invalidates requests from the first visit if the component returns to the same URLs.
  const activeList = useRef({ key: urlsKey });

  useEffect(() => {
    if (activeList.current.key === urlsKey) return;

    activeList.current = { key: urlsKey };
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

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;

    const query = window.matchMedia(phoneMedia);

    const update = (): void => {
      setPhone(query.matches);
      setMediaResolved(true);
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
  const loadedCount = nextScrollIndex === -1 ? batchUrls.length : nextScrollIndex;

  // Left by a link on a phone: the next page opens at its top, a frame after it is laid out.
  useEffect(() => {
    if (!scrollMode || coordinateScroll !== null) return;

    const from = window.location.pathname;
    let leaving = false;

    const click = (event: MouseEvent): void => {
      leaving =
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        event.composedPath().some((target) => target instanceof HTMLAnchorElement && target.hasAttribute('href'));
    };

    const traverse = (): void => {
      leaving = false;
    };

    document.addEventListener('click', click, true);
    window.addEventListener('popstate', traverse);

    return () => {
      document.removeEventListener('click', click, true);
      window.removeEventListener('popstate', traverse);

      if (!leaving) return;

      requestAnimationFrame(() => {
        if (window.location.pathname !== from && window.location.hash === '') window.scrollTo(0, 0);
      });
    };
  }, [scrollMode, coordinateScroll]);

  // Register before the router's layout effect, so Back waits for the list before issuing its scroll.
  useLayoutEffect(() => {
    if (coordinateScroll === null || initialPage !== 1 || batchUrls.length === 0) return;

    const canRestore = typeof window.matchMedia === 'function' && window.matchMedia(phoneMedia).matches;
    const current = coordinateScroll(urlsKey, canRestore);

    visit.current = current;
    restoring.current = current.previous;

    const follow = (): void => {
      holding.current = { ...holding.current, scrollY: window.scrollY };

      if (placing.current === undefined && restoring.current === undefined) current.save(holding.current);
    };

    window.addEventListener('scroll', follow, { passive: true });

    return () => {
      window.removeEventListener('scroll', follow);
      current.ready();
      visit.current = undefined;
      restoring.current = undefined;
      placing.current = undefined;
    };
  }, [coordinateScroll, urlsKey, phoneMedia, initialPage, batchUrls.length]);

  // The list's own address and batches: what it leaves is given back to it alone.
  useEffect(() => {
    if (coordinateScroll !== null) return;

    // Keep tracking while the list is unmounted so a traversal back to it is already known when it mounts.
    window.addEventListener('popstate', trackStandaloneTraversal);

    const key = `${window.location.pathname}${window.location.search}\u0000${urlsKey}`;
    const back = returnedTo === window.location.pathname + window.location.search;
    const left = lefts.get(key);

    lefts.delete(key);

    if (back) {
      const address = window.location.pathname + window.location.search;

      queueMicrotask(() => {
        if (returnedTo === address) returnedTo = undefined;
      });
    }

    if (back && left !== undefined && left.loaded > 0) restoring.current = left;

    const follow = (): void => {
      holding.current = { loaded: holding.current.loaded, scrollY: window.scrollY };
    };

    window.addEventListener('scroll', follow, { passive: true });

    return () => {
      window.removeEventListener('scroll', follow);

      if (holding.current.loaded > 0) {
        const oldest = lefts.keys().next().value;

        if (lefts.size >= 32 && oldest !== undefined) lefts.delete(oldest);

        lefts.set(key, holding.current);
      }
    };
  }, [urlsKey, coordinateScroll]);

  useEffect(() => {
    holding.current = { loaded: scrollMode ? loadedCount : 0, scrollY: window.scrollY };

    if (restoring.current === undefined && placing.current === undefined) visit.current?.save(holding.current);
  }, [scrollMode, loadedCount]);

  // Back on a phone: the batches it had loaded, from the loader's cache, then the place the reader was.
  useEffect(() => {
    const left = restoring.current;

    if (left === undefined || !mediaResolved) return;

    if (!scrollMode) {
      restoring.current = undefined;
      visit.current?.ready();

      return;
    }

    restoring.current = undefined;
    placing.current = left;
    const pages = batchUrls.slice(0, left.loaded);
    const id = ++requestId.current;

    queueMicrotask(() => {
      if (mountedRef.current && id === requestId.current) setStatus('loading');
    });
    void Promise.all(pages.map((url) => load(url))).then(
      (loaded) => {
        if (!mountedRef.current || id !== requestId.current) return;

        setBatches((previous) => {
          const next: Record<number, T> = { ...previous };

          loaded.forEach((items, index) => {
            next[index + 2] = items;
          });

          return next;
        });
        setStatus('idle');
      },
      () => {
        if (!mountedRef.current || id !== requestId.current) return;

        placing.current = undefined;
        visit.current?.ready();
        setFailed(nextScrollIndex + 2);
        setStatus('error');
      },
    );
  }, [mediaResolved, scrollMode, batchUrls, load, nextScrollIndex]);

  // The batches given back, laid out: the reader's place.
  useLayoutEffect(() => {
    const left = placing.current;

    if (left === undefined || (scrollMode && loadedCount < left.loaded)) return;

    placing.current = undefined;

    if (visit.current === undefined) {
      if (scrollMode) window.scrollTo(0, left.scrollY);
    } else {
      visit.current.ready();
      visit.current.save({ loaded: scrollMode ? loadedCount : 0, scrollY: left.scrollY });
    }
  }, [loadedCount, scrollMode]);

  const loadMore = useCallback((): void => {
    if (hasMoreScroll && status !== 'loading' && placing.current === undefined) fetchPage(nextScrollIndex + 2);
  }, [hasMoreScroll, status, nextScrollIndex, fetchPage]);

  useEffect(() => {
    if (!hasMoreScroll || status !== 'idle') return;

    const target = sentinelRef.current;

    if (target === null || typeof IntersectionObserver === 'undefined') return;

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
  }, [hasMoreScroll, nextScrollIndex, fetchPage, rootMargin, status]);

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
