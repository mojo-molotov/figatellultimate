/**
 * Pure validator for canonical URLs and reciprocal `hreflang` alternates across a multilingual site.
 *
 *     pages (url, locale, canonical, alternates) ──> validateCanonicalHreflang ──> frozen CanonicalHreflangIssue[]
 *
 * Key design decisions:
 *     - Framework-free and pure: validates neutral page records so it can be reused in unit tests, CLI checks or
 *       conformance suites without spinning up a server.
 *     - Checks three SEO invariants per page: missing canonical, missing self-referencing alternate for its locale,
 *       and non-reciprocal or dangling `hreflang` targets.
 *
 * Invariants, checked by `canonical-hreflang.test.ts`:
 *     - A valid reciprocal multilingual pair produces zero issues.
 *     - Returned issue arrays are frozen and inputs are never mutated.
 */

/** Minimal page metadata record consumed by `validateCanonicalHreflang`. */
export interface LocalizedPageLink {
  readonly url: string;
  readonly locale: string;
  readonly canonical?: string | undefined;
  readonly alternates: Readonly<Record<string, string>>;
}

/** One canonical or `hreflang` consistency issue found on a page. */
export interface CanonicalHreflangIssue {
  readonly url: string;
  readonly reason: 'missing-canonical' | 'missing-self-alternate' | 'dangling-alternate' | 'non-reciprocal-alternate';
  readonly detail: string;
}

/**
 * Validates canonical URLs and reciprocal `hreflang` links across a set of localized pages.
 *
 * @param pages - Pages to check, each with its URL, locale, canonical URL and `hreflang` map.
 * @returns Frozen array of consistency issues found; empty when all pages are valid.
 *
 * @example
 * const issues = validateCanonicalHreflang([
 *   { url: 'https://example.com/fr', locale: 'fr', canonical: 'https://example.com/fr', alternates: { fr: 'https://example.com/fr' } },
 * ]);
 */
export function validateCanonicalHreflang(pages: readonly LocalizedPageLink[]): readonly CanonicalHreflangIssue[] {
  const byUrl = new Map<string, LocalizedPageLink>();

  for (const page of pages) {
    byUrl.set(page.url, page);
  }

  const issues: CanonicalHreflangIssue[] = [];

  for (const page of pages) {
    if (page.canonical === undefined || page.canonical.trim() === '') {
      issues.push(
        Object.freeze({
          url: page.url,
          reason: 'missing-canonical',
          detail: 'Page does not declare a canonical URL.',
        }),
      );
    }

    const selfTarget = page.alternates[page.locale];

    if (selfTarget !== page.url) {
      issues.push(
        Object.freeze({
          url: page.url,
          reason: 'missing-self-alternate',
          detail: `Expected alternate for locale "${page.locale}" to point to "${page.url}".`,
        }),
      );
    }

    for (const [locale, targetUrl] of Object.entries(page.alternates)) {
      if (locale === 'x-default') continue;

      const target = byUrl.get(targetUrl);

      if (target === undefined) {
        issues.push(
          Object.freeze({
            url: page.url,
            reason: 'dangling-alternate',
            detail: `Alternate "${locale}" points to unknown URL "${targetUrl}".`,
          }),
        );
        continue;
      }

      if (target.alternates[page.locale] !== page.url) {
        issues.push(
          Object.freeze({
            url: page.url,
            reason: 'non-reciprocal-alternate',
            detail: `Alternate "${locale}" (${targetUrl}) does not link back to "${page.url}" for "${page.locale}".`,
          }),
        );
      }
    }
  }

  return Object.freeze(issues);
}
