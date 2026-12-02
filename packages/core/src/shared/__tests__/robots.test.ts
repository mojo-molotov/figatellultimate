import { describe, expect, it } from 'vitest';

import { forbidsIndexing } from '../robots.js';

describe('forbidsIndexing', () => {
  it('recognizes noindex and none regardless of case or surrounding whitespace', () => {
    expect(forbidsIndexing('noindex')).toBe(true);
    expect(forbidsIndexing('follow, NOINDEX')).toBe(true);
    expect(forbidsIndexing(' none ')).toBe(true);
  });

  it('allows indexable directives and non-string values', () => {
    expect(forbidsIndexing('index, follow')).toBe(false);
    expect(forbidsIndexing('noarchive')).toBe(false);
    expect(forbidsIndexing(undefined)).toBe(false);
    expect(forbidsIndexing(42)).toBe(false);
  });
});
