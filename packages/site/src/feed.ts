/**
 * RSS 2.0 and JSON Feed 1.1 feeds, one per collection and locale, from the entries the app loads.
 *
 * Key design decisions:
 *     - RSS 2.0, the most widely read format; the description of each entry, not its full content, its French
 *       spacing kept: a feed reader shows it to a reader, as the page's previews (`feed.test.ts`).
 *     - A description is HTML for a feed reader, RSS's rule: its text is escaped as HTML, then as XML. Escaped once,
 *       `<Suspense>` reads as an unknown tag, which the reader drops with no validator complaining. A title is plain
 *       text, escaped once.
 *     - Deterministic: no clock, a stable order; a build always writes the same feed for the same content.
 *     - Entries with an explicit frontmatter indexing exclusion are left out, as from local search. A collection
 *       with a search-engine indexing default can still publish its feed.
 *     - What XML 1.0 forbids (a control character pasted from a PDF) is dropped, never written: one such character
 *       invalidates the whole feed. Rejected: a build diagnostic, the feed being made by the app's route, where this
 *       silent library reports nothing; the character shows nothing in a page either.
 *
 * Invariants, checked by `feed.test.ts`:
 *     - The order, the limit and `noindex` are kept, the output deterministic.
 *     - A description's text is whole for a reader that takes it as HTML.
 *     - The text is escaped, and holds only XML 1.0's characters (a property).
 */
import { entryIndexing } from '@figatellultimate/core';

import { absoluteOn, parseDate, text, texts, xmlText } from './shared.js';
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

/** A text as the HTML a feed reader shows it from. */
const html = (value: string | undefined): string | undefined =>
  value?.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const element = (name: string, value: string | undefined): string[] =>
  value === undefined ? [] : [`<${name}>${xmlText(value)}</${name}>`];

/** An entry retained for a feed, with its parsed publication date. */
export interface FeedSelection<T extends SiteEntryWithData = SiteEntryWithData> {
  readonly entry: T;
  readonly date: Date | undefined;
}

/**
 * How many entries a feed holds.
 *
 * @param limit - The limit asked for.
 * @returns A whole number, never negative; 20 when no finite limit is given.
 *
 * @example
 * feedSize(undefined); // 20
 */
export function feedSize(limit: number | undefined): number {
  return limit !== undefined && Number.isFinite(limit) ? Math.max(0, Math.trunc(limit)) : 20;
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
    .sort((a, b) => {
      const aTime = a.date?.getTime() ?? -Infinity;
      const bTime = b.date?.getTime() ?? -Infinity;

      if (aTime !== bTime) return bTime - aTime;

      return a.entry.url < b.entry.url ? -1 : a.entry.url > b.entry.url ? 1 : 0;
    })
    .slice(0, feedSize(limit));
}

/** A JSON Feed 1.1 author entry. */
export interface JsonFeedAuthor {
  readonly name: string;
}

/** A JSON Feed 1.1 item produced by `jsonFeedOf` / `jsonFeedOfSelection`. */
export interface JsonFeedItem {
  readonly id: string;
  readonly url: string;
  readonly title?: string | undefined;
  readonly summary?: string | undefined;
  /** The entry's description, else its title or its address: the format requires a content of every item. */
  readonly content_text: string;
  readonly date_published?: string | undefined;
  readonly authors?: readonly JsonFeedAuthor[] | undefined;
  readonly tags?: readonly string[] | undefined;
  readonly language: string;
}

/** A JSON Feed 1.1 document produced by `jsonFeedOf` / `jsonFeedOfSelection`. */
export interface JsonFeed {
  readonly version: 'https://jsonfeed.org/version/1.1';
  readonly title: string;
  readonly home_page_url: string;
  readonly feed_url?: string | undefined;
  readonly description: string;
  readonly language: string;
  readonly items: readonly JsonFeedItem[];
}

/**
 * Serializes an already selected feed as JSON Feed 1.1, keeping French spacing untouched.
 *
 * @param input - The channel, fields, site and localized authors/categories.
 * @param dated - The entries retained by `selectFeedEntries`.
 * @returns A frozen JSON Feed 1.1 object without selecting or limiting a second time.
 *
 * @example
 * const feed = jsonFeedOfSelection(input, selectFeedEntries(input.entries, input.fields, input.limit));
 */
export function jsonFeedOfSelection(input: FeedInput, dated: readonly FeedSelection[]): JsonFeed {
  const { channel, fields, site } = input;
  const absolute = absoluteOn(site);

  const read = (entry: SiteEntryWithData, field: string | undefined): unknown =>
    field === undefined ? undefined : entry.data[field];

  const items: readonly JsonFeedItem[] = dated.map(({ entry, date }) => {
    const link = absolute(entry.url);
    const title = text(read(entry, fields.title));
    const summary = text(read(entry, fields.description));
    const authors = (input.authors?.(entry) ?? []).map((name): JsonFeedAuthor => Object.freeze({ name }));
    const tags = input.categories?.(entry) ?? texts(read(entry, fields.tags)) ?? [];

    return Object.freeze({
      id: link,
      url: link,
      ...(title === undefined ? {} : { title }),
      ...(summary === undefined ? {} : { summary }),
      content_text: summary ?? title ?? link,
      ...(date === undefined ? {} : { date_published: date.toISOString() }),
      ...(authors.length === 0 ? {} : { authors: Object.freeze(authors) }),
      ...(tags.length === 0 ? {} : { tags: Object.freeze([...tags]) }),
      language: channel.locale,
    });
  });

  return Object.freeze({
    version: 'https://jsonfeed.org/version/1.1',
    title: channel.title,
    home_page_url: absolute(channel.url),
    ...(channel.feed === undefined ? {} : { feed_url: absolute(channel.feed) }),
    description: channel.description,
    language: channel.locale,
    items: Object.freeze(items),
  });
}

/**
 * A JSON Feed 1.1 document of a collection (or filtered subset) in one locale.
 *
 * @param input - The channel, loaded entries in any order, their collection's fields, the site, and optionally
 *   their categories, authors, and item limit (default 20).
 * @returns A deterministic, frozen JSON Feed 1.1 object ready for `Response.json(...)`.
 *
 * @example
 * const feed = jsonFeedOf({ channel, entries: posts, fields: metadataFields.blog, site });
 * return Response.json(feed, { headers: { 'content-type': 'application/feed+json; charset=utf-8' } });
 */
export function jsonFeedOf(input: FeedInput): JsonFeed {
  return jsonFeedOfSelection(input, selectFeedEntries(input.entries, input.fields, input.limit));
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
    const title = text(read(entry, fields.title));
    const description = text(read(entry, fields.description));

    return [
      '<item>',
      // RSS requires one of the two of every item.
      ...element('title', title ?? (description === undefined ? link : undefined)),
      ...element('link', link),
      `<guid isPermaLink="true">${xmlText(link)}</guid>`,
      ...element('description', html(description)),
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
      : [`<atom:link href="${xmlText(absolute(channel.feed))}" rel="self" type="application/rss+xml"/>`]),
    ...element('lastBuildDate', newest?.toUTCString()),
    ...items,
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
}
