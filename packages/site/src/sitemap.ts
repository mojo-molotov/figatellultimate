/**
 * The sitemap's XML, from the entries `sitemapOf` selects, plus chunking and index helpers past 50,000 addresses.
 *
 *     sitemapOf (indexable pages) ──> sitemapChunksOf ──> sitemapXmlOf       (per chunk)
 *                                                     └─> sitemapIndexXmlOf  (when > 50,000 URLs)
 *
 * Key design decisions:
 *     - Written here, like the feed, rather than by the framework: Next writes a page's date after its translations,
 *       when the schema of sitemaps.org wants it before. Google reads both, a strict validator refuses the file.
 *     - The date and the translations only: search engines ignore `priority` and `changefreq`, or read them as a hint.
 *     - Splitting keeps each entry's `alternates` and `lastModified` untouched and returns frozen chunks.
 *
 * Invariants, checked by `sitemap.test.ts`:
 *     - An address, its date, then its translations, each text escaped.
 *     - `sitemapChunksOf` preserves every entry and its alternates, and never emits an empty chunk for empty input.
 *     - `sitemapIndexXmlOf` emits valid sitemaps.org 0.9 `<sitemapindex>` XML with escaped `<loc>` and optional
 *       `<lastmod>`.
 */
import { createRangeError } from '@figatellultimate/core';

import { xmlText } from './shared.js';
import type { SitemapEntry } from './types.js';

/** The maximum number of `<url>` entries allowed in a single sitemap file by sitemaps.org 0.9. */
export const SITEMAP_MAX_URLS = 50_000;

/** One entry in a `<sitemapindex>` file pointing to a child sitemap XML document. */
export interface SitemapIndexEntry {
  readonly url: string;
  readonly lastModified?: string | undefined;
}

/**
 * Splits sitemap entries into chunks that stay within the sitemaps.org URL limit without dropping alternates.
 *
 * @param entries - `sitemapOf`'s result.
 * @param maxUrls - Maximum URLs per chunk (defaults to `SITEMAP_MAX_URLS`).
 * @returns Frozen array of frozen slices covering every entry in order.
 *
 * @example
 * const chunks = sitemapChunksOf(entries, 50_000);
 */
export function sitemapChunksOf(
  entries: readonly SitemapEntry[],
  maxUrls: number = SITEMAP_MAX_URLS,
): readonly (readonly SitemapEntry[])[] {
  if (!Number.isSafeInteger(maxUrls) || maxUrls < 1) {
    throw createRangeError(
      'invalid-sitemap-options',
      `Expected maxUrls to be a positive safe integer, received ${String(maxUrls)}.`,
    );
  }

  if (entries.length === 0) return Object.freeze([]);

  const chunks: (readonly SitemapEntry[])[] = [];

  for (let offset = 0; offset < entries.length; offset += maxUrls) {
    chunks.push(Object.freeze(entries.slice(offset, offset + maxUrls)));
  }

  return Object.freeze(chunks);
}

/**
 * Writes a sitemap index that the official schema (sitemaps.org, 0.9) accepts.
 *
 * @param sitemaps - Child sitemap locations and optional last modification dates.
 * @returns The XML `<sitemapindex>` document.
 *
 * @example
 * const indexXml = sitemapIndexXmlOf([{ url: 'https://example.com/sitemap-0.xml', lastModified: '2026-12-20' }]);
 */
export function sitemapIndexXmlOf(sitemaps: readonly SitemapIndexEntry[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemaps.flatMap(({ url, lastModified }) => [
      '<sitemap>',
      `<loc>${xmlText(url)}</loc>`,
      ...(lastModified === undefined ? [] : [`<lastmod>${xmlText(lastModified)}</lastmod>`]),
      '</sitemap>',
    ]),
    '</sitemapindex>',
    '',
  ].join('\n');
}

/**
 * Writes a sitemap that the official schema (sitemaps.org, 0.9) accepts.
 *
 * @param entries - `sitemapOf`'s result.
 * @returns The XML: each address with its last modification date when it has one, then its translations.
 *
 * @example
 * const xml = sitemapXmlOf(sitemapOf(mountedUrls, site));
 */
export function sitemapXmlOf(entries: readonly SitemapEntry[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.flatMap(({ url, lastModified, alternates }) => [
      '<url>',
      `<loc>${xmlText(url)}</loc>`,
      ...(lastModified === undefined ? [] : [`<lastmod>${xmlText(lastModified)}</lastmod>`]),
      ...Object.entries(alternates).map(
        ([language, address]) =>
          `<xhtml:link rel="alternate" hreflang="${xmlText(language)}" href="${xmlText(address)}"/>`,
      ),
      '</url>',
    ]),
    '</urlset>',
    '',
  ].join('\n');
}
