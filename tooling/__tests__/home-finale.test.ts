/**
 * Pure helpers, asset integrity and localized copy invariants for the home page's closing finale band
 * (`examples/next/components/content/home-finale-state.ts`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  finaleYear,
  formatFinaleLine,
  NAPOLEON_PORTRAIT,
  shouldTriggerFinaleBurst,
} from '../../examples/next/components/content/home-finale-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

describe('home closing finale helpers', () => {
  it('computes and formats the dynamic year cleanly', () => {
    expect(finaleYear(new Date('2026-12-28T20:00:00Z'))).toBe(2026);
    expect(finaleYear(new Date('2027-01-02T00:00:00Z'))).toBe(2027);
    expect(formatFinaleLine('Your {year} site starts tonight.', 2027)).toBe('Your 2027 site starts tonight.');
  });

  it('triggers the one-shot confetti burst only once on desktop with motion allowed', () => {
    const ready = { desktop: true, reducedMotion: false, intersecting: true, hasFired: false } as const;

    expect(shouldTriggerFinaleBurst(ready)).toBe(true);
    expect(shouldTriggerFinaleBurst({ ...ready, hasFired: true })).toBe(false);
    expect(shouldTriggerFinaleBurst({ ...ready, desktop: false })).toBe(false);
    expect(shouldTriggerFinaleBurst({ ...ready, reducedMotion: true })).toBe(false);
    expect(shouldTriggerFinaleBurst({ ...ready, intersecting: false })).toBe(false);
  });

  it('points to the dedicated Napoleon portrait WebP asset rather than the placeholder JPEG', () => {
    expect(NAPOLEON_PORTRAIT.src).toBe('/pictures/napoleon-portrait.webp');
    expect(NAPOLEON_PORTRAIT.src).not.toContain('authors/napoleon');
    expect(existsSync(join(EXAMPLE_DIR, 'public', NAPOLEON_PORTRAIT.src))).toBe(true);
  });

  it('contains the signature slogan in both French and English message files', () => {
    const enSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'en.ts'), 'utf8');
    const frSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'fr.ts'), 'utf8');

    expect(enSource).toContain("slogan: 'Approved by Napoleon.'");
    expect(frSource).toContain("slogan: 'Approuvé par Napoléon.'");
  });
});
