// @vitest-environment happy-dom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { createElement, isValidElement, StrictMode, use, type ComponentProps, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** The router's address, and what it waits for while a navigation is pending. */
const at: { pathname: string; search: string; pending: Promise<void> | undefined } = {
  pathname: '/',
  search: '',
  pending: undefined,
};

let commitOnTraversal: (() => void) | undefined;

window.addEventListener('popstate', () => {
  commitOnTraversal?.();
});

vi.mock('next/navigation.js', () => ({
  usePathname: () => {
    if (at.pending !== undefined) use(at.pending);

    return at.pathname;
  },
  useSearchParams: () => new URLSearchParams(at.search),
}));

const { coordinateBatchScroll, NextLink, NextNavigationScroll, useHistoryTraversals } =
  await import('../next-interop.js');

/** The scroll module as the provider wires it, without the rest of the kit. */
function Scroll(): ReactNode {
  useHistoryTraversals();

  return createElement(NextNavigationScroll);
}

interface NavigateEvent {
  readonly preventDefault: ReturnType<typeof vi.fn>;
}

function navigate(props: ComponentProps<typeof NextLink>): NavigateEvent {
  const element = NextLink(props);

  if (!isValidElement<{ readonly onNavigate: (event: NavigateEvent) => void }>(element))
    throw new Error('Expected a Next link element');

  const event = { preventDefault: vi.fn() };

  element.props.onNavigate(event);

  return event;
}

function renderScroll() {
  const view = render(createElement(Scroll));

  return {
    commit(pathname: string, search = '') {
      at.pathname = pathname;
      at.search = search;
      view.rerender(createElement(Scroll));
    },
  };
}

afterEach(() => {
  commitOnTraversal = undefined;
  // Before the cleanup: the mounted kit hears the traversal, which drops any pending scroll.
  window.history.replaceState(null, '', '/');
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
  cleanup();
  at.pathname = '/';
  at.search = '';
  at.pending = undefined;
  vi.restoreAllMocks();
});

describe('NextLink navigation scroll', () => {
  it('reads the history entry before an already subscribed router commits the returning list', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    window.history.replaceState(null, '', '/archive');
    coordinateBatchScroll('archive batches', true).save({ loaded: 2, scrollY: 1234 });
    const saved: unknown = window.history.state;

    manager.commit('/article');
    window.history.replaceState(saved, '', '/archive');
    const visits: ReturnType<typeof coordinateBatchScroll>[] = [];

    commitOnTraversal = () => {
      visits.push(coordinateBatchScroll('archive batches', true));
      manager.commit('/archive');
    };
    window.dispatchEvent(new PopStateEvent('popstate', { state: saved }));

    expect(visits[0]?.previous).toEqual({ loaded: 2, scrollY: 1234 });
    expect(scroll).not.toHaveBeenCalled();
    visits[0]?.ready();
    await Promise.resolve();
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ top: 1234, behavior: 'instant' });
  });

  it('scrolls a forward navigation only after its destination commits', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    navigate({ href: '/next', children: 'Next' });

    expect(scroll).not.toHaveBeenCalled();

    manager.commit('/next');

    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('matches encoded whitespace on forward and Back navigations', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    navigate({ href: '/search?q=two%20words', children: 'Search' });
    manager.commit('/search', '?q=two+words');
    expect(scroll).toHaveBeenLastCalledWith({ top: 0, behavior: 'instant' });

    manager.commit('/other');
    window.history.replaceState({ __figScroll: 325 }, '', '/search?q=two%20words');
    window.dispatchEvent(new PopStateEvent('popstate', { state: { __figScroll: 325 } }));
    manager.commit('/search', '?q=two+words');
    expect(scroll).toHaveBeenLastCalledWith({ top: 325, behavior: 'instant' });
  });

  it.each([
    { name: 'an in-page anchor', props: { href: '#part' } },
    { name: 'a cross-page anchor', props: { href: '/next#part' } },
    { name: 'an object link with a cross-page anchor', props: { href: { pathname: '/next', hash: '#part' } } },
    { name: 'an explicit scroll opt-out', props: { href: '/next', scroll: false } },
  ] as const)('keeps Next’s behavior for $name', ({ props }) => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    navigate({ ...props, children: 'Next' });
    manager.commit('/next');

    expect(scroll).not.toHaveBeenCalled();
  });

  it('schedules nothing for a link to the page shown, which a filter would apply later', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    manager.commit('/blog');
    navigate({ href: '/blog', children: 'Blog' });
    manager.commit('/blog', '?tag=a');
    manager.commit('/blog');

    expect(scroll).not.toHaveBeenCalled();
  });

  it('drops pending scroll when a newer navigation leaves scrolling to Next', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    navigate({ href: '/next', children: 'Next' });
    navigate({ href: '/next#part', children: 'Part' });
    manager.commit('/next');

    expect(scroll).not.toHaveBeenCalled();
  });

  it('restores the previous page’s scroll when Back commits', () => {
    let position = 1234;

    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation((options: number | ScrollToOptions) => {
      if (typeof options === 'object' && typeof options.top === 'number') position = options.top;
    });

    vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => position);
    const manager = renderScroll();

    navigate({ href: '/next', children: 'Next' });
    manager.commit('/next');
    expect(position).toBe(0);

    at.pathname = '/';
    window.history.replaceState({ __figScroll: 1234 }, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate', { state: { __figScroll: 1234 } }));
    manager.commit('/');

    expect(position).toBe(1234);
    expect(scroll).toHaveBeenLastCalledWith({ top: 1234, behavior: 'instant' });
  });

  it('applies only the latest of several history traversals before their commit', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    at.pathname = '/first';
    window.history.replaceState({ __figScroll: 100 }, '', '/first');
    window.dispatchEvent(new PopStateEvent('popstate', { state: { __figScroll: 100 } }));
    at.pathname = '/second';
    window.history.replaceState({ __figScroll: 200 }, '', '/second');
    window.dispatchEvent(new PopStateEvent('popstate', { state: { __figScroll: 200 } }));

    expect(scroll).not.toHaveBeenCalled();

    manager.commit('/second');

    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll).toHaveBeenCalledWith({ top: 200, behavior: 'instant' });
  });

  it('waits for the batches of the exact history entry before restoring its scroll once', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    window.history.replaceState({ __figScroll: 325 }, '', '/archive');
    coordinateBatchScroll('archive batches', true).save({ loaded: 3, scrollY: 1234 });
    const older: unknown = window.history.state;

    window.history.pushState(null, '', '/archive');
    coordinateBatchScroll('archive batches', true).save({ loaded: 1, scrollY: 234 });
    manager.commit('/article');
    window.history.replaceState(older, '', '/archive');
    window.dispatchEvent(new PopStateEvent('popstate', { state: older }));
    const visit = coordinateBatchScroll('archive batches', true);

    manager.commit('/archive');
    expect(visit.previous).toEqual({ loaded: 3, scrollY: 1234 });
    expect(scroll).not.toHaveBeenCalled();

    visit.ready();
    await Promise.resolve();
    visit.ready();
    await Promise.resolve();
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ top: 1234, behavior: 'instant' });
  });

  it('restores batches through a StrictMode remount', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const { useResponsiveBatches } = await import('@figatellultimate/facets/react');
    const { NextUiProvider } = await import('../ui-provider.js');

    function RestoredList() {
      const { loadedScrollBatches } = useResponsiveBatches({
        batchUrls: ['/batches/1', '/batches/2'],
        load: (url) => Promise.resolve([url]),
      });

      return <span>{loadedScrollBatches.flat().join(',')}</span>;
    }

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    window.history.replaceState({ __figScroll: 1234 }, '', '/archive');
    coordinateBatchScroll('1\u0000\u0000/batches/1\u0000/batches/2', true).save({ loaded: 2, scrollY: 1234 });
    const historyState: unknown = window.history.state;

    const strict = render(
      <StrictMode>
        <NextUiProvider>{null}</NextUiProvider>
      </StrictMode>,
    );

    window.dispatchEvent(new PopStateEvent('popstate', { state: historyState }));
    at.pathname = '/archive';

    strict.rerender(
      <StrictMode>
        <NextUiProvider>
          <RestoredList />
        </NextUiProvider>
      </StrictMode>,
    );

    expect(await screen.findByText('/batches/1,/batches/2')).toBeTruthy();
    expect(scroll).toHaveBeenCalledWith({ top: 1234, behavior: 'instant' });
    strict.unmount();
  });

  it('restores a batch registered after the navigation scroll committed', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const { useResponsiveBatches } = await import('@figatellultimate/facets/react');
    const { NextUiProvider } = await import('../ui-provider.js');

    function RestoredList() {
      const { loadedScrollBatches } = useResponsiveBatches({
        batchUrls: ['/batches/1', '/batches/2'],
        load: (url) => Promise.resolve([url]),
      });

      return <span>{loadedScrollBatches.flat().join(',')}</span>;
    }

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    window.history.replaceState({ __figScroll: 1234 }, '', '/archive');
    coordinateBatchScroll('1\u0000\u0000/batches/1\u0000/batches/2', true).save({ loaded: 2, scrollY: 1234 });
    const historyState: unknown = window.history.state;

    const late = render(<NextUiProvider>{null}</NextUiProvider>);

    window.dispatchEvent(new PopStateEvent('popstate', { state: historyState }));
    at.pathname = '/archive';

    late.rerender(<NextUiProvider>{null}</NextUiProvider>);
    late.rerender(
      <NextUiProvider>
        <RestoredList />
      </NextUiProvider>,
    );

    expect(await screen.findByText('/batches/1,/batches/2')).toBeTruthy();
    expect(scroll).toHaveBeenCalledWith({ top: 1234, behavior: 'instant' });
  });

  it('hears a Back pressed while the router is pending, its own boundary suspended', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const { NextUiProvider } = await import('../ui-provider.js');

    window.history.replaceState({ __figScroll: 640 }, '', '/archive');
    const historyState: unknown = window.history.state;
    const view = render(<NextUiProvider>{null}</NextUiProvider>);

    // React disconnects the layout effects of a boundary that suspends again.
    at.pending = new Promise(() => undefined);
    await act(async () => {
      view.rerender(<NextUiProvider>{null}</NextUiProvider>);
      await Promise.resolve();
    });

    window.dispatchEvent(new PopStateEvent('popstate', { state: historyState }));
    at.pending = undefined;
    at.pathname = '/archive';
    view.rerender(<NextUiProvider>{null}</NextUiProvider>);

    await waitFor(() => {
      expect(scroll).toHaveBeenCalledWith({ top: 640, behavior: 'instant' });
    });
  });

  it('does not teleport the reader when a list remounts later after restoration completed, and preserves scrollY', async () => {
    let position = 0;

    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation((options: number | ScrollToOptions) => {
      if (typeof options === 'object' && typeof options.top === 'number') position = options.top;
    });

    vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => position);

    const { useResponsiveBatches } = await import('@figatellultimate/facets/react');
    const { NextUiProvider } = await import('../ui-provider.js');

    function RestoredList() {
      const { loadedScrollBatches } = useResponsiveBatches({
        batchUrls: ['/batches/1', '/batches/2'],
        load: (url) => Promise.resolve([url]),
      });

      return <span>{loadedScrollBatches.flat().join(',')}</span>;
    }

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    window.history.replaceState({ __figScroll: 1234 }, '', '/archive');
    coordinateBatchScroll('1\u0000\u0000/batches/1\u0000/batches/2', true).save({ loaded: 2, scrollY: 1234 });
    const historyState: unknown = window.history.state;

    const view = render(<NextUiProvider>{null}</NextUiProvider>);

    window.dispatchEvent(new PopStateEvent('popstate', { state: historyState }));
    at.pathname = '/archive';

    view.rerender(
      <NextUiProvider>
        <RestoredList />
      </NextUiProvider>,
    );

    expect(await screen.findByText('/batches/1,/batches/2')).toBeTruthy();
    await Promise.resolve();
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ top: 1234, behavior: 'instant' });
    expect(position).toBe(1234);

    // User scrolls elsewhere, unmounts and remounts the list (e.g. tab switch): must NOT teleport back to 1234.
    position = 2500;
    scroll.mockClear();
    view.rerender(<NextUiProvider>{null}</NextUiProvider>);
    view.rerender(
      <NextUiProvider>
        <RestoredList />
      </NextUiProvider>,
    );
    await Promise.resolve();
    expect(scroll).not.toHaveBeenCalled();
  });

  it('cancels a pending forward scroll when the history traverses instead', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    navigate({ href: '/next', children: 'Next' });
    window.history.replaceState(null, '', '/previous');
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    manager.commit('/previous');

    expect(scroll).not.toHaveBeenCalled();
  });

  describe('when the browser puts the old position back as its toolbar returns', () => {
    /** A page at `position`, and the browser that moves it by itself, then says that the view changed size. */
    function browser(position: number) {
      const page = { position };

      vi.spyOn(window, 'scrollTo').mockImplementation((options: number | ScrollToOptions) => {
        if (typeof options === 'object' && typeof options.top === 'number') page.position = options.top;
      });
      vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => page.position);

      return {
        page,
        toolbarReturns: () => {
          page.position = 6860;
          window.dispatchEvent(new Event('resize'));
        },
      };
    }

    it.each([
      ['this kit’s link', true],
      ['a plain link, placed by Next', false],
    ])('keeps a page opened by %s where it was placed', (_, ours) => {
      const { page, toolbarReturns } = browser(6860);
      const manager = renderScroll();

      if (ours) navigate({ href: '/next', children: 'Next' });
      else page.position = 0;

      manager.commit('/next');

      // The toolbar slides in over several frames, each moving the page again.
      for (let frame = 0; frame < 3; frame++) {
        toolbarReturns();
        expect(page.position).toBe(0);
      }
    });

    it.each([
      ['its filter', '/', 'tag=a'],
      ['a filter whose address is another page’s', '/blog', 'tag=a'],
    ])('leaves the scroll of a list to the reader when %s changes the address', (_, pathname, search) => {
      const { page, toolbarReturns } = browser(800);

      renderScroll().commit(pathname, search);
      toolbarReturns();

      expect(page.position).toBe(6860);
    });

    it.each(['touchstart', 'touchmove', 'wheel', 'keydown', 'pointerdown'])('lets go at the reader’s %s', (gesture) => {
      const { page, toolbarReturns } = browser(0);

      renderScroll().commit('/next');
      window.dispatchEvent(new Event(gesture));
      toolbarReturns();

      expect(page.position).toBe(6860);
    });

    it('brings an anchor back into view once it is there, never the scroll of the page left behind', () => {
      const { page, toolbarReturns } = browser(6000);
      const manager = renderScroll();

      window.history.replaceState(null, '', '/next#caf%C3%A9');
      manager.commit('/next');
      toolbarReturns();
      expect(page.position).toBe(6860);

      const heading = document.body.appendChild(document.createElement('h2'));

      heading.id = 'café';
      heading.scrollIntoView = () => {
        page.position = 1200;
      };
      toolbarReturns();
      heading.remove();

      expect(page.position).toBe(1200);
    });

    it('holds nothing for a filter whose address is the one Back led to before', () => {
      const { page, toolbarReturns } = browser(300);
      const manager = renderScroll();

      manager.commit('/article');
      window.history.replaceState({ __figScroll: 300 }, '', '/archive?tag=a');
      coordinateBatchScroll('archive batches', true);
      const state: unknown = window.history.state;

      window.dispatchEvent(new PopStateEvent('popstate', { state }));
      manager.commit('/archive', 'tag=a');
      expect(page.position).toBe(300);

      window.history.replaceState(null, '', '/archive?tag=b');
      manager.commit('/archive', 'tag=b');
      window.history.replaceState(null, '', '/archive?tag=a');
      manager.commit('/archive', 'tag=a');
      toolbarReturns();

      expect(page.position).toBe(6860);
    });

    it('lets go once the toolbar has had the time to return', () => {
      const { page, toolbarReturns } = browser(0);
      const clock = vi.spyOn(performance, 'now').mockReturnValue(0);

      renderScroll().commit('/next');
      clock.mockReturnValue(5000);
      toolbarReturns();

      expect(page.position).toBe(6860);
    });

    it.each([
      ['', ''],
      [' under a base path', '/site'],
    ])('leaves the first page and Back%s to the browser, which restores them itself', (_, base) => {
      const { page, toolbarReturns } = browser(0);
      const manager = renderScroll();

      toolbarReturns();
      expect(page.position).toBe(6860);

      page.position = 0;
      manager.commit('/next');
      window.history.replaceState(null, '', `${base}/`);
      window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
      manager.commit('/');
      toolbarReturns();
      expect(page.position).toBe(6860);
    });
  });

  it('keeps the scroll when the app cancels the navigation', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const manager = renderScroll();

    const event = navigate({
      href: '/next',
      onNavigate: (navigation) => {
        navigation.preventDefault();
      },
      children: 'Next',
    });

    manager.commit('/next');

    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(scroll).not.toHaveBeenCalled();
  });
});
