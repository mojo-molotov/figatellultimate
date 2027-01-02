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
 * Invariants, checked by `archive.test.ts`:
 *     - Every dated entry appears once, in its year, newest first; equal dates keep their given order.
 *     - Undated entries are left out.
 */
import { createRangeError } from '@figatellultimate/core';

import { formatDate } from './dates.js';
import { parseDate } from './shared.js';

/** A year of an archive, and its entries. */
export interface ArchiveYear<T> {
  /** E.g. `2026`. */
  readonly year: number;
  /** Newest first. */
  readonly entries: readonly T[];
}

/** Input entry shape accepted by `splitArchiveBatches`. */
export interface ArchiveBatchEntry {
  readonly url: string;
  readonly title: string;
  readonly date: string;
}

/** Serialized archive entry shipped in static JSON batches (date preformatted on the server). */
export interface ArchiveBatchItem extends ArchiveBatchEntry {
  readonly year: number;
  readonly formattedDate: string;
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

/**
 * Splits a grouped archive into fixed-size static batches, formatting each entry's day and month once for `locale` so
 * client scroll/pagination renders identical dates without calling `Intl.DateTimeFormat` in the browser.
 *
 * @param years - Grouped archive years (newest first, e.g. from `archiveOf` or `blogArchiveOf`).
 * @param batchSize - Positive integer number of entries per batch.
 * @param locale - Active locale used to format each entry's day and month.
 * @returns Batches of serialized `ArchiveBatchItem` values in chronological (newest-first) order.
 *
 * @example
 * const batches = splitArchiveBatches(years, 50, 'fr');
 */
export function splitArchiveBatches(
  years: readonly ArchiveYear<ArchiveBatchEntry>[],
  batchSize: number,
  locale: string,
): readonly (readonly ArchiveBatchItem[])[] {
  if (!Number.isInteger(batchSize) || batchSize < 1)
    throw createRangeError(
      'invalid-batch-size',
      `batchSize must be a positive integer, got ${String(batchSize)}. Pass an integer >= 1.`,
    );

  const flat: ArchiveBatchItem[] = [];

  for (const { year, entries } of years) {
    for (const entry of entries) {
      flat.push({
        year,
        url: entry.url,
        title: entry.title,
        date: entry.date,
        formattedDate: formatDate(entry.date, locale, { day: 'numeric', month: 'long' }) ?? entry.date,
      });
    }
  }

  const batches: (readonly ArchiveBatchItem[])[] = [];

  for (let offset = 0; offset < flat.length; offset += batchSize) batches.push(flat.slice(offset, offset + batchSize));

  return batches;
}

/**
 * Groups an ordered list of `ArchiveBatchItem` values back into consecutive year buckets so concatenated scroll batches
 * spanning the same year share one heading without duplicating it.
 *
 * @param items - Flat newest-first archive items (one page or concatenated scroll batches).
 * @returns Consecutive year groups preserving item order.
 *
 * @example
 * const years = groupArchiveItems([...initial, ...loaded.flat()]);
 */
export function groupArchiveItems(items: readonly ArchiveBatchItem[]): readonly ArchiveYear<ArchiveBatchItem>[] {
  const groups: { readonly year: number; readonly entries: ArchiveBatchItem[] }[] = [];

  for (const item of items) {
    const last = groups.at(-1);

    if (last?.year === item.year) last.entries.push(item);
    else groups.push({ year: item.year, entries: [item] });
  }

  return groups;
}
