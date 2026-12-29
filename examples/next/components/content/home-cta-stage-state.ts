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
import { STROLLERS, type CorsicamonName } from '../strollers.ts';

/** Hero mascot staged behind the primary CTA at lower-chest / arm height. */
export const HERO_MASCOT = {
  who: 'castagna' satisfies CorsicamonName,
  mood: 'grinning',
  frame: STROLLERS.castagna.frame,
} as const;

/** Napoleon equestrian silhouette asset masked onto the desktop sunburst layer (cropped above the horse's hooves). */
export const NAPOLEON_SILHOUETTE = {
  src: '/pictures/napoleon-silhouette.webp',
  width: 1314,
  height: 1288,
  /** Fraction of height visible above the viewport bottom edge so the horse's hooves stay cropped out. */
  visibleHeightRatio: 0.56,
} as const;

/** Three-state transition phase for each spiral comic bubble. */
export type BubblePhase = 'hidden' | 'visible' | 'absorbed';

/** Staggered arc layout descriptor for one comic bubble around the mascot and CTA. */
export interface BubblePlacement {
  readonly offsetX: string;
  readonly offsetY: string;
  readonly rotate: string;
}

/** Staggered spiral coordinates around the hero mascot and CTA button. */
export const CTA_BUBBLE_ARC: readonly BubblePlacement[] = [
  { offsetX: '-16.5rem', offsetY: '-6.2rem', rotate: '-9deg' },
  { offsetX: '16.5rem', offsetY: '-5.8rem', rotate: '8deg' },
  { offsetX: '-15.5rem', offsetY: '-0.8rem', rotate: '-6deg' },
  { offsetX: '15.5rem', offsetY: '-0.4rem', rotate: '10deg' },
] as const;

/** Axis-aligned rectangle matching the subset of `DOMRect` needed for vector math. */
export interface BoxRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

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

/**
 * Computes the translation delta from a bubble's center to the CTA button's center.
 *
 * @param bubble - Bounding box of the bubble before absorption.
 * @param cta - Bounding box of the primary CTA button.
 * @returns Rounded `{ dx, dy }` offset in pixels.
 *
 * @example
 * bubbleFlightVector({ left: 0, top: 0, width: 100, height: 40 }, { left: 150, top: 100, width: 200, height: 60 });
 */
export function bubbleFlightVector(bubble: BoxRect, cta: BoxRect): { readonly dx: number; readonly dy: number } {
  const bubbleCenterX = bubble.left + bubble.width / 2;
  const bubbleCenterY = bubble.top + bubble.height / 2;
  const ctaCenterX = cta.left + cta.width / 2;
  const ctaCenterY = cta.top + cta.height / 2;

  return {
    dx: Math.round(ctaCenterX - bubbleCenterX),
    dy: Math.round(ctaCenterY - bubbleCenterY),
  };
}

/**
 * Pure phase schedule for `count` bubbles across a single choreography cycle:
 * - step `0`: all hidden
 * - steps `1..count`: bubbles spring visible one by one
 * - steps `count + 1..2 * count`: bubbles dive into the CTA one by one
 *
 * @param count - Number of bubbles in the spiral.
 * @param step - Non-negative choreography step.
 * @returns Phase (`hidden`, `visible`, or `absorbed`) for each bubble index.
 *
 * @example
 * bubblePhasesForStep(4, 2); // ['visible', 'visible', 'hidden', 'hidden']
 */
export function bubblePhasesForStep(count: number, step: number): readonly BubblePhase[] {
  const safeCount = Math.max(0, Math.trunc(count));
  const safeStep = Math.max(0, Math.trunc(step));

  return Array.from({ length: safeCount }, (_, index): BubblePhase => {
    if (safeStep <= index) return 'hidden';

    if (safeStep > safeCount + index) return 'absorbed';

    return 'visible';
  });
}
