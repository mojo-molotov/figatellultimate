/**
 * Pure choreography state, geometry and asset metadata for the desktop hero CTA sunburst and comic-bubble spiral
 * (`home-cta-stage.tsx`).
 *
 *     bubble rect, CTA rect ──> bubbleFlightVector ──> { dx, dy } to CTA center
 *     count, step           ──> bubblePhasesForStep ──> hidden / visible / absorbed per bubble
 *
 * Key design decision: keeping the phase transitions and flight-vector geometry pure lets unit tests verify every
 * animation state and reset path deterministically without browser timers or layout queries.
 */
import type { CorsicamonName } from '../strollers.ts';

/** Hero mascot staged behind the primary CTA its arms open above it. */
export const HERO_MASCOT = {
  who: 'prisuttu' satisfies CorsicamonName,
  mood: 'grinning',
  frame: [376, 384],
} as const;

/** Conditions governing whether the desktop hero sunburst and spiral flight run. */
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
