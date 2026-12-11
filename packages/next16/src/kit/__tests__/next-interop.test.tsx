// @vitest-environment happy-dom
import { isValidElement, type ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { NextLink } from '../next-interop.js';

interface NavigateEvent {
  readonly preventDefault: ReturnType<typeof vi.fn>;
}

function navigate(props: ComponentProps<typeof NextLink>, schedule: (callback: () => void) => void): NavigateEvent {
  vi.stubGlobal('setTimeout', schedule);
  const element = NextLink(props);

  if (!isValidElement<{ readonly onNavigate: (event: NavigateEvent) => void }>(element))
    throw new Error('Expected a Next link element');

  const event = { preventDefault: vi.fn() };

  element.props.onNavigate(event);

  return event;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('NextLink navigation scroll', () => {
  it.each([
    { name: 'a forward navigation', props: { href: '/next' }, expected: 1 },
    { name: 'an in-page anchor', props: { href: '#part' }, expected: 0 },
    { name: 'an explicit scroll opt-out', props: { href: '/next', scroll: false }, expected: 0 },
  ] as const)('scrolls only for $name after render', ({ props, expected }) => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    navigate({ ...props, children: 'Next' }, (callback) => {
      callback();
    });

    expect(scroll).toHaveBeenCalledTimes(expected);

    if (expected === 1) expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('restores the previous page’s scroll on Back', () => {
    let position = 1234;

    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation((x: number | ScrollToOptions) => {
      if (typeof x === 'object') {
        const top = Reflect.get(x, 'top');

        if (typeof top === 'number') position = top;
      }
    });

    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => position });

    navigate({ href: '/next', children: 'Next' }, (callback) => {
      callback();
    });
    window.dispatchEvent(new PopStateEvent('popstate', { state: { __figScroll: 1234 } }));

    expect(position).toBe(1234);
    expect(scroll).toHaveBeenLastCalledWith({ top: 1234, behavior: 'instant' });
  });

  it('keeps the scroll when the app cancels the navigation', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    const event = navigate(
      {
        href: '/next',
        onNavigate: (navigation) => {
          navigation.preventDefault();
        },
        children: 'Next',
      },
      (callback: () => void) => {
        callback();
      },
    );

    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(scroll).not.toHaveBeenCalled();
  });
});
