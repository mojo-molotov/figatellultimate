import { describe, expect, it } from 'vitest';

import { entryIndexing, forbidsIndexing } from '../robots.js';

describe('forbidsIndexing', () => {
  it('recognizes noindex and none regardless of case or surrounding whitespace @allure.label.tag:seo', () => {
    expect(forbidsIndexing('noindex')).toBe(true);
    expect(forbidsIndexing('follow, NOINDEX')).toBe(true);
    expect(forbidsIndexing(' none ')).toBe(true);
  });

  it('allows indexable directives and non-string values @allure.label.tag:seo', () => {
    expect(forbidsIndexing('index, follow')).toBe(false);
    expect(forbidsIndexing('noarchive')).toBe(false);
    expect(forbidsIndexing(undefined)).toBe(false);
    expect(forbidsIndexing(42)).toBe(false);
  });
});

describe('entryIndexing', () => {
  it.each([
    [undefined, undefined, 'noindex', false, false, 'noindex'],
    ['nofollow', undefined, 'noindex', false, false, 'noindex, nofollow'],
    [undefined, false, 'noindex', true, false, undefined],
    ['index, nofollow', true, undefined, false, true, 'noindex, nofollow'],
    ['none', false, 'noindex', false, true, 'none'],
    // The flag answers for the indexing alone: the other default directives stay.
    [undefined, false, 'max-image-preview:large', true, false, 'max-image-preview:large'],
    [undefined, true, 'max-image-preview:large', false, true, 'noindex, max-image-preview:large'],
    [undefined, false, 'noindex, nosnippet', true, false, 'nosnippet'],
    [undefined, true, 'noindex, nosnippet', false, true, 'noindex, nosnippet'],
    // `none` is `noindex` and `nofollow`: the flag lifts the first.
    [undefined, false, 'none', true, false, 'nofollow'],
    [undefined, false, 'none, nofollow', true, false, 'nofollow'],
    [undefined, false, 'noindex,', true, false, undefined],
    // The page's own directives replace the default ones.
    ['nofollow', false, 'noindex, nosnippet', true, false, 'nofollow'],
  ] as const)(
    'resolves robots %s with noindex %s and default %s @allure.label.severity:critical @allure.label.tag:seo',
    (robots, noindex, fallback, indexed, entryNoindex, effective) => {
      expect(entryIndexing(robots, noindex, fallback)).toEqual({ robots: effective, indexed, entryNoindex });
    },
  );
});
