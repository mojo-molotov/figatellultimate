/**
 * Pure geometry and memory of the home page's deck of cards (`home-cards.tsx`).
 *
 *     place in the deck (a real number) ──> offsetOf ──> poseAt (row) or pileAt (pile) ──> how one card is seen
 *     a drag, let go ──> landingOf ──> the card that comes to the front
 *
 * Key design decisions:
 *     - Two cards per Corsicamon, side by side, in the order of their strip: its own, which shares its id, then its
 *       bonus, on what a site does out of sight (search, feeds, SEO).
 *     - The deck goes round: its place is any real number, and each card is seen by its shortest way to the front.
 *     - In the centered layout, the cards are a pile, the next ones behind the front one. It slides off to the left and
 *       uncovers the next; going back, it slides in again on top. Two cards that parted to both sides and traded places
 *       looked like a ring that turns, for a mere step to the neighbor.
 *     - In the full-width layout, the cards stand in a row and slide along it, one card away for one card of drag: the
 *       front one stays under the finger, and the next one is seen coming from its own side. No curve, no tilt, no
 *       change of depth: with them, a reader could not tell that they had gone to the next card.
 *
 * Invariants, checked by `home-cards.test.ts`:
 *     - In the pile, no two cards ever change order, and the front one keeps the pace of the drag.
 *     - In the row, cards move in a straight line at the pace of the drag, and never overlap.
 *     - A stored value written by hand or by another version unlocks only cards that exist.
 */
import { DIALOGUE_PANELS, type DialogueId, type DialoguePanelSpec } from './home-dialogue-state.ts';

/** Identifier of a card: its character's for the main one. */
export type CardId = DialogueId | `${DialogueId}-bonus`;

/** One card of the deck, and the character who gives it. */
export interface HomeCard {
  readonly id: CardId;
  readonly spec: DialoguePanelSpec;
  readonly bonus: boolean;
}

/** The deck, in order. */
export const HOME_CARDS: readonly HomeCard[] = DIALOGUE_PANELS.flatMap((spec): readonly HomeCard[] => [
  { id: spec.id, spec, bonus: false },
  { id: `${spec.id}-bonus`, spec, bonus: true },
]);

/**
 * The card a character gives with a line: its own with the last but one, its bonus with the last.
 *
 * @param id - The character talking.
 * @param left - How many lines it still has to say.
 * @returns The card, or `null` for an earlier line.
 *
 * @example
 * cardGivenBy('fiadone', 0); // 'fiadone-bonus'
 */
export function cardGivenBy(id: DialogueId, left: number): CardId | null {
  if (left === 0) return `${id}-bonus`;

  return left === 1 ? id : null;
}

/** `localStorage` key of the unlocked cards, their ids separated by spaces. */
export const HOME_CARDS_STORAGE_KEY = 'figatellultimate-home-cards';

/** How long the deck takes to bring the card beside the front one, or an unlocked one from anywhere, in milliseconds. */
export const DEAL_MS = 300;

/** The same in the pile, where the front card crosses more than its own width. */
export const PILE_DEAL_MS = 420;

/** In card widths, how far a card of the pile slides off, and the drag that does it. */
export const PILE_STEP = 1.12;

/** From this many cards away from the front, a card of the pile is not drawn. */
const PILE_HIDDEN_FROM = 3;

/** How a card rests in the pile, by its distance to the front: shift in card widths, fall in heights, tilt in degrees. */
const RESTS = [
  { shift: 0, fall: 0, tilt: 0, scale: 1 },
  { shift: 0.085, fall: 0.012, tilt: 4, scale: 0.94 },
  { shift: 0.15, fall: 0.034, tilt: 7.5, scale: 0.88 },
  { shift: 0.17, fall: 0.05, tilt: 9, scale: 0.84 },
] as const;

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

/** How one card of the pile is seen. */
export interface PilePose extends CardPose {
  /** Down, in card heights. */
  readonly y: number;
  /** In degrees, clockwise. */
  readonly tilt: number;
  readonly order: number;
}

/**
 * How a card of the pile is seen at a distance from the front.
 *
 * @param offset - Signed distance to the front, in cards.
 * @returns Its place, tilt, size, shade and order.
 *
 * @example
 * pileAt(0); // { x: 0, y: 0, tilt: 0, scale: 1, opacity: 1, shade: 0, order: 4 }
 */
export function pileAt(offset: number): PilePose {
  if (offset < 0) {
    const gone = Math.min(-offset, 1);

    // It fades at the end of its way only: the reader sees where it goes.
    return {
      x: -gone * PILE_STEP,
      y: 0,
      tilt: 0,
      scale: 1,
      opacity: Math.min(1, (1 - gone) * 2.5),
      shade: 0,
      order: PILE_HIDDEN_FROM + 2,
    };
  }

  const distance = Math.min(offset, PILE_HIDDEN_FROM);
  const near = Math.min(Math.floor(distance), RESTS.length - 2);
  const share = distance - near;
  const from = RESTS[near] ?? RESTS[0];
  const to = RESTS[near + 1] ?? from;
  const between = (start: number, end: number): number => start + (end - start) * share;

  return {
    x: between(from.shift, to.shift),
    y: between(from.fall, to.fall),
    tilt: between(from.tilt, to.tilt),
    scale: between(from.scale, to.scale),
    opacity: Math.min(1, PILE_HIDDEN_FROM - distance),
    shade: Math.min(1, distance / 2),
    order: PILE_HIDDEN_FROM + 1 - Math.ceil(distance),
  };
}

/**
 * How long the deck takes to slide, by what is left of the way: a card let go near its place arrives at once.
 *
 * @param distance - In cards.
 * @param pace - For one card.
 * @returns A duration in milliseconds.
 *
 * @example
 * dealMs(1); // 300
 */
export function dealMs(distance: number, pace: number = DEAL_MS): number {
  return pace * Math.max(0.5, Math.sqrt(Math.abs(distance)));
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
export function parseUnlocked(stored: string): readonly CardId[] {
  const names = new Set(stored.split(' '));

  return HOME_CARDS.map(({ id }) => id).filter((id) => names.has(id));
}
