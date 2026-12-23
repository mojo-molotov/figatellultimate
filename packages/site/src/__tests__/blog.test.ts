import { CARD_CHUNK } from '@figatellultimate/facets';
import { describe, expect, it } from 'vitest';

import {
  authorPillOf,
  blogArchiveOf,
  blogCardsOf,
  blogEditorialOf,
  blogJsonFeedOf,
  blogRssOf,
  blogSectionsOf,
  blogSeriesBadgeOf,
  blogSeriesOf,
  chunkCountOf,
  defineBlogListing,
  itemsOf,
  listingFacets,
  pagedFolderOf,
  paginatedListingsWithoutIndex,
  pagedListingOf,
  splitBlogIndex,
} from '../blog.js';

describe('paginatedListingsWithoutIndex', () => {
  it('finds every paginated listing without its index, never one unpaginated nor a folder of folders', () => {
    expect(
      paginatedListingsWithoutIndex([
        { url: '/blog', subfolders: [{}], perPage: 4 },
        { url: '/blog/news', subfolders: [], perPage: 6 },
        { url: '/blog/guides', subfolders: [], perPage: 6, index: '/listing/guides' },
        { url: '/blog/all', subfolders: [] },
        { url: '/authors/igor', perPage: 12 },
      ]),
    ).toEqual(['/blog/news', '/authors/igor']);
  });
});

describe('@figatellultimate/site/blog', () => {
  it('suppresses bio and href in authorPillOf on the current author page', () => {
    const author = { key: 'ada', name: 'Ada', avatar: '/ada.jpg', bio: 'Bio', url: '/authors/ada' };

    expect(authorPillOf(author)).toEqual({
      key: 'ada',
      name: 'Ada',
      avatar: '/ada.jpg',
      bio: 'Bio',
      href: '/authors/ada',
    });
    expect(authorPillOf(author, 'ada')).toEqual({ key: 'ada', name: 'Ada', avatar: '/ada.jpg' });
    expect('href' in authorPillOf({ key: 'bob', name: 'Bob' })).toBe(false);
  });

  it('projects cards, ranks and archives from configured MetadataFields rather than hardcoded keys', async () => {
    const fields = { title: 'heading', description: 'summary', image: 'cover', publishedTime: 'publishedAt' };

    const posts = [
      {
        url: '/blog/a',
        data: { heading: 'Alpha', summary: 'First', cover: '/a.jpg', publishedAt: '2026-01-10' },
        reading: { minutes: 3 },
        terms: { authors: ['ada'], tags: ['ts'] },
      },
      {
        url: '/blog/b',
        data: { heading: 'Beta', summary: 'Second', cover: '/b.jpg', publishedAt: '2026-03-05' },
        reading: { minutes: 5 },
        terms: { authors: ['ada'], tags: ['ts'] },
      },
    ] as const;

    const cards = blogCardsOf(posts, {
      locale: 'en',
      fields,
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
      authors: [{ key: 'ada', name: 'Ada', url: '/authors/ada' }],
      tag: (key) => key.toUpperCase(),
      reading: (m) => `${String(m)} min`,
    });

    expect(cards['/blog/a']).toMatchObject({
      href: '/blog/a',
      title: 'Alpha',
      description: 'First',
      image: '/a.jpg',
      date: '2026-01-10',
      reading: '3 min',
    });

    const items = itemsOf(posts, 'en', fields);

    expect(items.map((item) => item.byDate)).toEqual([0, 1]);
    expect(splitBlogIndex(items).base).toBe('/blog/');

    const inIndex = (post: { readonly url: string; readonly data: object }, locale = 'en') => ({
      locale,
      reserved: false,
      url: post.url,
      load: () => Promise.resolve({ data: { ...post.data } }),
    });

    const archive = await blogArchiveOf(
      [
        ...posts.map((post) => inIndex(post)),
        inIndex({ url: '/fr/blog/a', data: { heading: 'Alpha en français', publishedAt: '2026-01-10' } }, 'fr'),
        { ...inIndex({ url: '/blog/r', data: { heading: 'Reserved', publishedAt: '2026-01-10' } }), reserved: true },
      ],
      'en',
      fields,
    );

    expect(archive.map(({ entries }) => entries.map((entry) => entry.title))).toEqual([['Beta', 'Alpha']]);

    // The conventional names, when no field is configured; the address for a post without a title.
    const plain = [{ url: '/blog/c', data: { date: '2026-02-01' }, terms: { authors: ['ada'], tags: ['ts'] } }];
    const plainOptions = { locale: 'en', labels: { tags: '', authors: '', more: '' }, tag: (key: string) => key };

    expect(
      blogCardsOf(plain, { ...plainOptions, authors: [{ key: 'ada', name: 'Ada', url: '/authors/ada' }] })['/blog/c'],
    ).toMatchObject({
      title: '/blog/c',
      date: '2026-02-01',
      tags: [{ key: 'ts', label: 'ts' }],
      authors: [{ key: 'ada' }],
    });
    expect(itemsOf(plain, 'en')[0]).toMatchObject({ tags: ['ts'], authors: ['ada'] });
    expect(blogEditorialOf({ url: '/blog/c', data: {} }, {})).toEqual({
      title: '/blog/c',
      date: '',
      updated: undefined,
    });
    expect(listingFacets(['authors', 'series', 'tags'])).toEqual(['tags', 'authors']);
  });

  it('builds paged listing and folder descriptors and runs defineBlogListing operations', async () => {
    const paged = pagedListingOf(
      { page: 1, pages: 2, perPage: 6, first: '/blog/a', url: '/blog/a', index: '/listing/a', entries: [1, 2, 3] },
      'page',
    );

    expect(paged).toEqual({
      page: 1,
      pages: 2,
      total: 3,
      perPage: 6,
      first: '/blog/a',
      segment: 'page',
      index: '/listing/a',
    });
    expect(() => pagedListingOf({ page: 1, pages: 1, first: '/blog/a', url: '/blog/a', entries: [] }, 'page')).toThrow(
      /no listing index/,
    );

    expect(
      pagedFolderOf(
        { page: 1, pages: 2, perPage: 4, first: '/blog', batches: '/listing', subfolders: ['x', 'y'] },
        'page',
      ),
    ).toEqual({ page: 1, pages: 2, total: 2, perPage: 4, first: '/blog', segment: 'page', batches: '/listing' });

    const post = {
      url: '/blog/x',
      data: { title: 'X', date: '2026-01-01' },
      terms: { authors: [], tags: [] },
    };

    const listing = defineBlogListing(
      (url) => Promise.resolve(url === post.url ? post : undefined),
      () => Promise.resolve({}),
    );

    expect((await listing.batch([{ url: post.url }], 'en')).keys).toEqual(['/blog/x']);

    // A term shared with other collections: its page lists them all, a listing of the blog takes its own.
    const shared = [
      { collection: 'pages', item: { url: '/docs/x' } },
      { collection: 'blog', item: { url: '/blog/y' } },
      { item: { url: '/blog/z' } },
    ];

    const keysFor = async (collection?: string) => {
      const any = (url: string) => Promise.resolve({ ...post, url });
      const of = defineBlogListing(any, () => Promise.resolve({}), undefined, undefined, collection);

      return (await of.batch(shared, 'en')).keys;
    };

    expect(await keysFor('blog')).toEqual(['/blog/y', '/blog/z']);
    expect(await keysFor()).toEqual(['/docs/x', '/blog/y', '/blog/z']);
  });

  it('splits the index of a long listing, each card in the one chunk of its position', async () => {
    const posts = Array.from({ length: 5000 }, (_, position) => ({
      url: `/blog/${String(position)}`,
      data: { title: `Post ${String(position)}`, date: '2026-01-01' },
      terms: { authors: [], tags: [] },
    }));

    const listing = defineBlogListing(
      (url) => Promise.resolve(posts.find((post) => post.url === url)),
      (slice, locale) =>
        Promise.resolve(
          Object.fromEntries(
            slice.map(({ url, data }) => [
              url,
              {
                href: url,
                title: data.title,
                locale,
                tags: [],
                authors: [],
                labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
              },
            ]),
          ),
        ),
    );

    const index = await listing.index(posts, 'en');

    expect(index.strategy).toBe('split');
    expect(index).not.toHaveProperty('cards');
    expect(chunkCountOf(posts.length)).toBe(Math.ceil(posts.length / CARD_CHUNK));
    // A short one carries its cards itself.
    expect((await listing.index(posts.slice(0, 2), 'en')).strategy).toBe('whole');
    expect(chunkCountOf(2)).toBe(0);

    const [first, second] = await Promise.all([listing.chunk(posts, 'en', 0), listing.chunk(posts, 'en', 1)]);

    expect(Object.keys(first.cards)).toEqual(posts.slice(0, CARD_CHUNK).map((post) => post.url));
    expect(Object.keys(second.cards)).toEqual(posts.slice(CARD_CHUNK, 2 * CARD_CHUNK).map((post) => post.url));
  });

  it('loads only the posts a feed can hold when the index carries their dates, with the same result', async () => {
    const loaded: string[] = [];

    const item = (day: number) => {
      const url = `/blog/${String(day).padStart(2, '0')}`;
      const date = day % 10 === 0 ? undefined : `2026-01-${String(day).padStart(2, '0')}`;

      return {
        url,
        locale: 'en',
        alternates: {},
        segments: {},
        terms: {},
        published: date === undefined ? null : Date.parse(date),
        load: () => {
          loaded.push(url);

          // The newest is kept out by its robots, which only its frontmatter says.
          return Promise.resolve({ data: { title: url, date, noindex: day === 29 } });
        },
      };
    };

    const index = Array.from({ length: 30 }, (_, i) => item(((i * 7) % 30) + 1));

    const options = {
      locale: 'en',
      fields: { title: 'title', publishedTime: 'date', noindex: 'noindex' },
      site: { origin: 'https://example.com', name: 'Example', defaultLocale: 'en' },
      channel: { title: 'Blog', description: 'Posts', url: '/blog' },
      limit: 3,
    };

    const feed = await blogJsonFeedOf({ ...options, index });

    expect(feed.items.map(({ title }) => title)).toEqual(['/blog/28', '/blog/27', '/blog/26']);
    expect(loaded).toHaveLength(6);
    // An index without dates (written by hand) is loaded whole.
    expect(await blogJsonFeedOf({ ...options, index: index.map((one) => ({ ...one, published: undefined })) })).toEqual(
      feed,
    );
    expect(loaded).toHaveLength(36);
  });

  it('builds a localized RSS feed from a generated blog index via blogRssOf', async () => {
    const xml = await blogRssOf({
      locale: 'en',
      index: [
        {
          url: '/en/blog/news/launch',
          locale: 'en',
          alternates: { en: '/en/blog/news/launch' },
          reserved: false,
          segments: { category: 'news' },
          terms: { tags: ['release'], authors: ['ada'], series: ['intro'] },
          load: () => Promise.resolve({ data: { title: 'Launch', description: 'Hello', date: '2026-02-01' } }),
        },
        {
          url: '/blog/news/launch',
          locale: 'fr',
          alternates: { fr: '/blog/news/launch' },
          reserved: false,
          segments: { category: 'news' },
          terms: { tags: ['release'], authors: ['ada'], series: [] },
          load: () => Promise.resolve({ data: { title: 'Lancement', description: 'Bonjour', date: '2026-02-01' } }),
        },
      ],
      fields: { title: 'title', description: 'description', publishedTime: 'date' },
      site: { origin: 'https://example.com', name: 'Example', defaultLocale: 'fr' },
      channel: { title: 'Blog', description: 'Posts', url: '/en/blog', feed: '/en/feed.xml' },
      findFolder: (url) => (url === '/en/blog/news' ? { label: 'news.title' } : undefined),
      urlOf: (locale, segments) => `/${locale}/${segments.join('/')}`,
      label: (key) => `label:${key}`,
      tag: (key) => `tag:${key}`,
      series: (key) => `series:${key}`,
      authors: (keys) => keys.map((key) => `author:${key}`),
    });

    expect(xml).toContain('<title>Launch</title>');
    expect(xml).not.toContain('Lancement');
    expect(xml).toContain('<category>tag:release</category>');
    expect(xml).toContain('<category>label:news.title</category>');
    expect(xml).toContain('<category>series:intro</category>');
    expect(xml).toContain('<dc:creator>author:ada</dc:creator>');

    // Each source of categories is enough by itself.
    const post = {
      url: '/blog/news/launch',
      locale: 'en',
      alternates: {},
      reserved: false,
      segments: { category: 'news' },
      terms: { tags: ['release'], authors: [], series: ['intro'] },
      load: () => Promise.resolve({ data: { title: 'Launch', date: '2026-02-01' } }),
    };

    for (const [source, category] of [
      [{ tag: (key: string) => `tag:${key}` }, 'tag:release'],
      [{ series: (key: string) => `series:${key}` }, 'series:intro'],
      [
        {
          findFolder: () => ({ label: 'news.title' }),
          urlOf: (_locale: string, segments: readonly string[]) => segments.join('/'),
          label: (key: string) => `label:${key}`,
        },
        'label:news.title',
      ],
    ] as const) {
      const feed = await blogJsonFeedOf({
        locale: 'en',
        index: [post],
        fields: { title: 'title', publishedTime: 'date' },
        site: { origin: 'https://example.com', name: 'Example', defaultLocale: 'en' },
        channel: { title: 'Blog', description: 'Posts', url: '/blog' },
        ...source,
      });

      expect(feed.items[0]?.tags).toEqual([category]);
    }

    const frenchSummary = 'C’est prêt\u00a0: «\u00a0bravo\u00a0»\u202f!';
    let unloadedCalled = false;

    const scopedJson = await blogJsonFeedOf({
      locale: 'fr',
      index: [
        {
          url: '/blog/news/ada',
          locale: 'fr',
          alternates: { fr: '/blog/news/ada' },
          reserved: false,
          segments: { category: 'news' },
          terms: { tags: ['ts'], authors: ['ada'], series: [] },
          load: () => Promise.resolve({ data: { title: 'Guide TS', description: frenchSummary, date: '2026-03-01' } }),
        },
        {
          url: '/blog/other/grace',
          locale: 'fr',
          alternates: { fr: '/blog/other/grace' },
          reserved: false,
          segments: { category: 'other' },
          terms: { tags: ['css'], authors: ['grace'], series: [] },
          load: () => {
            unloadedCalled = true;

            return Promise.resolve({ data: { title: 'Other', description: 'Skipped', date: '2026-03-02' } });
          },
        },
      ],
      fields: { title: 'title', description: 'description', publishedTime: 'date' },
      site: { origin: 'https://example.com', name: 'Example', defaultLocale: 'fr' },
      channel: { title: 'Ada', description: 'Posts by Ada', url: '/authors/ada', feed: '/authors/ada/feed.json' },
      term: { field: 'authors', value: 'ada' },
      filter: (entry) => entry.segments['category'] === 'news',
    });

    expect(unloadedCalled).toBe(false);
    expect(scopedJson.items).toHaveLength(1);
    expect(scopedJson.items[0]?.title).toBe('Guide TS');
    expect(scopedJson.items[0]?.summary).toBe(frenchSummary);

    const jsonFeed = await blogJsonFeedOf({
      locale: 'en',
      index: [
        {
          url: '/en/blog/news/launch',
          locale: 'en',
          alternates: { en: '/en/blog/news/launch' },
          reserved: false,
          segments: { category: 'news' },
          terms: { tags: ['release'], authors: ['ada'], series: ['intro'] },
          load: () => Promise.resolve({ data: { title: 'Launch', description: 'Hello\u00a0!', date: '2026-02-01' } }),
        },
      ],
      fields: { title: 'title', description: 'description', publishedTime: 'date' },
      site: { origin: 'https://example.com', name: 'Example', defaultLocale: 'fr' },
      channel: { title: 'Blog', description: 'Posts', url: '/en/blog', feed: '/en/feed.json' },
      findFolder: (url) => (url === '/en/blog/news' ? { label: 'news.title' } : undefined),
      urlOf: (locale, segments) => `/${locale}/${segments.join('/')}`,
      label: (key) => `label:${key}`,
      tag: (key) => `tag:${key}`,
      series: (key) => `series:${key}`,
      authors: (keys) => keys.map((key) => `author:${key}`),
    });

    expect(jsonFeed.version).toBe('https://jsonfeed.org/version/1.1');
    expect(jsonFeed.feed_url).toBe('https://example.com/en/feed.json');
    expect(jsonFeed.items).toEqual([
      {
        id: 'https://example.com/en/blog/news/launch',
        url: 'https://example.com/en/blog/news/launch',
        title: 'Launch',
        summary: 'Hello\u00a0!',
        content_text: 'Hello\u00a0!',
        date_published: '2026-02-01T00:00:00.000Z',
        authors: [{ name: 'author:ada' }],
        tags: ['tag:release', 'label:news.title', 'series:intro'],
        language: 'en',
      },
    ]);
  });

  it('selects the RSS entries before applying the limit and resolving their authors', async () => {
    const enriched: string[] = [];

    const xml = await blogRssOf({
      locale: 'en',
      index: [
        {
          url: '/en/blog/hidden',
          locale: 'en',
          alternates: { en: '/en/blog/hidden' },
          reserved: false,
          segments: {},
          terms: { tags: [], authors: ['hidden'], series: [] },
          load: () => Promise.resolve({ data: { title: 'Hidden', date: '2026-12-01', robots: 'none' } }),
        },
        {
          url: '/en/blog/public',
          locale: 'en',
          alternates: { en: '/en/blog/public' },
          reserved: false,
          segments: {},
          terms: { tags: [], authors: ['public'], series: [] },
          load: () => Promise.resolve({ data: { title: 'Public', date: '2026-01-01' } }),
        },
      ],
      fields: { title: 'title', publishedTime: 'date', robots: 'robots' },
      site: { origin: 'https://example.com', name: 'Example', defaultLocale: 'fr' },
      channel: { title: 'Blog', description: 'Posts', url: '/en/blog' },
      authors: (keys) => {
        enriched.push(...keys);

        return keys;
      },
      limit: 1,
    });

    expect(xml).toContain('<title>Public</title>');
    expect(xml).not.toContain('Hidden');
    expect(enriched).toEqual(['public']);
  });

  it('resolves ordered series navigation and metadata via blogSeriesOf', async () => {
    const byUrl = new Map([
      ['/blog/a', { url: '/blog/a', data: { headline: 'Part One', seriesOrder: 1 } }],
      ['/blog/b', { url: '/blog/b', data: { headline: 'Part Two', seriesOrder: 2 } }],
    ]);

    const series = await blogSeriesOf({
      postUrl: '/blog/b',
      page: {
        locale: 'en',
        term: 'types',
        url: '/series/types',
        entries: [{ item: { url: '/blog/a' } }, { item: { url: '/blog/b' } }],
      },
      loadPosts: (entries) =>
        Promise.resolve(
          entries.flatMap((entry) => {
            const url = 'item' in entry ? entry.item.url : entry.url;
            const found = byUrl.get(url);

            return found === undefined ? [] : [found];
          }),
        ),
      fields: { title: 'headline' },
      describe: (locale, term) => ({ title: `${locale}:${term}`, description: 'Desc' }),
    });

    expect(series).toEqual({
      key: 'types',
      title: 'en:types',
      description: 'Desc',
      url: '/series/types',
      navigation: {
        parts: [
          { url: '/blog/a', title: 'Part One', order: 1, current: false },
          { url: '/blog/b', title: 'Part Two', order: 2, current: true },
        ],
        position: 2,
        total: 2,
        previous: { url: '/blog/a', title: 'Part One' },
        next: undefined,
      },
    });
    expect(
      await blogSeriesOf({
        postUrl: '/blog/b',
        page: undefined,
        loadPosts: () => Promise.resolve([]),
        describe: () => ({ title: '', description: '' }),
      }),
    ).toBeUndefined();

    expect(
      blogSeriesBadgeOf({
        postUrl: '/blog/b',
        page: {
          term: 'types',
          url: '/series/types',
          entries: [{ item: { url: '/blog/a' } }, { item: { url: '/blog/b' } }],
        },
        title: (term) => `Series ${term}`,
        label: ({ title, position, total }) => `${title} (${String(position)}/${String(total)})`,
      }),
    ).toEqual({ title: 'Series types', label: 'Series types (2/2)', href: '/series/types' });
    expect(
      blogSeriesBadgeOf({
        postUrl: '/blog/missing',
        page: { term: 'types', url: '/series/types', entries: [{ url: '/blog/a' }] },
        title: (term) => term,
        label: ({ title }) => title,
      }),
    ).toBeUndefined();
  });

  it('projects blog subfolder sections for root and category views via blogSectionsOf', async () => {
    const sub = {
      level: 'subcategory',
      url: '/blog/news/releases',
      label: 'news.releases.title',
      segments: { category: 'news', subcategory: 'releases' },
      messages: { description: 'news.releases.desc' },
      image: '/covers/news.png',
      total: 5,
      latest: [{ url: '/blog/news/releases/v1' }],
    };

    const rootSections = await blogSectionsOf([sub], {
      root: true,
      loadPosts: () => Promise.resolve([{ url: '/blog/news/releases/v1' }]),
      cardsOf: () => Promise.resolve({}),
      label: (key) => `t:${key}`,
      description: (key) => `d:${key}`,
      more: (count) => `See ${String(count)}`,
    });

    expect(rootSections['news/releases']).toEqual({
      title: 't:news.releases.title',
      href: '/blog/news/releases',
      description: 'd:news.releases.desc',
      image: '/covers/news.png',
      posts: [],
      more: { href: '/blog/news/releases', text: 'See 5' },
    });

    const card = {
      href: '/blog/news/releases/v1',
      title: 'v1',
      locale: 'en',
      tags: [],
      authors: [],
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
    };

    const categorySections = await blogSectionsOf([sub], {
      root: false,
      loadPosts: () => Promise.resolve([{ url: '/blog/news/releases/v1' }]),
      cardsOf: () => Promise.resolve({ '/blog/news/releases/v1': card }),
      label: (key) => `t:${key}`,
      description: (key) => `d:${key}`,
      more: (count) => `See ${String(count)}`,
    });

    expect(categorySections['news/releases']).toEqual({
      title: 't:news.releases.title',
      href: '/blog/news/releases',
      posts: [card],
      more: { href: '/blog/news/releases', text: 'See 5' },
    });

    // No link to more: a folder shown whole, one of another level, one without a page, or no text for it.
    const moreOf = async (folder: Omit<typeof sub, 'url'> & { readonly url?: string }, withMore = true) => {
      const sections = await blogSectionsOf([folder], {
        root: false,
        loadPosts: () => Promise.resolve([]),
        cardsOf: () => Promise.resolve({}),
        label: (key) => key,
        ...(withMore ? { more: (count: number) => `See ${String(count)}` } : {}),
      });

      return Object.values(sections).map(({ more }) => more);
    };

    const { level, label, segments, messages, image, total, latest } = sub;
    const withoutPage = { level, label, segments, messages, image, total, latest };

    expect(await moreOf({ ...sub, total: 1 })).toEqual([undefined]);
    expect(await moreOf({ ...sub, total: 2 })).toEqual([{ href: sub.url, text: 'See 2' }]);
    expect(await moreOf({ ...sub, level: 'category' })).toEqual([undefined]);
    expect(await moreOf(withoutPage)).toEqual([undefined]);
    expect(await moreOf(sub, false)).toEqual([undefined]);
  });

  it('terminates with an empty base when splitBlogIndex receives mixed slash and non-slash URLs', () => {
    const split = splitBlogIndex([
      { url: '/blog/a', tags: [], authors: [], byDate: 0, byTitle: 0 },
      { url: 'relative-b', tags: [], authors: [], byDate: 1, byTitle: 1 },
    ]);

    expect(split.base).toBe('');
    expect(split.items.map(([slug]) => slug)).toEqual(['/blog/a', 'relative-b']);

    const nested = splitBlogIndex(
      ['/fr/blog/news/a', '/fr/blog/news/b', '/fr/blog/c'].map((url, index) => ({
        url,
        tags: [],
        authors: [],
        byDate: index,
        byTitle: index,
      })),
    );

    expect(nested.base).toBe('/fr/blog/');
    expect(nested.items.map(([slug]) => slug)).toEqual(['news/a', 'news/b', 'c']);
  });
});
