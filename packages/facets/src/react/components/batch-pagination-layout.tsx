'use client';

/**
 * Where a static batch list's two controls go around its content, the page select and the ellipsis given: what
 * `BatchPagination` (its menus at hand) and `LazyBatchPagination` (its menus loaded later) both draw.
 *
 * Invariants, checked by `responsive-batch-list.test.tsx`:
 *     - A single page draws no control.
 */
import type { ComponentType, ReactNode } from 'react';

import { useBatchPagination, type BatchPaginationOptions } from '../use-batch-pagination.js';
import type { PageSelectLabels, PageSelectProps } from './page-select.js';
import {
  PaginationLinks,
  type PaginationEllipsisPages,
  type PaginationIcons,
  type PaginationLabels,
} from './pagination-links.js';

/** Props of `BatchPagination`. */
export interface BatchPaginationProps extends BatchPaginationOptions {
  readonly locale: string;
  /** Reading direction (`'ltr'` or `'rtl'`). */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Labels for the compact `PageSelect` control. */
  readonly selectLabels: PageSelectLabels;
  /** Labels for the full `Pagination` control. */
  readonly paginationLabels: PaginationLabels;
  /** Optional icons for previous and next links in `Pagination`. */
  readonly icons?: PaginationIcons | undefined;
  /** Content placed after the compact selector and before the bottom pagination. */
  readonly children?: ReactNode;
  /** Render only `'select'` or `'pagination'` so a lazy boundary can wrap controls without duplicating `children` in SSR HTML. */
  readonly part?: 'select' | 'pagination' | undefined;
  /** 1-based page number currently rendered in the list, so bottom pagination waits to restore scroll until it matches. */
  readonly renderedPage?: number | undefined;
}

/** What opens a menu in the controls: given, so that each caller decides when their code loads. */
export interface BatchPaginationMenus {
  readonly select: ComponentType<PageSelectProps>;
  readonly ellipsis: ComponentType<PaginationEllipsisPages>;
}

/**
 * The page select, the optional content, then the pagination, over one binding.
 *
 * @param props - `BatchPaginationProps`, and the two controls that open a menu.
 * @returns The controls around the content, or the one `part` names.
 *
 * @example
 * <BatchPaginationLayout {...props} menus={{ select: PageSelect, ellipsis: PaginationEllipsis }} />
 */
export function BatchPaginationLayout({
  locale,
  dir,
  selectLabels,
  paginationLabels,
  icons,
  children,
  part,
  renderedPage,
  menus: { select: Select, ellipsis },
  ...options
}: BatchPaginationProps & { readonly menus: BatchPaginationMenus }): ReactNode {
  const binding = useBatchPagination(options);
  const direction = dir === undefined ? {} : { dir };

  return (
    <>
      {part === 'pagination' ? null : <Select binding={binding} labels={selectLabels} locale={locale} {...direction} />}
      {part === undefined ? children : null}
      {part === 'select' ? null : (
        <PaginationLinks
          binding={binding}
          labels={paginationLabels}
          locale={locale}
          ready={renderedPage === undefined || renderedPage === binding.state.page}
          ellipsis={ellipsis}
          {...direction}
          {...(icons === undefined ? {} : { icons })}
        />
      )}
    </>
  );
}
