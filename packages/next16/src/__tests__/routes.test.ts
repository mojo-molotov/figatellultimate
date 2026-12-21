import { NextRequest } from 'next/server.js';
import { describe, expect, it, vi } from 'vitest';

import {
  aiCatalogRoute,
  ardRoute,
  blogFeedRoute,
  blogTermFeedRoute,
  blogTermJsonFeedRoute,
  CONTENT_TYPES,
  createMarkdownProxy,
  createPageResolver,
  llmsFullRoute,
  llmsMarkdownRoute,
  llmsTxtRoute,
  localeTextRoute,
  oembedUrlOf,
  sitemapRoute,
} from '../routes.js';

describe('localeTextRoute', () => {
  it('generates params per locale, returns 200 with content-type for valid locales, and 404 otherwise @allure.label.tag:navigation', async () => {
    const build = vi.fn((locale: 'fr' | 'en') => (locale === 'fr' ? '# FR\n' : undefined));
    const route = localeTextRoute({ locales: ['fr', 'en'] as const, contentType: CONTENT_TYPES.text, build });

    expect(route.generateStaticParams()).toEqual([{ locale: 'fr' }, { locale: 'en' }]);

    const ok = await route.GET(new Request('https://example.dev/fr/llms.txt'), {
      params: Promise.resolve({ locale: 'fr' }),
    });

    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(await ok.text()).toBe('# FR\n');

    const missing = await route.GET(new Request('https://example.dev/en/llms.txt'), {
      params: Promise.resolve({ locale: 'en' }),
    });

    expect(missing.status).toBe(404);

    const unknown = await route.GET(new Request('https://example.dev/de/llms.txt'), {
      params: Promise.resolve({ locale: 'de' }),
    });

    expect(unknown.status).toBe(404);
    expect(build).toHaveBeenCalledTimes(2);
  });
});

describe('llmsMarkdownRoute', () => {
  it('generates params for llms-exposed URLs and serves Markdown or 404 @allure.label.severity:critical @allure.label.tag:navigation', async () => {
    const urls = [
      { url: '/docs/cli', locale: 'fr', collection: 'pages', key: 'docs/cli', alternates: {}, llms: true },
      { url: '/about', locale: 'fr', collection: 'pages', key: 'about', alternates: {}, llms: false },
      {
        url: '/docs/copy',
        locale: 'fr',
        collection: 'pages',
        key: 'docs/copy',
        alternates: {},
        llms: true,
        canonical: 'https://other.example.org/original',
      },
      { url: '/en/docs/cli', locale: 'en', collection: 'pages', key: 'docs/cli', alternates: {}, llms: true },
    ];

    const route = llmsMarkdownRoute({
      site: { origin: 'https://example.dev', defaultLocale: 'fr' },
      locales: ['fr', 'en'] as const,
      urls,
      segmentsOf: (url, locale) => url.split('/').filter((part) => part !== '' && part !== locale),
      urlOf: (locale, segments) => (locale === 'fr' ? `/${segments.join('/')}` : `/${locale}/${segments.join('/')}`),
      read: (url) => (url === '/docs/cli' || url === '/docs/copy' ? '# CLI\n' : undefined),
    });

    expect(route.generateStaticParams()).toEqual([
      { locale: 'fr', url: ['docs', 'cli'] },
      { locale: 'fr', url: ['docs', 'copy'] },
      { locale: 'en', url: ['docs', 'cli'] },
    ]);

    const ok = await route.GET(new Request('https://example.dev/fr/llms/docs/cli'), {
      params: Promise.resolve({ locale: 'fr', url: ['docs', 'cli'] }),
    });

    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
    // The Markdown says which page it doubles, or the page that one gives as its original.
    expect(ok.headers.get('link')).toBe('<https://example.dev/docs/cli>; rel="canonical"');
    expect(await ok.text()).toBe('# CLI\n');

    const copy = await route.GET(new Request('https://example.dev/fr/llms/docs/copy'), {
      params: Promise.resolve({ locale: 'fr', url: ['docs', 'copy'] }),
    });

    expect(copy.headers.get('link')).toBe('<https://other.example.org/original>; rel="canonical"');

    const unknownLocale = await route.GET(new Request('https://example.dev/de/llms/docs/cli'), {
      params: Promise.resolve({ locale: 'de', url: ['docs', 'cli'] }),
    });

    expect(unknownLocale.status).toBe(404);
  });
});

describe('createMarkdownProxy', () => {
  it('rewrites .md requests to the locale-prefixed Markdown route and delegates everything else @allure.label.tag:navigation', async () => {
    const fallback = vi.fn(() => new Response('fallback'));
    const proxy = createMarkdownProxy({ locales: ['fr', 'en'], defaultLocale: 'fr', fallback });

    const html = await proxy(new NextRequest('https://example.dev/docs/cli'));

    expect(fallback).toHaveBeenCalledTimes(1);
    expect(await html.text()).toBe('fallback');

    const md = await proxy(new NextRequest('https://example.dev/docs/cli.md'));

    expect(md.headers.get('x-middleware-rewrite')).toBe('https://example.dev/fr/llms/docs/cli');

    const enMd = await proxy(new NextRequest('https://example.dev/en/index.md'));

    expect(enMd.headers.get('x-middleware-rewrite')).toBe('https://example.dev/en/llms');
  });
});

describe('createPageResolver', () => {
  it('validates the locale, prepends base segments, and looks up the built URL @allure.label.severity:critical @allure.label.tag:navigation', async () => {
    const findByUrl = vi.fn((url: string) => (url === '/blog/post' ? { id: 1 } : undefined));

    const pageAt = createPageResolver<'fr' | 'en', { readonly id: number }>({
      locales: ['fr', 'en'] as const,
      urlOf: (locale, segments) => (locale === 'fr' ? `/${segments.join('/')}` : `/${locale}/${segments.join('/')}`),
      findByUrl,
    });

    expect(await pageAt(Promise.resolve({ locale: 'fr', url: ['post'] }), 'blog')).toEqual({ id: 1 });
    expect(await pageAt(Promise.resolve({ locale: 'de', url: ['post'] }), 'blog')).toBeUndefined();
    expect(findByUrl).toHaveBeenCalledTimes(1);
  });
});

describe('llmsTxtRoute, llmsFullRoute, blogFeedRoute and oembedUrlOf', () => {
  const site = { origin: 'https://example.dev', name: 'Example', defaultLocale: 'fr' };

  const urlOf = (locale: 'fr' | 'en', segments: readonly string[] = []): string =>
    locale === 'fr' ? `/${segments.join('/')}` : `/${locale}${segments.length > 0 ? `/${segments.join('/')}` : ''}`;

  const segmentsOf = (url: string, locale: 'fr' | 'en'): string[] =>
    url.split('/').filter((part) => part !== '' && part !== locale);

  it('serves llms.txt and llms-full.txt per locale @allure.label.tag:navigation', async () => {
    const pages = [{ url: '/docs/cli', title: 'CLI', description: 'Commands', markdown: '# CLI\n' }];

    const txt = llmsTxtRoute({
      locales: ['fr', 'en'] as const,
      pagesOf: () => pages,
      site,
      forLocale: () => ({ summary: 'Docs', sectionTitle: 'Documentation' }),
    });

    const full = llmsFullRoute({
      locales: ['fr', 'en'] as const,
      pagesOf: () => pages,
      site,
      forLocale: () => ({ summary: 'Docs' }),
    });

    const txtRes = await txt.GET(new Request('https://example.dev/fr/llms.txt'), {
      params: Promise.resolve({ locale: 'fr' }),
    });

    expect(txtRes.status).toBe(200);
    expect(await txtRes.text()).toContain('https://example.dev/docs/cli.md');

    const fullRes = await full.GET(new Request('https://example.dev/fr/llms-full.txt'), {
      params: Promise.resolve({ locale: 'fr' }),
    });

    expect(fullRes.status).toBe(200);
    expect(await fullRes.text()).toContain('# CLI');
  });

  it('serves localized RSS feeds via blogFeedRoute and formats oembed URLs @allure.label.tag:navigation', async () => {
    const feed = blogFeedRoute({
      locales: ['fr', 'en'] as const,
      index: [
        {
          url: '/blog/news/hello',
          locale: 'fr' as const,
          alternates: { fr: '/blog/news/hello' },
          segments: { category: 'news' },
          terms: { tags: ['release'] as const, authors: ['ada'] as const, series: [] as const },
          load: () => Promise.resolve({ data: { title: 'Bonjour', description: 'Desc', date: '2026-01-02' } }),
        },
      ],
      urls: [{ kind: 'folder', collection: 'blog', locale: 'fr', key: '', url: '/blog', alternates: {} }],
      fields: { title: 'title', description: 'description', publishedTime: 'date' },
      site,
      urlOf,
      forLocale: () => ({
        title: 'Le blog',
        description: 'Articles',
        tag: (key) => key.toUpperCase(),
        authors: (keys) => keys.map((key) => key),
      }),
    });

    const res = await feed.GET(new Request('https://example.dev/fr/feed.xml'), {
      params: Promise.resolve({ locale: 'fr' }),
    });

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe(CONTENT_TYPES.rss);
    expect(await res.text()).toContain('<title>Bonjour</title>');
    expect(oembedUrlOf(site, urlOf, segmentsOf, { url: '/blog/news/hello', locale: 'fr' })).toBe(
      'https://example.dev/oembed/blog/news/hello',
    );
  });

  it('sitemapRoute serves the indexed pages as XML, prerendered @allure.label.severity:critical @allure.label.tag:navigation', async () => {
    const route = sitemapRoute({
      site: { origin: 'https://example.com', name: 'Example', defaultLocale: 'fr' },
      urls: [
        { url: '/guide', locale: 'fr', alternates: { fr: '/guide' }, modified: '2026-11-12' },
        { url: '/hidden', locale: 'fr', alternates: { fr: '/hidden' }, indexed: false },
      ],
    });

    const response = route.GET();
    const xml = await response.text();

    expect(route.generateStaticParams()).toEqual([{}]);
    expect(response.headers.get('content-type')).toBe('application/xml; charset=utf-8');
    expect(xml).toContain('<loc>https://example.com/guide</loc>\n<lastmod>2026-11-12</lastmod>');
    expect(xml).not.toContain('/hidden');
  });

  it('ardRoute and aiCatalogRoute serve the agent catalog, prerendered, with their respective content types @allure.label.tag:navigation', async () => {
    const catalog = () => ({
      specVersion: '0.9' as const,
      host: { displayName: 'Example' },
      entries: [],
    });

    const ard = ardRoute(catalog).GET();
    const ai = aiCatalogRoute(catalog).GET();

    // One empty set of parameters: beside `GET`, what has Next prerender a route without any, in both of its modes.
    expect(ardRoute(catalog).generateStaticParams()).toEqual([{}]);
    expect(aiCatalogRoute(catalog).generateStaticParams()).toEqual([{}]);

    expect(ard.status).toBe(200);
    expect(ard.headers.get('content-type')).toContain('application/json');
    expect(await ard.json()).toEqual({ specVersion: '0.9', host: { displayName: 'Example' }, entries: [] });

    expect(ai.status).toBe(200);
    expect(ai.headers.get('content-type')).toBe(CONTENT_TYPES.aiCatalog);
    expect(await ai.json()).toEqual({ specVersion: '0.9', host: { displayName: 'Example' }, entries: [] });
  });

  it('blogTermFeedRoute and blogTermJsonFeedRoute scope feeds per term, preserve French typography, and 404 unknown terms', async () => {
    const site = { origin: 'https://example.dev', name: 'Example', defaultLocale: 'fr' };

    const urlOf = (locale: 'fr', segments: readonly string[] = []): string =>
      segments.length === 0 ? `/${locale}` : `/${locale}/${segments.join('/')}`;

    const index = [
      {
        url: '/fr/blog/corse',
        locale: 'fr' as const,
        alternates: { fr: '/fr/blog/corse' },
        segments: {},
        terms: { tags: ['corse'] },
        load: () =>
          Promise.resolve({
            data: {
              title: 'Bonjour\u00a0!',
              description: '«\u00a0Guide\u00a0» de Corse.',
              date: '2026-12-01',
            },
          }),
      },
      {
        url: '/fr/blog/other',
        locale: 'fr' as const,
        alternates: { fr: '/fr/blog/other' },
        segments: {},
        terms: { tags: ['news'] },
        load: () =>
          Promise.resolve({
            data: { title: 'Autre', description: 'Autre article.', date: '2026-12-02' },
          }),
      },
    ];

    const shared = {
      locales: ['fr'] as const,
      index,
      urls: [],
      fields: { title: 'title', description: 'description', publishedTime: 'date' },
      site,
      urlOf,
      field: 'tags',
      feedPrefix: ['feeds', 'tags'],
      forTerm: (_locale: 'fr', term: string) => ({
        title: `Tag ${term}`,
        description: `Articles pour ${term}`,
      }),
    };

    const rss = blogTermFeedRoute(shared);
    const json = blogTermJsonFeedRoute(shared);

    expect(rss.generateStaticParams()).toEqual([
      { locale: 'fr', term: 'corse' },
      { locale: 'fr', term: 'news' },
    ]);

    const rssRes = await rss.GET(new Request('https://example.dev/fr/feeds/tags/corse/feed.xml'), {
      params: Promise.resolve({ locale: 'fr', term: 'corse' }),
    });

    const xml = await rssRes.text();

    expect(rssRes.status).toBe(200);
    expect(rssRes.headers.get('content-type')).toBe(CONTENT_TYPES.rss);
    expect(xml).toContain('Bonjour\u00a0!');
    expect(xml).not.toContain('<title>Autre</title>');

    const jsonRes = await json.GET(new Request('https://example.dev/fr/feeds/tags/corse/feed.json'), {
      params: Promise.resolve({ locale: 'fr', term: 'corse' }),
    });

    const feedBody: unknown = await jsonRes.json();

    expect(jsonRes.status).toBe(200);
    expect(jsonRes.headers.get('content-type')).toBe(CONTENT_TYPES.jsonFeed);
    expect(feedBody).toMatchObject({
      version: 'https://jsonfeed.org/version/1.1',
      feed_url: 'https://example.dev/fr/feeds/tags/corse/feed.json',
      items: [expect.objectContaining({ title: 'Bonjour\u00a0!', summary: '«\u00a0Guide\u00a0» de Corse.' })],
    });

    const missingTerm = await json.GET(new Request('https://example.dev/fr/feeds/tags/unknown/feed.json'), {
      params: Promise.resolve({ locale: 'fr', term: 'unknown' }),
    });

    expect(missingTerm.status).toBe(404);
  });
});
