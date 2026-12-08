/**
 * The media queries the effects share, internal to the package: what a desktop is, and when motion plays.
 *
 * Key design decision: `animates` is the one definition of a desktop with motion allowed, the same one the design
 * system's theme toggle reads. The glow, the sparkles and the site theme's blur then agree on what a touch screen or
 * reduced motion turns off.
 *
 * Invariants, checked by the test each one names:
 *     - The effects load with a mouse only (`effects.test.tsx`).
 *     - The site theme changes at once on a touch screen or with reduced motion (`site-theme-transition.test.ts`).
 */

/** A mouse or a trackpad: the glow follows it. */
export const DESKTOP_MEDIA = '(hover: hover) and (pointer: fine)';

/** The visitor asks for less motion. */
export const REDUCED_MOTION_MEDIA = '(prefers-reduced-motion: reduce)';

/**
 * Whether motion plays: on a desktop (a mouse or a trackpad), motion allowed.
 *
 * @returns `false` on a touch screen or with reduced motion.
 */
export const animates = (): boolean =>
  window.matchMedia(DESKTOP_MEDIA).matches && !window.matchMedia(REDUCED_MOTION_MEDIA).matches;
