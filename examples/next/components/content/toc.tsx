'use client';

/**
 * The table of contents, loaded on demand: a chunk of its own, which only pages with sections download. Still
 * prerendered: React renders a lazy component on the server too. A chunk that fails to load (a deploy that replaced
 * it, a network gone) renders nothing: the article stays, without its table of contents, rather than a rejected
 * `React.lazy` taking the page down through the nearest error boundary.
 */
import type { TableOfContentsProps } from '@figatellultimate/ui';
import { lazy, type ReactNode } from 'react';

const Lazy = lazy(async (): Promise<{ default: (props: TableOfContentsProps) => ReactNode }> => ({
  default: await import('@figatellultimate/ui').then(
    (module) => module.TableOfContents,
    () => () => null,
  ),
}));

/**
 * The page's table of contents.
 *
 * @param props - The `TableOfContents` props: the headings and the labels.
 * @returns The table of contents, its links in the HTML.
 */
export function Toc(props: TableOfContentsProps): ReactNode {
  return <Lazy {...props} />;
}
