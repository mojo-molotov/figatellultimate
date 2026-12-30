/**
 * Pure choreography, geometry and asset integrity tests for the desktop hero CTA sunburst and comic-bubble wave
 * (`examples/next/components/content/home-cta-stage-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { ctaGlints, ctaPulseDelay } from '../../examples/next/components/content/home-cta-pulse-state.ts';
import { HERO_MASCOT, shouldRunHeroChoreography } from '../../examples/next/components/content/home-cta-stage-state.ts';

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

describe('home CTA sunburst and comic-bubble wave helpers', () => {
  it('enables desktop choreography only with wide viewport, fine pointer and motion allowed', () => {
    const enabled = { desktop: true, finePointer: true, reducedMotion: false } as const;

    expect(shouldRunHeroChoreography(enabled)).toBe(true);
    expect(shouldRunHeroChoreography({ ...enabled, desktop: false })).toBe(false);
    expect(shouldRunHeroChoreography({ ...enabled, finePointer: false })).toBe(false);
    expect(shouldRunHeroChoreography({ ...enabled, reducedMotion: true })).toBe(false);
  });

  it('rests a few seconds, never the same, between two pulses of the button', () => {
    expect([0, 0.5, 1].map(ctaPulseDelay)).toEqual([2000, 3500, 5000]);
    expect([0, 0.49, 0.5].map(ctaGlints)).toEqual([true, true, false]);
  });

  it('verifies Corsicamon PNG and Napoleon silhouette WebP magic bytes and localized bubble counts', () => {
    const sprite = readFileSync(
      join(EXAMPLE_DIR, 'public', 'corsicamojis', HERO_MASCOT.who, 'big', `${HERO_MASCOT.mood}.png`),
    );

    expect(sprite.length).toBeGreaterThan(10_000);
    expect(sprite.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);

    const silhouette = readFileSync(join(EXAMPLE_DIR, 'public', 'pictures', 'napoleon-silhouette.webp'));

    expect(silhouette.length).toBeGreaterThan(10_000);
    expect(silhouette.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(silhouette.subarray(8, 12).toString('ascii')).toBe('WEBP');

    const enBubbles = introBubblesOf(join(EXAMPLE_DIR, 'messages', 'en.ts'));
    const frBubbles = introBubblesOf(join(EXAMPLE_DIR, 'messages', 'fr.ts'));

    expect(enBubbles.length).toBeGreaterThanOrEqual(3);
    expect(frBubbles).toHaveLength(enBubbles.length);
  });
});
