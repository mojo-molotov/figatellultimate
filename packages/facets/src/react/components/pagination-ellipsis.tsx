'use client';

/**
 * A pagination's ellipsis: a Radix DropdownMenu of the pages it hides, each a real link.
 *
 * Key design decisions:
 *     - In its own module: the pagination's links need no menu, and `LazyBatchPagination` draws them at once while this
 *       one, with Radix's menu, loads.
 *
 * Invariants, checked by `components.test.tsx`:
 *     - Its menu lists the hidden pages, and on a narrow screen the siblings hidden beside it too.
 */
import { usePopupState } from '@figatellultimate/dismiss/react';
import { DropdownMenu } from 'radix-ui';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';

import { revealNextMenuItem } from '../menu-navigation.js';
import { usePaginationPart, type PaginationEllipsisPages } from './pagination-links.js';

/**
 * The custom property a stylesheet sets to `narrow` where it shows the narrow layout (`data-layout="narrow"`), read on
 * an ellipsis as its menu opens: the breakpoint stays the stylesheet's.
 */
const LAYOUT_PROPERTY = '--fig-pagination-layout';

/** An ellipsis's props: a Radix DropdownMenu trigger's, plus the pages it hides. */
export interface PaginationEllipsisProps extends ComponentProps<typeof DropdownMenu.Trigger>, PaginationEllipsisPages {}

/**
 * An ellipsis' menu items, built only as the menu opens: rendered inside its content, which Radix mounts while open,
 * so that a closed menu of hundreds of hidden pages computes none of their links.
 */
function EllipsisItems({ pages }: { readonly pages: readonly number[] }): ReactNode {
  const { binding, labels, go, format } = usePaginationPart('PaginationEllipsis');

  return pages.map((page) => (
    <DropdownMenu.Item key={page} asChild data-slot="pagination-ellipsis-item">
      <a href={binding.hrefFor({ type: 'page', page })} aria-label={labels.page(page)} onClick={go(page)}>
        {format(page)}
      </a>
    </DropdownMenu.Item>
  ));
}

/**
 * An ellipsis: a menu button listing the pages it hides, each a real link.
 *
 * @param props - The hidden pages (and those it hides on a narrow screen), and the trigger's props; `children` replace the "…".
 * @returns The menu, named by the labels' `more`.
 *
 * @example
 * <PaginationItem><PaginationEllipsis pages={[2, 3, 4]} /></PaginationItem>
 */
export function PaginationEllipsis({
  pages,
  narrowPages = pages,
  children,
  ref,
  ...props
}: PaginationEllipsisProps): ReactNode {
  const { labels, consumeNavigated } = usePaginationPart('PaginationEllipsis');
  const trigger = useRef<HTMLButtonElement>(null);

  const setTrigger = (element: HTMLButtonElement | null): void => {
    trigger.current = element;

    if (typeof ref === 'function') ref(element);
    else if (ref !== undefined && ref !== null) ref.current = element;
  };

  // The layout the stylesheet shows, synced after mount and on resize so the closed trigger's `aria-label` also names
  // the sibling pages hidden beside it on narrow screens (WCAG 4.1.2).
  const [narrow, setNarrow] = useState(false);
  const listed = narrow ? narrowPages : pages;

  const syncNarrow = (): void => {
    if (trigger.current !== null)
      setNarrow(getComputedStyle(trigger.current).getPropertyValue(LAYOUT_PROPERTY).trim() === 'narrow');
  };

  const popup = usePopupState({
    onOpenChange: (open) => {
      if (open) syncNarrow();
    },
  });

  useEffect(() => {
    syncNarrow();
    window.addEventListener('resize', syncNarrow);

    return () => {
      window.removeEventListener('resize', syncNarrow);
    };
  }, []);

  return (
    <DropdownMenu.Root {...popup}>
      <DropdownMenu.Trigger
        ref={setTrigger}
        data-slot="pagination-ellipsis"
        aria-label={labels.more(listed)}
        {...props}
      >
        {children ?? <span aria-hidden>…</span>}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          data-slot="pagination-ellipsis-content"
          onKeyDownCapture={revealNextMenuItem}
          onCloseAutoFocus={(event) => {
            // The pagination moves focus to the new current page instead.
            if (consumeNavigated()) event.preventDefault();
          }}
        >
          <EllipsisItems pages={listed} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
