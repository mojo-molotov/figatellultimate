/**
 * How a call to action draws the eye while nobody uses it: a rebound after each random rest, now and then with a glint
 * across the button (`call-to-action.tsx`).
 */

/** One rebound of the button at rest, wide enough to be seen beside the hero's swinging mascot. */
export const CTA_PULSE = {
  keyframes: [
    { scale: 1 },
    { scale: 1.12, offset: 0.25 },
    { scale: 0.96, offset: 0.5 },
    { scale: 1.05, offset: 0.72 },
    { scale: 1 },
  ],
  duration: 900,
} as const;

/** One light crossing the button, from its left edge to its right one. */
export const CTA_GLINT = {
  keyframes: [{ translate: '-130% 0' }, { translate: '330% 0' }],
  duration: 850,
} as const;

/**
 * Rest before the button's next rebound: between 2 and 5 seconds, so that the pulse never settles into a rhythm.
 *
 * @param draw - A number from `Math.random()`.
 * @returns A delay in milliseconds.
 *
 * @example
 * ctaPulseDelay(0.5); // 3500
 */
export function ctaPulseDelay(draw: number): number {
  return 2000 + draw * 3000;
}

/**
 * Whether a glint comes with this rebound: one time in two.
 *
 * @param draw - A number from `Math.random()`.
 * @returns `true` when the light crosses the button.
 *
 * @example
 * ctaGlints(0.2); // true
 */
export function ctaGlints(draw: number): boolean {
  return draw < 0.5;
}
