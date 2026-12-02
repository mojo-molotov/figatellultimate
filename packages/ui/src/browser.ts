'use client';

/**
 * The browser helpers the components share, internal to the package: the media queries they follow, and
 * `localStorage` where it is allowed.
 *
 * Key design decisions:
 *     - One definition of a desktop with motion allowed (`animates`): the page's sunset from one brightness to the
 *       other and the table of contents' smooth scroll read the same queries, so that they never disagree on what a
 *       touch screen or reduced motion turns off.
 *     - A followed media query is `false` on the server (`useMedia`): the prerendered page is the plain one, the
 *       desktop's look once hydrated where the query holds.
 *     - Storage never throws: private browsing or blocked storage leaves a choice to this page, a convenience lost,
 *       never a component broken.
 *
 * Invariants: no sunset on a touch screen or with reduced motion (`appearance-picker.test.tsx`); a zoom only where
 * its query holds, following it (`image-zoom.test.tsx`); every component working without storage
 * (`appearance-picker.test.tsx`, `table-of-contents.test.tsx`, `code-tabs.test.tsx`).
 */
import { useMemo, useSyncExternalStore } from 'react';

/** A mouse or a trackpad: hover effects and pointer-driven motion. */
const DESKTOP_MEDIA = '(hover: hover) and (pointer: fine)';

/** The visitor asks for less motion. */
export const REDUCED_MOTION_MEDIA = '(prefers-reduced-motion: reduce)';

/** A touch screen: no hover, a coarse pointer (a finger). */
export const TOUCH_MEDIA = '(hover: none) and (pointer: coarse)';

/**
 * Whether a media query holds now.
 *
 * @param query - The media query.
 * @returns Whether it matches.
 */
export const matches = (query: string): boolean => window.matchMedia(query).matches;

/**
 * Whether motion plays: on a desktop (a mouse or a trackpad), motion allowed.
 *
 * @returns `false` on a touch screen or with reduced motion.
 */
export const animates = (): boolean => matches(DESKTOP_MEDIA) && !matches(REDUCED_MOTION_MEDIA);

/**
 * Follows a media query in a component.
 *
 * @param query - The media query.
 * @returns Whether it holds, again as it changes (a window resized, a mouse plugged in); `false` on the server.
 *
 * @example
 * const wide = useMedia('(min-width: 64rem)');
 */
export function useMedia(query: string): boolean {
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
    () => false,
  );
}

/**
 * A remembered value.
 *
 * @param key - Its storage key.
 * @returns The value, `undefined` without one or where storage is not allowed.
 */
export function stored(key: string): string | undefined {
  try {
    return window.localStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * Remembers a value where storage is allowed; nothing otherwise.
 *
 * @param key - Its storage key.
 * @param value - The value.
 * @returns Whether it was stored: `false` where storage is not allowed (private browsing, blocked storage).
 */
export function store(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);

    return true;
  } catch {
    return false;
  }
}

/**
 * Forgets a remembered value where storage is allowed; nothing otherwise.
 *
 * @param key - Its storage key.
 */
export function forget(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Storage blocked: nothing was remembered here.
  }
}
