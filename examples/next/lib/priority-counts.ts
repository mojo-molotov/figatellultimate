/**
 * Client-safe card priority thresholds: how many cards each page kind shows eagerly on mobile and desktop.
 * Server components import `cardPriority` from `./priority` to emit desktop-only `<link rel="preload" media>`;
 * client components import `isEagerCard` here so they never pull `next/image`'s `getImageProps` or `ReactDOM.preload`.
 */
import { CATEGORY_CARD_IMAGE_SIZES } from '@figatellultimate/themes';

export { CATEGORY_CARD_IMAGE_SIZES };

/** Each kind of page's count, on a phone and on a desktop (at least as many). */
export const PRIORITY_CARDS = {
  /** The blog's own page: its categories. */
  blog: { mobile: 1, desktop: 4 },
  /** A category: its subcategories' sections, counted across them. */
  category: { mobile: 1, desktop: 4 },
  /** A subcategory: its posts. */
  subcategory: { mobile: 1, desktop: 2 },
  /** An author's page: their posts, under their bio. */
  author: { mobile: 1, desktop: 2 },
  /** A series' page: its parts, in reading order. */
  series: { mobile: 1, desktop: 2 },
  /** A section's page (`/docs`): its pages, subfolder headings aside. */
  section: { mobile: 1, desktop: 2 },
} as const satisfies Readonly<Record<string, { readonly mobile: number; readonly desktop: number }>>;

/** A kind of page showing cards. */
export type CardsPage = keyof typeof PRIORITY_CARDS;

/**
 * Whether a card at `rank` loads eagerly on every screen (client-safe: emits no preload `<link>`).
 *
 * @param page - The kind of page.
 * @param rank - The card's rank on the page, from 0.
 * @returns `true` for a card among a phone's first.
 *
 * @example
 * isEagerCard('subcategory', 0); // true
 */
export function isEagerCard(page: CardsPage, rank: number): boolean {
  return rank < PRIORITY_CARDS[page].mobile;
}
