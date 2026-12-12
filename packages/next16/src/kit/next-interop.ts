'use client';

/**
 * ESM/CJS default-export interop for `next/link.js` and `next/image.js`: under NodeNext ESM, importing Next's CJS
 * entry points yields `{ default: Component }`, whereas bundlers such as Turbopack unwrap `__esModule` directly to
 * `Component`.
 *
 * Key design decisions:
 *     - Forward link navigations start at the top when the destination commits, before paint: Next 16 otherwise keeps
 *       the old scroll when the destination's top is visible. Back restores the previous page's scroll at the same
 *       point. A newer history traversal replaces the pending one, never racing a timer against another navigation.
 *       Hash links and `scroll={false}` keep Next's behavior; cancelled navigations change nothing.
 *
 * Invariants, checked by `next-interop.test.tsx`:
 *     - Only an uncancelled forward navigation without a scroll opt-out scrolls to the top after the destination
 *       renders.
 */
import { usePathname, useSearchParams } from 'next/navigation.js';
import { createElement, useLayoutEffect, type ComponentProps, type ReactNode } from 'react';
import NextImageModule from 'next/image.js';
import NextLinkModule from 'next/link.js';

function unwrap<T>(value: T | { readonly default: T }): T {
  return typeof value === 'object' && value !== null && 'default' in value ? value.default : value;
}

const Link: typeof NextLinkModule.default = unwrap<typeof NextLinkModule.default>(NextLinkModule);

type LinkProps = ComponentProps<typeof Link>;
type NavigateEvent = Parameters<NonNullable<LinkProps['onNavigate']>>[0];

interface PendingScroll {
  readonly pathname: string;
  readonly search: string;
  readonly top: number;
}

let pendingScroll: PendingScroll | undefined;

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', (event) => {
    const state: unknown = event.state;
    const top: unknown = state !== null && typeof state === 'object' ? Reflect.get(state, '__figScroll') : undefined;

    pendingScroll =
      typeof top === 'number' ? { pathname: window.location.pathname, search: window.location.search, top } : undefined;
  });
}

/**
 * Applies the latest navigation's scroll only once its URL has committed, after Next's own layout scroll handlers.
 *
 * @returns Nothing rendered.
 */
export function NextNavigationScroll(): ReactNode {
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params.size === 0 ? '' : `?${params.toString()}`;

  useLayoutEffect(() => {
    const pending = pendingScroll;

    if (pending === undefined || pending.pathname !== pathname || pending.search !== search) return;

    pendingScroll = undefined;
    window.scrollTo({ top: pending.top, behavior: 'instant' });
  }, [pathname, search]);

  return null;
}

function targetOf(href: LinkProps['href']): Pick<PendingScroll, 'pathname' | 'search'> {
  const target = new URL(
    typeof href === 'string' ? href : (href.pathname ?? window.location.pathname),
    window.location.href,
  );

  if (typeof href !== 'string') {
    if (href.search !== undefined && href.search !== null) target.search = href.search;
    else if (href.query !== undefined && href.query !== null) {
      target.search = '';

      for (const [key, value] of Object.entries(href.query)) {
        for (const item of Array.isArray(value) ? value : [value]) {
          if (item !== undefined && item !== null) target.searchParams.append(key, String(item));
        }
      }
    }
  }

  return { pathname: target.pathname, search: target.search };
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

      window.history.replaceState({ ...window.history.state, __figScroll: window.scrollY }, '');
      pendingScroll = { ...targetOf(href), top: 0 };
    },
  });
}

/** Resolved `next/image` component working across NodeNext ESM and Next.js bundlers. */
export const NextImage: typeof NextImageModule.default = unwrap<typeof NextImageModule.default>(NextImageModule);
