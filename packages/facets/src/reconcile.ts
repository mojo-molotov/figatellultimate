/**
 * Page reconciliation: which page a listing shows after a filter, a sort or a page change. Two strategies, pure
 * functions of the states before and after: `keepReadingPosition` (the default) and `backToFirstPage`.
 *
 * Decision table of `keepReadingPosition` (replayed by `transitions.test.ts`):
 *     action              selection after   page
 *     ─────────────────   ───────────────   ─────────────────────────────────────────────────────
 *     page                any               the page asked for (clamped), settled by the engine for every
 *                                           strategy; the remembered page kept while no selection
 *     sort                any               page 1, nothing remembered
 *     clear (all facets)  none              page 1, nothing remembered
 *     add a value         some              follows the first visible element (filtered out: the next one
 *                                           listed, else the last before it); remembers the page before
 *                                           the first selection
 *     remove / clear one  some              keeps the page if the slices overlap, else follows
 *     remove / clear one  none              the remembered page, else keeps or follows
 *
 * Key design decisions:
 *     - A strategy is injected (`FacetedCollection.reconcile`), never hard-coded: apps pick the behavior by name.
 *     - Strategies see keys only, never elements: no refs, direction enum or effects;
 *       here it is a function tested on a table.
 */
import type { Reconcile, ReconcileInput } from './types.js';

const hasSelection = (facets: Readonly<Record<string, readonly string[]>>): boolean =>
  Object.values(facets).some((values) => values.length > 0);

const pageOf = (index: number, perPage: number): number => Math.floor(index / perPage) + 1;
const pagesOf = (count: number, perPage: number): number => Math.max(1, Math.ceil(count / perPage));

const sliceOf = (order: readonly string[], page: number, perPage: number): readonly string[] =>
  order.slice((page - 1) * perPage, page * perPage);

/**
 * The page holding the reader's place in the new order: the first previously visible element; filtered out, the next
 * one the new order still lists; none after it, the last one before it; page 1 with nothing to follow.
 */
function follow({ previousKeys, previousOrder, nextOrder, perPage }: ReconcileInput): number {
  const first = previousKeys[0];
  const start = first === undefined ? -1 : previousOrder.indexOf(first);

  if (start === -1) return 1;

  const positions = new Map(nextOrder.map((key, index) => [key, index]));
  const after = previousOrder.slice(start).find((key) => positions.has(key));

  const before = previousOrder
    .slice(0, start)
    .reverse()
    .find((key) => positions.has(key));

  const index = positions.get(after ?? before ?? '');

  return index === undefined ? 1 : pageOf(index, perPage);
}

const clampPage = (page: number, max: number): number =>
  Math.min(Number.isFinite(page) ? Math.max(1, Math.trunc(page)) : 1, max);

/** Keep the page when the old and new slices share an element, follow the first element otherwise. */
function keepOrFollow(input: ReconcileInput): number {
  const { before, previousKeys, nextOrder, perPage } = input;
  const page = clampPage(before.page, pagesOf(nextOrder.length, perPage));
  const shared = sliceOf(nextOrder, page, perPage).some((key) => previousKeys.includes(key));

  return shared ? page : follow(input);
}

/**
 * Keeps the reader's place while filtering by facets: the default reconciliation.
 *
 * - A sort change or resetting every facet at once (`{ type: 'clear' }`) returns directly to page 1, forgetting any
 *   remembered page.
 * - An added facet value follows the first element that was visible: the page now holding it; when it is filtered
 *   out, the page of the next element still listed (the last one before it when none after remains), never page 1
 *   for a reader who was further.
 * - A removed value (or clearing a single facet) keeps the page when the old and new slices share an element, follows
 *   the first one otherwise, and restores the page remembered before the first selection when no filter remains.
 * - Paginating during a selection forgets that page.
 *
 * @param input - The states before and after, the keys visible before, every key after, the page size.
 * @returns The page, and the page to remember while a selection lasts.
 *
 * @example
 * // On page 3 with no selection, a value is checked: its page follows the first visible post, and page 3 is
 * // remembered; unchecking it later comes back to page 3, while resetting all filters or changing sort goes to page 1.
 * defineFacetedCollection({ ...definition }); // keepReadingPosition is the default
 */
export const keepReadingPosition: Reconcile = (input) => {
  const { before, after, action, nextOrder, perPage } = input;
  const pages = pagesOf(nextOrder.length, perPage);
  const selectedBefore = hasSelection(before.facets);
  const selectedAfter = hasSelection(after.facets);

  if (action.type === 'page') {
    const page = clampPage(action.page, pages);

    return { page, remembered: selectedAfter ? undefined : before.remembered };
  }

  // Changing sort order or resetting every facet at once always starts fresh on page 1.
  if (action.type === 'sort' || (action.type === 'clear' && action.facet === undefined)) return { page: 1 };

  if (!selectedAfter) {
    const restored = before.remembered;

    return { page: restored === undefined ? keepOrFollow(input) : Math.min(restored, pages) };
  }

  // The page before the first selection, kept while a selection lasts.
  const remembered = selectedBefore ? before.remembered : before.page;

  const removed =
    action.type === 'clear' || (before.facets[action.facet] ?? []).length > (after.facets[action.facet] ?? []).length;

  return { page: removed ? keepOrFollow(input) : follow(input), remembered };
};

/**
 * Back to page 1: a filter, a clear or a sort shows the first page; a page change goes to the page asked for, within
 * bounds; nothing is remembered. The alternative to `keepReadingPosition`.
 *
 * @param input - The action, every key after it, the page size.
 * @returns The page.
 *
 * @example
 * defineFacetedCollection({ ...definition, reconcile: backToFirstPage });
 */
export const backToFirstPage: Reconcile = ({ action, nextOrder, perPage }) => ({
  page: action.type === 'page' ? clampPage(action.page, pagesOf(nextOrder.length, perPage)) : 1,
});
