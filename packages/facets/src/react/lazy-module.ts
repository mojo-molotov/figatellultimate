'use client';

/**
 * A module loaded once for every component that uses it, without `Suspense`: each draws what stands for it until it
 * arrives, on the server too.
 *
 *     preload (ahead of need) ──┐
 *     useModule (when drawn) ───┴──> one load ──> every reader draws again
 *
 * Key design decisions:
 *     - A failure belongs to the component that asked. Rejected: one state for all, in which a preload that failed on
 *       one page removed a control from the next, until its own attempt succeeded.
 *     - `load` is a parameter, so that a test makes it fail without replacing a module.
 *
 * Invariants, checked by `lazy-module.test.tsx`:
 *     - A module that arrives reaches every reader, those whose own attempt failed included.
 *     - A component drawn after a failure starts afresh, and tries again.
 *     - One that joined a load already on its way, which then fails, still makes its own attempt.
 */
import { useCallback, useState, useSyncExternalStore } from 'react';

import { useIdlePreload, type IdlePreloadOptions } from './use-idle-preload.js';

/** What `lazyModule` gives. */
export interface LazyModule<TModule> {
  /** Loads the module unless it is there, or on its way. Rejects as the load does. */
  readonly preload: () => Promise<void>;
  /** The module for the component that calls it: `undefined` until it arrives, `'failed'` once its attempt has. */
  readonly useModule: () => TModule | 'failed' | undefined;
}

/** Once the browser is idle, so that a component gone by then asks for nothing; soon, even in a busy page. */
const WHEN_DRAWN: IdlePreloadOptions = { skipMedia: null, fallbackDelay: 0, maxDelay: 500 };

/**
 * Shares a dynamic import between the components that draw it and those that prepare it.
 *
 * @param load - Dynamic import callback (e.g. `() => import('./pagination-menus.js')`).
 * @returns Its preload, and the hook that reads it.
 *
 * @example
 * const menus = lazyModule(() => import('./pagination-menus.js'));
 */
export function lazyModule<TModule extends object>(load: () => Promise<TModule>): LazyModule<TModule> {
  let loaded: TModule | undefined;
  let loading: Promise<void> | undefined;
  const readers = new Set<() => void>();

  const arrive = async (): Promise<void> => {
    try {
      loaded = await load();
    } finally {
      loading = undefined;
    }

    for (const read of readers) read();
  };

  const preload = async (): Promise<void> => {
    if (loaded !== undefined) return;

    loading ??= arrive();
    await loading;
  };

  const follow = (read: () => void): (() => void) => {
    readers.add(read);

    return () => {
      readers.delete(read);
    };
  };

  const useModule = (): TModule | 'failed' | undefined => {
    const [failed, setFailed] = useState(false);

    const attempt = useCallback(async () => {
      // Someone else's load, begun before this component was drawn: its failure is not this one's.
      await loading?.catch(() => undefined);

      try {
        await preload();
      } catch {
        setFailed(true);
      }
    }, []);

    useIdlePreload(attempt, WHEN_DRAWN);

    const module = useSyncExternalStore(
      follow,
      () => loaded,
      () => undefined,
    );

    return module ?? (failed ? 'failed' : undefined);
  };

  return { preload, useModule };
}
