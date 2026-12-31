/** Which button of the row of Corsicamons says that it scrolls, and how (`home-dialogue-rail.tsx`). */

/** Where a box starts and ends, in pixels from the window's left edge. */
interface Span {
  readonly left: number;
  readonly right: number;
}

/** A few jolts to the left, each weaker than the last. They stay within the gap between two buttons. */
export const JOLTS = {
  keyframes: [
    { translate: '0 0' },
    { translate: '-7px 0', offset: 0.16 },
    { translate: '0 0', offset: 0.34 },
    { translate: '-5px 0', offset: 0.5 },
    { translate: '0 0', offset: 0.68 },
    { translate: '-3px 0', offset: 0.82 },
    { translate: '0 0' },
  ],
  duration: 1100,
} as const;

/** The next button, out of view, comes in over the last one, stays a moment, then goes back where it was. */
export const PEEK = {
  keyframes: (distance: number): Keyframe[] => [
    { translate: '0 0', easing: 'cubic-bezier(0.3, 0, 0.2, 1)' },
    { translate: `${String(-distance)}px 0`, offset: 0.36, easing: 'linear' },
    { translate: `${String(-distance)}px 0`, offset: 0.56, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
    { translate: '0 0' },
  ],
  duration: 1600,
} as const;

/** Pixels of the next button that a peek shows: its face. */
const PEEK_WIDTH = 52;

/** Pixels of a button that must show for its jolts to be seen. */
const ENOUGH = 28;

/** Pixels of the row out of view on the right. Under 8, it is at its end: a browser rounds the end of a scroll. */
function leftOver(row: Span, buttons: readonly Span[]): number {
  const over = (buttons.at(-1)?.right ?? 0) - row.right;

  return over < 8 ? 0 : over;
}

/**
 * The last button in view, while the row goes on past its right edge.
 *
 * @param row - The visible part of the row.
 * @param buttons - Its buttons, in order.
 * @returns The button's place, or `undefined` at the end of the row.
 *
 * @example
 * lastInView({ left: 0, right: 100 }, [{ left: 0, right: 60 }, { left: 68, right: 130 }]); // 1
 */
export function lastInView(row: Span, buttons: readonly Span[]): number | undefined {
  if (leftOver(row, buttons) === 0) return undefined;

  const last = buttons.filter(({ left }) => left + ENOUGH <= row.right).length - 1;

  return last === -1 ? undefined : last;
}

/**
 * The next button, still out of view, and how far it comes in.
 *
 * @param row - The visible part of the row.
 * @param buttons - Its buttons, in order.
 * @returns Its place and a distance in pixels, or `undefined` when no other button is waiting.
 *
 * @example
 * peek({ left: 0, right: 100 }, [{ left: 0, right: 90 }, { left: 98, right: 300 }]); // { index: 1, distance: 50 }
 */
export function peek(row: Span, buttons: readonly Span[]): { index: number; distance: number } | undefined {
  const index = (lastInView(row, buttons) ?? buttons.length) + 1;
  const next = buttons[index];

  return next === undefined ? undefined : { index, distance: next.left - row.right + PEEK_WIDTH };
}

/**
 * Rest before the row moves again: between 2 and 3.5 seconds.
 *
 * @param draw - A number from `Math.random()`.
 * @returns A delay in milliseconds.
 *
 * @example
 * hintDelay(0); // 2000
 */
export function hintDelay(draw: number): number {
  return 2000 + draw * 1500;
}
