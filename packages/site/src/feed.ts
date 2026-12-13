/**
 * RSS 2.0 feeds, one per collection and locale, from the entries the app loads.
 *
 * Key design decisions:
 *     - RSS 2.0, the most widely read format; the description of each entry, not its full content, its French
 *       spacing kept: a feed reader shows it to a reader, as the page's previews (`feed.test.ts`).
 *     - Deterministic: no clock, a stable order; a build always writes the same feed for the same content.
 *     - Entries with an explicit frontmatter indexing exclusion are left out, as from local search. A collection
 *       with a search-engine indexing default can still publish its feed.
 *     - What XML 1.0 forbids (a control character pasted from a PDF) is dropped, never written: one such character
 *       invalidates the whole feed. Rejected: a build diagnostic, the feed being made by the app's route, where this
 *       silent library reports nothing; the character shows nothing in a page either.
 *
 * Invariants, checked by `feed.test.ts`:
 *     - The order, the limit and `noindex` are kept, the output deterministic.
 *     - The text is escaped, and holds only XML 1.0's characters (a property).
 */
import { entryIndexing } from '@figatellultimate/core';

import { absoluteOn, parseDate, text, texts } from './shared.js';
import type { MetadataFields, Site, SiteEntryWithData } from './types.js';

/** A feed's own description: its title, description, page and locale, and where the feed itself is served. */
export interface FeedChannel {
  readonly title: string;
  readonly description: string;
  /** The page the feed follows, e.g. the blog's (`'/blog'`). */
  readonly url: string;
  /** The feed's own URL (`'/feed.xml'`), for its `atom:link rel="self"`. */
  readonly feed?: string | undefined;
  readonly locale: string;
}

/** What a feed is made of. */
export interface FeedInput {
  readonly channel: FeedChannel;
  /** The entries, loaded (their frontmatter), in any order. */
  readonly entries: readonly SiteEntryWithData[];
  /** Their collection's declared fields: title, description, publication date, tags, robots. */
  readonly fields: MetadataFields;
  readonly site: Site;
  /** Each entry's categories, e.g. its tags' translated labels; default: the declared `tags` field as it is. */
  readonly categories?: ((entry: SiteEntryWithData) => readonly string[]) | undefined;
  /** Each entry's authors' names, translated by the app. */
  readonly authors?: ((entry: SiteEntryWithData) => readonly string[]) | undefined;
  /** How many of the newest entries. Default: 20. */
  readonly limit?: number | undefined;
}

/**
 * What XML 1.0 forbids (outside its `Char`), whatever the escaping: the C0 controls but tab, newline and carriage
 * return, U+FFFE and U+FFFF, and a surrogate without its pair. One makes the whole feed invalid for its readers.
 */
const FORBIDDEN =
  // eslint-disable-next-line no-control-regex -- the control characters XML forbids are exactly what it matches.
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

/** A text for the feed: what XML forbids dropped (a control character pasted from a PDF), then escaped. */
const escape = (value: string): string =>
  value
    .replace(FORBIDDEN, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const element = (name: string, value: string | undefined): string[] =>
  value === undefined ? [] : [`<${name}>${escape(value)}</${name}>`];

/** An entry retained for a feed, with its parsed publication date. */
export interface FeedSelection<T extends SiteEntryWithData = SiteEntryWithData> {
  readonly entry: T;
  readonly date: Date | undefined;
}

/**
 * Selects indexable entries once, newest first, before any feed-specific enrichment.
 *
 * @param entries - Loaded entries in any order.
 * @param fields - The collection's configured metadata fields.
 * @param limit - Maximum number of entries; default 20.
 * @returns Indexable entries with parsed dates, newest first and URL order breaking ties.
 *
 * @example
 * selectFeedEntries(entries, metadataFields.blog, 10);
 */
export function selectFeedEntries<T extends SiteEntryWithData>(
  entries: readonly T[],
  fields: MetadataFields,
  limit?: number,
): FeedSelection<T>[] {
  const read = (entry: T, field: string | undefined): unknown => (field === undefined ? undefined : entry.data[field]);

  return entries
    .filter((entry) => !entryIndexing(read(entry, fields.robots), read(entry, fields.noindex)).entryNoindex)
    .map((entry) => {
      const value = text(read(entry, fields.publishedTime));

      return { entry, date: value === undefined ? undefined : parseDate(value) };
    })
    .sort(
      (a, b) =>
        (b.date?.getTime() ?? -Infinity) - (a.date?.getTime() ?? -Infinity) ||
        (a.entry.url < b.entry.url ? -1 : a.entry.url > b.entry.url ? 1 : 0),
    )
    .slice(0, Math.max(0, limit ?? 20));
}

/**
 * An RSS 2.0 feed of a collection in one locale.
 *
 * @param input - The channel, the loaded entries in any order, their collection's fields, the site, and optionally
 *   their categories and authors (translated by the app) and how many to keep.
 * @returns The feed's XML: the entries whose robots allow indexing, newest first by publication date (ties in URL
 *   order), up to `limit` (20); absolute links, RFC 822 dates, categories, authors as `dc:creator`, every text
 *   escaped, what XML 1.0 forbids dropped (a pasted control character); `lastBuildDate` is the newest entry's date,
 *   never the clock, so the same entries give the same feed.
 *
 * @example
 * const xml = rssOf({ channel, entries: posts, fields: metadataFields.blog, site, authors, categories });
 * return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
 */
export function rssOf(input: FeedInput): string {
  return rssOfSelection(input, selectFeedEntries(input.entries, input.fields, input.limit));
}

/**
 * Serializes an already selected feed, shared with the enriched blog path.
 *
 * @param input - The channel, fields, site and localized authors/categories.
 * @param dated - The entries retained by `selectFeedEntries`.
 * @returns The RSS 2.0 XML without selecting or limiting a second time.
 *
 * @example
 * rssOfSelection(input, selectFeedEntries(input.entries, input.fields, input.limit));
 */
export function rssOfSelection(input: FeedInput, dated: readonly FeedSelection[]): string {
  const { channel, fields, site } = input;
  const absolute = absoluteOn(site);

  const read = (entry: SiteEntryWithData, field: string | undefined): unknown =>
    field === undefined ? undefined : entry.data[field];

  const items = dated.map(({ entry, date }) => {
    const link = absolute(entry.url);

    return [
      '<item>',
      ...element('title', text(read(entry, fields.title))),
      ...element('link', link),
      `<guid isPermaLink="true">${escape(link)}</guid>`,
      ...element('description', text(read(entry, fields.description))),
      ...element('pubDate', date?.toUTCString()),
      ...(input.authors?.(entry) ?? []).flatMap((name) => element('dc:creator', name)),
      ...(input.categories?.(entry) ?? texts(read(entry, fields.tags)) ?? []).flatMap((tag) =>
        element('category', tag),
      ),
      '</item>',
    ].join('');
  });

  const newest = dated[0]?.date;

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '<channel>',
    ...element('title', channel.title),
    ...element('link', absolute(channel.url)),
    ...element('description', channel.description),
    ...element('language', channel.locale),
    ...(channel.feed === undefined
      ? []
      : [`<atom:link href="${escape(absolute(channel.feed))}" rel="self" type="application/rss+xml"/>`]),
    ...element('lastBuildDate', newest?.toUTCString()),
    ...items,
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
}
