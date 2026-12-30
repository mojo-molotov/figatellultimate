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
 *     - Root addresses ignore queries and trailing slashes. Fragment checks use only complete lists of compiled ids.
 *     - An address whose last part has an extension is a file (`/feed.xml`, `/guide.pdf`, `/docs/cli.md`): not a page.
 *     - The default locale is known with and without its prefix: the one the site does not use redirects to the other.
 *
 * Invariants, checked by `links.test.ts`:
 *     - Folder and term pages, including pagination, have no compiled ids to check.
 *     - A dead address is reported once per entry.
 *
 * Limitations: relative paths and links built by components are outside the check.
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
  /** A complete list of compiled anchor ids in `data.mdxIds` enables fragment checks for that destination. */
  readonly entries: readonly (Pick<Entry, 'descriptor' | 'terms' | 'body'> & Partial<Pick<Entry, 'data'>>)[];
}

const INLINE = new RegExp(String.raw`(?<!!)${LINK}`, 'g');

const REFERENCE = new RegExp(String.raw`^ {0,3}\[${LINK_LABEL}+\]:\s*<?(?<address>[/#][^\s>]*)`, 'gm');
const HTML_HREF = /\shref=["'](?<address>[/#][^"']*)["']/g;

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

/** Browsers handle the top of the document and text directives without a matching element. */
function fragmentOf(raw: string, ids: readonly string[]): string {
  const part = raw.split(':~:')[0] ?? '';

  // Browsers try the literal id before the percent-decoded spelling.
  if (ids.includes(part)) return '';

  try {
    const decoded = decodeURIComponent(part);

    return decoded.toLowerCase() === 'top' ? '' : decoded;
  } catch {
    return part;
  }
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
 * Links to missing pages and missing parts of content pages.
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
  const urls = input.urls ?? createUrlBuilder(input.locales);
  const targets = new Map<string, readonly string[]>();

  for (const { descriptor, data } of input.entries) {
    const ids = data?.['mdxIds'];

    if (
      input.collections[descriptor.collection]?.mounted &&
      Array.isArray(ids) &&
      ids.every((id): id is string => typeof id === 'string')
    )
      targets.set(urls.url(descriptor), ids);
  }

  return input.entries.flatMap(({ descriptor, body, data: metadata }) => {
    const prose = withoutCode(body);
    const dead = new Map<string, DeadLinkDiagnostic>();

    const warn = (key: string, data: DeadLinkDiagnostic['data'], suggestions: readonly string[]): void => {
      dead.set(
        key,
        diagnostic({
          code: 'dead-link',
          severity: 'warning',
          collection: descriptor.collection,
          sourcePath: descriptor.sourcePath,
          data,
          suggestions,
        }),
      );
    };

    const check = (link: string): void => {
      const local = link.startsWith('#');

      if (!local && !link.startsWith('/')) return;

      if (local && !input.collections[descriptor.collection]?.mounted) return;

      const page = local ? urls.url(descriptor) : pageOf(link);

      if (page === undefined) return;

      const target = local ? page : site.addressOf(link);

      if (target === undefined) {
        if (!dead.has(page)) warn(page, { link }, site.closest(link));

        return;
      }

      const hash = link.indexOf('#');

      if (hash < 0) return;

      const ids = targets.get(target);

      if (!ids) return;

      const fragment = fragmentOf(link.slice(hash + 1), ids);

      if (!fragment || ids.includes(fragment)) return;

      const key = JSON.stringify([target, fragment]);

      if (dead.has(key)) return;

      warn(
        key,
        { link, fragment },
        suggest(fragment, ids)
          .slice(0, 3)
          .map((id) => '#' + id),
      );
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

    const hrefs = metadata?.['mdxHrefs'];

    if (Array.isArray(hrefs) && hrefs.every((href): href is string => typeof href === 'string')) {
      for (const href of hrefs) check(href);
    } else {
      // Plain content sources may supply only a body.
      for (const { groups } of prose.matchAll(HTML_HREF)) check(groups?.['address'] ?? '');
    }

    return [...dead.values()];
  });
}
