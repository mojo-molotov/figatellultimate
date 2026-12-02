/**
 * An archive: entries grouped by the year they were published, the most recent year first.
 *
 *     entries ──> each one's date (parseDate) ──> by year, newest first ──> within a year, newest first
 *
 * Key design decisions:
 *     - Every entry at once, never paginated: an archive is the whole history at a glance, a listing's pages and
 *       filters stay the listing's.
 *     - The year of the date as written (`parseDate`, a date without a time zone read as UTC): a post of the 31st of
 *       December never moves to the next year with the machine's time zone.
 *     - An undated entry left out: an archive places each entry in time.
 *     - Pure, on any item: the app says where its date is (`dateOf`), and renders the groups as it wishes.
 *
 * Invariants (`archive.test.ts`): every dated entry once, in its year; years and entries newest first, equal dates
 * in their given order; undated entries left out; frozen.
 */
import { parseDate } from './shared.js';

/** A year of an archive, and its entries. */
export interface ArchiveYear<T> {
  /** E.g. `2026`. */
  readonly year: number;
  /** Newest first. */
  readonly entries: readonly T[];
}

/**
 * Entries grouped by year.
 *
 * @param entries - Any items, e.g. a collection's index items in one locale.
 * @param dateOf - Where an item's date is: a frontmatter date (`2026-11-04`, a date and time).
 * @returns The years, newest first, each with its entries newest first; undated entries left out; frozen.
 *
 * @example
 * archiveOf(posts, (post) => post.data.date);
 * // [{ year: 2026, entries: [november, march] }, { year: 2025, entries: [...] }]
 */
export function archiveOf<T>(entries: readonly T[], dateOf: (entry: T) => unknown): readonly ArchiveYear<T>[] {
  const dated = entries.flatMap((entry) => {
    const value = dateOf(entry);
    const date = typeof value === 'string' ? parseDate(value) : undefined;

    return date === undefined ? [] : [{ entry, time: date.getTime(), year: date.getUTCFullYear() }];
  });
  const years = new Map<number, { entry: T; time: number }[]>();

  // A stable sort: equal dates keep their given order.
  for (const { entry, time, year } of dated.sort((a, b) => b.time - a.time)) {
    const bucket = years.get(year);

    if (bucket === undefined) years.set(year, [{ entry, time }]);
    else bucket.push({ entry, time });
  }

  return Object.freeze(
    [...years].map(([year, held]) => Object.freeze({ year, entries: Object.freeze(held.map(({ entry }) => entry)) })),
  );
}
