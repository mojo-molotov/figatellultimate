'use client';

/**
 * Next.js 16 provider wiring `next/link` and `next/image` into `@figatellultimate/ui`'s `UiProvider` in a single
 * client boundary.
 */
import { BatchScrollContext } from '@figatellultimate/facets/react';
import { UiProvider, type ImageProps, type LinkProps } from '@figatellultimate/ui';
import { Suspense, type ReactNode } from 'react';

import { NextErrorProvider, type NextErrorContextValue } from './error-page.js';
import {
  coordinateBatchScroll,
  NextImage,
  NextLink,
  NextNavigationScroll,
  useHistoryTraversals,
} from './next-interop.js';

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
  useHistoryTraversals();

  return (
    <UiProvider link={NextLinkAdapter} image={NextImageAdapter}>
      <BatchScrollContext value={coordinateBatchScroll}>
        {error === undefined ? children : <NextErrorProvider value={error}>{children}</NextErrorProvider>}
        <Suspense fallback={null}>
          <NextNavigationScroll />
        </Suspense>
      </BatchScrollContext>
    </UiProvider>
  );
}
