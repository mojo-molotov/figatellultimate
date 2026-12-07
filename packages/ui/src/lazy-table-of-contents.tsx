'use client';

/**
 * The table of contents, loaded on demand: a chunk of its own, which only pages with sections download. Still
 * prerendered: React renders a lazy component on the server too. A chunk that fails to load (a deploy that replaced
 * it, a network gone) renders nothing: the article stays, without its table of contents, rather than a rejected
 * `React.lazy` taking the page down through the nearest error boundary.
 */
import { lazy, Suspense, type ReactNode } from 'react';

import type { TableOfContentsProps } from './table-of-contents.js';

const Lazy = lazy(async (): Promise<{ default: (props: TableOfContentsProps) => ReactNode }> => ({
  default: await import('./table-of-contents.js').then(
    (module) => module.TableOfContents,
    () => () => null,
  ),
}));

/**
 * Code-split, failure-resilient wrapper around `TableOfContents`: only pages that render it download the table of
 * contents chunk, and a failed chunk load renders nothing instead of tripping an error boundary.
 *
 * @param props - The `TableOfContents` props: headings, labels, depth bounds, side and storage key.
 * @returns The table of contents wrapped in `<Suspense fallback={null}>`, prerendered on the server and loaded lazily on the client.
 *
 * @example
 * <LazyTableOfContents headings={headings} labels={{ title: 'On this page' }} />
 */
export function LazyTableOfContents(props: TableOfContentsProps): ReactNode {
  return (
    <Suspense fallback={null}>
      <Lazy {...props} />
    </Suspense>
  );
}
