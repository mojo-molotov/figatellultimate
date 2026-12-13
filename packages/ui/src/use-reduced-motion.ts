'use client';

/**
 * Hydration-safe reduced-motion hook (`useReducedMotion`) wrapping `@figatellultimate/facets/react`'s `useMedia`:
 * defaults to `true` (still) during SSR and initial hydration so animations never flash before the browser's
 * `prefers-reduced-motion: reduce` preference is read.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';

/**
 * Tracks the browser's `prefers-reduced-motion: reduce` preference and defaults to `true` (still) during hydration.
 *
 * @returns `true` when reduced motion is preferred or before client hydration, `false` otherwise.
 *
 * @example
 * const reduced = useReducedMotion();
 */
export function useReducedMotion(): boolean {
  return useMedia(REDUCED_MOTION_MEDIA, true);
}
