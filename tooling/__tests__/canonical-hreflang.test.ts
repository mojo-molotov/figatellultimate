import { describe, expect, it } from 'vitest';

import { validateCanonicalHreflang } from '../canonical-hreflang.ts';
import type { CanonicalHreflangIssue, LocalizedPageLink } from '../canonical-hreflang.ts';

describe('validateCanonicalHreflang', () => {
  it('accepts a valid reciprocal bilingual pair including x-default', () => {
    const pages: readonly LocalizedPageLink[] = [
      {
        url: 'https://example.com/guide',
        locale: 'fr',
        canonical: 'https://example.com/guide',
        alternates: {
          fr: 'https://example.com/guide',
          en: 'https://example.com/en/guide',
          'x-default': 'https://example.com/guide',
        },
      },
      {
        url: 'https://example.com/en/guide',
        locale: 'en',
        canonical: 'https://example.com/en/guide',
        alternates: {
          fr: 'https://example.com/guide',
          en: 'https://example.com/en/guide',
          'x-default': 'https://example.com/guide',
        },
      },
    ];

    const issues: readonly CanonicalHreflangIssue[] = validateCanonicalHreflang(pages);

    expect(issues).toEqual([]);
    expect(Object.isFrozen(issues)).toBe(true);
  });

  it('reports missing canonical, missing self-alternate, dangling and non-reciprocal links', () => {
    const issues = validateCanonicalHreflang([
      {
        url: 'https://example.com/a',
        locale: 'fr',
        alternates: {
          en: 'https://example.com/en/a',
          de: 'https://example.com/de/missing',
        },
      },
      {
        url: 'https://example.com/en/a',
        locale: 'en',
        canonical: 'https://example.com/en/a',
        alternates: {
          en: 'https://example.com/en/a',
        },
      },
    ]);

    expect(issues.map((item) => item.reason)).toEqual([
      'missing-canonical',
      'missing-self-alternate',
      'non-reciprocal-alternate',
      'dangling-alternate',
    ]);
  });
});
