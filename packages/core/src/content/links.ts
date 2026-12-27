/**
 * The links the content writes to the site's own pages, checked against the pages the build mounts: one that leads
 * nowhere (a renamed page, a draft left out, a typo) is a `dead-link`, with the closest addresses.
 *
 *     entry.body ──> `[text](/path)`, `[id]: /path`, `href="/path"` ──> one of the build's pages? ──> `dead-link`
 *
 * Key design decisions:
 *     - A warning, not an error: an app may serve pages the content does not know. The core reads no file: the CLI
 *       leaves out the addresses the app's own routes answer.
 *     - The lists of terms (`pages.root`) are not among the addresses: a page of the app serves them, and only the CLI
 *       sees whether it is written. Counted here, a redirect from `/tags` was said to hide a page nobody had.
 *     - Addresses from the site's root only, read without their query, fragment and trailing slash, out of code.
 *     - An address whose last part has an extension is a file (`/feed.xml`, `/guide.pdf`, `/docs/cli.md`): not a page.
 *     - The default locale is known with and without its prefix: the one the site does not use redirects to the other.
 *
 * Invariants, checked by `links.test.ts`:
 *     - A link to an entry, a folder page or a term page, further pages included, is never reported.
 *     - A dead address is reported once per entry.
 *
 * Limitations: a fragment is not checked against the page's headings, nor a relative link, nor one a component builds.
 */
import type { Collection } from '../declarations/collection.js';
import type { Locales } from '../declarations/locales.js';
import type { Taxonomy } from '../declarations/taxonomy.js';
import { folderPagesOf } from '../paths/folders.js';
import { sourceOf } from '../paths/redirects.js';
import { createUrlBuilder, type UrlBuilder } from '../paths/url.js';
import { diagnostic, type DeadLinkDiagnostic } from '../shared/diagnostics.js';
import { suggest } from '../shared/suggest.js';
import type { Entry } from './assemble.js';
import { withoutCode } from './code.js';
import { addressOf, ADDRESS, LINK, LINK_LABEL, MARKDOWN_IMAGE, unescapeAddress } from './labels.js';
import { termPagesOf } from './term-pages.js';

/** What `deadLinks` reads: the declarations, the URL strategy, and the kept entries with their bodies. */
export interface DeadLinksInput {
  readonly locales: Locales;
  readonly collections: Readonly<Record<string, Collection>>;
  readonly taxonomies: Readonly<Record<string, Taxonomy>>;
  /** Default: `createUrlBuilder(locales)`. */
  readonly urls?: UrlBuilder | undefined;
  readonly entries: readonly Pick<Entry, 'descriptor' | 'terms' | 'body'>[];
}

const INLINE = new RegExp(String.raw`(?<!!)${LINK}`, 'g');

const REFERENCE = new RegExp(String.raw`^ {0,3}\[${LINK_LABEL}+\]:\s*<?(?<address>\/[^\s>]*)`, 'gm');
const HTML_HREF = /\bhref=["'](?<address>\/[^"']*)["']/g;

/** The address of a page, as compared: decoded, without query, fragment nor trailing slash; `undefined` for a file. */
function pageOf(link: string): string | undefined {
  if (link.startsWith('//')) return undefined;

  let path = link.split(/[?#]/)[0] ?? '';

  try {
    path = decodeURIComponent(path);
  } catch {
    // Not an encoded address: compared as written.
  }

  if (/\.[a-z\d]+$/i.test(path)) return undefined;

  // A loop, not `/\/+$/`: that pattern starts again at each slash, two seconds on a link holding 80,000 of them.
  let end = path.length;

  while (end > 1 && path[end - 1] === '/') end -= 1;

  return path.slice(0, end);
}

/** The addresses of the site's content pages, to compare a link with. */
export interface SiteAddresses {
  /** Whether a link leads to one of the pages, or to a file, which is none of the content's. */
  readonly answers: (link: string) => boolean;
  /** The one address of the page a link leads to, which another writing of it redirects to; `undefined` without a page. */
  readonly addressOf: (link: string) => string | undefined;
  /** Whether a redirect from this address would keep readers from a page: one has it, in any writing Next matches. */
  readonly hides: (from: string) => boolean;
  /** The closest pages of a link that leads nowhere, three at most. */
  readonly closest: (link: string) => readonly string[];
}

/**
 * The addresses the content answers: its entries, its folder pages and its term pages.
 *
 * @param input - The locales, the collections, the taxonomies, the URL strategy and the kept entries.
 * @returns What tells whether a link leads to one of them.
 *
 * @example
 * siteAddressesOf({ locales, collections, taxonomies, urls, entries }).answers('/blog/news/launch'); // true
 */
export function siteAddressesOf(input: DeadLinksInput): SiteAddresses {
  const { locales, collections, taxonomies, entries } = input;
  const urls = input.urls ?? createUrlBuilder(locales);

  const mounted = entries
    .map(({ descriptor }) => descriptor)
    .filter(({ collection }) => collections[collection]?.mounted === true);

  const folders = folderPagesOf({ locales, collections, urls, entries: mounted });
  const terms = termPagesOf({ locales, collections, taxonomies, urls, entries });
  const pages = [...mounted, ...folders, ...terms];

  // Each writing of a page's address, as compared, with the address the site gives it.
  const known = new Map(pages.map((page) => [pageOf(urls.url(page)) ?? '/', urls.url(page)]));
  const addresses = [...known.keys()];
  const own = new Set(Array.from(known.values(), sourceOf));

  for (const page of pages) {
    const { locale, route } = page;

    if (locale !== locales.default) continue;

    for (const written of [route, route === '/' ? `/${locale}` : `/${locale}${route}`])
      if (!known.has(written)) known.set(written, urls.url(page));
  }

  return {
    answers: (link) => {
      const page = pageOf(link);

      return page === undefined || known.has(page);
    },
    addressOf: (link) => known.get(pageOf(link) ?? ''),
    hides: (from) => own.has(sourceOf(from)),
    closest: (link) => suggest(pageOf(link) ?? link, addresses).slice(0, 3),
  };
}

/**
 * The links of the content that lead to no page of the site.
 *
 * @param input - The locales, the collections, the taxonomies, the URL strategy and the kept entries.
 * @returns One warning per entry and address, as the author wrote it, the closest pages suggested.
 *
 * @example
 * deadLinks({ locales, collections, taxonomies, urls, entries });
 * // [{ code: 'dead-link', sourcePath: 'news/launch.mdx', data: { link: '/blog/news/bta' }, … }]
 */
export function deadLinks(input: DeadLinksInput): DeadLinkDiagnostic[] {
  const site = siteAddressesOf(input);

  return input.entries.flatMap(({ descriptor, body }) => {
    const prose = withoutCode(body);
    const dead = new Map<string, string>();

    const check = (link: string): void => {
      if (!link.startsWith('/')) return;

      const page = pageOf(link);

      if (page !== undefined && !site.answers(link) && !dead.has(page)) dead.set(page, link);
    };

    // Hide images only while finding labels. Keep offsets so even image-like text in a URL is read as written.
    const labels = prose.replace(MARKDOWN_IMAGE, (image: string) => ' '.repeat(image.length));
    const destination = new RegExp(ADDRESS, 'y');

    for (const match of labels.matchAll(INLINE)) {
      // A URL or its title can itself contain what looks like a link.
      if (match.index < destination.lastIndex) continue;

      destination.lastIndex = match.index + match[0].length;

      const groups = destination.exec(prose)?.groups;

      check(addressOf(groups));
    }

    for (const { groups } of prose.matchAll(REFERENCE)) check(unescapeAddress(groups?.['address'] ?? ''));

    for (const { groups } of prose.matchAll(HTML_HREF)) check(groups?.['address'] ?? '');

    return [...dead.values()].map((link) =>
      diagnostic({
        code: 'dead-link',
        severity: 'warning',
        collection: descriptor.collection,
        sourcePath: descriptor.sourcePath,
        data: { link },
        suggestions: site.closest(link),
      }),
    );
  });
}
