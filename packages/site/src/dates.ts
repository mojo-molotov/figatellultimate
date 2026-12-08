/**
 * A frontmatter date as a reader reads it: formatted for a locale, at build time and in the browser alike.
 *
 * Key design decisions:
 *     - Read as every helper reads it (`parseDate`): a day as a day, a date and time without a time zone as UTC, so
 *       that no page depends on the machine that built it, nor on the reader's.
 *     - Shown in UTC: a post of the 31st of December shows the 31st everywhere, a time zone never moving its day.
 *     - A long date by default (`12 novembre 2026`), any `Intl.DateTimeFormat` option otherwise.
 *
 * Invariants, checked by `dates.test.ts`:
 *     - A day never shifts, whatever the time zone; a date and time without a zone is read as UTC.
 *     - Anything that is not a date gives `undefined`.
 */
import { parseDate } from './shared.js';

const DEFAULT_OPTIONS: Omit<Intl.DateTimeFormatOptions, 'timeZone'> = { dateStyle: 'long' };
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterOf(locale: string, options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>): Intl.DateTimeFormat {
  const key = options === DEFAULT_OPTIONS ? `${locale}\u0000long` : `${locale}\u0000${JSON.stringify(options)}`;
  const cached = formatters.get(key);

  if (cached !== undefined) return cached;

  const created = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });

  // Bound the cache so dynamic option bags never grow unbounded across long-lived servers.
  if (formatters.size < 128) formatters.set(key, created);

  return created;
}

/**
 * A frontmatter date, formatted for a locale.
 *
 * @param value - A day (`2026-11-12`) or a date and time (`2019-08-14 21:00`, ISO with or without a time zone).
 * @param locale - The reader's language.
 * @param options - How to format it: a long date by default; its time zone is always UTC.
 * @returns The formatted date, or `undefined` when the value is not a date.
 *
 * @example
 * formatDate('2026-11-12', 'fr'); // '12 novembre 2026'
 * formatDate('2026-11-12', 'en', { day: 'numeric', month: 'long' }); // 'November 12'
 */
export function formatDate(
  value: unknown,
  locale: string,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'> = DEFAULT_OPTIONS,
): string | undefined {
  const date = typeof value === 'string' ? parseDate(value) : undefined;

  return date === undefined ? undefined : formatterOf(locale, options).format(date);
}
