import { describe, expect, it } from 'vitest';

import { findMissingTranslations } from '../missing-translations.ts';
import type { LocalizedEntryRef, MissingTranslationFinding } from '../missing-translations.ts';

describe('findMissingTranslations', () => {
  it('returns an empty frozen list when every key is translated in all declared locales', () => {
    const entries: readonly LocalizedEntryRef[] = [
      { key: 'home', locale: 'fr' },
      { key: 'home', locale: 'en' },
    ];

    const findings: readonly MissingTranslationFinding[] = findMissingTranslations(entries, ['fr', 'en']);

    expect(findings).toEqual([]);
    expect(Object.isFrozen(findings)).toBe(true);
  });

  it('lists missing locales in declared order, sorted by entry key', () => {
    const findings = findMissingTranslations(
      [
        { key: 'zebra', locale: 'fr' },
        { key: 'alpha', locale: 'en' },
        { key: 'both', locale: 'fr' },
        { key: 'both', locale: 'en' },
      ],
      ['fr', 'en', 'it'],
    );

    expect(findings).toEqual([
      { key: 'alpha', presentLocales: ['en'], missingLocales: ['fr', 'it'] },
      { key: 'both', presentLocales: ['fr', 'en'], missingLocales: ['it'] },
      { key: 'zebra', presentLocales: ['fr'], missingLocales: ['en', 'it'] },
    ]);
  });
});
