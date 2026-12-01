/**
 * A listing's index, adapted to its volume: whole while it is small, split once it is large, the choice made at build
 * time, where every listing's size is known.
 *
 *     up to SPLIT_INDEX_AT items ──> whole: every item and its card, one file (one request, nothing more to load)
 *     beyond it                  ──> split: every item reduced to numbers (its terms' and its ranks), one small file
 *                                    + its cards in chunks of CARD_CHUNK, by default position: a view loads its own
 *
 * Key design decisions:
 *     - Chosen by volume, per listing: a small listing gains nothing from a second request, a large one everything
 *       from never loading every card (the cards are most of an index's weight).
 *     - A split index holds numbers only: each item's terms as their numbers in a dictionary sent once (`termsOf`),
 *       each sort as a rank computed at build time (`ranksOf`), so that no title nor date travels to filter or sort,
 *       and the browser's order is the build's exactly (a browser's `localeCompare` may differ from the server's).
 *     - Cards in chunks by default position (`chunkOf`), named under `cards/` beside the index (`chunkPath`): a view
 *       needs the chunks of its page's items (`chunksOf`), computed alike by the route and the browser.
 *     - Pure: no I/O; the app's route writes the files, its page reads them.
 *
 * Invariants (`index-strategy.test.ts`): whole up to the threshold, split beyond it; ranks sorting as the comparison
 * does, equals sharing one (a property); each position in its chunk, a view's chunks once each and in order (a
 * property); every term once, each item's as numbers reading back to them.
 */

/** Items a listing holds before its index is split: up to it, one file of every item and card is the cheapest. */
export const SPLIT_INDEX_AT = 200;

/** Cards a chunk holds: about two pages of a listing, a small request. */
export const CARD_CHUNK = 24;

/** How a listing's index is built: `whole` (every item and card in one file), `split` (numbers, cards in chunks). */
export type IndexStrategy = 'whole' | 'split';

/**
 * How a listing's index is built, by its volume.
 *
 * @param count - The listing's count of items.
 * @param threshold - Items it may hold whole; default `SPLIT_INDEX_AT`.
 * @returns `whole` up to the threshold, `split` beyond it.
 *
 * @example
 * indexStrategyOf(50); // 'whole'
 * indexStrategyOf(5000); // 'split'
 */
export function indexStrategyOf(count: number, threshold: number = SPLIT_INDEX_AT): IndexStrategy {
  return count > threshold ? 'split' : 'whole';
}

/**
 * Each item's rank in the order a comparison gives: sorting by the ranks sorts as the comparison would.
 *
 * @param items - The items, in any order.
 * @param compare - Their order, e.g. a title's `localeCompare` in the listing's locale.
 * @returns Each item's rank, in the items' order, from 0; equal items share their rank.
 *
 * @example
 * ranksOf(['Ciel', 'abeille', 'Banane'], (a, b) => a.localeCompare(b, 'fr')); // [2, 0, 1]
 */
export function ranksOf<T>(items: readonly T[], compare: (a: T, b: T) => number): number[] {
  const order = items.map((item, index) => ({ item, index })).sort((a, b) => compare(a.item, b.item));
  const ranks = new Array<number>(items.length).fill(0);
  let rank = 0;

  order.forEach(({ item, index }, position) => {
    const previous = order[position - 1];

    if (previous !== undefined && compare(previous.item, item) !== 0) rank += 1;

    ranks[index] = rank;
  });

  return ranks;
}

/**
 * The chunk holding a card, by its item's position in the default order.
 *
 * @param position - The item's position, from 0.
 * @param size - Cards per chunk; default `CARD_CHUNK`.
 * @returns The chunk's number, from 0.
 *
 * @example
 * chunkOf(30); // 1
 */
export function chunkOf(position: number, size: number = CARD_CHUNK): number {
  return Math.floor(Math.max(0, position) / size);
}

/**
 * The chunks a view needs, by its items' positions.
 *
 * @param positions - The positions of the items it shows, in any order.
 * @param size - Cards per chunk; default `CARD_CHUNK`.
 * @returns Their chunks' numbers, once each, in order.
 *
 * @example
 * chunksOf([30, 2, 31]); // [0, 1]
 */
export function chunksOf(positions: readonly number[], size: number = CARD_CHUNK): number[] {
  return [...new Set(positions.map((position) => chunkOf(position, size)))].sort((a, b) => a - b);
}

/**
 * A chunk's path beside its listing's index, the same for the route and the browser.
 *
 * @param chunk - The chunk's number.
 * @returns Its segments, e.g. `['cards', '3']`.
 *
 * @example
 * `${index}/${chunkPath(3).join('/')}`; // '/listing/news/bot/cards/3'
 */
export function chunkPath(chunk: number): string[] {
  return ['cards', String(chunk)];
}

/**
 * Every term of some items' lists, and each list as numbers in them: a dictionary sent once, numbers per item.
 *
 * @param lists - Each item's terms (e.g. its tags).
 * @returns The terms once each, sorted, and each list as their numbers there, in the list's order.
 *
 * @example
 * termsOf([['tuba', 'harp'], ['harp']]); // { terms: ['harp', 'tuba'], ids: [[1, 0], [0]] }
 */
export function termsOf(lists: readonly (readonly string[])[]): {
  readonly terms: readonly string[];
  readonly ids: readonly (readonly number[])[];
} {
  const terms = [...new Set(lists.flat())].sort();
  const number = new Map(terms.map((term, id) => [term, id]));

  return { terms, ids: lists.map((list) => list.map((term) => number.get(term) ?? 0)) };
}
