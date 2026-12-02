/**
 * How many previews each kind of page loads at once, in its order, on a phone and on a desktop: the cards in view on
 * arrival, whose images make its largest contentful paint; every card after them loads lazily. Delegates the
 * desktop-only `<link rel="preload" media>` mechanics to `cardImagePriority` of `@figatellultimate/next16/images`.
 */
import { cardImagePriority, DEFAULT_DESKTOP_MEDIA } from '@figatellultimate/next16/images';
import { ENTRY_CARD_IMAGE_SIZES } from '@figatellultimate/ui';

import { CATEGORY_CARD_IMAGE_SIZES, PRIORITY_CARDS, type CardsPage } from './priority-counts';

export { CATEGORY_CARD_IMAGE_SIZES, PRIORITY_CARDS, type CardsPage };

/** Where a desktop starts: the cards beyond a phone's count are preloaded from this width on. */
export const DESKTOP_MEDIA = DEFAULT_DESKTOP_MEDIA;

/**
 * Whether a card loads its image at once on every screen; one a desktop shows on arrival but a phone does not is
 * preloaded for a desktop only, its image staying lazy.
 *
 * @param page - The kind of page.
 * @param rank - The card's rank on the page, from 0.
 * @param image - The card's image, if any.
 * @returns `true` for a card among a phone's first: its image eager, with a high priority.
 */
export function cardPriority(page: CardsPage, rank: number, image: string | undefined): boolean {
  const { mobile, desktop } = PRIORITY_CARDS[page];
  const sizes = page === 'category' ? CATEGORY_CARD_IMAGE_SIZES : ENTRY_CARD_IMAGE_SIZES;

  return cardImagePriority({ rank, mobile, desktop, src: image, sizes, media: DESKTOP_MEDIA });
}
