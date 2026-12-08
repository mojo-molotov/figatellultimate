'use client';

/**
 * Failure-resilient wrapper around `React.lazy`: when a dynamic chunk fails to load (e.g. a stale chunk hash after a
 * deploy or an offline client), resolves to an empty component (`() => null`) so the surrounding page stays intact
 * instead of tripping an error boundary.
 */
import { lazy, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react';

/**
 * Wraps a named dynamic import in `React.lazy`, rendering `fallback` (or nothing) if the chunk fails to load,
 * instead of throwing to the nearest error boundary.
 *
 * @param load - Dynamic import callback (e.g. `() => import('./section-pagination')`).
 * @param pick - Selects the component export from the loaded module.
 * @param fallback - Optional component rendered if `load` rejects; defaults to returning `null`.
 * @returns A `React.lazy` component that renders `fallback` (or `null`) when `load` rejects.
 *
 * @example
 * const SectionPagination = lazyResilient(
 *   () => import('./section-pagination'),
 *   (module) => module.SectionPagination,
 * );
 */
export function lazyResilient<TModule, TProps extends object>(
  load: () => Promise<TModule>,
  pick: (module: TModule) => ComponentType<TProps>,
  fallback?: ComponentType<TProps>,
): LazyExoticComponent<ComponentType<TProps>> {
  const Empty: ComponentType<TProps> = fallback ?? ((): ReactNode => null);

  return lazy(async (): Promise<{ default: ComponentType<TProps> }> => ({
    default: await load().then(pick, () => Empty),
  }));
}
