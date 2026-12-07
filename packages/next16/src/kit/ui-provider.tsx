'use client';

/**
 * Next.js 16 provider wiring `next/link` and `next/image` into `@figatellultimate/ui`'s `UiProvider` in a single
 * client boundary.
 *
 * Key design decision: a page reached with the `#top` fragment (the links a phone's scroll-loaded archive gives, see
 * `archive-list.tsx`) drops it from the address once there, the frame after the browser took the reader to the top:
 * the address the reader shares or bookmarks is the page's own, never `…#top`. The history entry's state, Next's own,
 * is kept as it is.
 *
 * Invariant (`kit.test.tsx`): a page reached with `#top` loses it, its history state kept; any other fragment stays.
 */
import { UiProvider, type ImageProps, type LinkProps } from '@figatellultimate/ui';
import { usePathname } from 'next/navigation.js';
import { useEffect, type ReactNode } from 'react';

import { NextErrorProvider, type NextErrorContextValue } from './error-page.js';
import { NextImage, NextLink } from './next-interop.js';

function NextLinkAdapter({ onClick, onMouseEnter, onTouchStart, ...rest }: LinkProps): ReactNode {
  return (
    <NextLink
      {...rest}
      {...(onClick === undefined ? {} : { onClick })}
      {...(onMouseEnter === undefined ? {} : { onMouseEnter })}
      {...(onTouchStart === undefined ? {} : { onTouchStart })}
    />
  );
}

function NextImageAdapter({ fill, width, height, sizes, ...rest }: ImageProps): ReactNode {
  return (
    <NextImage
      {...rest}
      {...(fill === undefined ? {} : { fill })}
      {...(width === undefined ? {} : { width })}
      {...(height === undefined ? {} : { height })}
      {...(sizes === undefined ? {} : { sizes })}
    />
  );
}

/** Drops a `#top` fragment from the address of each page reached with it, once the browser has taken it to the top. */
function useDropTopFragment(): void {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash !== '#top') return;

    // Two frames: past the browser's and Next's own scroll to the fragment, which reads it.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      });
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [pathname]);
}

/** Props of `NextUiProvider`. */
export interface NextUiProviderProps {
  /** Optional server-translated error boundary labels and home URL for `<NextErrorPage>`. */
  readonly error?: NextErrorContextValue | undefined;
  readonly children: ReactNode;
}

/**
 * Provides Next.js's `Link` and `Image` components to every `@figatellultimate/ui` component in a single client
 * boundary, keeping layouts mounted across client navigations and serving resized modern image formats.
 *
 * @param props - Optional error boundary context and the app tree to wrap.
 * @returns The children wrapped in `UiProvider` (and `NextErrorProvider` when `error` is provided).
 *
 * @example
 * <NextUiProvider>{children}</NextUiProvider>
 */
export function NextUiProvider({ error, children }: NextUiProviderProps): ReactNode {
  useDropTopFragment();

  return (
    <UiProvider link={NextLinkAdapter} image={NextImageAdapter}>
      {error === undefined ? children : <NextErrorProvider value={error}>{children}</NextErrorProvider>}
    </UiProvider>
  );
}
