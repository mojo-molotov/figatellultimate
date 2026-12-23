// @vitest-environment happy-dom
import { THEME_APPEARANCE } from '@figatellultimate/themes';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation.js', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

import { sectionPage } from '../../pages.js';
import { createNextBlog } from '../blog.js';
import { createNextSite } from '../index.js';
import { createNextBlogRoutes, createNextSectionBatches, createNextSiteCore } from '../routes.js';
import { createNextSections } from '../sections.js';

const site = { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' };
const t = (key: string): string => key;
const compile = <K extends string>(key: K): { readonly key: K; readonly message: string } => ({ key, message: '' });

describe('Next16 kit & codegen contracts', () => {
  it('accepts a minimal siteManifest without navigationOf and defaults navigation to empty', () => {
    const core = createNextSiteCore(
      {
        locales: { list: ['en'] as const, default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [],
          findByUrl: () => Promise.resolve(undefined),
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: () => [],
          urlOf: (_locale, segments = []) => `/${segments.filter((part) => part !== '').join('/')}`,
          metadataFields: { pages: { title: 'title' } },
          pageSegment: 'page',
        },
      },
      {
        site,
        i18n: {
          getTranslations: () => Promise.resolve(t),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(compile),
        },
        toMarkdown: (body) => body,
      },
    );

    expect(core.navigationOf('en')).toEqual([]);
  });

  it('resolves root-mounted blog posts (base: ""), renamed taxonomies, custom orderField, and shared author pagination', async () => {
    const postUrl = '/news/hello';
    const authorUrl = '/authors/ada';
    const seriesUrl = '/series/intro';

    const post = {
      collection: 'blog' as const,
      url: postUrl,
      locale: 'en' as const,
      alternates: { en: postUrl },
      segments: { category: 'news' },
      terms: { topics: ['ts'] as const, writers: ['ada'] as const, trilogy: ['intro'] as const },
      reading: { words: 200, minutes: 3 },
      data: { title: 'Hello Root Blog', date: '2026-01-02', part: 1, mdx: '' },
      body: 'Body text',
      related: [],
      reserved: false,
      indexed: true,
    };

    const reservedPost = {
      ...post,
      url: '/news/manual',
      alternates: { en: '/news/manual' },
      data: { ...post.data, title: 'Reserved Post' },
      reserved: true,
    };

    const reservedPage = {
      collection: 'pages' as const,
      url: '/manual',
      locale: 'en' as const,
      alternates: { en: '/manual' },
      segments: {},
      data: { title: 'Manual Page', mdx: '' },
      body: 'Manual body',
      reserved: true,
      indexed: true,
    };

    const authorPage = {
      url: authorUrl,
      locale: 'en' as const,
      term: 'ada' as const,
      alternates: { en: authorUrl },
      // Simulates a taxonomy shared with `guides` (1 newer guide + 1 older blog post) at perPage: 1.
      entries: [
        { collection: 'guides', item: { url: '/guides/first' } },
        { collection: 'blog', item: { url: postUrl } },
      ],
      facets: ['topics'],
      page: 1,
      pages: 2,
      first: authorUrl,
      perPage: 1,
      index: '/author-listing/ada',
      metadata: {},
    };

    const seriesPage = {
      url: seriesUrl,
      locale: 'en' as const,
      term: 'intro' as const,
      alternates: { en: seriesUrl },
      entries: [{ collection: 'blog', item: { url: postUrl } }],
      page: 1,
      pages: 1,
      first: seriesUrl,
    };

    const urlOf = (_locale: 'en', segments: readonly string[] = []): string => {
      const parts = segments.flatMap((part) => part.split('/')).filter((part) => part !== '');

      return `/${parts.join('/')}`;
    };

    const findByUrl = (url: string) =>
      Promise.resolve(
        url === postUrl ? { kind: 'entry' as const, collection: 'blog' as const, entry: post } : undefined,
      );

    const core = createNextSiteCore(
      {
        locales: { list: ['en'] as const, default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [
            {
              kind: 'entry',
              collection: 'blog',
              key: 'news/hello',
              locale: 'en',
              url: postUrl,
              alternates: { en: postUrl },
              indexed: true,
            },
            // The only post `editors` wrote, which its frontmatter keeps out of search engines and feeds.
            {
              kind: 'entry',
              collection: 'blog',
              key: 'news/unlisted',
              locale: 'en',
              url: '/news/unlisted',
              alternates: { en: '/news/unlisted' },
              indexed: false,
            },
            {
              kind: 'term',
              collection: 'authors',
              key: 'ada',
              locale: 'en',
              url: authorUrl,
              alternates: { en: authorUrl },
              indexed: true,
            },
          ],
          findByUrl,
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: (base) => (base === '' ? [{ locale: 'en', url: ['news', 'hello'] }] : []),
          segmentsOf: (url) => url.split('/').filter((part) => part !== ''),
          urlOf,
          metadataFields: {
            blog: { title: 'title', publishedTime: 'date', tags: 'topics' },
            pages: { title: 'title' },
          },
          pageSegment: 'page',
        },
      },
      {
        site,
        i18n: {
          getTranslations: () => Promise.resolve(t),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(compile),
        },
        toMarkdown: (body) => body,
      },
    );

    const siteKit = createNextSite(core, {
      appearance: { ...THEME_APPEARANCE, stylesheetBase: '/themes/' },
      mdx: { render: () => <p>Rendered</p> },
      search: { collections: () => ({ pages: 'Pages', blog: 'Blog' }) },
      head: { feedSegment: 'feed.xml', feedCollection: 'blog' },
    });

    const blogRoutes = createNextBlogRoutes(core, {
      collection: 'blog',
      base: '',
      index: [
        {
          url: postUrl,
          locale: 'en',
          alternates: { en: postUrl },
          segments: { category: 'news' },
          terms: post.terms,
          load: () => Promise.resolve({ data: post.data }),
        },
        {
          url: '/news/unlisted',
          locale: 'en',
          alternates: { en: '/news/unlisted' },
          segments: { category: 'news' },
          terms: { writers: ['editors'] },
          load: () => Promise.resolve({ data: { title: 'Unlisted', date: '2026-12-01', noindex: true } }),
        },
      ],
      findByUrl: (url) => Promise.resolve(url === postUrl ? post : undefined),
      findFolderByUrl: () => undefined,
      listingIndexes: () => [],
      folderBatches: () => [],
      taxonomies: {
        tags: { terms: ['ts'] as const, field: 'topics' },
        authors: {
          base: 'authors',
          field: 'writers',
          terms: ['ada', 'editors'] as const,
          data: { ada: { avatar: '/ada.png' }, editors: { avatar: '/editors.png' } },
          findByUrl: (url) =>
            url === authorUrl
              ? authorPage
              : url === '/authors/editors'
                ? { ...authorPage, url, term: 'editors' as const }
                : undefined,
          termUrl: () => authorUrl,
          listingIndexes: () => [authorPage],
        },
        series: {
          base: 'series',
          field: 'trilogy',
          orderField: 'part',
          terms: ['intro'] as const,
          findByUrl: (url) => (url === seriesUrl ? seriesPage : undefined),
          termUrl: () => seriesUrl,
        },
      },
    });

    const blog = createNextBlog(siteKit, blogRoutes);

    // 1. Root blog post (base: '') resolves metadata and renders without 404.
    const postMeta = await blog.blogRoute.generateMetadata({
      params: Promise.resolve({ locale: 'en', url: ['news', 'hello'] }),
    });

    expect(postMeta.title).toBe('Hello Root Blog · Demo');

    // 2. RSS includes renamed `topics` tag, `trilogy` series and `writers` author.
    const rssResponse = await blogRoutes.feedRoute.GET(new Request('https://example.com/feed.xml'), {
      params: Promise.resolve({ locale: 'en' }),
    });

    const rss = await rssResponse.text();

    expect(rss).toContain('taxonomies.tags.ts.label');
    expect(rss).toContain('taxonomies.series.intro.title');
    expect(rss).toContain('taxonomies.authors.ada.name');

    // 3. Series ordering reads custom `orderField: 'part'`.
    const resolvedSeries = await blogRoutes.seriesOfPost(post);

    expect(resolvedSeries?.navigation.parts).toEqual([
      { url: postUrl, title: 'Hello Root Blog', order: 1, current: true },
    ]);

    // 4. Author listing JSON & batch filter non-blog entries before counting/slicing.
    const indexResponse = await blogRoutes.authorListingRoute.GET(
      new Request('https://example.com/author-listing/ada'),
      { params: Promise.resolve({ locale: 'en', term: ['ada'] }) },
    );

    const indexJson: unknown = await indexResponse.json();

    expect(indexJson).toMatchObject({
      items: [expect.objectContaining({ url: postUrl, tags: ['ts'], authors: ['ada'] })],
    });

    // 5. Author page 1 renders the lone blog post (not empty) with facets mapped from `topics` -> `tags`.
    const authorPageResult = await blog.authorsRoute.Page({
      params: Promise.resolve({ locale: 'en', url: ['ada'] }),
    });

    expect(authorPageResult).toBeTruthy();

    const siteFeed = { url: 'https://example.com/feed.xml', title: 'Demo' };

    // What a page may not know of its post narrows nothing.
    expect(siteKit.feedUrlOf('en', { authors: undefined, tags: ['ts'] })).toBe('/feed.xml?tags=ts');

    // An author's and a series' page announce the site's feed narrowed to them, which the route serves under these
    // names, whatever the frontmatter calls its fields (`writers`, `trilogy`).
    for (const [route, term, query, title] of [
      [blog.authorsRoute, 'ada', '?authors=ada', 'taxonomies.authors.ada.name'],
      [blog.seriesRoute, 'intro', '?series=intro', 'taxonomies.series.intro.title'],
    ] as const) {
      const metadata = await route.generateMetadata({ params: Promise.resolve({ locale: 'en', url: [term] }) });
      const url = `https://example.com/feed.xml${query}`;

      // Theirs first: a feed reader given the page's address follows the first it finds.
      expect(metadata.alternates?.types).toEqual({ 'application/rss+xml': [{ url, title }, siteFeed] });

      const feed = await blogRoutes.feedRoute.GET(new Request(url), { params: Promise.resolve({ locale: 'en' }) });

      expect(await feed.text()).toContain('<title>Hello Root Blog</title>');
    }

    // A page can list a post that carries its term in another field than the one the feed filters on (a reviewer of
    // the same taxonomy, not in `writers`), or only posts no feed gives: it has no feed of its own, whose address
    // would answer 404.
    const unknown = await blogRoutes.feedRoute.GET(new Request('https://example.com/feed.xml?authors=editors'), {
      params: Promise.resolve({ locale: 'en' }),
    });

    expect(unknown.status).toBe(404);

    const editors = await blog.authorsRoute.generateMetadata({
      params: Promise.resolve({ locale: 'en', url: ['editors'] }),
    });

    expect(editors.title).toBeDefined();
    expect(editors.alternates?.types).toEqual({ 'application/rss+xml': [siteFeed] });
    expect(postMeta.alternates?.types).toEqual({ 'application/rss+xml': [siteFeed] });

    // 6. Reserved entries work in siteKit.own, blog.own, and sections.own even when urls.findByUrl returns undefined.
    const ownSite = siteKit.own(() => Promise.resolve(reservedPage));

    expect((await ownSite.generateMetadata({ params: Promise.resolve({ locale: 'en' }) })).title).toBe(
      'Manual Page · Demo',
    );

    // An entry of a collection the site does not know is looked up by its URL, and found nowhere.
    const foreign = siteKit.own(() => Promise.resolve({ ...reservedPage, collection: 'recipes' }));

    await expect(foreign.generateMetadata({ params: Promise.resolve({ locale: 'en' }) })).rejects.toThrow(
      'NEXT_NOT_FOUND',
    );

    const ownBlog = blog.own(() => Promise.resolve(reservedPost));

    expect((await ownBlog.generateMetadata({ params: Promise.resolve({ locale: 'en' }) })).title).toBe(
      'Reserved Post · Demo',
    );

    const sectionBatches = createNextSectionBatches(
      core,
      { collection: 'pages', findByUrl: () => Promise.resolve(undefined) },
      { batchSize: 2 },
    );

    const sections = createNextSections(siteKit, sectionBatches, { base: '' });
    const ownSection = sections.own(() => Promise.resolve(reservedPage));

    expect((await ownSection.generateMetadata({ params: Promise.resolve({ locale: 'en' }) })).title).toBe(
      'Manual Page · Demo',
    );
  });

  it('generates and resolves page 2 of a root-mounted paginated section', async () => {
    const rootEntry = {
      kind: 'entry' as const,
      collection: 'pages' as const,
      entry: {
        locale: 'en' as const,
        url: '/',
        alternates: { en: '/' },
        data: { title: 'Root Section', mdx: '' },
        body: '',
      },
    };

    const nav = [
      {
        kind: 'section' as const,
        label: 'Root',
        url: '/',
        children: [
          { kind: 'entry' as const, key: 'a', title: 'A', url: '/a' },
          { kind: 'entry' as const, key: 'b', title: 'B', url: '/b' },
          { kind: 'entry' as const, key: 'c', title: 'C', url: '/c' },
        ],
      },
    ];

    const route = sectionPage({
      base: '',
      locales: ['en'] as const,
      routeParamsOf: () => [{ locale: 'en', url: [] }],
      pageAt: async (params) => {
        const { url = [] } = await params;

        return url.length === 0 ? rootEntry : undefined;
      },
      matchEntry: (found) => found,
      navigationOf: () => nav,
      segmentsOf: (url) => url.split('/').filter((part) => part !== ''),
      metadataFields: { pages: { title: 'title' } },
      pageSegment: 'page',
      batchSize: 2,
      site,
      entryMetadata: (found) => Promise.resolve({ title: found.entry.data.title }),
      render: ({ sectionPage: page, pageUrl }) => `${pageUrl}#${String(page)}`,
    });

    expect(route.generateStaticParams()).toContainEqual({ locale: 'en', url: ['page', '2'] });
    expect(await route.Page({ params: Promise.resolve({ locale: 'en', url: ['page', '2'] }) })).toBe('/page/2#2');
  });
});
