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
 * Invariants, checked by the test each one names:
 *     - No sunset plays on a touch screen or with reduced motion (`appearance-picker.test.tsx`).
 *     - Every component works without storage (`appearance-picker.test.tsx`, `table-of-contents.test.tsx`,
 *       `code-tabs.test.tsx`).
 */
export { animates, matches, REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';

/** A touch screen: no hover, a coarse pointer (a finger). */
export const TOUCH_MEDIA = '(hover: none) and (pointer: coarse)';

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
