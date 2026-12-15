'use client';

/**
 * The pagination: real links, ellipses opening menus of the hidden pages, numbers for the locale.
 *
 * Key design decisions:
 *     - Real `<a href>` links (`hrefFor`): shareable pages, middle click and new tab work; a plain click navigates
 *       through the binding, without reloading.
 *     - Each ellipsis is a Radix DropdownMenu of the hidden pages; the model is the pure
 *       `paginationItems` of `@figatellultimate/facets`.
 *     - Both layouts at once, the wide one with its siblings and a narrow one without (`responsivePaginationItems`):
 *       each item marked `data-layout="wide"` or `"narrow"` when it belongs to one only, an ellipsis's menu listing, on
 *       a narrow screen (`--fig-pagination-layout: narrow`, read as it opens), the siblings hidden beside it. The
 *       stylesheet shows the one the screen has room for, so a phone's pagination fits one line; no script picks it,
 *       and nothing shifts once hydrated.
 *     - The pages around the current one (three on each side, nearest first) are loaded ahead once it shows, and a
 *       page as the pointer, the focus or a finger reaches its link (`prefetchFor`, the URL adapter's `prefetch`): a
 *       reader moving through the list, even clicking next in a burst, never waits for the network, not even on the
 *       first visit after a deployment, when no cache holds a page yet. Rejected: the next page alone, which a burst
 *       of clicks outran.
 *     - Focus follows a page change made from the pagination: the activated link may be gone.
 *     - The pagination keeps its place on the screen after a page change made from it, so that the pointer stays on
 *       the same button: a last page holding fewer items makes the page shorter or taller above the pagination. Its
 *       place is taken on the click and restored before the new page paints, by one instant scroll (never smooth, it
 *       would be a moving target), on every device. It survives a remount: a router may mount a new page, and a new
 *       pagination, for each page (Next does, keyed by its path), so the place is kept by the module, for the
 *       pagination showing the page it was taken for. Rejected: the browser's scroll anchoring, which picks an
 *       element of its own (a post of the new page, a revealed footer) and is turned off by themes for that reason.
 *     - Near the page's end its place is out of reach, and the screen stops at the end: that end is then held for a
 *       second, or until the reader moves, since a footer may still grow there (a button it shows on a long page only).
 *     - No style, no text of its own; numbers formatted for the locale (some locales do not use Latin digits).
 *     - No icon of its own either: the app may give previous and next one each (`icons`), shown beside their label
 *       (`pagination-step-icon`, `aria-hidden`; `pagination-step-label`), so that a stylesheet can show the icon alone
 *       on a narrow screen while the label stays the link's accessible name.
 *
 * Invariants, checked by `components.test.tsx`, `pagination-layout.test.tsx` (a real browser) and the example's
 * `scripts/browse.ts`:
 *     - Three pages on each side, and the hovered or focused one, load ahead, never past an end.
 *     - A modified click is left to the browser.
 *     - The pagination keeps its place on the screen across a page change that changes the page's height; where the
 *       page ends first, its footer shows in full.
 *
 * Limitation: with two paginations of one listing on a page (above and below it), after a remount the first one
 * mounted takes the place, whichever was clicked.
 */
import type { ReactNode } from 'react';

import { PaginationEllipsis } from './pagination-ellipsis.js';
import { PaginationLinks, type PaginationProps } from './pagination-links.js';

export { PaginationEllipsis, type PaginationEllipsisProps } from './pagination-ellipsis.js';
export {
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  type PaginationEllipsisPages,
  type PaginationIcons,
  type PaginationLabels,
  type PaginationLinkProps,
  type PaginationProps,
} from './pagination-links.js';

/**
 * A pagination of real links (`hrefFor`), followed without reloading, with ellipses opening menus of the hidden pages.
 *
 * @param props - The binding, the labels, the locale (for page numbers), the siblings and boundaries (1 each), the
 *   reading direction, the icons of previous and next, and optionally the parts to compose instead of the default.
 * @returns A navigation landmark; nothing for a single page. After a page change from it, focus moves to the new
 *   current page (the link that was activated may be gone).
 *
 * @example
 * <Pagination binding={binding} labels={labels.pagination} locale="fr" />
 *
 * // composed:
 * <Pagination binding={binding} labels={labels.pagination} locale="fr">
 *   <PaginationContent>
 *     <PaginationItem><PaginationPrevious /></PaginationItem>
 *     <PaginationItem><PaginationLink page={1} /></PaginationItem>
 *     <PaginationItem><PaginationEllipsis pages={[2, 3, 4]} /></PaginationItem>
 *     <PaginationItem><PaginationNext /></PaginationItem>
 *   </PaginationContent>
 * </Pagination>
 */
export function Pagination(props: PaginationProps): ReactNode {
  return <PaginationLinks {...props} ellipsis={PaginationEllipsis} />;
}
