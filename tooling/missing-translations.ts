/**
 * Pure missing-translation reporter: compares declared locales against existing entry translations to list every
 * missing locale per logical entry key.
 *
 *     entries + locales ──> findMissingTranslations ──> frozen MissingTranslationFinding[]
 *
 * Key design decisions:
 *     - Framework-free and pure: works on neutral `{ key, locale }` records so CLI checks, CI reports and future
 *       Studio views share one implementation.
 *     - Groups by logical `key` and reports missing locales in the declared order, sorted deterministically by `key`.
 *
 * Invariants, checked by `missing-translations.test.ts`:
 *     - A fully translated key produces no finding.
 *     - Returned lists are sorted by key and frozen; inputs are never mutated.
 */

/** Minimal localized entry record consumed by `findMissingTranslations`. */
export interface LocalizedEntryRef {
  readonly key: string;
  readonly locale: string;
}

/** One logical entry missing one or more declared translations. */
export interface MissingTranslationFinding {
  readonly key: string;
  readonly presentLocales: readonly string[];
  readonly missingLocales: readonly string[];
}

/**
 * Finds logical entries that are missing one or more translations from `locales`.
 *
 * @param entries - Existing localized entries across all collections.
 * @param locales - Declared site locales in display order.
 * @returns Frozen array of findings sorted by entry key; empty when every key covers all locales.
 *
 * @example
 * const missing = findMissingTranslations([{ key: 'guide', locale: 'fr' }], ['fr', 'en']);
 */
export function findMissingTranslations(
  entries: readonly LocalizedEntryRef[],
  locales: readonly string[],
): readonly MissingTranslationFinding[] {
  const byKey = new Map<string, Set<string>>();

  for (const entry of entries) {
    const existing = byKey.get(entry.key) ?? new Set<string>();

    existing.add(entry.locale);
    byKey.set(entry.key, existing);
  }

  const findings: MissingTranslationFinding[] = [];

  for (const [key, present] of byKey.entries()) {
    const missingLocales = locales.filter((locale) => !present.has(locale));

    if (missingLocales.length > 0) {
      findings.push(
        Object.freeze({
          key,
          presentLocales: Object.freeze(locales.filter((locale) => present.has(locale))),
          missingLocales: Object.freeze(missingLocales),
        }),
      );
    }
  }

  findings.sort((a, b) => a.key.localeCompare(b.key));

  return Object.freeze(findings);
}
