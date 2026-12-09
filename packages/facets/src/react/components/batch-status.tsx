'use client';

/**
 * A batch list's status, below its items: the scroll sentinel with its spinner while batches remain or one loads
 * (`BatchStatus`), and the alert of a batch that failed with the button that loads it again (`BatchFailure`). The
 * parts `ResponsiveBatchList` is made of, for a list an app lays out itself (`useResponsiveBatches`, a listing's
 * index): one markup, so that a list never drifts from another.
 *
 * Key design decisions:
 *     - The sentinel hidden from assistive technologies, its spinner drawn by the stylesheet while loading only, never
 *       once a batch failed: the alert says so then, never a spinner turning forever.
 *     - No text of their own: the failure's message and button are the app's (`labels`).
 *
 * Invariants, checked by `batch-status.test.tsx`:
 *     - The sentinel holding the ref, its status, its spinner but on a failure.
 *     - The failure an alert with its message, its button retrying.
 */
import { useEffect, useRef, type ReactNode, type Ref, type RefObject } from 'react';

/** First keyboard-focusable element inside a newly appended list item, walking children directly. */
function firstFocusable(root: Element): HTMLElement | undefined {
  for (const child of root.children) {
    if (child.getAttribute('aria-hidden') === 'true' || child.hasAttribute('inert') || child.hasAttribute('hidden'))
      continue;

    const rawTabIndex = child.getAttribute('tabindex');
    const negativeTabIndex = rawTabIndex !== null && Number(rawTabIndex) < 0;

    const unfocusableControl =
      child.matches(':disabled') || (child instanceof HTMLInputElement && child.type === 'hidden');

    if (
      !negativeTabIndex &&
      !unfocusableControl &&
      ((child instanceof HTMLAnchorElement && child.hasAttribute('href')) ||
        child instanceof HTMLButtonElement ||
        (child instanceof HTMLElement && child.tabIndex >= 0))
    )
      return child;

    const nested = firstFocusable(child);

    if (nested !== undefined) return nested;
  }

  return undefined;
}

/** Options of `useScrollBatchFocus`. */
export interface ScrollBatchFocusOptions {
  /** Total number of items currently rendered in scroll mode. */
  readonly itemCount: number;
  /** Whether more scroll batches remain to be loaded. */
  readonly hasMoreScroll: boolean;
  /** Current network status (`useResponsiveBatches`). */
  readonly status: 'idle' | 'loading' | 'error';
  /** Advances to the next scroll batch (`loadMore` of `useResponsiveBatches`). */
  readonly loadMore: () => void;
  /** Retries a failed batch (`retry` of `useResponsiveBatches`). */
  readonly retry: () => void;
  /** Returns the rendered container element of the item at `index`, if mounted. */
  readonly itemAt: (index: number) => Element | undefined;
}

/** Props and refs returned by `useScrollBatchFocus` to wire `BatchStatus` and `BatchFailure`. */
export interface ScrollBatchFocus {
  readonly moreRef: RefObject<HTMLButtonElement | null>;
  readonly retryRef: RefObject<HTMLButtonElement | null>;
  readonly onLoadMore: () => void;
  readonly onRetry: () => void;
  readonly onMoreFocus: () => void;
  readonly onMoreBlur: (relatedTarget: EventTarget | null) => void;
}

/**
 * Manages keyboard focus across scroll-loaded batches: moves focus to the first newly appended item after activating
 * the load-more button (or when the final batch unmounts a focused button), ignores blank-area blurs, and transfers
 * focus to the retry button when a batch fails (WCAG 2.4.3 / 4.1.2).
 *
 * @param options - Rendered item count, scroll-batch status, load/retry callbacks, and item lookup.
 * @returns Refs and event handlers for `BatchStatus` and `BatchFailure`.
 *
 * @example
 * const focus = useScrollBatchFocus({ itemCount, hasMoreScroll, status, loadMore, retry, itemAt });
 */
export function useScrollBatchFocus({
  itemCount,
  hasMoreScroll,
  status,
  loadMore,
  retry,
  itemAt,
}: ScrollBatchFocusOptions): ScrollBatchFocus {
  const moreRef = useRef<HTMLButtonElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const previousCount = useRef(itemCount);
  const pendingFocusFrom = useRef<number | null>(null);
  const moreFocused = useRef(false);
  const itemAtRef = useRef(itemAt);

  useEffect(() => {
    itemAtRef.current = itemAt;
  });

  const onLoadMore = (): void => {
    pendingFocusFrom.current = itemCount;
    loadMore();
  };

  const onRetry = (): void => {
    pendingFocusFrom.current = itemCount;
    retry();
  };

  const onMoreFocus = (): void => {
    moreFocused.current = true;
  };

  const onMoreBlur = (relatedTarget: EventTarget | null): void => {
    if (relatedTarget !== null) {
      moreFocused.current = false;

      return;
    }

    // Distinguish a blank-area/window blur (button stays mounted) from a React unmount (ref turns null).
    queueMicrotask(() => {
      if (moreRef.current !== null && document.activeElement !== moreRef.current) moreFocused.current = false;
    });
  };

  useEffect(() => {
    if (status === 'error') {
      if (pendingFocusFrom.current !== null || moreFocused.current) {
        retryRef.current?.focus();
        pendingFocusFrom.current = null;
        moreFocused.current = false;
      }

      return;
    }

    const startIndex =
      pendingFocusFrom.current ?? (!hasMoreScroll && moreFocused.current ? previousCount.current : null);

    if (startIndex !== null && itemCount > startIndex) {
      for (let index = startIndex; index < itemCount; index += 1) {
        const item = itemAtRef.current(index);

        if (item === undefined) continue;

        const target = firstFocusable(item);

        if (target !== undefined) {
          target.focus();
          break;
        }
      }

      pendingFocusFrom.current = null;
      moreFocused.current = false;
    }

    if (status === 'idle') {
      pendingFocusFrom.current = null;

      if (!hasMoreScroll) moreFocused.current = false;
    }

    previousCount.current = itemCount;
  }, [itemCount, hasMoreScroll, status]);

  return { moreRef, retryRef, onLoadMore, onRetry, onMoreFocus, onMoreBlur };
}

/** The texts told when a batch cannot load, plus an optional keyboard-only label for loading the next scroll batch. */
export interface BatchFailureLabels {
  /** Told when a batch cannot load, e.g. "These pages could not load." */
  readonly unavailable: string;
  /** The button that fetches it again, e.g. "Retry". */
  readonly retry: string;
  /** Optional label for the focus-revealed button that loads the next batch in scroll mode (WCAG 2.1.1 / 1.4.10). */
  readonly more?: string | undefined;
}

/**
 * The scroll sentinel below a batch list: observed to load the next batch, its spinner showing while one loads.
 * When `onMore` and `moreLabel` are provided, also renders a keyboard-operable button kept visually hidden until
 * focused so zoomed desktop and assistive-technology users can advance batches without scrolling.
 *
 * @param props - The ref the list observes (`sentinelRef` of `useResponsiveBatches`), the network status, and optional
 *   keyboard fallback button props.
 * @returns A `data-slot="section-list-status"` box, hidden from assistive technologies, plus an optional focus-revealed
 *   load-more button.
 *
 * @example
 * {hasMoreScroll || status === 'loading' ? <BatchStatus ref={sentinelRef} status={status} /> : null}
 */
export function BatchStatus({
  ref,
  status,
  onMore,
  moreLabel,
  moreRef,
  onMoreFocus,
  onMoreBlur,
}: {
  readonly ref?: Ref<HTMLDivElement> | undefined;
  readonly status: 'idle' | 'loading' | 'error';
  readonly onMore?: (() => void) | undefined;
  readonly moreLabel?: string | undefined;
  readonly moreRef?: Ref<HTMLButtonElement> | undefined;
  readonly onMoreFocus?: (() => void) | undefined;
  readonly onMoreBlur?: ((relatedTarget: EventTarget | null) => void) | undefined;
}): ReactNode {
  return (
    <>
      <div ref={ref} data-slot="section-list-status" data-status={status} aria-hidden>
        {status === 'error' ? null : <span data-slot="section-list-spinner" />}
      </div>
      {status !== 'error' && onMore !== undefined && moreLabel !== undefined ? (
        <button
          ref={moreRef}
          type="button"
          data-slot="section-list-more"
          aria-busy={status === 'loading' ? true : undefined}
          aria-disabled={status === 'loading' ? true : undefined}
          onClick={status === 'loading' ? undefined : onMore}
          onFocus={onMoreFocus}
          onBlur={
            onMoreBlur === undefined
              ? undefined
              : (event) => {
                  onMoreBlur(event.relatedTarget);
                }
          }
        >
          {moreLabel}
        </button>
      ) : null}
    </>
  );
}

/**
 * The alert of a batch that failed to load, with the button that loads it again.
 *
 * @param props - Its texts and what the button does (`retry` of `useResponsiveBatches`, a listing's `prefetch`).
 * @returns A `data-slot="section-list-failure"` alert.
 *
 * @example
 * {status === 'error' ? <BatchFailure labels={labels} onRetry={retry} /> : null}
 */
export function BatchFailure({
  labels,
  onRetry,
  retryRef,
}: {
  readonly labels: BatchFailureLabels;
  readonly onRetry: () => void;
  readonly retryRef?: Ref<HTMLButtonElement> | undefined;
}): ReactNode {
  return (
    <div data-slot="section-list-failure" role="alert">
      <p data-slot="section-list-failure-message">{labels.unavailable}</p>
      <button ref={retryRef} type="button" data-slot="section-list-retry" onClick={onRetry}>
        {labels.retry}
      </button>
    </div>
  );
}
