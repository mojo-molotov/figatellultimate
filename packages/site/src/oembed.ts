/**
 * An entry's oEmbed response (https://oembed.com), as a link: what a chat app shows of a shared page beside its Open
 * Graph preview. Discord reads its author from here only (`author_name`, `author_url`), never from `article:author`,
 * a page's `<meta name="author">` nor its structured data.
 *
 *     the entry ──> oEmbedOf({ title, locale, authors }, site) ──> the app's JSON route
 *     the page  ──> <link rel="alternate" type="application/json+oembed" href="…">   (how a reader finds it)
 *
 * Key design decisions:
 *     - Every author named, in the entry's language (`Igor et Napoléon`, `Igor and Napoléon`), under the one link
 *       oEmbed holds: an author's own page when alone; for several, the page of them all when the app has one
 *       (`authorsUrl`), since the first one's page would leave the others out of what the names promise.
 *     - The author's page in the entry's locale, as the app gives it: a French post links the French page.
 *     - A link (`type: 'link'`): the entry has no player nor picture of its own to embed; its image is Open Graph's.
 *     - Plain spaces and absolute URLs, as everything a machine reads (Open Graph's, the structured data's).
 *
 * Invariants, checked by `oembed.test.ts`:
 *     - Every author is named in the entry's language; several are linked to their common page, one to their own.
 *     - Descriptions have plain spaces, and the result is frozen.
 */
import { absoluteOn, plainSpaces } from './shared.js';
import type { Site } from './types.js';

/** What `oEmbedOf` reads of an entry: its title, its language, and its authors with their pages, in its locale. */
export interface OEmbedInput {
  readonly title: string;
  readonly locale: string;
  /** In their order on the entry; an author's page is absolute or from the site's root, `undefined` without one. */
  readonly authors: readonly { readonly name: string; readonly url?: string | undefined }[];
  /** The page of all its authors together, linked when it has several; the first one's page without it. */
  readonly authorsUrl?: string | undefined;
}

/** An oEmbed response of the `link` type, its optional fields left out when the entry has none. */
export interface OEmbed {
  readonly version: '1.0';
  readonly type: 'link';
  readonly title: string;
  readonly provider_name?: string;
  readonly provider_url: string;
  readonly author_name?: string;
  readonly author_url?: string;
}

/**
 * An entry's oEmbed response: its title, the site, and its authors, named in its language and linked.
 *
 * @param entry - Its title, its locale (the language its authors' names are joined in), its authors and their common page.
 * @param site - The site: its origin, for absolute URLs, and its name, the response's provider.
 * @returns The response, frozen, ready to be served as JSON.
 *
 * @example
 * oEmbedOf({ title: 'Launch', locale: 'en', authors: [{ name: 'Ada', url: '/en/authors/ada' }] }, site);
 * // { version: '1.0', type: 'link', title: 'Launch', author_name: 'Ada', author_url: 'https://…/en/authors/ada', … }
 */
export function oEmbedOf(entry: OEmbedInput, site: Site): OEmbed {
  const absolute = absoluteOn(site);
  const [first, ...others] = entry.authors;
  const link = (others.length === 0 ? undefined : entry.authorsUrl) ?? first?.url;

  const names = new Intl.ListFormat(entry.locale, { type: 'conjunction' }).format(
    entry.authors.map((author) => plainSpaces(author.name)),
  );

  return Object.freeze({
    version: '1.0',
    type: 'link',
    title: plainSpaces(entry.title),
    ...(site.name === undefined ? {} : { provider_name: plainSpaces(site.name) }),
    provider_url: absolute('/'),
    ...(first === undefined ? {} : { author_name: names }),
    ...(link === undefined ? {} : { author_url: absolute(link) }),
  });
}
