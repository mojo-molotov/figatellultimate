// @vitest-environment happy-dom
import type { UrlAdapter } from '@figatellultimate/facets';
import type { PostItem } from '@figatellultimate/site/blog';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation.js', () => ({
  usePathname: () => '/docs',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

import { BlogListingView, paginationLabelsFrom, type BlogListingViewLabels } from '../blog.js';
import { NextUiProvider } from '../index.js';
import { createNextBlogRoutes, createNextSiteCore } from '../routes.js';
import { NextArchiveList, NextSectionList } from '../sections.js';

const testTranslator = (key: string): string => key;

const testCompiler = <K extends string>(key: K): { readonly key: K; readonly message: string } => ({
  key,
  message: '',
});

describe('@figatellultimate/next16/kit views and blog routes', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders NextSectionList with headings, cards, and pagination controls', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify([]), { status: 200 }))),
    );
    let container!: HTMLElement;

    await act(async () => {
      ({ container } = render(
        <NextUiProvider>
          <NextSectionList
            first="/docs"
            page={1}
            pageSegment="page"
            initial={[
              { key: 'h:guides', node: <h2>Guides</h2> },
              { key: '/docs/start', node: <h3>Getting Started</h3> },
            ]}
            firstBatchUrl="/section-batches/docs/0"
            batchUrls={['/section-batches/docs/1']}
            totalCards={6}
            batchSize={4}
            locale="en"
            labels={{ tags: 'Tags', authors: 'Authors', more: 'More' }}
            paginationLabels={paginationLabelsFrom({ t: testTranslator, compile: testCompiler })}
            batchLabels={{ unavailable: 'Unavailable', retry: 'Retry', more: 'More' }}
          />
        </NextUiProvider>,
      ));
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 2, name: 'Guides' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Getting Started' })).toBeTruthy();
    expect(container.querySelector('[data-slot="section-list"]')).toBeTruthy();
  });

  it('bounds NextArchiveList Show all concurrency and aborts pending batches on unmount', async () => {
    let active = 0;
    let peak = 0;
    const resolvers: (() => void)[] = [];
    const fetchedUrls: string[] = [];

    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

        fetchedUrls.push(url);
        active += 1;
        peak = Math.max(peak, active);

        return new Promise<Response>((resolve) => {
          resolvers.push(() => {
            active -= 1;
            resolve(
              new Response(
                JSON.stringify([
                  { year: 2026, url: `/blog/${url}`, title: `Post ${url}`, date: '2026-01-01', formattedDate: 'Jan 1' },
                ]),
                { status: 200 },
              ),
            );
          });
        });
      }),
    );

    const { unmount } = render(
      <NextUiProvider>
        <NextArchiveList
          first="/archive"
          page={1}
          pageSegment="page"
          initial={[{ year: 2026, url: '/blog/0', title: 'Post 0', date: '2026-05-01', formattedDate: 'May 1' }]}
          firstBatchUrl="/archive-batches/cap-0"
          batchUrls={[
            '/archive-batches/cap-1',
            '/archive-batches/cap-2',
            '/archive-batches/cap-3',
            '/archive-batches/cap-4',
            '/archive-batches/cap-5',
            '/archive-batches/cap-6',
          ]}
          totalItems={7}
          batchSize={1}
          locale="en"
          paginationLabels={paginationLabelsFrom({ t: testTranslator, compile: testCompiler })}
          batchLabels={{ unavailable: 'Unavailable', retry: 'Retry', more: 'More' }}
          toggleLabels={{ showAll: 'Show all', paginate: 'Paginate' }}
        />
      </NextUiProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));
    await Promise.resolve();

    // At most 4 concurrent fetches at once (worker pool size = 4), leaving later batches queued.
    expect(peak).toBeLessThanOrEqual(4);
    expect(fetchedUrls.length).toBeLessThan(6);

    // Unmounting aborts the worker pool so queued batches are never fetched after in-flight ones settle.
    const countBeforeUnmount = fetchedUrls.length;

    unmount();

    while (resolvers.length > 0) resolvers.shift()?.();

    await Promise.resolve();
    await Promise.resolve();

    expect(fetchedUrls.length).toBe(countBeforeUnmount);
  });

  it('remembers the archive’s Show all or Paginate choice across visits, and never fetches for a paginated one', async () => {
    const fetchedUrls: string[] = [];

    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

        fetchedUrls.push(url);

        return Promise.resolve(
          new Response(
            JSON.stringify([
              { year: 2025, url: `/blog${url}`, title: `Post ${url}`, date: '2025-01-01', formattedDate: 'Jan 1' },
            ]),
            { status: 200 },
          ),
        );
      }),
    );

    const visit = () =>
      render(
        <NextUiProvider>
          <NextArchiveList
            first="/archive"
            page={1}
            pageSegment="page"
            initial={[{ year: 2026, url: '/blog/0', title: 'Post 0', date: '2026-05-01', formattedDate: 'May 1' }]}
            firstBatchUrl="/archive-batches/0"
            batchUrls={['/archive-batches/1']}
            totalItems={2}
            batchSize={1}
            locale="en"
            paginationLabels={paginationLabelsFrom({ t: testTranslator, compile: testCompiler })}
            batchLabels={{ unavailable: 'Unavailable', retry: 'Retry', more: 'More' }}
            toggleLabels={{ showAll: 'Show all', paginate: 'Paginate' }}
          />
        </NextUiProvider>,
      );

    visit();
    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));
    await screen.findByRole('button', { name: 'Paginate' });
    cleanup();

    visit();
    await screen.findByRole('button', { name: 'Paginate' });
    expect(screen.getByRole('link', { name: 'Post /archive-batches/1' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Paginate' }));
    cleanup();
    fetchedUrls.length = 0;

    visit();
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole('button', { name: 'Show all' })).toBeTruthy();
    expect(fetchedUrls).toEqual([]);
  });

  it('filters and paginates BlogListingView through a stateful UrlAdapter', () => {
    const items: readonly PostItem[] = [
      { url: '/blog/ts-1', tags: ['ts'], authors: ['ada'], byDate: 0, byTitle: 0 },
      { url: '/blog/css-1', tags: ['css'], authors: ['ada'], byDate: 1, byTitle: 1 },
      { url: '/blog/ts-2', tags: ['ts'], authors: ['grace'], byDate: 2, byTitle: 2 },
    ];

    const labels: BlogListingViewLabels = {
      total: (count) => `${String(count)} posts`,
      sort: {
        trigger: 'Sort',
        sort: (sort) => sort,
      },
      options: {
        trigger: (selected) => `Filters (${String(selected)})`,
        content: 'Filters',
      },
      facets: {
        tags: {
          trigger: (selected) => `Tags (${String(selected)})`,
          filter: 'Search tags',
          list: 'Tags',
          empty: 'No tags',
          term: (term) => term,
          clear: 'Clear tags',
          unavailable: 'Unavailable',
        },
        authors: {
          trigger: (selected) => `Authors (${String(selected)})`,
          filter: 'Search authors',
          list: 'Authors',
          empty: 'No authors',
          term: (term) => term,
          clear: 'Clear authors',
          unavailable: 'Unavailable',
        },
      },
      reset: 'Reset filters',
      failure: { unavailable: 'Failed', retry: 'Retry' },
      pageSelect: {
        trigger: 'Page',
        current: (page, pages) => `Page ${String(page)} of ${String(pages)}`,
        page: (page) => `Page ${String(page)}`,
      },
      pagination: {
        nav: 'Pagination',
        previous: 'Previous',
        next: 'Next',
        page: (page) => `Page ${String(page)}`,
        current: (page, pages) => `Page ${String(page)} of ${String(pages)}`,
        more: (pages) => `Pages ${pages.join(', ')}`,
      },
    };

    function Harness() {
      const [search, setSearch] = useState('');

      const url: UrlAdapter = {
        search,
        navigate: (next) => {
          setSearch(next);
        },
      };

      return (
        <div>
          <button
            type="button"
            onClick={() => {
              setSearch('?tags=ts');
            }}
          >
            Filter TS
          </button>
          <BlogListingView
            items={items}
            url={url}
            locale="en"
            dir="ltr"
            defaultPerPage={2}
            labels={labels}
            renderCard={(key) => <article key={key}>{key}</article>}
          />
        </div>
      );
    }

    render(<Harness />);

    // Default sort is `date-desc`: byDate 2 and 1 appear on page 1; byDate 0 is on page 2.
    expect(screen.getByText('3 posts')).toBeTruthy();
    expect(screen.getByText('/blog/ts-2')).toBeTruthy();
    expect(screen.getByText('/blog/css-1')).toBeTruthy();
    expect(screen.queryByText('/blog/ts-1')).toBeNull();

    fireEvent.click(screen.getByRole('link', { name: 'Page 2' }));
    expect(screen.getByText('/blog/ts-1')).toBeTruthy();
    expect(screen.queryByText('/blog/ts-2')).toBeNull();

    // Filtering by tag narrows the list to both TS posts and resets to page 1.
    fireEvent.click(screen.getByRole('button', { name: 'Filter TS' }));

    expect(screen.getByText('2 posts')).toBeTruthy();
    expect(screen.getByText('/blog/ts-2')).toBeTruthy();
    expect(screen.getByText('/blog/ts-1')).toBeTruthy();
    expect(screen.queryByText('/blog/css-1')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Filters (1)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByText('3 posts')).toBeTruthy();
  });

  it('builds RSS feed, oEmbed, and listing static routes in createNextBlogRoutes', async () => {
    const post = {
      url: '/blog/guides/ts-intro',
      locale: 'en' as const,
      alternates: { en: '/blog/guides/ts-intro' },
      segments: { category: 'guides' },
      terms: { tags: ['ts'] as const, authors: ['ada'] as const, series: [] as const },
      reading: { minutes: 3 },
      data: { title: 'TypeScript Intro', description: 'Learn TS', date: '2026-05-01' },
      related: [] as const,
    };

    const siteCore = createNextSiteCore(
      {
        locales: { list: ['en'] as const, default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [
            {
              kind: 'entry' as const,
              url: post.url,
              locale: 'en' as const,
              collection: 'blog' as const,
              key: 'guides/ts-intro',
              alternates: post.alternates,
              indexed: true,
              llms: false,
            },
          ],
          findByUrl: () => Promise.resolve(undefined),
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { blog: { title: 'title', description: 'description', publishedTime: 'date' } },
          pageSegment: 'page',
        },
        navigationOf: () => [],
      },
      {
        site: { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' },
        i18n: {
          getTranslations: () =>
            Promise.resolve((key: string): string => {
              const map: Record<string, string> = {
                'ui.feed.title': 'Demo Blog',
                'ui.feed.description': 'Latest posts',
                'taxonomies.tags.ts.label': 'TypeScript',
                'taxonomies.authors.ada.name': 'Ada Lovelace',
                'taxonomies.authors.ada.bio': 'Pioneer',
              };

              return map[key] ?? key;
            }),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(testCompiler),
        },
        toMarkdown: (body) => body,
      },
    );

    const blogRoutes = createNextBlogRoutes(siteCore, {
      collection: 'blog',
      base: 'blog',
      index: [
        {
          url: post.url,
          locale: 'en',
          alternates: post.alternates,
          reserved: false,
          segments: post.segments,
          terms: post.terms,
          load: () => Promise.resolve({ data: post.data }),
        },
      ],
      findByUrl: (url) => Promise.resolve(url === post.url ? post : undefined),
      findFolderByUrl: () => undefined,
      listingIndexes: () => [],
      folderBatches: () => [],
      taxonomies: {
        tags: { terms: ['ts'] as const },
        authors: {
          base: 'blog',
          terms: ['ada'] as const,
          data: { ada: { avatar: '/ada.png' } },
          findByUrl: () => undefined,
          termUrl: (term) => `/authors/${term}`,
          listingIndexes: () => [],
        },
        series: {
          base: 'blog',
          terms: [] as const,
          findByUrl: () => undefined,
          termUrl: () => undefined,
        },
      },
    });

    expect(blogRoutes.feedRoute.generateStaticParams()).toEqual([{ locale: 'en' }]);

    const feedRes = await blogRoutes.feedRoute.GET(new Request('https://example.com/en/feed.xml'), {
      params: Promise.resolve({ locale: 'en' }),
    });

    const feedXml = await feedRes.text();

    expect(feedRes.status).toBe(200);
    expect(feedXml).toContain('<title>TypeScript Intro</title>');
    expect(feedXml).toContain('Ada Lovelace');

    expect(blogRoutes.oembedRoute.generateStaticParams()).toEqual([
      { locale: 'en', url: ['blog', 'guides', 'ts-intro'] },
    ]);

    const oembedRes = await blogRoutes.oembedRoute.GET(
      new Request('https://example.com/en/oembed/blog/guides/ts-intro'),
      {
        params: Promise.resolve({ locale: 'en', url: ['blog', 'guides', 'ts-intro'] }),
      },
    );

    const oembedJson: unknown = await oembedRes.json();

    expect(oembedRes.status).toBe(200);
    expect(oembedJson).toMatchObject({ title: 'TypeScript Intro', author_name: 'Ada Lovelace' });
  });
});
