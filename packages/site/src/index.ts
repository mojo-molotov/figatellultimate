/**
 * The site's helpers, pure and framework-free: metadata, sitemap, static params, locale links, navigation sections,
 * breadcrumbs, structured data, feeds, what the site exposes to LLMs (llms.txt) and what it offers agents (ARD). A
 * framework adapter maps their results (`@figatellultimate/next16` for Next).
 *
 * Architecture:
 *     generated modules (#figatellultimate/urls, …/navigation) ──> these helpers ──> neutral, frozen data
 *                                                                                    └─> toNextMetadata, sitemapRoute…
 *
 *     index.ts            metadataOf, pageMetadataOf, sitemapOf, catchAllParamsOf, localeLinksOf, sectionOf,
 *                         splitSectionBatches, pagedSectionsOf, breadcrumbOf, formatTrail, parseTrail,
 *                         neighborsOf, sectionPagesOf, seriesOf
 *     structured-data.ts  structuredDataOf, breadcrumbListOf, personOf, jsonLd
 *     feed.ts             rssOf
 *     sitemap.ts          sitemapXmlOf
 *     manifest.ts         webManifestOf
 *     security.ts         contentSecurityPolicyOf, securityHeadersOf, formatHeadersFile, formatVercelHeaders
 *     llms.ts             llmsTxtOf, llmsFullOf, markdownUrlOf, pageUrlOfMarkdown, isLlmsExposed, exposedPagesOf
 *     agents.ts           agentCatalogOf (ARD, AI Catalog)
 *     shared.ts           absolute URLs, dates, robots, XML text, cssString
 *
 * Key design decisions:
 *     - One URL rule: every URL comes from the build (the generated modules); none is parsed or rebuilt here.
 *     - Framework-free data first, mapped by an adapter: one implementation for every framework.
 *     - Pure: results are frozen, inputs never mutated, no state kept between calls (no
 *       shared singleton, no slugger at module level).
 *     - `x-default` is the default locale's URL, and only when that translation exists; alternates list existing
 *       translations only (never `x-default` looked up in the current locale).
 *     - A page naming its original elsewhere (`canonical`) is out of the sitemap and announces no translation: search
 *       engines expect one address per page, never one in the sitemap and another in its tags. `noindex` wins over it.
 *     - Frontmatter fields are read through the names a collection declares, never hard-coded per collection.
 *     - The descriptions machines read have plain spaces: the meta description, Open Graph's and the structured
 *       data's. No-break spaces are the page's typography (French spacing, written in the content and shown in its
 *       previews), not a search result's; the source keeps them, and so does the feed, which a reader reads.
 *     - The title carries the site's name (`Blog · Site`, `Site.titleTemplate`), so that a tab, a bookmark or a
 *       search result says where it comes from; the home page of each locale is the name alone, which its own title
 *       would only repeat, and so is an untitled page. Open Graph keeps the page's own title: the name is its
 *       `site_name`; a home page's own title is a label (the navbar's « Home »), so its preview takes the site's name
 *       too. A declared `metaTitle` replaces both, as written, never followed by the name: the page's `title` stays
 *       its label in the navigation and the breadcrumb, the metadata say what the author chose. Rejected: leaving it
 *       to each framework's template (Next's `title.template`), which every app would rewrite and which misses the
 *       other frameworks.
 *
 * Invariants, checked by the test each one names:
 *     - Frozen results, nothing mutated, the same input gives equal output (`site.test.ts`).
 *     - `x-default` and alternates as above (`site.test.ts`).
 *     - The title, the home page's preview, the meta title, and the description's plain spaces, as above
 *       (`site.test.ts`).
 *     - Open Graph's locales carry a territory, as its protocol asks (`site.test.ts`).
 *     - Each URL gives one params object (`site.test.ts`).
 *     - The locale switcher never links a URL that is not mounted (`locale-links.test.ts`).
 *     - Breadcrumbs and sections as documented on each function (`breadcrumb.test.ts`, `section.test.ts`).
 *     - A page's neighbors and its section's pages, in the navigation's order (`neighbors.test.ts`).
 *     - No framework, Node builtin, `process` or external dependency (the `runtime` role's boundary rules).
 *
 * Limitations:
 *     - A home page is recognized by its URL, `/` or `/<locale>`: a site mounting its home elsewhere gets the
 *       ordinary `title · name`.
 */
import { createError, createTypeError } from '@figatellultimate/core';
import { pageNumberOf } from '@figatellultimate/facets';

import type {
  EntryMetadata,
  LocaleLink,
  MetadataFields,
  MountedUrl,
  Person,
  Site,
  SiteEntry,
  SiteEntryWithData,
  SitemapEntry,
  StructuredData,
} from './types.js';
import {
  absoluteAlternates,
  absoluteOn,
  canonicalOf,
  indexingOf,
  isElsewhere,
  openGraphLocaleOf,
  plainSpaces,
  text,
  texts,
  w3cDate,
  withoutTrailingSlash,
} from './shared.js';
import { breadcrumbListOf } from './structured-data.js';

export {
  breadcrumbListOf,
  collectionPageOf,
  creativeWorkSeriesOf,
  jsonLd,
  personOf,
  structuredDataOf,
  type Person,
  type SeriesRef,
} from './structured-data.js';
export {
  jsonFeedOf,
  jsonFeedOfSelection,
  rssOf,
  type FeedChannel,
  type FeedInput,
  type JsonFeed,
  type JsonFeedAuthor,
  type JsonFeedItem,
} from './feed.js';
export {
  SITEMAP_MAX_URLS,
  sitemapChunksOf,
  sitemapIndexXmlOf,
  sitemapXmlOf,
  type SitemapIndexEntry,
} from './sitemap.js';
export { webManifestOf, type WebManifest, type WebManifestIcon, type WebManifestInput } from './manifest.js';
export {
  contentSecurityPolicyOf,
  formatHeadersFile,
  formatVercelHeaders,
  securityHeadersOf,
  type CspDirectives,
  type SecurityHeadersOptions,
  type VercelHeaderRule,
} from './security.js';
export {
  archiveOf,
  groupArchiveItems,
  splitArchiveBatches,
  type ArchiveBatchEntry,
  type ArchiveBatchItem,
  type ArchiveYear,
} from './archive.js';
export { formatDate } from './dates.js';
export { oEmbedOf, type OEmbed, type OEmbedInput } from './oembed.js';
export { agentCatalogOf, type AgentCatalog, type AgentCatalogEntry, type AgentResource } from './agents.js';
export {
  createLlms,
  exposedMarkdownOf,
  exposedPagesOf,
  isLlmsExposed,
  llmsFullOf,
  llmsTxtOf,
  markdownRouteOf,
  markdownUrlOf,
  pageUrlOfMarkdown,
  type CreateLlmsOptions,
  type ExposedEntryLookup,
  type ExposedLookup,
  type ExposedTermListLookup,
  type ExposedTermLookup,
  type ExposedMarkdownOptions,
  type ExposedPage,
  type ExposedPagesOptions,
  type LlmsFullInput,
  type LlmsHelpers,
  type LlmsInput,
  type LlmsLink,
  type LlmsSection,
  type MarkdownRouteOptions,
} from './llms.js';
export { absoluteUrl, cssString, parseDate } from './shared.js';
export type {
  EntryMetadata,
  LocaleLink,
  MetadataFields,
  MountedUrl,
  Site,
  SiteEntry,
  SiteEntryWithData,
  SitemapEntry,
  StructuredData,
  TitleTemplate,
  TitleTemplateContext,
} from './types.js';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/**
 * Formats a page title with the site's name (`site.titleTemplate ?? '{title} · {name}'`), returning the site's name alone
 * when `title` is omitted or `title` alone when the site has no name.
 *
 * @param title - The page's own title, or `undefined` for an untitled page.
 * @param site - The site's name and optional `titleTemplate`.
 * @returns The formatted title, or `undefined` when neither title nor site name is set.
 * @throws {TypeError} When the template contains a placeholder other than `{title}` or `{name}`.
 *
 * @example
 * formatTitle('Not found', { origin: 'https://example.com', defaultLocale: 'en', name: 'Acme' });
 * // 'Not found · Acme'
 */
export function formatTitle(title: string | undefined, site: Site): string | undefined {
  const { name } = site;

  if (name === undefined) return title;

  if (title === undefined) return name;

  const template = site.titleTemplate ?? '{title} · {name}';

  if (typeof template === 'function') return template({ title, name });

  return template.replace(/\{([^{}]*)\}/g, (placeholder, key: string) => {
    if (key === 'title') return title;

    if (key === 'name') return name;

    throw createTypeError(
      'invalid-title-template',
      `Unknown title template placeholder "${placeholder}": use "{title}" or "{name}".`,
    );
  });
}

const isHomeUrl = (url: string, locale: string): boolean =>
  url === '/' || url === `/${locale}` || url === `/${locale}/`;

/** The page's title with the site's name: the name alone on a locale's home page or an untitled page. */
function titleOf(title: string | undefined, entry: SiteEntry, site: Site): string | undefined {
  if (isHomeUrl(entry.url, entry.locale)) return site.name ?? title;

  return formatTitle(title, site);
}

/**
 * The metadata of an entry, framework-free: canonical, translations, `x-default`, robots, authors and Open Graph.
 *
 * @param entry - A generated entry: its URL, locale, translations and frontmatter data.
 * @param fields - The frontmatter fields its collection declares (generated `metadataFields[collection]`).
 * @param site - The site's origin, name and default locale.
 * @param extra - Optional authors (translated names and profile URLs) and localized preview label (e.g. `"Written by"`
 *   for WordPress-style `twitter:label1` / `twitter:data1` link previews).
 * @returns Frozen metadata with absolute URLs. The title is followed by the site's name, except on a locale's home
 *   page, which shows the name alone. The canonical is the entry's declared one, or else its own URL, unprefixed for
 *   the default locale. The alternates list the existing translations, with `x-default` only when the default locale's
 *   translation exists. Authors are added when given, and Open Graph carries an article's dates, authors and tags when
 *   the collection's type is `article`.
 *
 * @example
 * const metadata = metadataOf(found.entry, metadataFields[found.collection], site);
 * // { title, description, canonical: 'https://example.com/en/docs', alternates: { fr: …, en: … }, xDefault, openGraph }
 */
export function metadataOf(
  entry: SiteEntryWithData,
  fields: MetadataFields,
  site: Site,
  extra: {
    readonly authors?: readonly Person[] | undefined;
    readonly authorLabel?: string | undefined;
    /** Default robots directives. A boolean `noindex: false` can lift the default indexing exclusion. */
    readonly robots?: string | undefined;
  } = {},
): EntryMetadata {
  const absolute = absoluteOn(site);
  const read = (field: string | undefined): unknown => (field === undefined ? undefined : entry.data[field]);
  const title = text(read(fields.title));
  // This title goes to the metadata only, as written. The page's own `title` stays its label in navigation and
  // breadcrumbs.
  const metaTitle = text(read(fields.metaTitle));
  const home = isHomeUrl(entry.url, entry.locale);
  // Search engines and link previews read the meta description, so the editorial typography stays on the page.
  const typeset = text(read(fields.description));
  const description = typeset === undefined ? undefined : plainSpaces(typeset);
  const image = text(read(fields.image));
  const publishedTime = text(read(fields.publishedTime));
  const modifiedTime = text(read(fields.modifiedTime));
  const tags = texts(read(fields.tags));
  const { robots, indexed } = indexingOf(entry, fields, extra.robots);
  const { url: canonical, elsewhere } = canonicalOf(entry, fields, site, indexed);
  // Search engines relate translations between canonical pages: a page giving its original elsewhere names none.
  const alternates = elsewhere ? {} : absoluteAlternates(entry, absolute);
  const xDefault = alternates[site.defaultLocale];
  const type = fields.type ?? 'website';

  const authors = (extra.authors ?? []).map((author) =>
    Object.freeze({
      name: author.name,
      ...(author.url === undefined ? {} : { url: absolute(author.url) }),
    }),
  );

  const ownLocale = openGraphLocaleOf(entry.locale);

  const openGraph: Mutable<EntryMetadata['openGraph']> = {
    type,
    url: canonical,
    locale: ownLocale,
    alternateLocales: Object.freeze(
      [...new Set(Object.keys(alternates).map(openGraphLocaleOf))].filter((locale) => locale !== ownLocale),
    ),
  };

  // Open Graph's title is the meta title if any. A home page falls back to the site's name, because its own title is
  // the navbar's label. Other pages fall back to their title, and the site's name goes to site_name.
  const ogTitle = metaTitle ?? (home ? (site.name ?? title) : title);

  if (ogTitle !== undefined) openGraph.title = ogTitle;

  if (description !== undefined) openGraph.description = description;

  if (site.name !== undefined) openGraph.siteName = site.name;

  if (image !== undefined) openGraph.images = Object.freeze([absolute(image)]);

  if (type === 'article' && publishedTime !== undefined) {
    const normalized = w3cDate(publishedTime);

    if (normalized !== undefined) openGraph.publishedTime = normalized;
  }

  if (type === 'article' && modifiedTime !== undefined) {
    const normalized = w3cDate(modifiedTime);

    if (normalized !== undefined) openGraph.modifiedTime = normalized;
  }

  if (type === 'article' && authors.length > 0) openGraph.authors = Object.freeze(authors.map((author) => author.name));

  if (type === 'article' && tags !== undefined) openGraph.tags = tags;

  const metadata: Mutable<EntryMetadata> = {
    canonical,
    alternates: Object.freeze(alternates),
    openGraph: Object.freeze(openGraph),
  };

  const titled = metaTitle ?? titleOf(title, entry, site);

  if (titled !== undefined) metadata.title = titled;

  if (description !== undefined) metadata.description = description;

  if (robots !== undefined) metadata.robots = robots;

  if (authors.length > 0) {
    metadata.authors = Object.freeze(authors);

    if (extra.authorLabel !== undefined)
      metadata.other = Object.freeze({
        'twitter:label1': extra.authorLabel,
        'twitter:data1': authors.map((author) => author.name).join(', '),
      });
  }

  if (xDefault !== undefined) metadata.xDefault = xDefault;

  return Object.freeze(metadata);
}

/** A page without frontmatter (a folder page, a term page): its place, and its own title, description and image. */
export interface PageMetadataInput extends SiteEntry {
  readonly title?: string | undefined;
  readonly description?: string | undefined;
  readonly image?: string | undefined;
  readonly robots?: string | undefined;
}

/**
 * `metadataOf` for a page without frontmatter: a folder page (its translated title, its image) or a term page.
 *
 * @param page - The page's URL, locale and translations, and its title, description, image and robots when it has them.
 * @param site - The site's origin, name and default locale.
 * @returns The same metadata as `metadataOf` would give an entry with those fields; missing ones are left out.
 *
 * @example
 * pageMetadataOf({ ...found.folder, title: 'Release notes', image: found.folder.image }, site);
 */
export function pageMetadataOf(page: PageMetadataInput, site: Site): EntryMetadata {
  const { title, description, image, robots, ...entry } = page;

  const data = Object.fromEntries(
    Object.entries({ title, description, image, robots }).filter(([, value]) => value !== undefined),
  );

  return metadataOf(
    { ...entry, data },
    { title: 'title', description: 'description', image: 'image', robots: 'robots' },
    site,
  );
}

/**
 * The site's sitemap.
 *
 * @param urls - Every mounted URL (generated `mountedUrls`): URL, locale, translations, date, indexing.
 * @param site - The site's origin and default locale.
 * @returns Every indexed URL, absolute, sorted, with its indexed translations, including `x-default` when available,
 *   and `lastModified` (a W3C date) when it has a date; URLs whose robots forbid indexing, or whose canonical is
 *   another page, are left out. Frozen.
 *
 * @example
 * const xml = sitemapXmlOf(sitemapOf(mountedUrls, site));
 */
export function sitemapOf(urls: readonly SiteEntry[], site: Site): readonly SitemapEntry[] {
  const absolute = absoluteOn(site);

  const listed = ({ url, indexed, canonical }: SiteEntry): boolean =>
    indexed !== false && (canonical === undefined || !isElsewhere(absolute(canonical), absolute(url)));

  const excluded = new Set(urls.filter((item) => !listed(item)).map(({ url }) => withoutTrailingSlash(absolute(url))));

  return Object.freeze(
    urls
      .filter(listed)
      .sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0))
      .map((item) => {
        const alternates = Object.fromEntries(
          Object.entries(absoluteAlternates(item, absolute)).filter(
            ([, url]) => !excluded.has(withoutTrailingSlash(url)),
          ),
        );

        const xDefault = alternates[site.defaultLocale];
        const lastModified = item.modified === undefined ? undefined : w3cDate(item.modified);

        return Object.freeze({
          url: absolute(item.url),
          alternates: Object.freeze(xDefault === undefined ? alternates : { ...alternates, 'x-default': xDefault }),
          ...(lastModified === undefined ? {} : { lastModified }),
        });
      }),
  );
}

/**
 * The static params of an optional catch-all `[[...name]]` route.
 *
 * @param urls - The URLs to prerender.
 * @param name - The route's parameter name.
 * @returns One params object per URL, its path segments under `name` (the root has none), each URL once.
 *
 * @example
 * catchAllParamsOf([{ url: '/' }, { url: '/en/docs' }], 'url'); // [{ url: [] }, { url: ['en', 'docs'] }]
 */
export function catchAllParamsOf<const N extends string>(
  urls: readonly Pick<SiteEntry, 'url'>[],
  name: N,
): readonly { readonly [K in N]: string[] }[] {
  const unique = [...new Set(urls.map((item) => item.url))];

  // One object per URL, keyed by the route's parameter name. TypeScript widens a computed key of a generic `N` to
  // `string` (`{ [x: string]: … }`): the assertion below restores the one key it holds.
  return Object.freeze(
    unique.map(
      (url) =>
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- see above.
        Object.freeze({ [name]: url.split('/').filter((segment) => segment !== '') }) as {
          readonly [K in N]: string[];
        },
    ),
  );
}

/** What `localeLinksOf` looks up in the mounted URLs: each one by its URL, each place, each locale's home. */
interface LocaleIndex {
  readonly byUrl: ReadonlyMap<string, MountedUrl>;
  readonly byPlace: ReadonlyMap<string, string>;
  readonly homes: ReadonlyMap<string, string>;
}

/**
 * Each URL array's index, built once: a page's links are then a few lookups, where scanning every URL for each page
 * made a build quadratic (14 s at 11,000 pages). The generated `mountedUrls` is a constant array, never mutated.
 */
const localeIndexes = new WeakMap<readonly MountedUrl[], LocaleIndex>();

const placeOf = (collection: string, key: string, locale: string): string => `${collection}\u0000${key}\u0000${locale}`;

function localeIndexOf(urls: readonly MountedUrl[]): LocaleIndex {
  const known = localeIndexes.get(urls);

  if (known !== undefined) return known;

  const byUrl = new Map<string, MountedUrl>();
  const byPlace = new Map<string, string>();
  const homes = new Map<string, string>();

  for (const item of urls) {
    // The first of a URL and of a home, as a search would find it; for a place shared by paginated pages (e.g. a
    // term's page 1 and `/page/2`), keep the shortest URL so the fallback always lands on page 1.
    if (!byUrl.has(item.url)) byUrl.set(item.url, item);

    if (item.home === true && !homes.has(item.locale)) homes.set(item.locale, item.url);

    const place = placeOf(item.collection, item.key, item.locale);
    const previous = byPlace.get(place);

    if (previous === undefined || item.url.length < previous.length) byPlace.set(place, item.url);
  }

  const index = { byUrl, byPlace, homes };

  localeIndexes.set(urls, index);

  return index;
}

/**
 * Where a locale switcher leads from a URL, for each declared locale.
 *
 * Never a 404: the translation when it exists, else the nearest ancestor translated in that locale (same collection,
 * by entry key), else that locale's home (the URL the build marks `home`, its route `/`). There is no runtime
 * fallback of content, so a reader switching language
 * lands on the closest page that exists.
 *
 * @param url - The page being read.
 * @param urls - Every mounted URL (generated `mountedUrls`).
 * @param locales - The declared locales, in order.
 * @returns One link per locale that has somewhere to go, with its kind (`entry`, `ancestor`, `home`) and whether it
 *   is the current page; from a URL that is not mounted (an app route), each home.
 *
 * @example
 * localeLinksOf('/docs/advanced', mountedUrls, ['fr', 'en']);
 * // [{ locale: 'fr', url: '/docs/advanced', kind: 'entry', current: true },
 * //  { locale: 'en', url: '/en/docs', kind: 'ancestor', current: false }]
 */
export function localeLinksOf(
  url: string,
  urls: readonly MountedUrl[],
  locales: readonly string[],
): readonly LocaleLink[] {
  const { byUrl, byPlace, homes } = localeIndexOf(urls);
  const current = byUrl.get(url);
  const homeOf = (locale: string): string | undefined => homes.get(locale);

  const links = locales.flatMap((locale): LocaleLink[] => {
    const link = (target: string | undefined, kind: LocaleLink['kind']): LocaleLink[] =>
      target === undefined ? [] : [Object.freeze({ locale, url: target, kind, current: target === url })];

    if (current === undefined) return link(homeOf(locale), 'home').map((l) => Object.freeze({ ...l, current: false }));

    const translation = current.locale === locale ? current.url : current.alternates[locale];

    if (translation !== undefined) return link(translation, 'entry');

    const samePlace = byPlace.get(placeOf(current.collection, current.key, locale));

    if (samePlace !== undefined) return link(samePlace, 'ancestor');

    const parts = current.key.split('/');

    for (let length = parts.length - 1; length > 0; length--) {
      const ancestor = byPlace.get(placeOf(current.collection, parts.slice(0, length).join('/'), locale));

      if (ancestor !== undefined) return link(ancestor, 'ancestor');
    }

    if (current.key !== '') {
      const root = byPlace.get(placeOf(current.collection, '', locale));

      if (root !== undefined && root !== homeOf(locale)) return link(root, 'ancestor');
    }

    return link(homeOf(locale), 'home');
  });

  return Object.freeze(links);
}

/** A paginated listing in each locale that has it: its first page's URL and its count of pages. */
export type ListingLocales = Readonly<Record<string, { readonly first: string; readonly pages: number }>>;

/**
 * A paginated listing in each locale that has it, from its first page's translations: what `pageLocaleLinks` reads.
 *
 * @param first - The listing's first page in the page's locale: its first page, its pages and its translations.
 * @param find - Its kind of page at a URL (a folder, a term's page), e.g. the generated `findBlogFolderByUrl`.
 * @returns Each locale's first page and count of pages; a translation `find` does not know is left out.
 *
 * @example
 * const listing = listingLocalesOf(findBlogFolderByUrl(folder.first) ?? folder, findBlogFolderByUrl);
 */
export function listingLocalesOf<
  P extends {
    readonly first: string;
    readonly pages: number;
    readonly alternates: Readonly<Partial<Record<string, string>>>;
  },
>(first: P, find: (url: string) => P | undefined): ListingLocales {
  return Object.freeze(
    Object.fromEntries(
      Object.entries(first.alternates).flatMap(([locale, url]) => {
        const there = url === undefined ? undefined : find(url);

        return there === undefined ? [] : [[locale, Object.freeze({ first: there.first, pages: there.pages })]];
      }),
    ),
  );
}

/**
 * Where a locale switcher leads from a page of a paginated listing shown in the browser (`usePagedCollection`'s
 * batches): the page moved, the server's links did not. The same rules as `localeLinksOf`'s, from the page's number:
 * that page in a locale that has it, else the listing's first page there (its nearest translated ancestor); a locale
 * without the listing keeps the server's link.
 *
 * @param links - The server's links, for the page the reader landed on (`localeLinksOf`).
 * @param at - The current page and locale, the listing in each locale, and how a page's URL is built from its first
 *   page's (`pagedHref` of `@figatellultimate/facets`).
 * @returns The links for the current page, in the same order.
 *
 * @example
 * pageLocaleLinks(links, { page: 4, locale: 'fr', listing, href: (first, page) => pagedHref(first, `?page=${page}`) });
 */
export function pageLocaleLinks(
  links: readonly LocaleLink[],
  at: {
    readonly page: number;
    readonly locale: string;
    readonly listing: ListingLocales;
    readonly href: (first: string, page: number) => string;
  },
): readonly LocaleLink[] {
  const page = Number.isFinite(at.page) ? Math.max(1, Math.trunc(at.page)) : 1;

  return Object.freeze(
    links.map((link): LocaleLink => {
      const there = at.listing[link.locale];

      if (there === undefined) return link;

      const has = page <= there.pages;
      const url = has ? at.href(there.first, page) : there.first;

      return Object.freeze({
        locale: link.locale,
        url,
        kind: has ? 'entry' : 'ancestor',
        current: link.locale === at.locale && has,
      });
    }),
  );
}

/**
 * A node of the generated `#figatellultimate/navigation`: an entry link, or a section labelled by a message key `K` (the
 * generated `MessageKey`, kept through every helper below so that `t` receives it as is).
 */
export type NavigationNode<K extends string = string> =
  { readonly kind: 'entry'; readonly url: string; readonly title: string; readonly key: string } | NavigationSection<K>;

/** A section of the navigation: a folder or a labelled collection. */
export interface NavigationSection<K extends string = string> {
  readonly kind: 'section';
  /** A message key, translated by the app. */
  readonly label: K;
  /** Its page, when it has one; a section without a page has no link. */
  readonly url?: string | undefined;
  /** `false` when its collection asks for a plain link instead of a menu. */
  readonly menu?: false | undefined;
  readonly children: readonly NavigationNode<K>[];
}

/**
 * The section a page opens: e.g. `/docs` lists its pages after its body.
 *
 * @param items - The navigation tree of the page's locale.
 * @param url - The page's URL.
 * @returns The section whose URL is the page's own, at any depth, with its children; `undefined` for any other URL.
 *
 * @example
 * sectionOf(navigationOf('fr'), '/docs')?.children; // the documentation's pages and subsections
 */
export function sectionOf<K extends string>(
  items: readonly NavigationNode<K>[],
  url: string,
): NavigationSection<K> | undefined {
  for (const node of items) {
    if (node.kind !== 'section') continue;

    if (node.url === url) return node;

    const below = sectionOf(node.children, url);

    if (below !== undefined) return below;
  }

  return undefined;
}

/** A section in a navigation tree that splits across more than one batch (`pagedSectionsOf`). */
export interface PagedSection {
  readonly url: string;
  readonly batches: number;
}

/**
 * Splits a section's items into batches of `batchSize` cards, keeping each non-card item (such as a subfolder heading)
 * attached to the card that follows it.
 *
 * @param items - Section items in reading order, each flagging whether it counts as a card.
 * @param batchSize - Maximum cards per batch (positive integer).
 * @returns Frozen batches of items.
 * @throws {Error} When `batchSize` is not a positive integer.
 *
 * @example
 * splitSectionBatches([{ card: true }, { card: false }, { card: true }], 1);
 */
export function splitSectionBatches<T extends { readonly card: boolean }>(
  items: readonly T[],
  batchSize: number,
): readonly (readonly T[])[] {
  if (!Number.isInteger(batchSize) || batchSize < 1)
    throw createError(
      'invalid-batch-size',
      `splitSectionBatches requires a positive integer batchSize, got ${String(batchSize)}.`,
    );

  const batches: (readonly T[])[] = [];
  let current: T[] = [];
  let pending: T[] = [];
  let cards = 0;

  for (const item of items) {
    if (!item.card) {
      pending.push(item);
      continue;
    }

    if (cards >= batchSize) {
      batches.push(Object.freeze(current));
      current = [];
      cards = 0;
    }

    if (pending.length > 0) {
      current.push(...pending);
      pending = [];
    }

    current.push(item);
    cards += 1;
  }

  if (pending.length > 0) current.push(...pending);

  if (current.length > 0) batches.push(Object.freeze(current));

  return Object.freeze(batches);
}

/**
 * Collects every section with a URL in a navigation tree whose direct linked children span more than one batch.
 *
 * @param nodes - The navigation tree of a locale.
 * @param batchSize - Maximum cards per batch (positive integer).
 * @returns Frozen list of sections with their URL and total batch count (`batches > 1`).
 * @throws {Error} When `batchSize` is not a positive integer.
 *
 * @example
 * pagedSectionsOf(navigationOf('fr'), 4); // [{ url: '/docs', batches: 3 }]
 */
export function pagedSectionsOf<K extends string>(
  nodes: readonly NavigationNode<K>[],
  batchSize: number,
): readonly PagedSection[] {
  if (!Number.isInteger(batchSize) || batchSize < 1)
    throw createError(
      'invalid-batch-size',
      `pagedSectionsOf requires a positive integer batchSize, got ${String(batchSize)}.`,
    );

  const found: PagedSection[] = [];

  const visit = (items: readonly NavigationNode<K>[]): void => {
    for (const node of items) {
      if (node.kind !== 'section') continue;

      if (node.url !== undefined) {
        const cards = node.children.filter((child) => child.url !== undefined).length;
        const batches = Math.ceil(cards / batchSize);

        if (batches > 1) found.push(Object.freeze({ url: node.url, batches }));
      }

      visit(node.children);
    }
  };

  visit(nodes);

  return Object.freeze(found);
}

/**
 * Recursively translates every section's `label` message key in a navigation tree into plain strings.
 *
 * @param items - Navigation nodes whose section labels are message keys.
 * @param translate - Translates a section's message key.
 * @returns Frozen navigation tree with translated section labels.
 *
 * @example
 * translateNavigation(navigationOf('fr'), t);
 */
export function translateNavigation<K extends string>(
  items: readonly NavigationNode<K>[],
  translate: (key: K) => string,
): readonly NavigationNode[] {
  return Object.freeze(
    items.map((node): NavigationNode =>
      node.kind === 'section'
        ? Object.freeze({
            ...node,
            label: translate(node.label),
            children: translateNavigation(node.children, translate),
          })
        : Object.freeze({ ...node }),
    ),
  );
}

/**
 * Collects the unique collection names that are marked `searchable: true` in `mountedUrls`, in declaration order.
 *
 * @param urls - Every mounted URL (generated `mountedUrls`).
 * @returns Frozen list of searchable collection names.
 *
 * @example
 * searchableCollectionsOf(mountedUrls); // ['pages', 'blog']
 */
export function searchableCollectionsOf(
  urls: readonly {
    readonly kind?: string | undefined;
    readonly collection?: string | undefined;
    readonly searchable?: boolean | undefined;
  }[],
): readonly string[] {
  const seen = new Set<string>();

  for (const item of urls) {
    if (item.kind === 'entry' && item.searchable === true && item.collection !== undefined) seen.add(item.collection);
  }

  return Object.freeze([...seen]);
}

/** Parsed paged URL segments (`parsePagedSegments`): base segments before the page segment, and 1-based page (`>= 2`). */
export interface PagedSegments {
  readonly base: readonly string[];
  readonly page: number;
}

/**
 * Parses trailing `[..., pageSegment, N]` segments from a catch-all URL parameter array.
 *
 * @param segments - Catch-all URL segments (e.g. `['docs', 'page', '2']` or `['page', '2']` for a root section).
 * @param pageSegment - Configured page segment name (generated `pageSegment`).
 * @returns Frozen `{ base, page }` when `segments` ends with `[pageSegment, N]` (`N >= 2`); `undefined` otherwise.
 *
 * @example
 * parsePagedSegments(['docs', 'page', '2'], 'page'); // { base: ['docs'], page: 2 }
 * parsePagedSegments(['page', '2'], 'page'); // { base: [], page: 2 }
 * parsePagedSegments(['docs', 'page', '1'], 'page'); // undefined
 */
export function parsePagedSegments(segments: readonly string[], pageSegment: string): PagedSegments | undefined {
  const pageRaw = segments.at(-1);

  const page = pageNumberOf(pageRaw);

  if (segments.length < 2 || segments.at(-2) !== pageSegment || page === undefined || page < 2) return undefined;

  return Object.freeze({ base: Object.freeze(segments.slice(0, -2)), page });
}

/**
 * Rewrites a section's `alternates` for page `N > 1`: links to page `N` in every locale that has at least `N` pages,
 * and falls back to the section's first page in locales with fewer pages.
 *
 * @param alternates - The section's first-page alternates by locale.
 * @param page - Current 1-based page number.
 * @param options - Page counter per locale and URL builder for a page.
 * @returns Frozen alternates map for `page`.
 *
 * @example
 * pagedAlternatesOf(entry.alternates, 2, { pagesOf, urlOfPage });
 */
export function pagedAlternatesOf(
  alternates: Readonly<Partial<Record<string, string>>>,
  page: number,
  options: {
    readonly pagesOf: (locale: string, first: string) => number;
    readonly urlOfPage: (first: string, page: number) => string;
  },
): Readonly<Record<string, string>> {
  return Object.freeze(
    Object.fromEntries(
      Object.entries(alternates).flatMap(([locale, first]) => {
        if (first === undefined) return [];

        const target = page > 1 && options.pagesOf(locale, first) >= page ? options.urlOfPage(first, page) : first;

        return [[locale, target] as const];
      }),
    ),
  );
}

/**
 * Builds `ListingLocales` for a multi-page section across all declared locales, so `pageLocaleLinks` keeps the locale
 * switcher aligned across `/page/N` slices.
 *
 * @param alternates - The section's first-page alternates by locale.
 * @param options - Declared locales and page counter per locale.
 * @returns Frozen `ListingLocales`, or `undefined` when no locale has more than one page.
 *
 * @example
 * sectionListingLocalesOf(entry.alternates, { locales, pagesOf });
 */
export function sectionListingLocalesOf<L extends string>(
  alternates: Readonly<Partial<Record<string, string>>>,
  options: {
    readonly locales: readonly L[];
    readonly pagesOf: (locale: L, first: string) => number;
  },
): ListingLocales | undefined {
  const entries = options.locales.flatMap((locale) => {
    const first = alternates[locale];

    if (first === undefined) return [];

    const pages = options.pagesOf(locale, first);

    return pages >= 1 ? ([[locale, Object.freeze({ first, pages })]] as const) : [];
  });

  if (!entries.some(([, info]) => info.pages > 1)) return undefined;

  return Object.freeze(Object.fromEntries(entries));
}

/** One item of a section's JSON batch: a card's data, or a subfolder's heading. */
export type SectionBatchItem =
  | { readonly kind: 'heading'; readonly key: string; readonly title: string }
  | {
      readonly kind: 'card';
      readonly key: string;
      readonly href: string;
      readonly title: string;
      readonly description?: string | undefined;
      readonly image?: string | undefined;
    };

/**
 * Projects a navigation section's direct children into serializable section batch items (subfolder headings and
 * entry/subsection cards), reading each entry's description and image via `fields`.
 *
 * @param options - Navigation tree, section URL, entry lookup, optional `MetadataFields`, and label translator.
 * @returns Frozen array of section batch items in reading order (empty when the section is missing or empty).
 *
 * @example
 * const items = await sectionBatchItemsOf({
 *   navigation: navigationOf(locale),
 *   url,
 *   find: findPageByUrl,
 *   fields: metadataFields.pages,
 *   translate: t,
 * });
 */
export async function sectionBatchItemsOf<K extends string>(options: {
  readonly navigation: readonly NavigationNode<K>[];
  readonly url: string;
  readonly find: (url: string) => Promise<{ readonly data: Readonly<Record<string, unknown>> } | undefined>;
  readonly fields?: MetadataFields | undefined;
  readonly translate: (key: K) => string;
}): Promise<readonly SectionBatchItem[]> {
  const section = sectionOf(options.navigation, options.url);

  if (section === undefined || section.children.length === 0) return Object.freeze([]);

  const descriptionField = options.fields?.description ?? 'description';
  const imageField = options.fields?.image ?? 'image';

  const pages = await Promise.all(
    section.children.map(async (node) => (node.kind === 'entry' ? options.find(node.url) : undefined)),
  );

  return Object.freeze(
    section.children.map((node, index): SectionBatchItem => {
      const label = node.kind === 'entry' ? node.title : options.translate(node.label);
      const page = pages[index];

      if (node.url === undefined)
        return Object.freeze({ kind: 'heading', key: node.kind === 'entry' ? '' : node.label, title: label });

      const description =
        page !== undefined && Object.hasOwn(page.data, descriptionField)
          ? text(page.data[descriptionField])
          : undefined;

      const image =
        page !== undefined && Object.hasOwn(page.data, imageField) ? text(page.data[imageField]) : undefined;

      return Object.freeze({
        kind: 'card',
        key: node.url,
        href: node.url,
        title: label,
        ...(description === undefined ? {} : { description }),
        ...(image === undefined ? {} : { image }),
      });
    }),
  );
}

/**
 * Generates `{ locale, slug }` static params for every multi-page section's JSON batches (`0..batches-1`).
 *
 * @param options - Declared locales, navigation tree lookup, URL-to-segments helper and batch size.
 * @returns Frozen static params array for the section-batches route.
 *
 * @example
 * sectionBatchParamsOf({ locales, navigationOf, segmentsOf, batchSize: 4 });
 */
export function sectionBatchParamsOf<L extends string>(options: {
  readonly locales: readonly L[];
  readonly navigationOf: (locale: L) => readonly NavigationNode[];
  readonly segmentsOf: (url: string, locale: L) => readonly string[];
  readonly batchSize: number;
}): readonly { readonly locale: L; readonly slug: readonly string[] }[] {
  return Object.freeze(
    options.locales.flatMap((locale) =>
      pagedSectionsOf(options.navigationOf(locale), options.batchSize).flatMap(({ url, batches }) => {
        const segments = options.segmentsOf(url, locale);

        return Array.from({ length: batches }, (_, index) =>
          Object.freeze({ locale, slug: Object.freeze([...segments, String(index)]) }),
        );
      }),
    ),
  );
}

/**
 * Generates `{ locale, url }` static params for every multi-page section's prerendered pages `2..batches`.
 *
 * @param options - Declared locales, navigation tree lookup, URL-to-segments helper, batch size and page segment.
 * @returns Frozen static params array for the catch-all page route.
 *
 * @example
 * sectionPageParamsOf({ locales, navigationOf, segmentsOf, batchSize: 4, pageSegment: 'page' });
 */
export function sectionPageParamsOf<L extends string>(options: {
  readonly locales: readonly L[];
  readonly navigationOf: (locale: L) => readonly NavigationNode[];
  readonly segmentsOf: (url: string, locale: L) => readonly string[];
  readonly batchSize: number;
  readonly pageSegment: string;
}): readonly { readonly locale: L; readonly url: readonly string[] }[] {
  return Object.freeze(
    options.locales.flatMap((locale) =>
      pagedSectionsOf(options.navigationOf(locale), options.batchSize).flatMap(({ url, batches }) => {
        const segments = options.segmentsOf(url, locale);

        return Array.from({ length: batches - 1 }, (_, index) =>
          Object.freeze({
            locale,
            url: Object.freeze([...segments, options.pageSegment, String(index + 2)]),
          }),
        );
      }),
    ),
  );
}

/** Options of `createSectionBatches`. */
export interface CreateSectionBatchesOptions<L extends string, K extends string> {
  readonly locales: readonly L[];
  /** Generated `navigationOf(locale)`. */
  readonly navigationOf: (locale: L) => readonly NavigationNode<K>[];
  /** Generated entry lookup by URL (e.g. `findPageByUrl`). */
  readonly find: (url: string) => Promise<{ readonly data: Readonly<Record<string, unknown>> } | undefined>;
  /** Collection metadata fields for reading descriptions and cover images. */
  readonly fields?: MetadataFields | undefined;
  /** Generated `segmentsOf(url, locale)`. */
  readonly segmentsOf: (url: string, locale: L) => readonly string[];
  /** Generated `urlOf(locale, segments)`. */
  readonly urlOf: (locale: L, segments: readonly string[]) => string;
  /** Maximum cards per section page and JSON batch. */
  readonly batchSize: number;
  /** Route base segment serving the static JSON batches; default `'section-batches'`. */
  readonly base?: string | undefined;
}

/** Bound section batch helpers returned by `createSectionBatches`. */
export interface SectionBatchHelpers<L extends string, K extends string> {
  readonly batchSize: number;
  /** Public JSON URL for a section's 0-based batch index. */
  readonly batchUrl: (locale: L, url: string, batchIndex: number) => string;
  /** Listing descriptors per locale for a multi-page section so `usePagedLocaleLinks` follows `/page/N`. */
  readonly listingLocales: (alternates: Readonly<Partial<Record<string, string>>>) => ListingLocales | undefined;
  /** Projects a section's direct children into serializable batch items. */
  readonly itemsOf: (locale: L, url: string, translate: (key: K) => string) => Promise<readonly SectionBatchItem[]>;
  /** Every `{ locale, slug }` static param for the section-batches JSON route. */
  readonly allParams: () => { readonly locale: L; readonly slug: readonly string[] }[];
}

/**
 * Binds `locales`, `navigationOf`, `find`, `fields`, `segmentsOf`, `urlOf` and `batchSize` once, returning ready-to-use
 * section batch helpers (`batchUrl`, `listingLocales`, `itemsOf`, `allParams`).
 *
 * @param options - Site locales, navigation, entry lookup, metadata fields, URL helpers and batch size.
 * @returns Frozen `{ batchSize, batchUrl, listingLocales, itemsOf, allParams }` helper bundle.
 *
 * @example
 * const sections = createSectionBatches({ locales, navigationOf, find: findPageByUrl, fields: metadataFields.pages, segmentsOf, urlOf, batchSize: 4 });
 */
export function createSectionBatches<L extends string, K extends string>(
  options: CreateSectionBatchesOptions<L, K>,
): SectionBatchHelpers<L, K> {
  const { locales, navigationOf, find, fields, segmentsOf, urlOf, batchSize, base = 'section-batches' } = options;

  const pagesOf = (locale: L, url: string): number =>
    pagedSectionsOf(navigationOf(locale), batchSize).find((entry) => entry.url === url)?.batches ?? 0;

  const helpers: SectionBatchHelpers<L, K> = {
    batchSize,
    batchUrl: (locale, url, batchIndex) => urlOf(locale, [base, ...segmentsOf(url, locale), String(batchIndex)]),
    listingLocales: (alternates) => sectionListingLocalesOf(alternates, { locales, pagesOf }),
    itemsOf: (locale, url, translate) =>
      sectionBatchItemsOf({ navigation: navigationOf(locale), url, find, fields, translate }),
    allParams: () => [...sectionBatchParamsOf({ locales, navigationOf, segmentsOf, batchSize })],
  };

  return Object.freeze(helpers);
}

/** A page next to another in its section: its URL and title. */
export interface Neighbor {
  readonly url: string;
  readonly title: string;
}

/** A page's place among its section's entries: its 1-based position and their number. */
export interface SectionProgress {
  readonly position: number;
  readonly total: number;
}

/** The pages around a page in its section, and its place there; all `undefined` for a page the navigation omits. */
export interface Neighbors {
  readonly previous: Neighbor | undefined;
  readonly next: Neighbor | undefined;
  readonly progress: SectionProgress | undefined;
}

/** One entry in an ordered series, marked when it is the page currently being read. */
export interface SeriesPart {
  readonly url: string;
  readonly title: string;
  readonly order?: number | undefined;
  readonly current: boolean;
}

/** Navigation state for an entry within its series: ordered parts, 1-based position, total, and previous/next links. */
export interface SeriesNavigation {
  readonly parts: readonly SeriesPart[];
  readonly position: number;
  readonly total: number;
  readonly previous: Neighbor | undefined;
  readonly next: Neighbor | undefined;
}

/**
 * Navigation within an ordered series: the list of parts (the current one marked), its 1-based position and total,
 * and the previous and next links ready for `<Pager>`.
 *
 * @param items - The series' entries in reading order (e.g. from an ordered taxonomy's term page).
 * @param currentUrl - The URL of the entry currently being read.
 * @returns Frozen navigation data, or `undefined` when `currentUrl` is not among `items`.
 *
 * @example
 * const nav = seriesOf(entries.map((p) => ({ url: p.url, title: p.data.title, order: p.data.seriesOrder })), post.url);
 */
export function seriesOf(
  items: readonly { readonly url: string; readonly title: string; readonly order?: number | undefined }[],
  currentUrl: string,
): SeriesNavigation | undefined {
  const index = items.findIndex((item) => item.url === currentUrl);

  if (index === -1) return undefined;

  const neighbor = (item: { readonly url: string; readonly title: string } | undefined): Neighbor | undefined =>
    item === undefined ? undefined : Object.freeze({ url: item.url, title: item.title });

  return Object.freeze({
    parts: Object.freeze(
      items.map((item, i) =>
        Object.freeze({
          url: item.url,
          title: item.title,
          ...(item.order === undefined ? {} : { order: item.order }),
          current: i === index,
        }),
      ),
    ),
    position: index + 1,
    total: items.length,
    previous: neighbor(items[index - 1]),
    next: neighbor(items[index + 1]),
  });
}

/**
 * The pages before and after a page in its section, in the navigation's order, and its place among them: a
 * documentation's previous and next links, and its "4 / 12".
 *
 * @param items - The navigation tree of the page's locale.
 * @param url - The page's URL.
 * @returns The entries right before and after the page among its section's entries (subsections skipped), each
 *   `undefined` at an end, and the page's 1-based position among those entries; all `undefined` for a page the
 *   navigation does not list.
 *
 * @example
 * const { previous, next, progress } = neighborsOf(navigationOf('fr'), '/docs/configuration');
 * // previous: { url: '/docs/installation', title: 'Installation' }, progress: { position: 3, total: 12 }
 */
export function neighborsOf<K extends string>(items: readonly NavigationNode<K>[], url: string): Neighbors {
  const entries = items.filter((node) => node.kind === 'entry');
  const index = entries.findIndex((node) => node.url === url);

  if (index !== -1) {
    const neighbor = (node: NavigationNode<K> | undefined): Neighbor | undefined =>
      node?.kind === 'entry' ? { url: node.url, title: node.title } : undefined;

    return {
      previous: neighbor(entries[index - 1]),
      next: neighbor(entries[index + 1]),
      progress: { position: index + 1, total: entries.length },
    };
  }

  for (const node of items) {
    if (node.kind !== 'section') continue;

    const found = neighborsOf(node.children, url);

    if (found.progress !== undefined) return found;
  }

  return { previous: undefined, next: undefined, progress: undefined };
}

/** The section a page belongs to: its label, its page when it has one, and its pages in reading order. */
export interface SectionPages<K extends string = string> {
  /** A message key, translated by the app. */
  readonly label: K;
  readonly url?: string | undefined;
  readonly pages: readonly Neighbor[];
}

/**
 * The section holding a page, for a box listing its pages as a series' (`seriesOf` reads its pages).
 *
 * @param items - The navigation tree of the page's locale.
 * @param url - The page's URL.
 * @returns The innermost section listing the page among its entries, with those entries in the navigation's order
 *   (subsections skipped); `undefined` for a page outside every section, a section's own page, or one the
 *   navigation does not list.
 *
 * @example
 * const section = sectionPagesOf(navigationOf('fr'), '/docs/configuration');
 * // { label: 'content.pages.docs.$.title', url: '/docs', pages: [{ url: '/docs/quick-start', … }, …] }
 */
export function sectionPagesOf<K extends string>(
  items: readonly NavigationNode<K>[],
  url: string,
): SectionPages<K> | undefined {
  for (const node of items) {
    if (node.kind !== 'section') continue;

    const pages = node.children.flatMap((child) =>
      child.kind === 'entry' ? [{ url: child.url, title: child.title }] : [],
    );

    if (pages.some((page) => page.url === url))
      return { label: node.label, ...(node.url === undefined ? {} : { url: node.url }), pages };

    const inner = sectionPagesOf(node.children, url);

    if (inner !== undefined) return inner;
  }

  return undefined;
}

/** One step of a breadcrumb: a message key to translate (a section) or a title (an entry, the page itself). */
export type Crumb<K extends string = string> = (
  { readonly message: true; readonly label: K } | { readonly message: false; readonly label: string }
) & {
  /** A link when the step has a page; a section without one is plain text. */
  readonly url?: string | undefined;
  readonly current: boolean;
  /** `true` for the site home step prepended by `breadcrumbOf`. */
  readonly home?: true | undefined;
};

const crumbOf = <K extends string>(node: NavigationNode<K>, current: boolean): Crumb<K> =>
  node.kind === 'entry'
    ? { label: node.title, message: false, url: node.url, current }
    : { label: node.label, message: true, url: node.url, current };

/** The chain of nodes from the root to the first node `found` accepts, depth first. */
function chainTo<K extends string>(
  nodes: readonly NavigationNode<K>[],
  found: (node: NavigationNode<K>) => boolean,
): NavigationNode<K>[] | undefined {
  for (const node of nodes) {
    if (found(node)) return [node];

    if (node.kind === 'section') {
      const below = chainTo(node.children, found);

      if (below !== undefined) return [node, ...below];
    }
  }

  return undefined;
}

/**
 * The breadcrumb of a URL in a navigation tree, built with the page (static, real links).
 *
 * @param items - The navigation tree of the page's locale.
 * @param url - The page's URL.
 * @param title - The page's title, for a page the navigation does not list (e.g. a blog post).
 * @param parent - The page above it, when the navigation lists neither (the list of the tags, for a tag).
 * @returns The home first (the root entry of key `''`), then the sections down to the page. A page the navigation does
 *   not list hangs from the deepest section whose URL prefixes its own as whole segments, then comes its title. The
 *   current step is marked. The home alone gives nothing more.
 *
 * @example
 * breadcrumbOf(navigationOf('fr'), '/blog/news/launch', 'Launch');
 * // Accueil › Blog › News › Launch (current)
 */
export function breadcrumbOf<K extends string>(
  items: readonly NavigationNode<K>[],
  url: string,
  title?: string,
  parent?: { readonly url: string; readonly title: string },
): readonly Crumb<K>[] {
  const home = items.find((node) => node.kind === 'entry' && node.key === '');
  const crumbs: Crumb<K>[] = home === undefined ? [] : [{ ...crumbOf(home, home.url === url), home: true }];

  if (home?.url === url) return crumbs;

  const exact = chainTo(items, (node) => node.url === url);

  if (exact !== undefined) return [...crumbs, ...exact.map((node, i) => crumbOf(node, i === exact.length - 1))];

  // A page no section lists belongs to the deepest section whose URL holds it.
  let deepest: NavigationNode<K>[] = [];
  let deepestUrlLength = -1;

  const visit = (nodes: readonly NavigationNode<K>[], chain: NavigationNode<K>[]): void => {
    for (const node of nodes) {
      if (node.kind !== 'section') continue;

      const next = [...chain, node];
      const prefix = node.url === undefined ? undefined : node.url.endsWith('/') ? node.url : `${node.url}/`;
      const holds = prefix !== undefined && url.startsWith(prefix);
      const urlLength = node.url?.length ?? 0;

      if (holds && (next.length > deepest.length || (next.length === deepest.length && urlLength > deepestUrlLength))) {
        deepest = next;
        deepestUrlLength = urlLength;
      }

      visit(node.children, next);
    }
  };

  visit(items, []);
  const trail = deepest.map((node) => crumbOf(node, false));
  const last: readonly Crumb<K>[] = title === undefined ? [] : [{ label: title, message: false, url, current: true }];

  const above: readonly Crumb<K>[] =
    parent === undefined ? [] : [{ label: parent.title, message: false, url: parent.url, current: false }];

  return [...crumbs, ...trail, ...above, ...last];
}

/**
 * Builds a schema.org `BreadcrumbList` directly from a navigation tree, translating section message keys so the
 * JSON-LD matches the visible breadcrumb.
 *
 * @param items - The navigation tree of the page's locale.
 * @param url - The page's URL.
 * @param translate - Translates message-key crumbs (`crumb.message === true`).
 * @param site - The site's origin.
 * @param title - Optional page title for entries not listed in the navigation tree (e.g. a blog post).
 * @returns Frozen `BreadcrumbList` structured data.
 *
 * @example
 * translatedBreadcrumbListOf(navigationOf('fr'), '/blog/news/launch', t, site, 'Launch');
 */
export function translatedBreadcrumbListOf<K extends string>(
  items: readonly NavigationNode<K>[],
  url: string,
  translate: (key: K) => string,
  site: Site,
  title?: string,
): StructuredData {
  const crumbs = breadcrumbOf(items, url, title).map((crumb) => ({
    label: crumb.message ? translate(crumb.label) : crumb.label,
    url: crumb.url,
  }));

  return breadcrumbListOf(crumbs, site);
}

const TRAIL_SEPARATOR_PATTERN = / [›‹] /;

/**
 * Formats a page's breadcrumb for compact metadata (e.g. a search result's location): drops the home step and the
 * current page itself, translates section keys, and joins the remaining steps with a directional chevron (`›` for LTR,
 * `‹` for RTL).
 *
 * @param crumbs - Breadcrumb steps from `breadcrumbOf`.
 * @param translate - Translates message-key crumbs (`crumb.message === true`).
 * @param dir - Reading direction (`'ltr'` or `'rtl'`); default `'ltr'`.
 * @returns Joined trail string, or `undefined` when no intermediate step remains.
 *
 * @example
 * formatTrail(breadcrumbOf(navigationOf('fr'), '/docs/cli'), t, 'ltr'); // 'Documentation'
 */
export function formatTrail<K extends string>(
  crumbs: readonly Crumb<K>[],
  translate: (key: K) => string,
  dir: 'ltr' | 'rtl' = 'ltr',
): string | undefined {
  const withoutHome = crumbs[0]?.home === true ? crumbs.slice(1) : crumbs;

  const steps = withoutHome
    .filter((crumb) => !crumb.current)
    .map((crumb) => (crumb.message ? translate(crumb.label) : crumb.label));

  return steps.length === 0 ? undefined : steps.join(dir === 'rtl' ? ' ‹ ' : ' › ');
}

/**
 * Splits a formatted trail back into its individual steps (`formatTrail`'s inverse).
 *
 * @param value - A trail string (e.g. from Pagefind metadata), if any.
 * @returns Frozen array of steps, or `undefined` when empty or absent.
 *
 * @example
 * parseTrail('Blog › Maquis'); // ['Blog', 'Maquis']
 */
export function parseTrail(value: string | undefined): readonly string[] | undefined {
  if (value === undefined || value === '') return undefined;

  return Object.freeze(value.split(TRAIL_SEPARATOR_PATTERN));
}
