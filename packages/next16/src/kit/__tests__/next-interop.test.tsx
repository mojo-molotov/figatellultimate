// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react';
import { createElement, isValidElement, type ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const at = { pathname: '/', search: '' };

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
  cleanup();
  at.pathname = '/';
  at.search = '';
  window.history.replaceState(null, '', '/');
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
  vi.restoreAllMocks();
});

describe('NextLink navigation scroll', () => {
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

  it('waits for the batches of the exact history entry before restoring its scroll once', () => {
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
    visit.ready();
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ top: 1234, behavior: 'instant' });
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
