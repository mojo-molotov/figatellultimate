// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

const address = vi.hoisted(() => ({ pathname: '/archive' }));

vi.mock('next/navigation.js', () => ({
  usePathname: () => address.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

import { paginationLabelsFrom } from '../blog.js';
import { NextUiProvider } from '../index.js';
import { createNextArchiveBatches, createNextSiteCore } from '../routes.js';
import { ARCHIVE_VIEW_STORAGE_KEY, NextArchiveList, NextArchivePages, NextSectionList } from '../sections.js';
import { testCompiler, testTranslator } from './kit-i18n.js';

describe('@figatellultimate/next16/kit: sections', () => {
  afterEach(() => {
    cleanup();
    address.pathname = '/archive';
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders multi-batch NextArchivePages with Show all / Paginate toggle merging shared years', async () => {
    const batch1 = [{ year: 2026, url: '/blog/b', title: 'B', date: '2026-04-01', formattedDate: 'April 1' }];

    // Any other address has nothing, as on a site.
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        Promise.resolve(
          url === '/archive-batches/multi-1'
            ? new Response(JSON.stringify(batch1), { status: 200 })
            : new Response('', { status: 404 }),
        ),
      ),
    );

    const { container } = render(
      <NextUiProvider>
        <NextArchivePages
          batches={[[{ year: 2026, url: '/blog/a', title: 'A', date: '2026-05-01', formattedDate: 'May 1' }], batch1]}
          url="/archive"
          pageSegment="page"
          batchSize={1}
          batchUrl={(i) => `/archive-batches/multi-${String(i)}`}
          locale="en"
          paginationLabels={paginationLabelsFrom({ t: testTranslator, compile: testCompiler })}
          batchLabels={{ unavailable: 'Unavailable', retry: 'Retry', more: 'More' }}
          toggleLabels={{ showAll: 'Show all', paginate: 'Paginate' }}
        />
      </NextUiProvider>,
    );

    expect(screen.getByRole('link', { name: 'A' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'B' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(await screen.findByRole('link', { name: 'B' })).toBeTruthy();
    // Both 2026 entries merge under a single year heading.
    expect(container.querySelectorAll('[data-slot="archive-year"]')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Paginate' }));
    expect(screen.queryByRole('link', { name: 'B' })).toBeNull();
  });

  it('evicts rejected archive batch promises so subsequent calls can retry', async () => {
    let fail = true;

    const siteCore = createNextSiteCore(
      {
        locales: { list: ['en'] as const, default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [],
          findByUrl: () => Promise.resolve(undefined),
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { blog: { title: 'title', publishedTime: 'date' } },
          pageSegment: 'page',
        },
        navigationOf: () => [],
      },
      {
        site: { name: 'Test', origin: 'https://example.com', defaultLocale: 'en' },
        i18n: {
          getTranslations: () => Promise.resolve(testTranslator),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(testCompiler),
        },
        toMarkdown: (body) => body,
      },
    );

    const archive = createNextArchiveBatches(
      siteCore,
      {
        collection: 'blog',
        index: [
          {
            url: '/blog/a',
            locale: 'en',
            reserved: false,
            load: () =>
              fail
                ? Promise.reject(new Error('transient'))
                : Promise.resolve({ data: { title: 'A', date: '2026-05-01' } }),
          },
        ],
      },
      { segments: ['archive'], batchSize: 10 },
    );

    await expect(archive.batchesOf('en')).rejects.toThrow('transient');
    fail = false;
    const loaded = await archive.batchesOf('en');

    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.[0]?.title).toBe('A');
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

    // The pagination's menus loaded first: they are not what this test follows.
    await screen.findByRole('combobox');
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
    expect(await screen.findByRole('link', { name: 'Post /archive-batches/1' })).toBeTruthy();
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

  describe('the archive’s view against its address', () => {
    // Batches are kept by address for the whole session: a test whose requests fail names its own.
    const archive = (page: number, batches = 'view') => (
      <NextUiProvider>
        <NextArchiveList
          first="/archive"
          page={page}
          pageSegment="page"
          initial={[{ year: 2026, url: '/blog/0', title: 'Post 0', date: '2026-05-01', formattedDate: 'May 1' }]}
          firstBatchUrl={`/archive-batches/${batches}-0`}
          batchUrls={[`/archive-batches/${batches}-1`]}
          totalItems={2}
          batchSize={1}
          locale="en"
          paginationLabels={paginationLabelsFrom({ t: testTranslator, compile: testCompiler })}
          batchLabels={{ unavailable: 'Unavailable', retry: 'Retry', more: 'More' }}
          toggleLabels={{ showAll: 'Show all', paginate: 'Paginate' }}
        />
      </NextUiProvider>
    );

    const stubBatches = (): void => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve(
            new Response(
              JSON.stringify([{ year: 2025, url: '/blog/1', title: 'Post 1', date: '2025-01-01', formattedDate: 'J' }]),
              { status: 200 },
            ),
          ),
        ),
      );
    };

    it('opens the address of a page paginated, whatever the reader last chose', async () => {
      stubBatches();
      localStorage.setItem(ARCHIVE_VIEW_STORAGE_KEY, 'all');
      address.pathname = '/archive/page/2';
      render(archive(2));

      expect(await screen.findByRole('combobox')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Show all' }).getAttribute('aria-pressed')).toBe('false');
      expect(screen.getByRole('navigation')).toBeTruthy();
      expect(screen.queryByRole('link', { name: 'Post 1' })).toBeNull();
    });

    it('shows everything from a page at the archive’s own address, so that coming back shows it again', async () => {
      stubBatches();
      localStorage.clear();
      address.pathname = '/archive/page/2';
      const replaced = vi.spyOn(window.history, 'replaceState');

      render(archive(2));
      fireEvent.click(screen.getByRole('button', { name: 'Show all' }));

      expect(await screen.findByRole('link', { name: 'Post 1' })).toBeTruthy();
      expect(replaced).toHaveBeenCalledWith(null, '', '/archive');
    });

    it('changes its controls once, as the reader asks for everything, not when the posts arrive', () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() => new Promise<Response>(() => undefined)),
      );
      localStorage.clear();
      render(archive(1));
      fireEvent.click(screen.getByRole('button', { name: 'Show all' }));

      expect(screen.getByRole('button', { name: 'Paginate' }).getAttribute('aria-pressed')).toBe('true');
      expect(screen.queryByRole('navigation')).toBeNull();
    });

    it('says that everything could not be loaded, keeps the posts it has, and tries again when asked', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() => Promise.reject(new TypeError('offline'))),
      );
      localStorage.clear();
      render(archive(1, 'failing'));
      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Show all' }));

      const retry = await screen.findByRole('button', { name: 'Retry' });

      expect(screen.getByText('Unavailable')).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Post 0' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Paginate' }).getAttribute('aria-busy')).toBeNull();

      stubBatches();
      fireEvent.click(retry);

      expect(await screen.findByRole('link', { name: 'Post 1' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
    });

    it('prerenders a first page whose controls wait for the remembered view, and any other page paginated', () => {
      expect(renderToString(archive(1))).toContain('data-archive-view="remembered"');
      expect(renderToString(archive(2))).toContain('data-archive-view="paginate"');
    });
  });
});
