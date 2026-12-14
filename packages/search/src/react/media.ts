'use client';

/**
 * The media queries the search box follows, `false` on the server and while hydrating: the box is prerendered in its
 * plain form, then takes the one of the reader's screen. Internal to the package, and covered by the tests of
 * `search-box-filters.test.tsx` and `search-box-batches.test.tsx`.
 *
 * Key design decision: a few lines of its own rather than `useMedia` of `@figatellultimate/facets/react`, so that a
 * site with a search and no faceted listing does not install the faceted engine.
 */
import { useCallback, useSyncExternalStore } from 'react';

/** A finger rather than a mouse: no hover, a coarse pointer. */
export const TOUCH_MEDIA = '(hover: none) and (pointer: coarse)';

/**
 * Whether a media query holds now. For effects and event handlers, which only run in a browser.
 *
 * @param query - The media query.
 * @returns Whether it matches.
 */
export const matches = (query: string): boolean => window.matchMedia(query).matches;

/**
 * Follows a media query.
 *
 * @param query - The media query.
 * @returns Whether it holds: `false` on the server and during hydration, updated as the screen changes.
 */
export function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void): (() => void) => {
      const media = window.matchMedia(query);

      media.addEventListener('change', onChange);

      return () => {
        media.removeEventListener('change', onChange);
      };
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => matches(query),
    () => false,
  );
}
