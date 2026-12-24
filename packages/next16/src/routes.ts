/**
 * `@figatellultimate/next16/routes`: reusable Next.js 16 route handler factories, content page resolver, and Markdown
 * rewrite proxy built over `@figatellultimate/site`.
 *
 * A page's Markdown doubles the page at another address: its response names the page as its canonical, in a `Link`
 * header, the form search engines read for a file that is not HTML (`routes.test.ts`).
 *
 *     app/<route>/route.ts
 *       export const { GET, generateStaticParams } = …Route({ … });       ← the whole file, in both modes of Next
 *
 * Key design decisions:
 *     - A route file holds no segment config: the same one builds with and without Cache Components
 *       (`cacheComponents`), which `create-next-app` turns on and which refuse `dynamic` and `dynamicParams`. Next
 *       prerenders a `GET` beside a `generateStaticParams` in both modes, so every factory gives one, those of a route
 *       without parameters included.
 *     - A blog's feed answers the query string of its listing (`feed.xml?tags=release&authors=ada`), read by the same
 *       codec: a feed per term and per combination of terms from the one route file, none to write or keep up to date
 *       as terms come and go. Reading the query has Next run the route instead of prerendering it, so the unfiltered
 *       feed is built once per server and every answer is cacheable by a CDN. A route file per term, prerendered,
 *       would be one more file per taxonomy, and could not combine terms.
 *     - Without `dynamicParams = false`, an address nobody prerendered reaches the handler: each one answers 404 by
 *       itself.
 *     - `proxy.ts`'s `export const config = { matcher: [...] }` stays a literal in the app's file, as Next.js requires.
 *
 * Invariants, checked by `routes.test.ts`:
 *     - A route without parameters gives one empty set of them, without which Next runs it at each request.
 *     - Parameters the site does not have answer 404, a feed's unknown term included: a subscription to a term that is
 *       gone must not start delivering the whole blog.
 */
import { defineFacetedCollection, type Engine } from '@figatellultimate/facets';
import {
  absoluteUrl,
  llmsFullOf,
  llmsTxtOf,
  markdownRouteOf,
  markdownUrlOf,
  oEmbedOf,
  pageUrlOfMarkdown,
  sitemapOf,
  sitemapXmlOf,
  type AgentCatalog,
  type ExposedPage,
  type MetadataFields,
  type MountedUrl,
  type Site,
  type SiteEntry,
} from '@figatellultimate/site';
import { blogJsonFeedOf, blogRssOf, type BlogFeedIndexItem, type BlogTermFields } from '@figatellultimate/site/blog';
// With its extension: `next` declares no `exports`, and an ES module resolved as `nodenext` needs the real file.
import { NextResponse, type NextRequest } from 'next/server.js';

import { FEED_FACETS, feedable } from './feed-posts.js';

/** Standard UTF-8 `content-type` header values for static protocol routes. */
export const CONTENT_TYPES: {
  readonly text: string;
  readonly markdown: string;
  readonly rss: string;
  readonly jsonFeed: string;
  readonly xml: string;
  readonly aiCatalog: string;
  readonly json: string;
  readonly css: string;
} = {
  text: 'text/plain; charset=utf-8',
  markdown: 'text/markdown; charset=utf-8',
  rss: 'application/rss+xml; charset=utf-8',
  jsonFeed: 'application/feed+json; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  aiCatalog: 'application/ai-catalog+json; charset=utf-8',
  json: 'application/json; charset=utf-8',
  css: 'text/css; charset=utf-8',
};

/** Options of `localeTextRoute`. */
export interface LocaleTextRouteOptions<L extends string> {
  readonly locales: readonly L[];
  /** Response `content-type` header (e.g. `CONTENT_TYPES.text` or `CONTENT_TYPES.rss`). */
  readonly contentType: string;
  /** Builds the text body for a validated locale, or `undefined` to return 404. */
  readonly build: (locale: L) => string | undefined | Promise<string | undefined>;
}

/** Handlers returned by `localeTextRoute`. */
export interface LocaleTextRoute<L extends string> {
  readonly generateStaticParams: () => { readonly locale: L }[];
  readonly GET: (
    request: Request,
    context: { readonly params: Promise<{ readonly locale: string }> },
  ) => Promise<Response>;
}

/**
 * Static text route with one prerendered file per locale (`llms.txt`, `llms-full.txt`, `feed.xml`).
 *
 * @param options - Declared locales, `content-type` header, and per-locale builder.
 * @returns `generateStaticParams` and `GET` handlers.
 *
 * @example
 * export const { generateStaticParams, GET } = localeTextRoute({ locales, contentType: CONTENT_TYPES.text, build });
 */
export function localeTextRoute<L extends string>(options: LocaleTextRouteOptions<L>): LocaleTextRoute<L> {
  const { locales, contentType, build } = options;

  return {
    generateStaticParams: () => locales.map((locale) => ({ locale })),
    GET: async (_request, context) => {
      const { locale } = await context.params;
      const valid = locales.find((candidate) => candidate === locale);

      if (valid === undefined) return new Response(null, { status: 404 });

      const body = await build(valid);

      return body === undefined
        ? new Response(null, { status: 404 })
        : new Response(body, { headers: { 'content-type': contentType } });
    },
  };
}

/** Options of `llmsMarkdownRoute`. */
export interface LlmsMarkdownRouteOptions<L extends string> {
  /** The site's origin: each Markdown file names its page as its canonical, by its absolute URL. */
  readonly site: Site;
  readonly locales: readonly L[];
  /** Every mounted URL (generated `mountedUrls`). */
  readonly urls: readonly MountedUrl[];
  /** Extracts URL path segments for a locale (generated `segmentsOf`). */
  readonly segmentsOf: (url: string, locale: L) => string[];
  /** Builds a mounted URL from locale and segments (generated `urlOf`). */
  readonly urlOf: (locale: L, segments: readonly string[]) => string;
  /** Loads the exposed Markdown for a page URL, or `undefined` when unexposed/absent. */
  readonly read: (url: string) => string | undefined | Promise<string | undefined>;
}

/** Handlers returned by `llmsMarkdownRoute`. */
export interface LlmsMarkdownRoute<L extends string> {
  readonly generateStaticParams: () => { readonly locale: L; readonly url: string[] }[];
  readonly GET: (
    request: Request,
    context: { readonly params: Promise<{ readonly locale: string; readonly url?: readonly string[] | undefined }> },
  ) => Promise<Response>;
}

/** A `Link` header naming a canonical address: a header holds ASCII only, and `<` and `>` delimit the address. */
const canonicalLink = (address: string): string =>
  `<${address.replaceAll(/[^!-~]|[<>]/gu, encodeURIComponent)}>; rel="canonical"`;

/**
 * Static catch-all route serving every LLM-exposed page's Markdown (`app/[locale]/llms/[[...url]]/route.ts`).
 *
 * @param options - Site, locales, mounted URLs, generated segment helpers, and Markdown reader.
 * @returns `generateStaticParams` and `GET` handlers.
 *
 * @example
 * export const { generateStaticParams, GET } = llmsMarkdownRoute({ site, locales, urls: mountedUrls, segmentsOf, urlOf, read });
 */
export function llmsMarkdownRoute<L extends string>(options: LlmsMarkdownRouteOptions<L>): LlmsMarkdownRoute<L> {
  const { site, locales, urls, segmentsOf, urlOf, read } = options;
  const knownLocale = (value: string): L | undefined => locales.find((candidate) => candidate === value);
  // The pages naming their original: their Markdown names it too, never the page that is itself a copy.
  const originals = new Map(urls.flatMap(({ url, canonical }) => (canonical === undefined ? [] : [[url, canonical]])));

  return {
    generateStaticParams: () =>
      urls.flatMap((item) => {
        if (item.llms !== true) return [];

        const locale = knownLocale(item.locale);

        return locale === undefined ? [] : [{ locale, url: segmentsOf(item.url, locale) }];
      }),
    GET: async (_request, context) => {
      const { locale, url = [] } = await context.params;
      const valid = knownLocale(locale);

      if (valid === undefined) return new Response(null, { status: 404 });

      const page = urlOf(valid, url);
      const markdown = await read(page);

      return markdown === undefined
        ? new Response(null, { status: 404 })
        : new Response(markdown, {
            headers: {
              'content-type': CONTENT_TYPES.markdown,
              link: canonicalLink(absoluteUrl(site, originals.get(page) ?? page)),
            },
          });
    },
  };
}

/** Options of `createMarkdownProxy`. */
export interface MarkdownProxyOptions {
  readonly locales: readonly string[];
  /** Default locale served without a URL prefix. */
  readonly defaultLocale: string;
  /** Route base segment under `/<locale>/`; default `'llms'`. */
  readonly base?: string | undefined;
  /** Pathnames (or predicate) left to `fallback` even when ending in `.md`, e.g. static public Markdown files. */
  readonly exclude?: readonly string[] | ((pathname: string) => boolean) | undefined;
  /** Fallback handler for non-Markdown requests (e.g. `next-intl` middleware). */
  readonly fallback: (request: NextRequest) => Response | Promise<Response>;
}

/**
 * Creates a Next.js proxy handler that rewrites `<page>.md` (and `index.md`) requests to their internal locale-prefixed
 * Markdown route (`/<locale>/<base>/...`) while delegating all other requests to `fallback`.
 *
 * @param options - Declared locales, default locale, optional route base, optional exclusions, and fallback handler.
 * @returns A Next.js `proxy(request)` function.
 *
 * @example
 * export default createMarkdownProxy({ locales: ['fr', 'en'], defaultLocale: 'fr', fallback });
 */
export function createMarkdownProxy(
  options: MarkdownProxyOptions,
): (request: NextRequest) => Response | Promise<Response> {
  const { locales, defaultLocale, base, exclude, fallback } = options;

  const isExcluded = (pathname: string): boolean =>
    exclude === undefined ? false : typeof exclude === 'function' ? exclude(pathname) : exclude.includes(pathname);

  return (request) => {
    const { pathname } = request.nextUrl;

    if (pathname.includes('//') || isExcluded(pathname)) return fallback(request);

    const page = pageUrlOfMarkdown(pathname);

    if (page === undefined) return fallback(request);

    const target = markdownRouteOf(page, { locales, defaultLocale, base });
    const url = request.nextUrl.clone();

    url.pathname = target;

    if (url.pathname !== target) return fallback(request);

    return NextResponse.rewrite(url);
  };
}

/** Catch-all content route parameters. */
export interface ContentRouteParams {
  readonly locale: string;
  readonly url?: readonly string[] | undefined;
}

/** Options of `createPageResolver`. */
export interface PageResolverOptions<L extends string, E> {
  readonly locales: readonly L[];
  /** Builds a mounted URL from locale and segments (generated `urlOf`). */
  readonly urlOf: (locale: L, segments: readonly string[]) => string;
  /** Looks up a mounted entry by URL (generated `findByUrl`). */
  readonly findByUrl: (url: string) => Promise<E | undefined> | E | undefined;
}

/**
 * Creates a `pageAt(params, base)` resolver for apps with `splitRoutes: true`, validating the locale and resolving
 * catch-all segments under each route base.
 *
 * @param options - Declared locales, `urlOf`, and `findByUrl`.
 * @returns A `pageAt(params, base)` lookup function.
 *
 * @example
 * const pageAt = createPageResolver({ locales, urlOf, findByUrl });
 */
export function createPageResolver<L extends string, E>(
  options: PageResolverOptions<L, E>,
): (params: Promise<ContentRouteParams>, base: string) => Promise<E | undefined> {
  const { locales, urlOf, findByUrl } = options;

  return async (params, base) => {
    const { locale, url = [] } = await params;
    const valid = locales.find((candidate) => candidate === locale);

    if (valid === undefined) return undefined;

    const baseParts = base.split('/').filter((part) => part !== '');

    return findByUrl(urlOf(valid, [...baseParts, ...url]));
  };
}

/** Options of `oembedRoute`. */
export interface OEmbedRouteOptions<L extends string, E> {
  readonly locales: readonly L[];
  /** Every mounted URL (generated `mountedUrls`). */
  readonly urls: readonly MountedUrl[];
  /** Collection whose entries expose oEmbed responses (e.g. `'blog'`). */
  readonly collection: string;
  /** Extracts URL path segments for a locale (generated `segmentsOf`). */
  readonly segmentsOf: (url: string, locale: L) => string[];
  /** Builds a mounted URL from locale and segments (generated `urlOf`). */
  readonly urlOf: (locale: L, segments: readonly string[]) => string;
  /** Looks up one entry of `collection` by URL (e.g. generated `findBlogPostByUrl`). */
  readonly find: (url: string) => Promise<E | undefined> | E | undefined;
  readonly titleOf: (entry: E) => string;
  /** Reads the entry's localized authors (`{ name, url }`). */
  readonly authorsOf: (
    entry: E,
  ) =>
    | Promise<readonly { readonly name: string; readonly url?: string | undefined }[]>
    | readonly { readonly name: string; readonly url?: string | undefined }[];
  /** The page of all the entry's authors together, linked when it has several; the first one's page without it. */
  readonly authorsUrlOf?: ((entry: E) => string | undefined) | undefined;
  readonly site: Site;
}

/** Handlers returned by `oembedRoute`. */
export interface OEmbedRoute<L extends string> {
  readonly generateStaticParams: () => { readonly locale: L; readonly url: string[] }[];
  readonly GET: (
    request: Request,
    context: { readonly params: Promise<{ readonly locale: string; readonly url: readonly string[] }> },
  ) => Promise<Response>;
}

/**
 * Static oEmbed JSON route for one collection's entries (`app/[locale]/oembed/[...url]/route.ts`).
 *
 * @param options - Locales, mounted URLs, collection name, URL helpers, entry lookup, title/author readers and site.
 * @returns `generateStaticParams` and `GET` handlers.
 *
 * @example
 * export const { GET, generateStaticParams } = oembedRoute({ locales, urls: mountedUrls, collection: 'blog', segmentsOf, urlOf, find: findBlogPostByUrl, titleOf, authorsOf, site });
 */
export function oembedRoute<L extends string, E extends { readonly locale: L }>(
  options: OEmbedRouteOptions<L, E>,
): OEmbedRoute<L> {
  const { locales, urls, collection, segmentsOf, urlOf, find, titleOf, authorsOf, authorsUrlOf, site } = options;
  const knownLocale = (value: string): L | undefined => locales.find((candidate) => candidate === value);

  return {
    generateStaticParams: () =>
      urls.flatMap((item) => {
        if (item.kind !== 'entry' || item.collection !== collection) return [];

        const locale = knownLocale(item.locale);

        return locale === undefined ? [] : [{ locale, url: segmentsOf(item.url, locale) }];
      }),
    GET: async (_request, context) => {
      const { locale, url } = await context.params;
      const valid = knownLocale(locale);

      if (valid === undefined) return new Response(null, { status: 404 });

      const entry = await find(urlOf(valid, url));

      if (entry === undefined) return new Response(null, { status: 404 });

      const authors = await authorsOf(entry);

      return Response.json(
        oEmbedOf({ title: titleOf(entry), locale: entry.locale, authors, authorsUrl: authorsUrlOf?.(entry) }, site),
      );
    },
  };
}

/**
 * Computes the absolute oEmbed endpoint URL for an entry (`<origin>/<locale>/<base>/<segments>`).
 *
 * @param site - The site's origin.
 * @param urlOf - Generated `urlOf(locale, segments)`.
 * @param segmentsOf - Generated `segmentsOf(url, locale)`.
 * @param entry - The entry's `url` and `locale`.
 * @param base - Route segment serving oEmbed responses; default `'oembed'`.
 * @returns The absolute oEmbed URL to advertise via `<link rel="alternate" type="application/json+oembed">`.
 *
 * @example
 * const oembed = oembedUrlOf(site, urlOf, segmentsOf, entry);
 */
export function oembedUrlOf<L extends string>(
  site: Site,
  urlOf: (locale: L, segments: readonly string[]) => string,
  segmentsOf: (url: string, locale: L) => string[],
  entry: { readonly url: string; readonly locale: L },
  base = 'oembed',
): string {
  return absoluteUrl(site, urlOf(entry.locale, [base, ...segmentsOf(entry.url, entry.locale)]));
}

/** Options of `llmsTxtRoute`. */
export interface LlmsTxtRouteOptions<L extends string> {
  readonly locales: readonly L[];
  /** Collects the LLM-exposed pages of a locale (e.g. via `exposedPagesOf`). */
  readonly pagesOf: (locale: L) => readonly ExposedPage[] | Promise<readonly ExposedPage[]>;
  readonly site: Site;
  /** Supplies localized title (optional, defaults to `site.name ?? site.origin`), summary and section heading. */
  readonly forLocale: (locale: L) =>
    | {
        readonly title?: string | undefined;
        readonly summary: string;
        readonly sectionTitle: string;
      }
    | Promise<{
        readonly title?: string | undefined;
        readonly summary: string;
        readonly sectionTitle: string;
      }>;
}

/**
 * Static `llms.txt` route per locale (`app/[locale]/llms.txt/route.ts`).
 *
 * @param options - Locales, exposed-pages loader, site and localized summary/section title.
 * @returns `generateStaticParams` and `GET` handlers.
 *
 * @example
 * export const { generateStaticParams, GET } = llmsTxtRoute({ locales, pagesOf: exposedPagesOf, site, forLocale });
 */
export function llmsTxtRoute<L extends string>(options: LlmsTxtRouteOptions<L>): LocaleTextRoute<L> {
  const { locales, pagesOf, site, forLocale } = options;

  return localeTextRoute({
    locales,
    contentType: CONTENT_TYPES.text,
    build: async (locale) => {
      const [pages, texts] = await Promise.all([pagesOf(locale), forLocale(locale)]);

      return llmsTxtOf({
        title: texts.title ?? site.name ?? site.origin,
        summary: texts.summary,
        sections: [
          {
            title: texts.sectionTitle,
            links: pages.map((page) => ({ title: page.title, url: markdownUrlOf(page.url), notes: page.description })),
          },
        ],
        site,
      });
    },
  });
}

/** Options of `llmsFullRoute`. */
export interface LlmsFullRouteOptions<L extends string> {
  readonly locales: readonly L[];
  /** Collects the LLM-exposed pages of a locale (e.g. via `exposedPagesOf`). */
  readonly pagesOf: (locale: L) => readonly ExposedPage[] | Promise<readonly ExposedPage[]>;
  readonly site: Site;
  /** Supplies localized title (optional, defaults to `site.name ?? site.origin`) and summary. */
  readonly forLocale: (
    locale: L,
  ) =>
    | { readonly title?: string | undefined; readonly summary: string }
    | Promise<{ readonly title?: string | undefined; readonly summary: string }>;
}

/**
 * Static `llms-full.txt` route per locale (`app/[locale]/llms-full.txt/route.ts`).
 *
 * @param options - Locales, exposed-pages loader, site and localized summary.
 * @returns `generateStaticParams` and `GET` handlers.
 *
 * @example
 * export const { generateStaticParams, GET } = llmsFullRoute({ locales, pagesOf: exposedPagesOf, site, forLocale });
 */
export function llmsFullRoute<L extends string>(options: LlmsFullRouteOptions<L>): LocaleTextRoute<L> {
  const { locales, pagesOf, site, forLocale } = options;

  return localeTextRoute({
    locales,
    contentType: CONTENT_TYPES.text,
    build: async (locale) => {
      const [pages, texts] = await Promise.all([pagesOf(locale), forLocale(locale)]);

      return llmsFullOf({
        title: texts.title ?? site.name ?? site.origin,
        summary: texts.summary,
        pages: pages.map((page) => ({ url: markdownUrlOf(page.url), markdown: page.markdown })),
        site,
      });
    },
  });
}

/** Localized strings and formatters returned by `blogFeedRoute`'s `forLocale`. */
export interface BlogFeedLocaleTexts<FLabel extends string = string> {
  readonly title: string;
  readonly description: string;
  readonly label?: ((key: FLabel) => string) | undefined;
  readonly tag?: ((key: string) => string) | undefined;
  readonly series?: ((key: string) => string) | undefined;
  readonly authors?: ((keys: readonly string[]) => readonly string[] | Promise<readonly string[]>) | undefined;
}

/** Options of `blogFeedRoute`. */
export interface BlogFeedRouteOptions<L extends string, FLabel extends string = string> {
  readonly locales: readonly L[];
  /** Generated collection index (e.g. `blogIndex`). */
  readonly index: readonly BlogFeedIndexItem<L>[];
  /** Every mounted URL (generated `mountedUrls`), used to locate the blog root URL in each locale. */
  readonly urls: readonly MountedUrl[];
  /** Collection metadata fields (e.g. `metadataFields.blog`). */
  readonly fields: MetadataFields;
  /** Optional frontmatter field names when `tags`, `authors` or `series` was renamed via `field`. */
  readonly termFields?: BlogTermFields | undefined;
  readonly site: Site;
  /** Generated `urlOf(locale, segments)`. */
  readonly urlOf: (locale: L, segments?: readonly string[]) => string;
  /** Optional folder URL lookup to resolve folder titles as RSS categories (e.g. `findBlogFolderByUrl`). */
  readonly findFolder?: ((url: string) => { readonly label: FLabel | null } | undefined) | undefined;
  /** Collection name in `mountedUrls`; default `'blog'`. */
  readonly collection?: string | undefined;
  /** Collection URL base prefix; default `'blog'`. */
  readonly base?: string | undefined;
  /** Route filename segment for the feed's self link; default `'feed.xml'`. */
  readonly feedSegment?: string | undefined;
  /** Optional taxonomy term filter (e.g. `{ field: 'authors', value: 'ada' }` or `{ field: 'tags', value: 'ts' }`). */
  readonly term?: { readonly field: string; readonly value: string } | undefined;
  /** Optional predicate applied before loading entries (e.g. to scope a feed to one category or collection). */
  readonly filter?: ((item: BlogFeedIndexItem<L>) => boolean) | undefined;
  /** Maximum number of entries in the feed; default 20. */
  readonly limit?: number | undefined;
  /** Localized channel metadata and term/author formatters for one locale. */
  readonly forLocale: (locale: L) => BlogFeedLocaleTexts<FLabel> | Promise<BlogFeedLocaleTexts<FLabel>>;
}

/** An hour in a shared cache, then served stale while it is fetched again; a feed reader revalidates by its `ETag`. */
const FEED_CACHE = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

/** Answers a feed, or 304 without its body to a reader that already holds it. */
async function feedResponse(request: Request, body: string, contentType: string): Promise<Response> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body)));
  const etag = `"${Array.from(digest.subarray(0, 16), (byte) => byte.toString(16).padStart(2, '0')).join('')}"`;
  const headers = { 'content-type': contentType, 'cache-control': FEED_CACHE, etag };

  // A proxy that compresses the body weakens the validator (`W/`): it still names the same feed.
  const held = (request.headers.get('if-none-match') ?? '').split(',').map((tag) => tag.trim().replace(/^W\//, ''));

  return held.includes(etag) || held.includes('*')
    ? new Response(null, { status: 304, headers })
    : new Response(body, { headers });
}

/**
 * The engine reading a feed's query. Its facets are always the same three, whatever the entries carry and their fields
 * are called: were a facet missing because its last term is gone, its parameter would be ignored, and the whole blog
 * delivered.
 */
function feedEngineOf<L extends string>(
  items: readonly BlogFeedIndexItem<L>[],
  termFields: BlogTermFields | undefined,
): Engine<BlogFeedIndexItem<L>> {
  return defineFacetedCollection({
    items,
    key: ({ url }) => url,
    facets: Object.fromEntries(
      FEED_FACETS.map((name) => [
        name,
        { values: ({ terms }: BlogFeedIndexItem<L>) => terms[termFields?.[name] ?? name] ?? [] },
      ]),
    ),
    // One page of every entry, in the index's order: the feed itself puts the newest first and keeps its limit.
    sorts: { index: () => 0 },
    perPage: Math.max(1, items.length),
  });
}

/** What a feed holds: its entries, the terms that select them, and its canonical query string and the listing's. */
interface FeedSelection<L extends string> {
  readonly items: readonly BlogFeedIndexItem<L>[];
  readonly facets: Readonly<Record<string, readonly string[]>>;
  readonly search: string;
  readonly listingSearch: string;
}

/** The selection a feed's address asks for; `undefined` when it names a term no entry carries. */
function feedSelectionOf<L extends string>(
  url: string,
  engine: Engine<BlogFeedIndexItem<L>>,
): FeedSelection<L> | undefined {
  const { searchParams } = new URL(url);
  const state = engine.read(searchParams);

  // The engine drops a term it does not know, which would leave the whole blog. Other parameters mean nothing here.
  for (const [facet, selected] of Object.entries(state.facets))
    if (searchParams.getAll(facet).some((value) => !selected.includes(value))) return undefined;

  const keys = new Set(engine.view(state).keys);

  return {
    items: engine.items.filter((item) => keys.has(item.url)),
    facets: state.facets,
    search: engine.write(state),
    listingSearch: engine.write({ ...state, facets: { ...state.facets, series: [] } }),
  };
}

function blogFeedRouteOf<L extends string, FLabel extends string = string>(
  options: BlogFeedRouteOptions<L, FLabel>,
  defaultSegment: string,
  contentType: string,
  render: (params: Parameters<typeof blogRssOf<L, FLabel>>[0]) => Promise<string>,
): LocaleTextRoute<L> {
  const {
    locales,
    index,
    urls,
    fields,
    termFields,
    site,
    urlOf,
    findFolder,
    collection = 'blog',
    base = 'blog',
    feedSegment = defaultSegment,
    term,
    filter,
    limit,
    forLocale,
  } = options;

  const isFeedable = feedable(urls, fields);

  const entriesOf = (locale: L): readonly BlogFeedIndexItem<L>[] =>
    index.filter(
      (item) =>
        item.locale === locale &&
        item.reserved !== true &&
        isFeedable(item.url) &&
        (term === undefined || (item.terms[term.field] ?? []).includes(term.value)) &&
        (filter === undefined || filter(item)),
    );

  const build = async (locale: L, { items, facets, search, listingSearch }: FeedSelection<L>): Promise<string> => {
    const texts = await forLocale(locale);

    const labels: Readonly<Record<string, ((key: string) => string) | undefined>> = {
      tags: texts.tag,
      series: texts.series,
    };

    const selected: string[] = [];

    for (const [facet, values] of Object.entries(facets))
      if (facet === 'authors' && texts.authors !== undefined && values.length > 0)
        selected.push(...(await texts.authors(values)));
      else selected.push(...values.map((value) => labels[facet]?.(value) ?? value));

    const blogRoot =
      urls.find(
        (page) => page.kind === 'folder' && page.collection === collection && page.locale === locale && page.key === '',
      )?.url ?? urlOf(locale);

    // The listing does not filter on a series: a feed of one series alone leads to its page.
    const [only, ...others] = listingSearch === '' ? (facets['series'] ?? []) : [];

    const seriesPage =
      others.length > 0
        ? undefined
        : urls.find(
            (page) =>
              page.kind === 'term' && page.collection === 'series' && page.locale === locale && page.key === only,
          )?.url;

    return render({
      locale,
      index: items,
      fields,
      ...(termFields === undefined ? {} : { termFields }),
      site,
      channel: {
        title: selected.length === 0 ? texts.title : `${texts.title} (${selected.join(', ')})`,
        description: texts.description,
        url: seriesPage ?? `${blogRoot}${listingSearch}`,
        feed: `${urlOf(locale, [feedSegment])}${search}`,
      },
      urlOf,
      base,
      ...(findFolder === undefined ? {} : { findFolder }),
      ...(texts.label === undefined ? {} : { label: texts.label }),
      ...(texts.tag === undefined ? {} : { tag: texts.tag }),
      ...(texts.series === undefined ? {} : { series: texts.series }),
      ...(texts.authors === undefined ? {} : { authors: texts.authors }),
      ...(limit === undefined ? {} : { limit }),
    });
  };

  // What each locale's requests share: its engine, and its unfiltered feed, the one most readers ask for.
  const engines = new Map<L, Engine<BlogFeedIndexItem<L>>>();
  const whole = new Map<L, Promise<string>>();

  return {
    generateStaticParams: () => locales.map((locale) => ({ locale })),
    GET: async (request, context) => {
      const { locale: requested } = await context.params;
      const locale = locales.find((candidate) => candidate === requested);

      if (locale === undefined) return new Response(null, { status: 404 });

      const engine = engines.get(locale) ?? feedEngineOf(entriesOf(locale), termFields);

      engines.set(locale, engine);

      // A route of one term that no listed post carries, as a term asked for in the address.
      if (term !== undefined && engine.items.length === 0) return new Response(null, { status: 404 });

      const selection = feedSelectionOf(request.url, engine);

      if (selection === undefined) return new Response(null, { status: 404 });

      if (selection.search === '' && !whole.has(locale)) {
        const building = build(locale, selection);

        whole.set(locale, building);
        // A failed build is not the feed of every later request.
        building.catch(() => whole.delete(locale));
      }

      const body = await ((selection.search === '' ? whole.get(locale) : undefined) ?? build(locale, selection));

      return feedResponse(request, body, contentType);
    },
  };
}

/**
 * RSS 2.0 feed route per locale for a blog collection (`app/[locale]/feed.xml/route.ts`), filtered by the query string
 * of the blog's listing: `feed.xml?tags=release&authors=ada` holds the entries that listing shows.
 *
 * @param options - Locales, generated index, mounted URLs, metadata fields, site, URL helpers and locale formatters.
 * @returns `generateStaticParams` and `GET` handlers; `GET` answers 404 to a term no entry carries.
 *
 * @example
 * export const { generateStaticParams, GET } = blogFeedRoute({ locales, index: blogIndex, urls: mountedUrls, fields: metadataFields.blog, site, urlOf, forLocale });
 */
export function blogFeedRoute<L extends string, FLabel extends string = string>(
  options: BlogFeedRouteOptions<L, FLabel>,
): LocaleTextRoute<L> {
  return blogFeedRouteOf(options, 'feed.xml', CONTENT_TYPES.rss, blogRssOf);
}

/**
 * JSON Feed 1.1 route per locale for a blog collection (`app/[locale]/feed.json/route.ts`), filtered by the query
 * string of the blog's listing: `feed.json?tags=release&authors=ada` holds the entries that listing shows.
 *
 * @param options - Locales, generated index, mounted URLs, metadata fields, site, URL helpers and locale formatters.
 * @returns `generateStaticParams` and `GET` handlers returning `application/feed+json; charset=utf-8`, or 404 for a
 *   term no entry carries.
 *
 * @example
 * export const { generateStaticParams, GET } = blogJsonFeedRoute({ locales, index: blogIndex, urls: mountedUrls, fields: metadataFields.blog, site, urlOf, forLocale });
 */
export function blogJsonFeedRoute<L extends string, FLabel extends string = string>(
  options: BlogFeedRouteOptions<L, FLabel>,
): LocaleTextRoute<L> {
  return blogFeedRouteOf(options, 'feed.json', CONTENT_TYPES.jsonFeed, async (params) =>
    JSON.stringify(await blogJsonFeedOf(params)),
  );
}

/** The handlers of a route without parameters, returned by `sitemapRoute`, `ardRoute` and `aiCatalogRoute`. */
export interface StaticGetRoute {
  /** One empty set of parameters: exported beside `GET`, it has Next prerender the route in both of its modes. */
  readonly generateStaticParams: () => Record<string, never>[];
  readonly GET: () => Response;
}

const withoutParams = (): Record<string, never>[] => [{}];

/** Options of `sitemapRoute`. */
export interface SitemapRouteOptions {
  /** Every mounted URL (generated `mountedUrls`). */
  readonly urls: readonly SiteEntry[];
  readonly site: Site;
}

/**
 * Static sitemap route (`app/sitemap.xml/route.ts`), in the place of Next's `app/sitemap.ts`, which writes a page's
 * date where the official schema refuses it.
 *
 * @param options - The site and its mounted URLs.
 * @returns `generateStaticParams`, and a static `GET` handler returning the pages search engines may index, with their
 *   dates and translations.
 *
 * @example
 * export const { GET, generateStaticParams } = sitemapRoute({ urls: mountedUrls, site });
 */
export function sitemapRoute(options: SitemapRouteOptions): StaticGetRoute {
  return {
    generateStaticParams: withoutParams,
    GET: () =>
      new Response(sitemapXmlOf(sitemapOf(options.urls, options.site)), {
        headers: { 'content-type': CONTENT_TYPES.xml },
      }),
  };
}

/**
 * Static Agentic Resource Discovery (ARD) JSON route (`app/.well-known/ard.json/route.ts`).
 *
 * @param catalog - Builds the site's `AgentCatalog` (e.g. from `agentCatalogOf`).
 * @returns `generateStaticParams`, and a static `GET` handler returning `application/ai-catalog+json; charset=utf-8`,
 *   the media type ARD asks for.
 *
 * @example
 * export const { GET, generateStaticParams } = ardRoute(agentCatalog);
 */
export function ardRoute(catalog: () => AgentCatalog): StaticGetRoute {
  return {
    generateStaticParams: withoutParams,
    GET: () =>
      new Response(JSON.stringify(catalog()), {
        headers: { 'content-type': CONTENT_TYPES.aiCatalog },
      }),
  };
}

/**
 * Static AI Catalog JSON route (`app/.well-known/ai-catalog.json/route.ts`), serving the same manifest as `ardRoute`
 * at the path AI Catalog registers.
 *
 * @param catalog - Builds the site's `AgentCatalog` (e.g. from `agentCatalogOf`).
 * @returns `generateStaticParams`, and a static `GET` handler returning `application/ai-catalog+json; charset=utf-8`.
 *
 * @example
 * export const { GET, generateStaticParams } = aiCatalogRoute(agentCatalog);
 */
export function aiCatalogRoute(catalog: () => AgentCatalog): StaticGetRoute {
  return ardRoute(catalog);
}
