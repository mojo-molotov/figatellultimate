/**
 * Where the reader was in a scroll-loaded list: remembered as they leave it, given back when the history returns them.
 *
 *     leaving  ──> the batches loaded and the place, kept by address, or by the router's `BatchScrollContext`
 *     Back     ──> restoreBatches(count) ──> batches laid out ──> the reader's place
 *     a link   ──> the next page, at its top
 *
 * Key design decisions:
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
 *     - Its effects run in their order here, after those loading the list: the list registers with the router before
 *       the router's own layout effect, and the place is given back once the batches are laid out.
 *
 * Invariants, checked by `use-responsive-batches.test.tsx`:
 *     - Back to a phone's list, its batches and its place are restored; a link opens the next page at its top.
 */
import { useContext, useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

import { BatchScrollContext, type BatchScrollSnapshot, type BatchScrollVisit } from './batch-scroll-context.js';

/** The scroll-loaded lists left, by address and list (this document's life). */
const lefts = new Map<string, BatchScrollSnapshot>();
/** The address the history last brought the reader back to (`popstate`), until a list there takes its place back. */
let returnedTo: string | undefined;

function trackStandaloneTraversal(): void {
  returnedTo = window.location.pathname + window.location.search;
}

/** How loading a list's batches again ended; `superseded` by another request, or by the list's unmount. */
export type RestoreOutcome = 'restored' | 'failed' | 'superseded';

/** What `useBatchRestoration` needs of the list. */
export interface BatchRestorationOptions {
  /** The list's identity: its batch URLs. */
  readonly listKey: string;
  /** Whether the list loads batches on scroll on a phone. */
  readonly scrollable: boolean;
  readonly phoneMedia: string;
  readonly mediaResolved: boolean;
  readonly scrollMode: boolean;
  /** How many batches are loaded, in order from the first. */
  readonly loadedCount: number;
  /** Loads the first batches again. */
  readonly restoreBatches: (count: number) => Promise<RestoreOutcome>;
}

/**
 * Remembers a list's batches and the reader's place, and gives them back on a history traversal.
 *
 * @param options - The list's identity, its mode, its loaded batches and how to load them again.
 * @returns The snapshot being given back, `undefined` otherwise: no batch may load meanwhile.
 */
export function useBatchRestoration(options: BatchRestorationOptions): RefObject<BatchScrollSnapshot | undefined> {
  const { listKey, scrollable, phoneMedia, mediaResolved, scrollMode, loadedCount, restoreBatches } = options;
  const coordinateScroll = useContext(BatchScrollContext);
  const visit = useRef<BatchScrollVisit | undefined>(undefined);
  // Back to this list through the history: what it had left, given back once scroll mode is known.
  const restoring = useRef<BatchScrollSnapshot | undefined>(undefined);
  // What it holds now, remembered as it unmounts.
  const holding = useRef<BatchScrollSnapshot>({ loaded: 0, scrollY: 0 });
  // While its batches come back: the place to give back once they are laid out, the sentinel holding still.
  const placing = useRef<BatchScrollSnapshot | undefined>(undefined);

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
    if (coordinateScroll === null || !scrollable) return;

    const canRestore = window.matchMedia(phoneMedia).matches;
    const current = coordinateScroll(listKey, canRestore);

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
  }, [coordinateScroll, listKey, phoneMedia, scrollable]);

  // The list's own address and batches: what it leaves is given back to it alone.
  useEffect(() => {
    if (coordinateScroll !== null) return;

    // Keep tracking while the list is unmounted so a traversal back to it is already known when it mounts.
    window.addEventListener('popstate', trackStandaloneTraversal);

    const key = `${window.location.pathname}${window.location.search}\u0000${listKey}`;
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
  }, [listKey, coordinateScroll]);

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
    void restoreBatches(left.loaded).then((outcome) => {
      if (outcome === 'restored') return;

      placing.current = undefined;

      if (outcome === 'failed') visit.current?.ready();
    });
  }, [mediaResolved, scrollMode, restoreBatches]);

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

  return placing;
}
