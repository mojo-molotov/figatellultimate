/**
 * Pure choreography state and asset metadata for the desktop hero CTA sunburst and comic-bubble spiral
 * (`home-cta-stage.tsx`).
 */
import type { CorsicamonName } from '../strollers.ts';

/** Hero mascot staged behind the primary CTA its arms open above it. */
export const HERO_MASCOT = {
  who: 'prisuttu' satisfies CorsicamonName,
  mood: 'grinning',
  frame: [376, 384],
} as const;

/** One soft rebound of the button at rest. */
export const CTA_PULSE = {
  keyframes: [
    { scale: 1 },
    { scale: 1.045, offset: 0.3 },
    { scale: 0.993, offset: 0.55 },
    { scale: 1.009, offset: 0.75 },
    { scale: 1 },
  ],
  duration: 900,
} as const;

/**
 * Rest before the button's next rebound: between 3 and 7 seconds, so that the pulse never settles into a rhythm.
 *
 * @param draw - A number from `Math.random()`.
 * @returns A delay in milliseconds.
 *
 * @example
 * ctaPulseDelay(0.5); // 5000
 */
export function ctaPulseDelay(draw: number): number {
  return 3000 + draw * 4000;
}

/** Conditions governing whether the desktop hero sunburst and bubble wave run. */
export interface HeroChoreographyGate {
  readonly desktop: boolean;
  readonly finePointer: boolean;
  readonly reducedMotion: boolean;
}

/**
 * Whether desktop hover/focus choreography should run instead of the lightweight static chips.
 *
 * @param gate - Desktop width, fine-pointer capability and reduced-motion preference.
 * @returns `true` only on wide screens with fine pointer and motion allowed.
 *
 * @example
 * shouldRunHeroChoreography({ desktop: true, finePointer: true, reducedMotion: false }); // true
 */
export function shouldRunHeroChoreography({ desktop, finePointer, reducedMotion }: HeroChoreographyGate): boolean {
  return desktop && finePointer && !reducedMotion;
}
