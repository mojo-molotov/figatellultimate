/**
 * Pure choreography, geometry and asset integrity tests for the desktop hero CTA sunburst and comic-bubble spiral
 * (`examples/next/components/content/home-cta-stage-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';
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

function introBubblesOf(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  let values: string[] = [];

  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'intro' &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const prop of node.initializer.properties) {
        if (
          ts.isPropertyAssignment(prop) &&
          ts.isIdentifier(prop.name) &&
          prop.name.text === 'bubbles' &&
          ts.isArrayLiteralExpression(prop.initializer)
        ) {
          values = prop.initializer.elements.filter(ts.isStringLiteral).map((el) => el.text);
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return values;
}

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

  it('verifies Corsicamon PNG and Napoleon silhouette WebP magic bytes and localized bubble counts', () => {
    const sprite = readFileSync(
      join(EXAMPLE_DIR, 'public', 'corsicamojis', HERO_MASCOT.who, 'big', `${HERO_MASCOT.mood}.png`),
    );

    expect(sprite.length).toBeGreaterThan(10_000);
    expect(sprite.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);

    const silhouette = readFileSync(join(EXAMPLE_DIR, 'public', NAPOLEON_SILHOUETTE.src));

    expect(silhouette.length).toBeGreaterThan(10_000);
    expect(silhouette.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(silhouette.subarray(8, 12).toString('ascii')).toBe('WEBP');
    expect(NAPOLEON_SILHOUETTE.visibleHeightRatio).toBeLessThan(0.6);

    const enBubbles = introBubblesOf(join(EXAMPLE_DIR, 'messages', 'en.ts'));
    const frBubbles = introBubblesOf(join(EXAMPLE_DIR, 'messages', 'fr.ts'));

    expect(enBubbles).toHaveLength(CTA_BUBBLE_ARC.length);
    expect(frBubbles).toHaveLength(CTA_BUBBLE_ARC.length);
  });
});
