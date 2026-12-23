/**
 * What the site's helpers share: absolute URLs on the site's origin, an entry's canonical and indexing, translations as
 * absolute URLs, frontmatter text reading, dates and XML text. Internal to the package.
 */
import { entryIndexing, parseContentDate, type EntryIndexing } from '@figatellultimate/core';
import type { MetadataFields, Site, SiteEntry, SiteEntryWithData } from './types.js';

/**
 * An absolute URL on the site: the origin, then the path as the build produced it. Only `http://` and `https://` URLs
 * pass through unchanged; non-HTTP schemes and protocol-relative paths stay bound to the site's origin.
 *
 * @param site - The site, with its origin.
 * @returns A function turning a built path into an absolute URL; an `http(s)://` URL is kept as is.
 */
export const absoluteOn =
  (site: Site) =>
  (path: string): string => {
    const trimmed = path.trim();

    if (/^https?:\/\//i.test(trimmed)) return trimmed;

    return `${site.origin.replace(/(?<!\/)\/+$/, '')}/${trimmed.replace(/^\/+/, '')}`;
  };

/**
 * Resolves a built path against the site's origin, stripping trailing slashes on the origin and leaving already-absolute
 * URLs untouched.
 *
 * @param site - The site, with its origin.
 * @param path - A path on the site, or an absolute URL.
 * @returns The absolute URL.
 *
 * @example
 * absoluteUrl({ origin: 'https://example.com/', defaultLocale: 'en' }, '/docs'); // 'https://example.com/docs'
 */
export const absoluteUrl = (site: Site, path: string): string => absoluteOn(site)(path);

/**
 * Removes trailing slashes (except immediately after a protocol's `//`) so equivalent URLs compare equal.
 *
 * @param address - The URL to normalize.
 * @returns The URL without trailing slashes.
 */
export const withoutTrailingSlash = (address: string): string => address.replace(/(?<!\/)\/+$/, '');

/**
 * Whether an address is another page than the one given: a trailing slash makes no difference.
 *
 * @param address - The address to compare, absolute.
 * @param own - The page's own address, absolute.
 * @returns `true` when they name two pages.
 */
export const isElsewhere = (address: string, own: string): boolean =>
  withoutTrailingSlash(address) !== withoutTrailingSlash(own);

/**
 * The address search engines should keep for an entry: the original its frontmatter names, or its own. A page hidden
 * from them is always its own canonical, so that it never sends two contradictory signals.
 *
 * @param entry - A generated entry: its URL and frontmatter data.
 * @param fields - The frontmatter fields its collection declares.
 * @param site - The site's origin.
 * @param indexed - Whether search engines may index the page.
 * @returns The absolute address, and whether it is another page's.
 */
export function canonicalOf(
  entry: SiteEntryWithData,
  fields: MetadataFields,
  site: Site,
  indexed: boolean,
): { readonly url: string; readonly elsewhere: boolean } {
  const own = absoluteUrl(site, entry.url);
  const declared = fields.canonical === undefined || !indexed ? undefined : text(entry.data[fields.canonical]);
  const url = declared === undefined ? own : absoluteUrl(site, declared);

  return isElsewhere(url, own) ? { url, elsewhere: true } : { url: own, elsewhere: false };
}

/**
 * An entry's robots directives and whether search engines may index it, from its frontmatter and the page's default.
 *
 * @param entry - A generated entry, with its frontmatter data.
 * @param fields - The frontmatter fields its collection declares, and its indexing default.
 * @param robots - The page's default directives; by default, those of the collection and of the generated entry.
 * @returns The effective directives, and the indexing they give.
 */
export function indexingOf(
  entry: SiteEntryWithData,
  fields: MetadataFields,
  robots: string | undefined = entry.indexed === false || fields.indexed === false ? 'noindex' : undefined,
): EntryIndexing {
  const read = (field: string | undefined): unknown => (field === undefined ? undefined : entry.data[field]);

  return entryIndexing(read(fields.robots), read(fields.noindex), robots);
}

/**
 * No-break spaces (U+00A0, the narrow U+202F, the figure U+2007) as plain spaces: for the descriptions machines read
 * (meta, Open Graph, structured data), the French spacing being the page's typography.
 *
 * @param value - A typeset text.
 * @returns The same text with plain spaces.
 */
export const plainSpaces = (value: string): string => value.replaceAll(/[\u00a0\u202f\u2007]/g, ' ');

/**
 * A text on one line, with plain spaces: for a field a machine reads (llms.txt, an agent catalog).
 *
 * @param value - A text, possibly over lines, typeset.
 * @returns The text on one line, its whitespace collapsed, trimmed, with plain spaces.
 */
export const oneLine = (value: string): string => plainSpaces(value).replaceAll(/\s+/g, ' ').trim();

/**
 * A frontmatter value read as text.
 *
 * @param value - A frontmatter value.
 * @returns The value when it is a string holding more than spaces, `undefined` otherwise.
 */
export const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

/**
 * A frontmatter value read as a list of texts.
 *
 * @param value - A frontmatter value.
 * @returns A frozen copy when it is an array of strings, `undefined` otherwise.
 */
export const texts = (value: unknown): readonly string[] | undefined =>
  Array.isArray(value) && value.every((item) => typeof item === 'string') ? Object.freeze([...value]) : undefined;

/**
 * Translations as absolute URLs, in the generated (declared) locale order.
 *
 * @param entry - An entry with its translations.
 * @param absolute - How a path becomes an absolute URL.
 * @returns Each existing translation, by locale.
 */
export function absoluteAlternates(entry: SiteEntry, absolute: (path: string) => string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(entry.alternates).flatMap(([locale, url]) => (url === undefined ? [] : [[locale, absolute(url)]])),
  );
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A frontmatter date as a `Date`, read as the build checked it (`parseContentDate` of `@figatellultimate/core`). The
 * app's schema owns its dates' representation; they are only read here.
 *
 * @param value - `2026-11-04`, or a date and time (`2019-08-14 21:00`, ISO with or without a time zone).
 * @returns The date, a date and time without a time zone being read as UTC so that the output never depends on the
 *   machine. `undefined` when it is not a real date, `2026-02-31` included.
 *
 * @example
 * parseDate('2019-08-14 21:00')?.toISOString(); // '2019-08-14T21:00:00.000Z'
 */
export function parseDate(value: string): Date | undefined {
  return parseContentDate(value);
}

/**
 * A W3C (ISO 8601) date for sitemaps and schema.org: a day stays a day, anything else becomes an ISO date and time.
 *
 * @param value - A frontmatter date.
 * @returns The day as written, or an ISO date and time; `undefined` when it is not a date.
 */
export function w3cDate(value: string): string | undefined {
  if (DATE_ONLY.test(value)) return parseDate(value) === undefined ? undefined : value;

  return parseDate(value)?.toISOString();
}

/**
 * What XML 1.0 forbids (outside its `Char`), whatever the escaping: the C0 controls but tab, newline and carriage
 * return, U+FFFE and U+FFFF, and a surrogate without its pair. One makes a whole file invalid for its readers.
 */
const FORBIDDEN_IN_XML =
  // eslint-disable-next-line no-control-regex -- the control characters XML forbids are exactly what it matches.
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

/**
 * A text for an XML file, in an element or an attribute: what XML forbids dropped (a control character pasted from a
 * PDF), then escaped.
 *
 * @param value - Any text.
 * @returns The text, safe between two tags and between two quotes.
 */
export const xmlText = (value: string): string =>
  value
    .replace(FORBIDDEN_IN_XML, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * A value as a CSS string, safe inside a `<style>`: quotes and backslashes escaped, line breaks as a space, and `<`
 * as its escape, so that no value can close the element it is written in.
 *
 * @param value - Any text, e.g. a page's title.
 * @returns The quoted CSS string, which a browser reads back as the value.
 *
 * @example
 * `<style>:root{--print-title:${cssString(title)}}</style>`;
 */
export function cssString(value: string): string {
  return `"${value
    .replaceAll(/["\\]/g, (character) => `\\${character}`)
    // eslint-disable-next-line no-control-regex -- NUL bytes must be neutralized in CSS strings.
    .replaceAll(/[\n\r\f\u0000]+/g, ' ')
    .replaceAll('<', '\\3C ')}"`;
}

/**
 * A locale as Open Graph writes it, `language_TERRITORY`: the declared region, else the language's most likely one
 * (the Unicode likely subtags, which the runtime holds). A bare `fr` is no value of the protocol, and what reads the
 * tag may then take the page for `en_US`, its default. A region of several countries (`es-419`, Latin America) is no
 * territory there: the language's own is written.
 *
 * @param code - A declared locale code.
 * @returns The code with its territory; the code alone, its dashes as underscores, for a language without any.
 *
 * @example
 * openGraphLocaleOf('fr'); // 'fr_FR'
 * openGraphLocaleOf('pt-BR'); // 'pt_BR'
 */
export function openGraphLocaleOf(code: string): string {
  try {
    const locale = new Intl.Locale(code);
    const { language } = locale;

    const territory = [locale.maximize().region, new Intl.Locale(language).maximize().region].find(
      (region) => region !== undefined && /^[A-Z]{2}$/.test(region),
    );

    if (territory !== undefined) return `${language}_${territory}`;
  } catch {
    // Not a language tag: written as declared.
  }

  return code.replaceAll('-', '_');
}
