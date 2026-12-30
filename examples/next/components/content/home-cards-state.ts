/**
 * Pure geometry and memory of the home page's deck of cards (`home-cards.tsx`).
 *
 *     place in the deck (a real number) ──> offsetOf ──> poseAt ──> how one card is seen
 *     a drag, let go ──> landingOf ──> the card that comes to the front
 *
 * Key design decisions:
 *     - One card per Corsicamon, in the order of their strip: a character and its card share an id.
 *     - The deck goes round: its place is any real number, and each card is seen by its shortest way to the front.
 *     - The front card and the one replacing it part to both sides, and change order where they no longer overlap: a
 *       card never passes through another.
 *
 * Invariants, checked by `home-cards.test.ts`:
 *     - Two cards that trade the front are a whole card apart when their order changes.
 *     - A stored value written by hand or by another version unlocks only cards that exist.
 */
import { DIALOGUE_IDS, type DialogueId } from './home-dialogue-state.ts';

/** `localStorage` key of the unlocked cards, their ids separated by spaces. */
export const HOME_CARDS_STORAGE_KEY = 'figatellultimate-home-cards';

/** How long after a character starts talking its card turns over, in milliseconds: the time to read a few words. */
export const UNLOCK_DELAY_MS = 700;

/** How long the deck takes to bring another card to the front, in milliseconds. */
export const DEAL_MS = 520;

/** In card widths, the drag that brings the next card: the front one then follows the finger. */
export const DRAG_SPAN = 1.4;

/** From this many cards away from the front, a card is not drawn. */
const HIDDEN_FROM = 3;

/** How a card rests, by its distance to the front: shift in card widths, fall in card heights, tilt in degrees. */
const RESTS = [
  { shift: 0, fall: 0, tilt: 0, scale: 1 },
  { shift: 0.085, fall: 0.012, tilt: 4, scale: 0.94 },
  { shift: 0.15, fall: 0.034, tilt: 7.5, scale: 0.88 },
  { shift: 0.17, fall: 0.05, tilt: 9, scale: 0.84 },
] as const;

/** Of the width of a card, how far each of two cards goes aside at the middle of their exchange. */
const ASIDE = 0.52;

/** How one card is seen. */
export interface CardPose {
  /** Sideways, in card widths. */
  readonly x: number;
  /** Down, in card heights. */
  readonly y: number;
  /** In degrees, clockwise. */
  readonly tilt: number;
  readonly scale: number;
  readonly opacity: number;
  /** How much the card is in the shade of those before it, from `0` to `1`. */
  readonly shade: number;
  readonly order: number;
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
 * @returns Its place, tilt, size and order.
 *
 * @example
 * poseAt(0); // { x: 0, y: 0, tilt: 0, scale: 1, opacity: 1, shade: 0, order: 4 }
 */
export function poseAt(offset: number): CardPose {
  const distance = Math.min(Math.abs(offset), HIDDEN_FROM);
  const side = Math.sign(offset);
  const near = Math.min(Math.floor(distance), RESTS.length - 2);
  const share = distance - near;
  const from = RESTS[near] ?? RESTS[0];
  const to = RESTS[near + 1] ?? from;
  const between = (start: number, end: number): number => start + (end - start) * share;
  const aside = distance < 1 ? Math.sin(Math.PI * distance) * ASIDE : 0;

  return {
    x: side * (between(from.shift, to.shift) + aside) || 0,
    y: between(from.fall, to.fall),
    tilt: side * between(from.tilt, to.tilt) || 0,
    scale: between(from.scale, to.scale),
    opacity: Math.min(1, HIDDEN_FROM - distance),
    shade: Math.min(1, distance / 2),
    order: HIDDEN_FROM + 1 - Math.round(distance),
  };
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
