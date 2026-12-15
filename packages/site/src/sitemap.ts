/**
 * The sitemap's XML, from the entries `sitemapOf` selects.
 *
 *     sitemapOf (the pages search engines may index) ──> sitemapXmlOf ──> app/sitemap.xml/route.ts
 *
 * Key design decisions:
 *     - Written here, like the feed, rather than by the framework: Next writes a page's date after its translations,
 *       when the schema of sitemaps.org wants it before. Google reads both, a strict validator refuses the file.
 *     - The date and the translations only: search engines ignore `priority` and `changefreq`, or read them as a hint.
 *
 * Invariants, checked by `sitemap.test.ts`:
 *     - An address, its date, then its translations, each text escaped.
 *
 * Limitations:
 *     - One file: past 50,000 addresses, the protocol asks for several and an index.
 */
import { xmlText } from './shared.js';
import type { SitemapEntry } from './types.js';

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
