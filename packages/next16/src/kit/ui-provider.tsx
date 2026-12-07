'use client';

/**
 * Next.js 16 provider wiring `next/link` and `next/image` into `@figatellultimate/ui`'s `UiProvider` in a single
 * client boundary.
 *
 * Key design decision: a page reached with the `#top` fragment (the links a phone's scroll-loaded archive gives, see
 * `archive-list.tsx`) drops it from the address at the reader's first touch, click, wheel or key on the page, so the
 * address they share or bookmark from the page is its own. Not sooner: Safari on iOS keeps taking a page to its
 * fragment as its layout settles, until the reader acts; dropped two frames after arrival, the fragment was gone
 * before Safari's late scroll, which then left the article at the archive's place, its bottom. The history entry's
 * state, Next's own, is kept as it is. Limitation: shared from Safari's own toolbar before any touch on the page, the
 * address still carries `#top`, which opens the page at its top.
 *
 * Invariant (`kit.test.tsx`): a page reached with `#top` keeps it until the reader acts, then loses it, its history
 * state kept; any other fragment stays.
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

/** The reader's own actions on a page, after which the browser no longer takes it to its fragment. */
const READER_ACTIONS = ['pointerdown', 'wheel', 'keydown'] as const;

/** Drops a `#top` fragment from the address of each page reached with it, at the reader's first action there. */
function useDropTopFragment(): void {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash !== '#top') return;

    const drop = (): void => {
      stop();

      if (window.location.hash === '#top')
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    };
    const stop = (): void => {
      for (const action of READER_ACTIONS) window.removeEventListener(action, drop, true);
    };

    for (const action of READER_ACTIONS) window.addEventListener(action, drop, { capture: true, passive: true });

    return stop;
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
