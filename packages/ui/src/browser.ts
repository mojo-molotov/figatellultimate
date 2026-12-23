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
 *     - Storage never throws: private browsing, blocked or full storage keeps a choice for the visit, in memory, so
 *       that it still holds from one page to the next; the next visit alone loses it, or another tab's later choice.
 *
 * Invariants, checked by the test each one names:
 *     - No sunset plays on a touch screen or with reduced motion (`appearance-picker.test.tsx`).
 *     - Without storage, a choice lasts the visit, for every component (`appearance-picker.test.tsx`,
 *       `table-of-contents.test.tsx`, `code-tabs.test.tsx`).
 *     - A choice kept in memory gives way to the one another tab stores (`table-of-contents.test.tsx`).
 */
export { animates, matches, REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';

/** A touch screen: no hover, a coarse pointer (a finger). */
export const TOUCH_MEDIA = '(hover: none) and (pointer: coarse)';

/** What storage refused, by key: remembered for this visit only. */
const visit = new Map<string, string>();

/** Drops what storage refused once another tab writes there, or clears it: the latest choice is the one stored. */
function dropRefused({ key }: StorageEvent): void {
  if (key === null) visit.clear();
  else visit.delete(key);
}

/**
 * A remembered value.
 *
 * @param key - Its storage key.
 * @returns The value, this visit's where storage refused it; `undefined` without one.
 */
export function stored(key: string): string | undefined {
  const kept = visit.get(key);

  if (kept !== undefined) return kept;

  try {
    return window.localStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * Remembers a value: for the next visits where storage is allowed, for this one otherwise.
 *
 * @param key - Its storage key.
 * @param value - The value.
 */
export function store(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
    visit.delete(key);
  } catch {
    visit.set(key, value);
    // The same function each time: the page listens once.
    window.addEventListener('storage', dropRefused);
  }
}

/**
 * Forgets a remembered value.
 *
 * @param key - Its storage key.
 */
export function forget(key: string): void {
  visit.delete(key);

  try {
    window.localStorage.removeItem(key);
  } catch {
    // Storage blocked: it was remembered for this visit alone.
  }
}

/**
 * Follows a remembered value as another tab or window changes it, or clears the storage.
 *
 * @param key - Its storage key.
 * @param onChange - Called with the new value, `null` once forgotten.
 * @returns Stops following.
 */
export function followStored(key: string, onChange: (value: string | null) => void): () => void {
  const onStorage = (event: StorageEvent): void => {
    if (event.key !== null && event.key !== key) return;

    visit.delete(key);
    onChange(event.newValue);
  };

  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener('storage', onStorage);
  };
}
