import { NextRequest } from 'next/server.js';
import { describe, expect, it, vi } from 'vitest';

import {
  aiCatalogRoute,
  ardRoute,
  blogFeedRoute,
  blogJsonFeedRoute,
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

  it('ardRoute and aiCatalogRoute serve the agent catalog, prerendered, as the media type both conventions ask for @allure.label.tag:navigation', async () => {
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
    expect(ard.headers.get('content-type')).toBe('application/ai-catalog+json; charset=utf-8');
    expect(await ard.json()).toEqual({ specVersion: '0.9', host: { displayName: 'Example' }, entries: [] });

    expect(ai.status).toBe(200);
    expect(ai.headers.get('content-type')).toBe(CONTENT_TYPES.aiCatalog);
    expect(await ai.json()).toEqual({ specVersion: '0.9', host: { displayName: 'Example' }, entries: [] });
  });

  describe('a feed answers the query string of its listing', () => {
    const post = (
      slug: string,
      title: string,
      date: string,
      terms: { readonly labels: readonly string[]; readonly authors: readonly string[]; readonly series?: string[] },
      reserved = false,
    ) => ({
      url: `/fr/blog/${slug}`,
      locale: 'fr' as const,
      alternates: {},
      segments: {},
      terms,
      reserved,
      load: () => Promise.resolve({ data: { title, description: '«\u00a0Guide\u00a0»', date } }),
    });

    const index = [
      post('one', 'Un\u00a0!', '2026-12-04', { labels: ['corse'], authors: ['ada'] }),
      post('two', 'Deux', '2026-12-03', { labels: ['news'], authors: ['ada'], series: ['tour'] }),
      post('three', 'Trois', '2026-12-02', { labels: ['news', 'corse'], authors: ['bob'] }),
      post('hidden', 'Réservé', '2026-12-01', { labels: ['secret'], authors: ['bob'] }, true),
    ];

    const builds: string[] = [];

    const options = {
      locales: ['fr'] as const,
      index,
      urls: [
        { kind: 'folder' as const, collection: 'blog', locale: 'fr', key: '', url: '/fr/blog', alternates: {} },
        {
          kind: 'term' as const,
          collection: 'series',
          locale: 'fr',
          key: 'tour',
          url: '/fr/series/tour',
          alternates: {},
        },
      ],
      fields: { title: 'title', description: 'description', publishedTime: 'date' },
      // The tags' field renamed: the query keeps the listing's name.
      termFields: { tags: 'labels' },
      site: { origin: 'https://example.dev', name: 'Example', defaultLocale: 'fr' },
      urlOf: (locale: 'fr', segments: readonly string[] = []): string => ['', locale, ...segments].join('/'),
      forLocale: (locale: 'fr') => {
        builds.push(locale);

        return {
          title: 'Blog',
          description: 'Articles',
          tag: (key: string) => key.toUpperCase(),
          series: (key: string) => `Série ${key}`,
          authors: (keys: readonly string[]) => keys.map((key) => `@${key}`),
        };
      },
    };

    const rss = blogFeedRoute(options);
    const json = blogJsonFeedRoute(options);
    const context = { params: Promise.resolve({ locale: 'fr' }) };

    const get = (route: typeof rss, address: string) =>
      route.GET(new Request(`https://example.dev${address}`), context);

    it.each([
      ['', ['Un\u00a0!', 'Deux', 'Trois'], 'Blog', ''],
      ['?tags=corse', ['Un\u00a0!', 'Trois'], 'Blog (CORSE)', '?tags=corse'],
      // The listing has no series filter: its feed leads to the series' page, or to what the listing does filter.
      ['?series=tour', ['Deux'], 'Blog (Série tour)', '?series=tour', '/fr/series/tour'],
      ['?series=tour&tags=news', ['Deux'], 'Blog (Série tour, NEWS)', '?series=tour&tags=news', '/fr/blog?tags=news'],
      // Any of a facet's terms, every facet, in one canonical order whatever the reader wrote.
      [
        '?tags=news&authors=ada&tags=corse',
        ['Un\u00a0!', 'Deux'],
        'Blog (@ada, CORSE, NEWS)',
        '?authors=ada&tags=corse&tags=news',
      ],
      ['?utm_source=mail&tags=news&page=9', ['Deux', 'Trois'], 'Blog (NEWS)', '?tags=news'],
    ])('%s @allure.label.tag:navigation', async (search, titles, title, canonical, home = `/fr/blog${canonical}`) => {
      const response = await get(json, `/fr/feed.json${search}`);
      const body: unknown = await response.json();

      expect(response.headers.get('content-type')).toBe(CONTENT_TYPES.jsonFeed);
      expect(response.headers.get('cache-control')).toContain('s-maxage');
      expect(body).toMatchObject({
        title,
        home_page_url: `https://example.dev${home}`,
        feed_url: `https://example.dev/fr/feed.json${canonical}`,
        items: titles.map((name) => ({ title: name, summary: '«\u00a0Guide\u00a0»' })),
      });

      // Who already holds this feed downloads nothing, even through a proxy that weakened its validator.
      const etag = response.headers.get('etag') ?? '';

      const revalidated = await json.GET(
        new Request(`https://example.dev/fr/feed.json${search}`, { headers: { 'if-none-match': `"old", W/${etag}` } }),
        context,
      );

      expect(etag).toMatch(/^"[0-9a-f]{32}"$/);
      expect([revalidated.status, await revalidated.text()]).toEqual([304, '']);

      const stale = new Request(`https://example.dev/fr/feed.json${search}`, { headers: { 'if-none-match': '"old"' } });

      expect((await json.GET(stale, context)).status).toBe(200);

      const xml = await (await get(rss, `/fr/feed.xml${search}`)).text();

      expect([...xml.matchAll(/<item><title>([^<]*)</g)].map((match) => match[1])).toEqual(titles);
    });

    // Never the whole blog: who follows a term that is gone would receive every post.
    it.each(['?tags=gone', '?tags=corse&tags=gone', '?tags=', '?tags=secret', '?authors=corse'])(
      '404 to %s, which names a term no listed post carries',
      async (search) => {
        expect((await get(rss, `/fr/feed.xml${search}`)).status).toBe(404);
      },
    );

    it.each([
      [404, 'which only a post marked noindex carries', {}],
      // There the flag says nothing of the post itself: the feed of a collection left out of search engines stays.
      [200, 'when the whole collection is left out of search engines', { indexed: false }],
    ])('%i to a term %s', async (status, _, more) => {
      const unlisted = post('unlisted', 'Discret', '2026-11-30', { labels: ['quiet'], authors: ['cleo'] });

      const quiet = {
        ...options,
        index: [...index, unlisted],
        fields: { ...options.fields, ...more },
        urls: [
          ...options.urls,
          {
            kind: 'entry' as const,
            collection: 'blog',
            locale: 'fr',
            key: 'unlisted',
            url: unlisted.url,
            alternates: {},
            indexed: false,
          },
        ],
      };

      const route = blogFeedRoute(quiet);
      const bound = blogFeedRoute({ ...quiet, term: { field: 'labels', value: 'quiet' } });

      expect((await get(bound, '/fr/feed.xml')).status).toBe(status);
      expect((await get(route, '/fr/feed.xml?authors=cleo')).status).toBe(status);
      expect((await get(route, '/fr/feed.xml?tags=quiet')).status).toBe(status);
    });

    it.each(['?tags=corse', '?series=tour'])('404 to %s once no post has the field at all', async (search) => {
      const bare = index.map((item) => ({ ...item, terms: {} }));

      expect((await get(blogFeedRoute({ ...options, index: bare }), `/fr/feed.xml${search}`)).status).toBe(404);
    });

    it('serves a blog whose own fields are called as the listing names its parameters', async () => {
      const extra = index.map((item) => ({ ...item, terms: { ...item.terms, sort: ['a'], page: ['b'], tags: ['c'] } }));
      const xml = await (await get(blogFeedRoute({ ...options, index: extra }), '/fr/feed.xml?tags=corse')).text();

      expect(xml.match(/<item>/g)).toHaveLength(2);
    });

    it('builds the unfiltered feed once, a failed build apart', async () => {
      let failing = true;

      const route = blogFeedRoute({
        ...options,
        forLocale: (locale) => {
          if (failing) throw new Error('no messages');

          return options.forLocale(locale);
        },
      });

      await expect(get(route, '/fr/feed.xml')).rejects.toThrow('no messages');

      failing = false;
      builds.length = 0;

      const bodies = await Promise.all([1, 2].map(async () => (await get(route, '/fr/feed.xml?utm_source=a')).text()));

      expect(bodies[0]).toContain('<title>Deux</title>');
      expect(bodies[1]).toBe(bodies[0]);
      expect(builds).toHaveLength(1);
    });
  });
});
