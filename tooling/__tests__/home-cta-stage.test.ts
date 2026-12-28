/**
 * Pure choreography, geometry and asset integrity tests for the desktop hero CTA sunburst and comic-bubble spiral
 * (`examples/next/components/content/home-cta-stage-state.ts`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  bubbleFlightVector,
  bubblePhasesForStep,
  CTA_BUBBLE_ARC,
  HERO_MASCOT,
  NAPOLEON_SILHOUETTE,
  shouldRunHeroChoreography,
} from '../../examples/next/components/content/home-cta-stage-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

describe('home CTA sunburst and comic-bubble spiral helpers', () => {
  it('enables desktop choreography only with wide viewport, fine pointer and motion allowed', () => {
    const enabled = { desktop: true, finePointer: true, reducedMotion: false } as const;

    expect(shouldRunHeroChoreography(enabled)).toBe(true);
    expect(shouldRunHeroChoreography({ ...enabled, desktop: false })).toBe(false);
    expect(shouldRunHeroChoreography({ ...enabled, finePointer: false })).toBe(false);
    expect(shouldRunHeroChoreography({ ...enabled, reducedMotion: true })).toBe(false);
  });

  it('computes the flight vector from a bubble center to the CTA center', () => {
    expect(
      bubbleFlightVector(
        { left: 100, top: 80, width: 120, height: 40 },
        { left: 400, top: 200, width: 200, height: 60 },
      ),
    ).toEqual({ dx: 340, dy: 130 });

    expect(
      bubbleFlightVector(
        { left: 500, top: 300, width: 100, height: 40 },
        { left: 200, top: 100, width: 200, height: 60 },
      ),
    ).toEqual({ dx: -250, dy: -190 });
  });

  it('transitions bubbles cleanly from hidden through visible to absorbed and resets at step 0', () => {
    expect(bubblePhasesForStep(4, 0)).toEqual(['hidden', 'hidden', 'hidden', 'hidden']);
    expect(bubblePhasesForStep(4, 1)).toEqual(['visible', 'hidden', 'hidden', 'hidden']);
    expect(bubblePhasesForStep(4, 4)).toEqual(['visible', 'visible', 'visible', 'visible']);
    expect(bubblePhasesForStep(4, 5)).toEqual(['absorbed', 'visible', 'visible', 'visible']);
    expect(bubblePhasesForStep(4, 8)).toEqual(['absorbed', 'absorbed', 'absorbed', 'absorbed']);
    expect(CTA_BUBBLE_ARC).toHaveLength(4);
  });

  it('references existing Corsicamon and Napoleon silhouette assets and localized bubble copy', () => {
    expect(
      existsSync(join(EXAMPLE_DIR, 'public', 'corsicamojis', HERO_MASCOT.who, 'big', `${HERO_MASCOT.mood}.png`)),
    ).toBe(true);
    expect(existsSync(join(EXAMPLE_DIR, 'public', NAPOLEON_SILHOUETTE.src))).toBe(true);
    expect(NAPOLEON_SILHOUETTE.visibleHeightRatio).toBeLessThan(0.6);

    const enSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'en.ts'), 'utf8');
    const frSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'fr.ts'), 'utf8');

    expect(enSource).toContain('bubbles:');
    expect(frSource).toContain('bubbles:');
  });
});
