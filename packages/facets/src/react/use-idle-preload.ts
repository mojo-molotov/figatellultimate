'use client';

/**
 * Schedules a lazy import once the browser is idle, skipping viewports that do not need the chunk (phones by default,
 * which use scroll loading instead of desktop pagination).
 */
import { useEffect } from 'react';

import { DEFAULT_PHONE_MEDIA } from './use-responsive-batches.js';

/** Default delay (ms) when `requestIdleCallback` is unavailable. */
export const DEFAULT_IDLE_PRELOAD_DELAY = 1000;

/** Options of `useIdlePreload`. */
export interface IdlePreloadOptions {
  /** Media query on which preloading is skipped; default `DEFAULT_PHONE_MEDIA` (`'(max-width: 36rem)'`). Pass `null` to never skip. */
  readonly skipMedia?: string | null | undefined;
  /** Fallback `setTimeout` delay in milliseconds when `requestIdleCallback` is absent; default `1000`. */
  readonly fallbackDelay?: number | undefined;
  /** Longest wait in milliseconds for the browser to be idle, past which it loads anyway; no limit by default. */
  readonly maxDelay?: number | undefined;
}

/**
 * Preloads a dynamic import once the browser is idle on matching viewports, and cancels the pending preload on unmount.
 *
 * @param load - Dynamic import callback (e.g. `() => import('./section-pagination')`).
 * @param options - Optional skip media query and fallback timeout delay.
 *
 * @example
 * useIdlePreload(() => import('./section-pagination'));
 */
export function useIdlePreload(load: () => Promise<unknown>, options: IdlePreloadOptions = {}): void {
  const { skipMedia = DEFAULT_PHONE_MEDIA, fallbackDelay = DEFAULT_IDLE_PRELOAD_DELAY, maxDelay } = options;

  useEffect(() => {
    if (skipMedia !== null && window.matchMedia(skipMedia).matches) return;

    const run = (): void => {
      // A preload runs ahead of need: its failure is ignored, and the loader reports it when the code is needed.
      load().catch(() => undefined);
    };

    if (typeof requestIdleCallback === 'function') {
      const handle = requestIdleCallback(run, maxDelay === undefined ? undefined : { timeout: maxDelay });

      return () => {
        cancelIdleCallback(handle);
      };
    }

    const handle = setTimeout(run, fallbackDelay);

    return () => {
      clearTimeout(handle);
    };
  }, [load, skipMedia, fallbackDelay, maxDelay]);
}

/** Props of `IdlePreload`. */
export interface IdlePreloadProps extends IdlePreloadOptions {
  /** Dynamic import callback (e.g. `() => import('./section-pagination')`). */
  readonly load: () => Promise<unknown>;
}

/**
 * Renderless component that preloads a dynamic import once the browser is idle on matching viewports
 * (`useIdlePreload`).
 *
 * @param props - The dynamic import callback and options of `useIdlePreload`.
 * @returns `null`.
 *
 * @example
 * <IdlePreload load={loadSectionPagination} />
 */
export function IdlePreload({ load, ...options }: IdlePreloadProps): null {
  useIdlePreload(load, options);

  return null;
}
