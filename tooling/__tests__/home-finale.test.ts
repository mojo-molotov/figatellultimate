/**
 * Pure helpers, asset integrity and localized copy invariants for the home page's closing finale band
 * (`examples/next/components/content/home-finale-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  DEFAULT_FINALE_YEAR,
  finaleYear,
  formatFinaleLine,
  NAPOLEON_PORTRAIT,
  resolveFinaleYear,
  shouldTriggerFinaleBurst,
} from '../../examples/next/components/content/home-finale-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

describe('home closing finale helpers', () => {
  it('computes and formats the dynamic year cleanly', () => {
    expect(finaleYear(new Date('2026-12-28T20:00:00Z'))).toBe(2026);
    expect(finaleYear(new Date('2027-01-02T00:00:00Z'))).toBe(2027);
    expect(resolveFinaleYear('2027')).toBe(2027);
    expect(resolveFinaleYear(' 2028 ')).toBe(2028);
    expect(resolveFinaleYear(undefined)).toBe(DEFAULT_FINALE_YEAR);
    expect(resolveFinaleYear('not-a-year')).toBe(DEFAULT_FINALE_YEAR);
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

  it('points to the dedicated Napoleon portrait WebP asset with valid size and magic bytes', () => {
    expect(NAPOLEON_PORTRAIT.src).toBe('/pictures/napoleon-portrait.webp');
    expect(NAPOLEON_PORTRAIT.src).not.toContain('authors/napoleon');

    const bytes = readFileSync(join(EXAMPLE_DIR, 'public', NAPOLEON_PORTRAIT.src));

    expect(bytes.length).toBeGreaterThan(10_000);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP');
  });

  it('contains the signature slogan in both French and English message files', () => {
    const enSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'en.ts'), 'utf8');
    const frSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'fr.ts'), 'utf8');

    expect(enSource).toContain("slogan: 'Approved by Napoleon.'");
    expect(frSource).toContain("slogan: 'Approuvé par Napoléon.'");
  });
});
