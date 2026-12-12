'use client';

/**
 * Media queries shared by interactive components and decorative effects: one desktop definition, one reduced-motion
 * preference and one SSR-aware subscription, so every effect makes the same decision before and after hydration.
 *
 * Invariants, checked by the components' tests:
 *     - Reduced motion and touch input disable desktop animation; the server snapshot is explicit.
 */
import { useMemo, useSyncExternalStore } from 'react';

/** A mouse or a trackpad: hover effects and pointer-driven motion. */
export const DESKTOP_MEDIA = '(hover: hover) and (pointer: fine)';

/** The visitor asks for less motion. */
export const REDUCED_MOTION_MEDIA = '(prefers-reduced-motion: reduce)';

/**
 * Whether a media query holds now.
 *
 * @param query - The media query.
 * @returns Whether it matches.
 *
 * @example
 * matches('(min-width: 64rem)'); // true
 */
export const matches = (query: string): boolean => window.matchMedia(query).matches;

/**
 * Whether desktop motion plays, with the visitor's reduced-motion preference respected.
 *
 * @returns `false` on a touch screen or with reduced motion.
 *
 * @example
 * animates(); // true
 */
export const animates = (): boolean => matches(DESKTOP_MEDIA) && !matches(REDUCED_MOTION_MEDIA);

/**
 * Follows a media query, with an explicit value for SSR and the first hydration render.
 *
 * @param query - The media query.
 * @param serverSnapshot - The value rendered on the server and during hydration; default `false`.
 * @returns Whether the query holds, updated as the browser environment changes.
 *
 * @example
 * const reduced = useMedia('(prefers-reduced-motion: reduce)', true);
 */
export function useMedia(query: string, serverSnapshot = false): boolean {
  const subscribe = useMemo(
    () =>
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
    () => serverSnapshot,
  );
}
