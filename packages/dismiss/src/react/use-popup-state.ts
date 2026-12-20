'use client';

/**
 * Whether a popup is open, forgotten once its page is left. A page usually unmounts on a navigation, its open popups
 * with it. React's `<Activity>`, which Next.js uses under Cache Components, keeps the page hidden with its state
 * instead: a menu or a dialog left open by the browser's Back would be open again on the page's return, over a page
 * the reader comes back to read.
 *
 *     page hidden ──> layout effects cleaned up ──> the popup back to its first state ──> page shown, popup closed
 *
 * Key design decisions:
 *     - The state is held here and handed to Radix's root, rather than the root remounted by a key: what the root
 *       holds (an image, a list) keeps its elements.
 *     - Back to `defaultOpen`, not to closed: the same as a page mounted anew. React's Strict Mode, which cleans up
 *       every effect once in development, then changes nothing.
 *     - An app that controls the popup (`open`) keeps the last word: its own state is its own to reset.
 *
 * Invariant, checked by `components.test.tsx` in `facets` and `popups-activity.test.tsx` in `ui`:
 *     - A popup left open is closed when its hidden page comes back.
 */
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/** A Radix root's props about being open, all optional. */
export interface PopupStateProps {
  readonly open?: boolean | undefined;
  readonly defaultOpen?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void) | undefined;
}

/** A popup's state, to spread on a Radix root after the app's own props. */
export interface PopupState {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

/**
 * A popup's open state, back to its first one once its page is left.
 *
 * @param props - The root's own props, when the app may give some: `open` wins, `onOpenChange` is still called.
 * @returns `open` and `onOpenChange`, for a Radix root.
 *
 * @example
 * const popup = usePopupState(props);
 * <Popover.Root {...props} {...popup} />
 */
export function usePopupState({ open, defaultOpen = false, onOpenChange }: PopupStateProps = {}): PopupState {
  const [own, setOwn] = useState(defaultOpen);
  const initialRef = useRef(defaultOpen);

  useLayoutEffect(() => {
    initialRef.current = defaultOpen;
  }, [defaultOpen]);

  useLayoutEffect(
    () => () => {
      setOwn(initialRef.current);
    },
    [],
  );

  const change = useCallback(
    (next: boolean) => {
      setOwn(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  return { open: open ?? own, onOpenChange: change };
}
