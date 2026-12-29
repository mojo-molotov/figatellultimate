// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useLayoutEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useResponsiveBatches } from '../index.js';

function Harness({
  batchUrls,
  load,
  onDrawn,
}: {
  readonly batchUrls: readonly string[];
  readonly load: (url: string) => Promise<readonly string[]>;
  /** Told what each commit shows, those that another one follows at once included. */
  readonly onDrawn?: (items: string) => void;
}) {
  // Destructured: the React Compiler's lint reads any member of an object holding a ref as a ref access.
  const {
    phone,
    page,
    activeDesktopBatch,
    loadedScrollBatches,
    hasMoreScroll,
    loadMore,
    sentinelRef,
    selectPage,
    prefetchPage,
    status,
  } = useResponsiveBatches({ batchUrls, load });

  const items = [...loadedScrollBatches.flat(), ...(activeDesktopBatch ?? [])].join(',');

  useLayoutEffect(() => {
    onDrawn?.(`${batchUrls.join(',')}: ${items}`);
  });

  return (
    <div>
      <span data-testid="mode">{phone ? 'phone' : 'desktop'}</span>
      <span data-testid="page">{String(page)}</span>
      <span data-testid="status">{status}</span>
      <span data-testid="desktop-items">{(activeDesktopBatch ?? []).join(',')}</span>
      <span data-testid="scroll-items">{loadedScrollBatches.flat().join(',')}</span>
      <span data-testid="more">{String(hasMoreScroll)}</span>
      {hasMoreScroll ? (
        <button type="button" onClick={loadMore}>
          Load more
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => {
          selectPage(2);
        }}
      >
        page2
      </button>
      <button
        type="button"
        onClick={() => {
          selectPage(1);
        }}
      >
        page1
      </button>
      <button
        type="button"
        onClick={() => {
          prefetchPage(3);
        }}
      >
        prefetch3
      </button>
      {hasMoreScroll ? <div ref={sentinelRef} data-testid="sentinel" /> : null}
    </div>
  );
}

const BATCHES: Readonly<Record<string, readonly string[]>> = {
  '/batches/1': ['e', 'f'],
  '/batches/2': ['g'],
};

function stubMatchMedia(matches: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches,
      media: '(max-width: 36rem)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useResponsiveBatches', () => {
  it('stays off scroll-loading on desktop and loads batches on demand via selectPage and prefetchPage', async () => {
    stubMatchMedia(false);
    const load = vi.fn((url: string) => Promise.resolve(BATCHES[url] ?? []));

    render(<Harness batchUrls={['/batches/1', '/batches/2']} load={load} />);
    expect(screen.getByTestId('mode').textContent).toBe('desktop');
    expect(screen.getByTestId('more').textContent).toBe('false');
    expect(load).not.toHaveBeenCalled();

    act(() => {
      screen.getByRole('button', { name: 'page2' }).click();
    });
    await waitFor(() => {
      expect(screen.getByTestId('desktop-items').textContent).toBe('e,f');
    });
    expect(screen.getByTestId('page').textContent).toBe('2');

    act(() => {
      screen.getByRole('button', { name: 'prefetch3' }).click();
    });
    await waitFor(() => {
      expect(load).toHaveBeenCalledWith('/batches/2');
    });
    expect(screen.getByTestId('page').textContent).toBe('2');
  });

  it('keeps the active list’s batch when a request from another list resolves last', async () => {
    stubMatchMedia(false);
    let resolveOldBatch: ((items: readonly string[]) => void) | undefined;

    const load = vi.fn((url: string) => {
      if (url === '/second/2') return Promise.resolve(['second list']);

      return new Promise<readonly string[]>((resolve) => {
        resolveOldBatch = resolve;
      });
    });

    const { rerender } = render(<Harness batchUrls={['/first/2']} load={load} />);

    act(() => {
      screen.getByRole('button', { name: 'page2' }).click();
    });
    expect(load).toHaveBeenCalledWith('/first/2');

    rerender(<Harness batchUrls={['/second/2']} load={load} />);
    act(() => {
      screen.getByRole('button', { name: 'page2' }).click();
    });
    await waitFor(() => {
      expect(screen.getByTestId('desktop-items').textContent).toBe('second list');
    });

    await act(async () => {
      resolveOldBatch?.(['first list']);
      await Promise.resolve();
    });
    expect(screen.getByTestId('desktop-items').textContent).toBe('second list');

    // Another list never shows this one's items, not even until its effects have run.
    const drawn: string[] = [];

    rerender(<Harness batchUrls={['/third/2']} load={load} onDrawn={(items) => drawn.push(items)} />);
    expect(new Set(drawn)).toEqual(new Set(['/third/2: ']));
  });

  it('accepts Load more as soon as a replacement phone list is committed', async () => {
    stubMatchMedia(true);
    const load = vi.fn((url: string) => Promise.resolve([url]));
    const { rerender } = render(<Harness batchUrls={[]} load={load} />);

    // Exercise the first committed control before passive effects run, without a second click.
    const click = vi.fn().mockImplementationOnce(() => {
      screen.getByRole('button', { name: 'Load more' }).click();
    });

    rerender(<Harness batchUrls={['/filtered/2']} load={load} onDrawn={click} />);
    expect(load).toHaveBeenCalledExactlyOnceWith('/filtered/2');
    await waitFor(() => {
      expect(screen.getByTestId('scroll-items').textContent).toBe('/filtered/2');
    });
  });

  it('says nothing of a page that fails once the reader has left it', async () => {
    stubMatchMedia(false);
    let refuse: ((error: Error) => void) | undefined;

    const load = () =>
      new Promise<readonly string[]>((_resolve, reject) => {
        refuse = reject;
      });

    render(<Harness batchUrls={['/batches/1']} load={load} />);
    act(() => {
      screen.getByRole('button', { name: 'page2' }).click();
    });
    expect(screen.getByTestId('status').textContent).toBe('loading');
    act(() => {
      screen.getByRole('button', { name: 'page1' }).click();
    });
    await act(async () => {
      refuse?.(new Error('offline'));
      await Promise.resolve();
    });

    expect(screen.getByTestId('status').textContent).toBe('idle');
  });

  it('appends batches sequentially on a phone viewport as the sentinel intersects', async () => {
    stubMatchMedia(true);
    let callback: IntersectionObserverCallback | undefined;
    // How many observers were built: the hook builds one for each next batch, after the batch shows.
    let built = 0;

    class StubObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '200px';
      readonly scrollMargin = '0px';
      readonly thresholds = [0];

      constructor(cb: IntersectionObserverCallback) {
        callback = cb;
        built += 1;
      }

      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    vi.stubGlobal('IntersectionObserver', StubObserver);
    // The observer an intersection reports, built before the component's own: building one replaces `callback`.
    const observer = new StubObserver(() => undefined);
    const load = vi.fn((url: string) => Promise.resolve(BATCHES[url] ?? []));

    render(<Harness batchUrls={['/batches/1', '/batches/2']} load={load} />);
    await waitFor(() => {
      expect(screen.getByTestId('mode').textContent).toBe('phone');
    });
    expect(screen.getByTestId('more').textContent).toBe('true');

    // Desktop pagination prefetch must stay a no-op on phones and never populate scroll batches.
    act(() => {
      screen.getByRole('button', { name: 'prefetch3' }).click();
    });
    expect(load).not.toHaveBeenCalled();
    expect(screen.getByTestId('scroll-items').textContent).toBe('');

    const trigger = (): void => {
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
    };

    const before = built;

    trigger();
    await waitFor(() => {
      expect(screen.getByTestId('scroll-items').textContent).toBe('e,f');
      // The next batch's observer built: an intersection before it would reach the previous one's.
      expect(built).toBeGreaterThan(before);
    });
    trigger();
    await waitFor(() => {
      expect(screen.getByTestId('scroll-items').textContent).toBe('e,f,g');
      expect(screen.getByTestId('more').textContent).toBe('false');
    });
  });

  it('does not retry a failed batch when an equivalent URL array gets a new identity', async () => {
    stubMatchMedia(true);
    let callback: IntersectionObserverCallback | undefined;

    class StubObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '200px';
      readonly scrollMargin = '0px';
      readonly thresholds = [0];

      constructor(cb: IntersectionObserverCallback) {
        callback = cb;
      }

      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    vi.stubGlobal('IntersectionObserver', StubObserver);
    const load = vi.fn(() => Promise.reject(new Error('offline')));
    const observer = new StubObserver(() => undefined);
    const view = render(<Harness batchUrls={['/batches/1']} load={load} />);

    await waitFor(() => {
      expect(screen.getByTestId('mode').textContent).toBe('phone');
    });

    for (let index = 0; index < 3; index += 1) {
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
      await act(async () => {
        await Promise.resolve();
      });
      view.rerender(<Harness batchUrls={['/batches/1']} load={load} />);
    }

    expect(load).toHaveBeenCalledTimes(1);
  });
});

describe('useResponsiveBatches, back to a scroll-loaded list', () => {
  /** A phone's list: its loaded items, and a button loading the next batch. */
  function List({ batchUrls, offline = false }: { readonly batchUrls: readonly string[]; readonly offline?: boolean }) {
    const { loadedScrollBatches, loadMore, hasMoreScroll, sentinelRef, status } = useResponsiveBatches({
      batchUrls,
      load: (url) => (offline ? Promise.reject(new Error('offline')) : Promise.resolve([`${url}:a`, `${url}:b`])),
    });

    return (
      <div>
        <span data-testid="items">{loadedScrollBatches.flat().join(',')}</span>
        <span data-testid="status">{status}</span>
        <button type="button" onClick={loadMore}>
          more
        </button>
        {hasMoreScroll ? <div ref={sentinelRef} /> : null}
      </div>
    );
  }

  /** A phone, its observer silent: batches load by the button alone. */
  function phone(): void {
    stubMatchMedia(true);
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe(): void {}
        disconnect(): void {}
      },
    );
  }

  /** The reader loads two batches, stands at `y`, then goes on (the list unmounts). */
  async function leave(batchUrls: readonly string[], y: number): Promise<void> {
    const { unmount } = render(<List batchUrls={batchUrls} />);

    for (const expected of [1, 2]) {
      act(() => {
        screen.getByRole('button', { name: 'more' }).click();
      });
      await waitFor(() => {
        expect(screen.getByTestId('items').textContent.split(',').length).toBe(expected * 2);
      });
    }

    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    unmount();
  }

  it('gives back the batches it had loaded and the place, once the history brings the reader back', async () => {
    phone();
    const urls = ['/back/1', '/back/2', '/back/3'];
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    await leave(urls, 1234);
    window.dispatchEvent(new PopStateEvent('popstate'));
    render(<List batchUrls={urls} />);

    await waitFor(() => {
      expect(screen.getByTestId('items').textContent).toBe('/back/1:a,/back/1:b,/back/2:a,/back/2:b');
    });
    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalledWith(0, 1234);
    });
  });

  it('says its batches failed when they cannot be given back, and leaves the reader at the top', async () => {
    phone();
    const urls = ['/lost/1', '/lost/2', '/lost/3'];
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    await leave(urls, 4321);
    window.dispatchEvent(new PopStateEvent('popstate'));
    render(<List batchUrls={urls} offline />);

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('error');
    });
    expect(screen.getByTestId('items').textContent).toBe('');
    expect(scrollTo).not.toHaveBeenCalledWith(0, 4321);
  });

  it.each([
    ['opens the page a link leads to at its top', 'link', '/leave/article', true],
    ['leaves a page reached by a link to a fragment at its fragment', 'link', '/leave/article#part', false],
    ['leaves a page the history went back to at its own place', 'back', '/leave/before', false],
    ['takes a link opened in a new tab (⌘) for no departure', { metaKey: true }, '/leave/other', false],
    ['takes a link opened in a new tab (Ctrl) for no departure', { ctrlKey: true }, '/leave/other', false],
    ['takes a link opened in a new window for no departure', { shiftKey: true }, '/leave/other', false],
    ['takes a downloaded link for no departure', { altKey: true }, '/leave/other', false],
  ] as const)('%s, once a phone’s list is left', async (_, how, address, top) => {
    phone();
    window.history.replaceState(null, '', '/leave');
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    const { unmount } = render(
      <div>
        <List batchUrls={['/leave/1', '/leave/2']} />
        <a
          href="/leave/article"
          onClick={(event) => {
            event.preventDefault();
          }}
        >
          article
        </a>
      </div>,
    );

    if (how !== 'back') fireEvent.click(screen.getByRole('link', { name: 'article' }), how === 'link' ? {} : how);

    window.history.pushState(null, '', address);

    if (how === 'back') window.dispatchEvent(new PopStateEvent('popstate'));

    unmount();
    // A frame on, past the new page's layout.
    await act(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        }),
    );

    expect(scrollTo.mock.calls.some(([x, y]) => x === 0 && y === 0)).toBe(top);
  });

  it('starts afresh when a link reaches it anew, never with what it left', async () => {
    phone();
    const urls = ['/anew/1', '/anew/2', '/anew/3'];
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    await leave(urls, 987);
    render(<List batchUrls={urls} />);
    // Precondition: had it been given back, its batches would be here by now.
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(screen.getByTestId('items').textContent).toBe('');
    expect(scrollTo).not.toHaveBeenCalledWith(0, 987);
  });

  it('ignores out-of-range page 0 and missing firstBatchUrl instead of fetching bogus URLs', () => {
    stubMatchMedia(false);
    const load = vi.fn(() => Promise.resolve(['x']));

    function EdgeHarness() {
      const { selectPage, prefetchPage } = useResponsiveBatches({
        batchUrls: ['/batches/2'],
        initialPage: 2,
        load,
      });

      return (
        <div>
          <button
            type="button"
            onClick={() => {
              selectPage(0);
            }}
          >
            page0
          </button>
          <button
            type="button"
            onClick={() => {
              prefetchPage(1);
            }}
          >
            prefetch1
          </button>
        </div>
      );
    }

    render(<EdgeHarness />);
    act(() => {
      screen.getByRole('button', { name: 'page0' }).click();
      screen.getByRole('button', { name: 'prefetch1' }).click();
    });

    expect(load).not.toHaveBeenCalled();
  });
});
