import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';

/** Tracks the browser's motion preference and defaults to still during hydration. */
export function useReducedMotion(): boolean {
  return useMedia(REDUCED_MOTION_MEDIA, true);
}
