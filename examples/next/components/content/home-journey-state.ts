/**
 * Which of the home page's steps is being read, and how visible the bar's buttons are (`journey-tracker.tsx`).
 *
 *     tops of the sections, reading line ──> stepAt ──> the step the bar names
 *     share of the hero scrolled away    ──> revealAt ──> each button's opacity
 *
 * Key design decision: a step shorter than `stay` starts earlier, on the end of the one before. Its name then stays
 * long enough to be read, and a jump to any step still names that one.
 */

/**
 * The step crossing the reading line.
 *
 * @param tops - The top of each section, in order, from the top of the window.
 * @param line - The reading line, from the top of the window.
 * @param stay - The least distance scrolled under one name.
 * @returns The step's index.
 *
 * @example
 * stepAt([-500, 100, 300], 80, 300); // 1: the second section is short, so it is named 100 pixels early
 */
export function stepAt(tops: readonly number[], line: number, stay: number): number {
  let step = 0;

  for (const [index, top] of tops.entries())
    if (Math.min(top, (tops[index + 1] ?? Number.POSITIVE_INFINITY) - stay) <= line) step = index;

  return step;
}

/**
 * Where each button of the bar fades in, as shares of the way from the bar reaching the top of the window (0) to the
 * hero's own call to action leaving under it (1).
 */
export const REVEALS = {
  appearance: [0, 0.3],
  search: [0.45, 0.85],
  action: [1.2, 1.7],
} as const satisfies Record<string, readonly [number, number]>;

/**
 * How visible a button is at a point of the scroll.
 *
 * @param travelled - The share of the way scrolled, over 1 once the hero's call to action is gone.
 * @param range - Where the button starts to show, and where it is whole.
 * @returns Its opacity, from 0 to 1.
 *
 * @example
 * revealAt(0.5, [0, 1]); // 0.5
 */
export function revealAt(travelled: number, [from, to]: readonly [number, number]): number {
  return Math.min(1, Math.max(0, (travelled - from) / (to - from)));
}
