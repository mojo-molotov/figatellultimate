// @vitest-environment happy-dom
import type { UrlAdapter } from '../../index.js';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BatchPagination, BatchPaginationPreload, LazyBatchPagination, ResponsiveBatchList } from '../index.js';

const inBrowser = !navigator.userAgent.includes('HappyDOM');

interface TestItem {
  readonly id: string;
  readonly label: string;
}

const INITIAL = [
  { key: '1', node: <span>Item 1</span> },
  { key: '2', node: <span>Item 2</span> },
];

const BATCHES: Readonly<Record<string, readonly TestItem[]>> = {
  '/batches/1': [
    { id: '3', label: 'Item 3' },
    { id: '4', label: 'Item 4' },
  ],
  '/batches/2': [{ id: '5', label: 'Item 5' }],
};

const SELECT_LABELS = {
  trigger: 'Go to page',
  current: (page: number, pages: number) => `${String(page)} / ${String(pages)}`,
};

const PAGINATION_LABELS = {
  nav: 'Pagination',
  previous: 'Previous',
  next: 'Next',
  page: (page: number) => `Page ${String(page)}`,
  current: (page: number, pages: number) => `Page ${String(page)} of ${String(pages)}`,
  more: (hidden: readonly number[]) => `Pages ${String(hidden[0] ?? 0)}–${String(hidden.at(-1) ?? 0)}`,
};

function stubMatchMedia(matches: boolean) {
  const media = vi.fn(() => ({
    matches,
    media: '(max-width: 36rem)',
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  vi.stubGlobal('matchMedia', media);

  return media;
}

const LABELS = { unavailable: '«indisponible»', retry: '«réessayer»' };

/** A batch loader over a connection that is down until `restore()`, as a dropped network would be. */
function outage() {
  let down = true;

  const load = vi.fn((url: string): Promise<readonly TestItem[]> =>
    down ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve(BATCHES[url] ?? []),
  );

  return {
    load,
    restore: () => {
      down = false;
    },
  };
}

/** The phone's `IntersectionObserver`: `intersect()` reports the sentinel seen, `built()` how many were made. */
function stubObserver() {
  let callback: IntersectionObserverCallback | undefined;
  let count = 0;

  class StubObserver implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '200px';
    readonly scrollMargin = '0px';
    readonly thresholds = [0];

    constructor(readonly cb: IntersectionObserverCallback) {
      callback = cb;
      count += 1;
    }

    observe(): void {}
    unobserve(): void {}
    disconnect(): void {
      // Let go: a later intersection reaches it no more.
      if (callback === this.cb) callback = undefined;
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  vi.stubGlobal('IntersectionObserver', StubObserver);
  // The observer an intersection reports, built before the component's own: building one replaces `callback`.
  const observer = new StubObserver(() => undefined);

  return {
    built: () => count,
    intersect: (): void => {
      act(() => {
        callback?.(
          [
            {
              isIntersecting: true,
              intersectionRatio: 1,
              target: document.createElement('div'),
              boundingClientRect: new DOMRect(),
              intersectionRect: new DOMRect(),
              rootBounds: null,
              time: 0,
            },
          ],
          observer,
        );
      });
    },
  };
}

function Demo({
  load,
  phoneMedia,
  onPagination,
}: {
  readonly load: (url: string) => Promise<readonly TestItem[]>;
  readonly phoneMedia?: string | undefined;
  readonly onPagination?: (() => void) | undefined;
}) {
  const [search, setSearch] = useState('');

  const url: UrlAdapter = {
    search,
    navigate: (next) => {
      setSearch(next);
    },
  };

  return (
    <ResponsiveBatchList
      labels={LABELS}
      initial={INITIAL}
      batchUrls={['/batches/1', '/batches/2']}
      load={load}
      renderItem={(item) => ({ key: item.id, node: <span>{item.label}</span> })}
      phoneMedia={phoneMedia}
      renderPagination={({ onPageChange, onPrefetchPage, renderedPage }) => {
        onPagination?.();

        return (
          <BatchPagination
            totalItems={5}
            batchSize={2}
            url={url}
            locale="en"
            onPageChange={onPageChange}
            onPrefetchPage={onPrefetchPage}
            renderedPage={renderedPage}
            selectLabels={SELECT_LABELS}
            paginationLabels={PAGINATION_LABELS}
          />
        );
      }}
    />
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ResponsiveBatchList and BatchPagination', () => {
  it('renders initial items and switches batches via BatchPagination on desktop without mounting a scroll sentinel', async () => {
    stubMatchMedia(false);
    const load = vi.fn((url: string) => Promise.resolve(BATCHES[url] ?? []));
    const { container } = render(<Demo load={load} />);

    expect(screen.getByText('Item 1')).toBeDefined();
    expect(screen.getByText('Item 2')).toBeDefined();
    expect(container.querySelector('[data-slot="section-list-status"]')).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Go to page' })).toBeDefined();
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeDefined();
    await waitFor(() => {
      expect(container.querySelector('[data-slot="section-list"]')?.getAttribute('data-batch-mode')).toBe('paged');
    });

    await userEvent.click(screen.getByRole('link', { name: 'Next' }));
    await waitFor(() => {
      expect(screen.getByText('Item 3')).toBeDefined();
      expect(screen.getByText('Item 4')).toBeDefined();
    });
    expect(screen.queryByText('Item 1')).toBeNull();
  });

  it('exposes the paginated mode resolved from a custom phone media query', async () => {
    const media = stubMatchMedia(false);
    const load = vi.fn((url: string) => Promise.resolve(BATCHES[url] ?? []));
    const { container } = render(<Demo load={load} phoneMedia="(max-width: 30rem)" />);

    await waitFor(() => {
      expect(container.querySelector('[data-slot="section-list"]')?.getAttribute('data-batch-mode')).toBe('paged');
    });
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeDefined();
    expect(media).toHaveBeenCalledWith('(max-width: 30rem)');
  });

  it('never draws pagination on a phone it mounts on, and reveals batches sequentially on scroll', async () => {
    stubMatchMedia(true);
    // The hook builds one observer for each next batch, after the batch shows.
    const { built, intersect } = stubObserver();
    const load = vi.fn((url: string) => Promise.resolve(BATCHES[url] ?? []));
    const onPagination = vi.fn();
    const { container } = render(<Demo load={load} onPagination={onPagination} />);

    // Drawn once and then dropped, it would have its menus fetched for nothing.
    expect(onPagination).not.toHaveBeenCalled();
    expect(load).not.toHaveBeenCalled();
    expect(container.querySelector('[data-slot="section-list-status"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="section-list"]')?.getAttribute('data-batch-mode')).toBe('scroll');

    const before = built();

    intersect();
    await waitFor(() => {
      expect(screen.getByText('Item 3')).toBeDefined();
      expect(screen.getByText('Item 1')).toBeDefined();
      // The next batch's observer built: an intersection before it would reach the previous one's.
      expect(built()).toBeGreaterThan(before);
    });

    intersect();
    await waitFor(() => {
      expect(screen.getByText('Item 5')).toBeDefined();
      expect(container.querySelector('[data-slot="section-list-status"]')).toBeNull();
    });
  });

  it('tells a desktop page whose batch fails, and shows it once the retry loads it', async () => {
    stubMatchMedia(false);
    const { load, restore } = outage();

    render(<Demo load={load} />);
    await userEvent.click(screen.getByRole('link', { name: 'Next' }));

    expect((await screen.findByRole('alert')).textContent).toContain('«indisponible»');
    restore();
    await userEvent.click(screen.getByRole('button', { name: '«réessayer»' }));
    await waitFor(() => {
      expect(screen.getByText('Item 3')).toBeDefined();
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('tells a phone batch that fails, never asking again on its own, and scrolls on once the retry loads it', async () => {
    stubMatchMedia(true);
    const { built, intersect } = stubObserver();
    const { load, restore } = outage();

    render(<Demo load={load} />);
    await waitFor(() => {
      expect(screen.queryByRole('navigation', { name: 'Pagination' })).toBeNull();
    });
    intersect();

    expect((await screen.findByRole('alert')).textContent).toContain('«indisponible»');
    // Seen again while it failed: the observer let go, nothing asked again on its own.
    intersect();
    expect(load).toHaveBeenCalledTimes(1);

    restore();
    const before = built();

    await userEvent.click(screen.getByRole('button', { name: '«réessayer»' }));
    await waitFor(() => {
      expect(screen.getByText('Item 3')).toBeDefined();
      // The next batch's observer built: an intersection before it would reach none.
      expect(built()).toBeGreaterThan(before);
    });
    expect(screen.queryByRole('alert')).toBeNull();
    intersect();
    await waitFor(() => {
      expect(screen.getByText('Item 5')).toBeDefined();
    });
  });

  it('keeps pagination mounted on phones when landed on page 2 and navigates locally back to page 1 via firstBatchUrl', async () => {
    stubMatchMedia(true);

    const load = vi.fn((url: string) =>
      Promise.resolve(
        url === '/batches/0'
          ? [
              { id: '1', label: 'Item 1' },
              { id: '2', label: 'Item 2' },
            ]
          : (BATCHES[url] ?? []),
      ),
    );

    const calls: { readonly search: string; readonly local: boolean | undefined }[] = [];

    function Page2Demo() {
      const [search, setSearch] = useState('?page=2');

      const url: UrlAdapter = {
        search,
        navigate: (next, options) => {
          calls.push({ search: next, local: options.local });
          setSearch(next);
        },
      };

      return (
        <ResponsiveBatchList
          labels={LABELS}
          initial={[
            { key: '3', node: <span>Item 3</span> },
            { key: '4', node: <span>Item 4</span> },
          ]}
          initialPage={2}
          firstBatchUrl="/batches/0"
          batchUrls={['/batches/1', '/batches/2']}
          load={load}
          renderItem={(item) => ({ key: item.id, node: <span>{item.label}</span> })}
          renderPagination={({ onPageChange, onPrefetchPage }) => (
            <BatchPagination
              totalItems={5}
              batchSize={2}
              url={url}
              locale="en"
              onPageChange={onPageChange}
              onPrefetchPage={onPrefetchPage}
              selectLabels={SELECT_LABELS}
              paginationLabels={PAGINATION_LABELS}
            />
          )}
        />
      );
    }

    const { container } = render(<Page2Demo />);

    expect(screen.getByText('Item 3')).toBeDefined();
    expect(container.querySelector('[data-slot="section-list-status"]')).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeDefined();

    await userEvent.click(screen.getByRole('link', { name: 'Previous' }));
    await waitFor(() => {
      expect(screen.getByText('Item 1')).toBeDefined();
    });
    expect(load).toHaveBeenCalledWith('/batches/0');
    expect(calls).toEqual([{ search: '', local: true }]);
  });

  it('skips aria-hidden tabindex=-1 media links when moving focus to newly loaded items and moves focus to retry on failure @allure.label.tag:accessibility', async () => {
    stubMatchMedia(true);
    stubObserver();
    let shouldFail = true;

    const load = vi.fn((): Promise<readonly TestItem[]> =>
      shouldFail ? Promise.reject(new Error('offline')) : Promise.resolve([{ id: '3', label: 'Card 3' }]),
    );

    render(
      <ResponsiveBatchList
        labels={{ ...LABELS, more: 'Load more' }}
        initial={[{ key: '1', node: <a href="/1">Card 1</a> }]}
        batchUrls={['/batches/1']}
        load={load}
        renderItem={(item) => ({
          key: item.id,
          node: (
            <article>
              <a href={`/${item.id}`} tabIndex={-1} aria-hidden="true" data-slot="entry-card-media">
                Image
              </a>
              <a href={`/${item.id}`} data-slot="entry-card-link">
                {item.label}
              </a>
            </article>
          ),
        })}
      />,
    );

    const more = screen.getByRole('button', { name: 'Load more' });

    await userEvent.click(more);
    const retry = await screen.findByRole('button', { name: LABELS.retry });

    await waitFor(() => {
      expect(document.activeElement === retry).toBe(true);
    });

    shouldFail = false;
    await userEvent.click(retry);
    const cardLink = await screen.findByRole('link', { name: 'Card 3' });

    await waitFor(() => {
      expect(document.activeElement === cardLink).toBe(true);
    });
  });

  // `react-dom/server` runs in Node (happy-dom), not in the browser family's pages: imported above, it stopped them all.
  it.skipIf(inBrowser)('puts in the server’s page the look of each menu, and nothing that waits for one', async () => {
    const { renderToString } = await import('react-dom/server');

    const url: UrlAdapter = { search: '', navigate: () => undefined, href: (search) => `/list${search}` };

    const html = renderToString(
      <LazyBatchPagination
        batchSize={2}
        totalItems={20}
        url={url}
        locale="en"
        onPageChange={() => undefined}
        onPrefetchPage={() => undefined}
        selectLabels={SELECT_LABELS}
        paginationLabels={PAGINATION_LABELS}
      />,
    );

    expect(html).toContain('data-slot="page-select-fallback"');
    expect(html).toContain('<span data-slot="pagination-ellipsis"');
    expect(html).toContain('href="/list?page=2"');
    // What React writes for a boundary: each would bring its script to the page.
    expect(html).not.toMatch(/<!--\$|<template/);
  });

  it('asks for no menu for a list with a single page', () => {
    const idle = vi.fn(() => 1);
    const url: UrlAdapter = { search: '', navigate: () => undefined, href: (search) => `/list${search}` };

    const list = (totalItems: number) => (
      <LazyBatchPagination
        batchSize={2}
        totalItems={totalItems}
        url={url}
        locale="en"
        onPageChange={() => undefined}
        onPrefetchPage={() => undefined}
        selectLabels={SELECT_LABELS}
        paginationLabels={PAGINATION_LABELS}
      />
    );

    vi.stubGlobal('requestIdleCallback', idle);
    vi.stubGlobal('cancelIdleCallback', vi.fn());

    const { rerender } = render(list(2));

    expect(idle).not.toHaveBeenCalled();
    rerender(list(4));
    expect(idle).toHaveBeenCalled();
  });

  it('LazyBatchPagination draws its links at once, and the menus as they load', async () => {
    const navigate = vi.fn();
    const url: UrlAdapter = { search: '', navigate, href: (search) => `/list${search}` };

    const props = {
      batchSize: 2,
      url,
      locale: 'en',
      onPageChange: () => undefined,
      onPrefetchPage: () => undefined,
      selectLabels: SELECT_LABELS,
      paginationLabels: PAGINATION_LABELS,
    } as const;

    const { container } = render(
      <>
        <BatchPaginationPreload skipMedia={null} fallbackDelay={10} />
        <div data-testid="single">
          <LazyBatchPagination {...props} totalItems={2} />
        </div>
        <LazyBatchPagination {...props} totalItems={20} />
      </>,
    );

    // Before any menu: the select and the ellipsis are looks, the links are the real ones.
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(container.querySelector('[data-slot="page-select-fallback"]')?.textContent).toBe('1 / 10');
    expect(container.querySelector('span[data-slot="pagination-ellipsis"]')?.textContent).toBe('…');
    expect(screen.getByRole('link', { name: 'Next' }).getAttribute('href')).toBe('/list?page=2');
    expect(screen.getByTestId('single').childElementCount).toBe(0);

    const nav = screen.getByRole('navigation', { name: 'Pagination' });

    await userEvent.click(screen.getByRole('link', { name: 'Next' }));
    expect(navigate).toHaveBeenCalledWith('?page=2', { mode: 'push', local: true });

    expect(await screen.findByRole('combobox', { name: 'Go to page' })).toBeDefined();
    await waitFor(() => {
      expect(container.querySelectorAll('button[data-slot="pagination-ellipsis"]').length).toBeGreaterThan(0);
    });
    expect(
      container.querySelector('[data-slot="page-select-fallback"], span[data-slot="pagination-ellipsis"]'),
    ).toBeNull();
    // The same pagination all along, never drawn again.
    expect(screen.getByRole('navigation', { name: 'Pagination' }) === nav).toBe(true);
  });

  it('waits until the newly fetched batch renders before restoring pagination scroll position', async () => {
    stubMatchMedia(false);
    let resolveBatch: ((items: readonly TestItem[]) => void) | undefined;
    let navTop = 500;

    const load = vi.fn(
      () =>
        new Promise<readonly TestItem[]>((resolve) => {
          resolveBatch = resolve;
        }),
    );

    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);

    render(<Demo load={load} />);
    const nav = screen.getByRole('navigation', { name: 'Pagination' });

    vi.spyOn(nav, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, navTop, 300, 40));

    await userEvent.click(screen.getByRole('link', { name: 'Next' }));
    // While batch 2 is still in flight, the previous items stay rendered and scroll restoration waits.
    expect(screen.getByText('Item 1')).toBeDefined();
    expect(scrollBy).not.toHaveBeenCalled();

    // Once batch 2 arrives and changes the list height above the pagination, scrollBy restores its screen position.
    navTop = 640;
    act(() => {
      resolveBatch?.(BATCHES['/batches/1'] ?? []);
    });
    await waitFor(() => {
      expect(screen.getByText('Item 3')).toBeDefined();
    });
    expect(scrollBy).toHaveBeenCalledWith({ top: 140, behavior: 'instant' });
  });
});
