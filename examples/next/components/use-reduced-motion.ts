import { useSyncExternalStore } from 'react';

const REDUCE = '(prefers-reduced-motion: reduce)';

function subscribe(change: () => void): () => void {
  const preference = window.matchMedia(REDUCE);

  preference.addEventListener('change', change);

  return () => preference.removeEventListener('change', change);
}

/** Tracks the browser's motion preference and defaults to still during hydration. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );
}
