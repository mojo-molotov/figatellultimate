/**
 * Pure geometry and memory of the home page's deck of cards (`home-cards.tsx`).
 *
 *     place in the deck (a real number) ──> offsetOf ──> poseAt ──> how one card is seen
 *     a drag, let go ──> landingOf ──> the card that comes to the front
 *
 * Key design decisions:
 *     - One card per Corsicamon, in the order of their strip: a character and its card share an id.
 *     - The deck goes round: its place is any real number, and each card is seen by its shortest way to the front.
 *     - The cards stand in a row and slide along it, one card away for one card of drag: the front one stays under the
 *       finger, and the next one is seen coming from its own side. No curve, no tilt, no change of depth: with them, a
 *       reader could not tell that they had gone to the next card.
 *
 * Invariants, checked by `home-cards.test.ts`:
 *     - Cards move in a straight line at the pace of the drag, and never overlap.
 *     - A stored value written by hand or by another version unlocks only cards that exist.
 */
import { DIALOGUE_IDS, type DialogueId } from './home-dialogue-state.ts';

/** `localStorage` key of the unlocked cards, their ids separated by spaces. */
export const HOME_CARDS_STORAGE_KEY = 'figatellultimate-home-cards';

/** How long after a character starts talking its card turns over, in milliseconds: the time to read a few words. */
export const UNLOCK_DELAY_MS = 700;

/** How long the deck takes to bring the card beside the front one, in milliseconds. */
const DEAL_MS = 300;

/** From one card to the next, in card widths: the card itself, then the gap. A drag of as much brings the next one. */
export const CARD_STEP = 1.04;

/** From this many cards away from the front, a card is not drawn. */
const HIDDEN_FROM = 2;

/** How much smaller the cards beside the front one are. */
const BESIDE_SCALE = 0.94;

/** How one card is seen. */
export interface CardPose {
  /** Sideways, in card widths. */
  readonly x: number;
  readonly scale: number;
  readonly opacity: number;
  /** How much the card is in the shade, from `0` at the front to `1`. */
  readonly shade: number;
}

/**
 * How far a card is from the front, by the shortest way round the deck.
 *
 * @param index - The card's rank.
 * @param place - The rank at the front, between two cards while the deck moves.
 * @param count - Number of cards.
 * @returns A signed distance, positive on the right.
 *
 * @example
 * offsetOf(7, 0, 8); // -1
 */
export function offsetOf(index: number, place: number, count: number): number {
  const turn = (((index - place) % count) + count) % count;

  return turn > count / 2 ? turn - count : turn;
}

/**
 * How a card is seen at a distance from the front.
 *
 * @param offset - Signed distance to the front, in cards.
 * @returns Its place in the row, its size and its shade.
 *
 * @example
 * poseAt(0); // { x: 0, scale: 1, opacity: 1, shade: 0 }
 */
export function poseAt(offset: number): CardPose {
  const distance = Math.min(Math.abs(offset), HIDDEN_FROM);
  const beside = Math.min(distance, 1);

  return {
    x: offset * CARD_STEP || 0,
    scale: 1 - (1 - BESIDE_SCALE) * beside,
    opacity: Math.min(1, HIDDEN_FROM - distance),
    shade: beside,
  };
}

/**
 * How long the deck takes to slide, by what is left of the way: a card let go near its place arrives at once.
 *
 * @param distance - In cards.
 * @returns A duration in milliseconds.
 *
 * @example
 * dealMs(1); // 300
 */
export function dealMs(distance: number): number {
  return DEAL_MS * Math.max(0.5, Math.sqrt(Math.abs(distance)));
}

/**
 * The place the deck goes to once a drag is let go: the next card for a flick or a drag past a fifth of the way.
 *
 * @param from - The place it was dragged from.
 * @param place - The place it was let go at.
 * @param speed - In cards per second, positive toward the next one.
 * @returns A whole place, one card away at most.
 *
 * @example
 * landingOf(2, 2.1, 1.5); // 3
 */
export function landingOf(from: number, place: number, speed: number): number {
  const moved = place - from;

  if (Math.abs(speed) > 0.6 && Math.sign(speed) === Math.sign(moved)) return from + Math.sign(moved);

  return Math.abs(moved) > 0.2 ? from + Math.sign(moved) : from;
}

/**
 * Reads the unlocked cards from their stored value.
 *
 * @param stored - What `HOME_CARDS_STORAGE_KEY` holds.
 * @returns The ids of cards that exist, in the order of the deck.
 *
 * @example
 * parseUnlocked('fiadone napoleon fiadone'); // ['fiadone']
 */
export function parseUnlocked(stored: string): readonly DialogueId[] {
  const names = new Set(stored.split(' '));

  return DIALOGUE_IDS.filter((id) => names.has(id));
}
