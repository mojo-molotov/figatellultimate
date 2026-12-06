import { describe, expect, it } from 'vitest';

import {
  authorPillOf,
  blogArchiveOf,
  blogCardsOf,
  blogRssOf,
  blogSeriesOf,
  defineBlogListing,
  itemsOf,
  listingFacets,
  pagedFolderOf,
  pagedListingOf,
  splitBlogIndex,
} from '../blog.js';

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

    const archive = await blogArchiveOf(
      posts.map((post) => ({ locale: 'en', reserved: false, url: post.url, load: () => Promise.resolve(post) })),
      'en',
      fields,
    );

    expect(archive[0]?.entries.map((entry) => entry.title)).toEqual(['Beta', 'Alpha']);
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
  });
});
