import { describe, expect, it } from 'vitest';

import { sitemapOf, sitemapXmlOf } from '../index.js';
import type { Site } from '../types.js';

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
