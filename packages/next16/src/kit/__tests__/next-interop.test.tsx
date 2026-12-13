// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { createElement, isValidElement, StrictMode, type ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const at = { pathname: '/', search: '' };
let commitOnTraversal: (() => void) | undefined;

window.addEventListener('popstate', () => {
  commitOnTraversal?.();
});

vi.mock('next/navigation.js', () => ({
  usePathname: () => at.pathname,
  useSearchParams: () => new URLSearchParams(at.search),
}));

const { coordinateBatchScroll, NextLink, NextNavigationScroll } = await import('../next-interop.js');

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
  const view = render(createElement(NextNavigationScroll));

  return {
    commit(pathname: string, search = '') {
      at.pathname = pathname;
      at.search = search;
      view.rerender(createElement(NextNavigationScroll));
    },
  };
}

afterEach(() => {
  commitOnTraversal = undefined;
  cleanup();
  at.pathname = '/';
  at.search = '';
  window.history.replaceState(null, '', '/');
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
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

    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => position });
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

    window.dispatchEvent(new PopStateEvent('popstate', { state: historyState }));
    at.pathname = '/archive';

    const strict = render(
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

    window.dispatchEvent(new PopStateEvent('popstate', { state: historyState }));
    at.pathname = '/archive';

    const late = render(<NextUiProvider>{null}</NextUiProvider>);

    late.rerender(
      <NextUiProvider>
        <RestoredList />
      </NextUiProvider>,
    );

    expect(await screen.findByText('/batches/1,/batches/2')).toBeTruthy();
    expect(scroll).toHaveBeenCalledWith({ top: 1234, behavior: 'instant' });
  });

  it('does not teleport the reader when a list remounts later after restoration completed, and preserves scrollY', async () => {
    let position = 0;

    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation((options: number | ScrollToOptions) => {
      if (typeof options === 'object' && typeof options.top === 'number') position = options.top;
    });

    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => position });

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

    window.dispatchEvent(new PopStateEvent('popstate', { state: historyState }));
    at.pathname = '/archive';

    const view = render(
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
