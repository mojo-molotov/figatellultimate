import { describe, expect, it } from 'vitest';

import { SITEMAP_MAX_URLS, sitemapChunksOf, sitemapIndexXmlOf, sitemapOf, sitemapXmlOf } from '../index.js';
import type { Site, SitemapEntry } from '../types.js';

const site: Site = { origin: 'https://example.com', name: 'figatellultimate', defaultLocale: 'fr' };

describe('sitemapXmlOf', () => {
  it('writes each address, then its date, then its translations: the order of the official schema @allure.label.severity:critical @allure.label.tag:seo', () => {
    const alternates = { fr: '/guide', en: '/en/guide' };

    const xml = sitemapXmlOf(
      sitemapOf(
        [
          { url: '/guide', locale: 'fr', alternates, modified: '2026-11-12' },
          { url: '/en/guide', locale: 'en', alternates },
        ],
        site,
      ),
    );

    expect(xml).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url>
<loc>https://example.com/en/guide</loc>
<xhtml:link rel="alternate" hreflang="fr" href="https://example.com/guide"/>
<xhtml:link rel="alternate" hreflang="en" href="https://example.com/en/guide"/>
<xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/guide"/>
</url>
<url>
<loc>https://example.com/guide</loc>
<lastmod>2026-11-12</lastmod>
<xhtml:link rel="alternate" hreflang="fr" href="https://example.com/guide"/>
<xhtml:link rel="alternate" hreflang="en" href="https://example.com/en/guide"/>
<xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/guide"/>
</url>
</urlset>
`);
  });

  it('escapes the addresses, whose query may hold an ampersand @allure.label.tag:security', () => {
    const address = 'https://example.com/search?a=1&b="2"';
    const xml = sitemapXmlOf([{ url: address, alternates: { fr: address } }]);

    expect(xml).not.toContain(address);
    expect(xml).toContain('<loc>https://example.com/search?a=1&amp;b=&quot;2&quot;</loc>');
    expect(xml).toContain('href="https://example.com/search?a=1&amp;b=&quot;2&quot;"');
  });
});

describe('sitemapChunksOf', () => {
  const makeEntry = (index: number): SitemapEntry => ({
    url: `https://example.com/posts/${String(index)}`,
    lastModified: '2026-12-20',
    alternates: {
      fr: `https://example.com/posts/${String(index)}`,
      en: `https://example.com/en/posts/${String(index)}`,
    },
  });

  it('returns an empty frozen array when there are no entries', () => {
    const chunks = sitemapChunksOf([]);

    expect(chunks).toEqual([]);
    expect(Object.isFrozen(chunks)).toBe(true);
  });

  it('splits at the 50,000 URL protocol boundary without dropping alternates @allure.label.tag:seo', () => {
    expect(SITEMAP_MAX_URLS).toBe(50_000);

    const exact = Array.from({ length: SITEMAP_MAX_URLS }, (_, i) => makeEntry(i));

    expect(sitemapChunksOf(exact)).toHaveLength(1);

    const over = [...exact, makeEntry(SITEMAP_MAX_URLS)];
    const chunks = sitemapChunksOf(over);

    expect(chunks).toHaveLength(2);
    expect(chunks[0]).toHaveLength(SITEMAP_MAX_URLS);
    expect(chunks[1]).toHaveLength(1);
    expect(chunks[1]?.[0]?.alternates).toEqual(over[SITEMAP_MAX_URLS]?.alternates);
    expect(Object.isFrozen(chunks)).toBe(true);
    expect(Object.isFrozen(chunks[0])).toBe(true);
  });

  it('takes files of one URL, and rejects non-positive or non-integer maxUrls values', () => {
    expect(sitemapChunksOf([makeEntry(1), makeEntry(2)], 1).map((chunk) => chunk.length)).toEqual([1, 1]);
    expect(() => sitemapChunksOf([], 0)).toThrow(RangeError);
    expect(() => sitemapChunksOf([], -5)).toThrow(RangeError);
    expect(() => sitemapChunksOf([], 1.5)).toThrow(RangeError);
  });
});

describe('sitemapIndexXmlOf', () => {
  it('writes a valid sitemapindex XML document with escaped URLs and optional lastmod @allure.label.tag:seo', () => {
    const xml = sitemapIndexXmlOf([
      { url: 'https://example.com/sitemap-0.xml?part=0&v="1"', lastModified: '2026-12-20' },
      { url: 'https://example.com/sitemap-1.xml' },
    ]);

    expect(xml).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<sitemap>
<loc>https://example.com/sitemap-0.xml?part=0&amp;v=&quot;1&quot;</loc>
<lastmod>2026-12-20</lastmod>
</sitemap>
<sitemap>
<loc>https://example.com/sitemap-1.xml</loc>
</sitemap>
</sitemapindex>
`);
  });
});
