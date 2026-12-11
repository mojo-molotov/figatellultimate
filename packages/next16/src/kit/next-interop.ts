'use client';

/**
 * ESM/CJS default-export interop for `next/link.js` and `next/image.js`: under NodeNext ESM, importing Next's CJS
 * entry points yields `{ default: Component }`, whereas bundlers such as Turbopack unwrap `__esModule` directly to
 * `Component`.
 *
 * Key design decisions:
 *     - Forward link navigations start at the top on the next frame, after Next's layout effects: Next 16 otherwise
 *       keeps the old scroll when the destination's top is visible, a layout-dependent race on mobile browsers. Hash
 *       links and `scroll={false}` keep Next's behavior; cancelled navigations change nothing, and Back restores the
 *       previous page's scroll after the forward page opened at the top.
 *
 * Invariants, checked by `next-interop.test.tsx`:
 *     - Only an uncancelled forward navigation without a scroll opt-out schedules a scroll to the top after render.
 */
import { createElement, type ComponentProps, type ReactNode } from 'react';
import NextImageModule from 'next/image.js';
import NextLinkModule from 'next/link.js';

function unwrap<T>(value: T | { readonly default: T }): T {
  return typeof value === 'object' && value !== null && 'default' in value ? value.default : value;
}

const Link: typeof NextLinkModule.default = unwrap<typeof NextLinkModule.default>(NextLinkModule);

type LinkProps = ComponentProps<typeof Link>;
type NavigateEvent = Parameters<NonNullable<LinkProps['onNavigate']>>[0];

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', (event) => {
    const state: unknown = event.state;
    const top: unknown = state !== null && typeof state === 'object' ? Reflect.get(state, '__figScroll') : undefined;

    if (typeof top !== 'number') return;

    setTimeout(() => {
      window.scrollTo({ top, behavior: 'instant' });
    }, 0);
  });
}

function isSamePageHash(href: LinkProps['href']): boolean {
  if (typeof href !== 'string') {
    const hasHash = href.hash !== undefined && href.hash !== null && href.hash !== '';

    return (
      hasHash && (href.pathname === undefined || href.pathname === null || href.pathname === window.location.pathname)
    );
  }

  const target = new URL(href, window.location.href);

  return target.hash !== '' && target.origin === window.location.origin && target.pathname === window.location.pathname;
}

/**
 * Resolves `next/link` across NodeNext ESM and Next.js bundlers, and starts forward navigations at the document's top.
 *
 * @param props - Next's link props; hash links, `scroll={false}` and cancelled navigations keep their own behavior.
 * @returns The Next link with forward scrolling scheduled after the destination renders.
 *
 * @example
 * <NextLink href="/docs/installation">Installation</NextLink>
 */
export function NextLink({ href, onNavigate, scroll, ...props }: LinkProps): ReactNode {
  return createElement(Link, {
    ...props,
    href,
    ...(scroll === undefined ? {} : { scroll }),
    onNavigate: (event: NavigateEvent) => {
      const navigation = { prevented: false };

      onNavigate?.({
        preventDefault: () => {
          navigation.prevented = true;
          event.preventDefault();
        },
      });

      if (navigation.prevented || scroll === false || isSamePageHash(href)) return;

      const previous = { url: window.location.href, top: window.scrollY };

      window.history.replaceState({ ...window.history.state, __figScroll: previous.top }, '', previous.url);
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 0);
    },
  });
}

/** Resolved `next/image` component working across NodeNext ESM and Next.js bundlers. */
export const NextImage: typeof NextImageModule.default = unwrap<typeof NextImageModule.default>(NextImageModule);
