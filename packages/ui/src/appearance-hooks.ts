'use client';

/**
 * Client hooks for following media queries and the active site layout/palette attributes (`data-site-theme`,
 * `data-site-palette`) on `<html>`, without raw DOM observer boilerplate in apps.
 */
import { useMemo, useSyncExternalStore } from 'react';

export { useMedia } from './browser.js';

function useDocumentDataset(
  attribute: 'data-site-theme' | 'data-site-palette',
  key: 'siteTheme' | 'sitePalette',
  fallback: string | undefined,
): string | undefined {
  const subscribe = useMemo(
    () =>
      (onChange: () => void): (() => void) => {
        const observer = new MutationObserver(onChange);

        observer.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });

        return () => {
          observer.disconnect();
        };
      },
    [attribute],
  );

  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset[key] ?? fallback,
    () => fallback,
  );
}

/**
 * Follows the active site layout (`<html data-site-theme>`), updating reactively whenever `AppearancePicker` or a
 * script changes it; returns `fallback` (default `undefined`) on the server and when unset.
 *
 * @param fallback - Value returned when `data-site-theme` is not set (e.g. the default layout).
 * @returns The active site layout name, or `fallback`.
 *
 * @example
 * const layout = useSiteTheme('maquis');
 */
export function useSiteTheme(fallback?: string): string | undefined {
  return useDocumentDataset('data-site-theme', 'siteTheme', fallback);
}

/**
 * Follows the active site palette (`<html data-site-palette>`), updating reactively whenever `AppearancePicker` or a
 * script changes it; returns `fallback` (default `undefined`) on the server and when unset.
 *
 * @param fallback - Value returned when `data-site-palette` is not set (e.g. the default palette).
 * @returns The active site palette name, or `fallback`.
 *
 * @example
 * const palette = useSitePalette('maquis');
 */
export function useSitePalette(fallback?: string): string | undefined {
  return useDocumentDataset('data-site-palette', 'sitePalette', fallback);
}
