/**
 * `@figatellultimate/next16/routes`: reusable Next.js 16 route handler factories, content page resolver, and Markdown
 * rewrite proxy built over `@figatellultimate/site`.
 *
 * Segment config exports (`export const dynamic = 'force-static'`, `export const dynamicParams = false`) and
 * `proxy.ts`'s `export const config = { matcher: [...] }` stay as literals in each app file, as Next.js requires.
 */
import { markdownRouteOf, oEmbedOf, pageUrlOfMarkdown, type MountedUrl, type Site } from '@figatellultimate/site';
// With its extension: `next` declares no `exports`, and an ES module resolved as `nodenext` needs the real file.
import { NextResponse, type NextRequest } from 'next/server.js';

/** Standard UTF-8 `content-type` header values for static protocol routes. */
export const CONTENT_TYPES: {
  readonly text: string;
  readonly markdown: string;
  readonly rss: string;
  readonly aiCatalog: string;
  readonly json: string;
  readonly css: string;
} = {
  text: 'text/plain; charset=utf-8',
  markdown: 'text/markdown; charset=utf-8',
  rss: 'application/rss+xml; charset=utf-8',
  aiCatalog: 'application/ai-catalog+json; charset=utf-8',
  json: 'application/json; charset=utf-8',
  css: 'text/css; charset=utf-8',
};

/** Options of `localeTextRoute`. */
export interface LocaleTextRouteOptions<L extends string> {
  /** Declared locales of the site. */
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
  /** Declared locales of the site. */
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

/**
 * Static catch-all route serving every LLM-exposed page's Markdown (`app/[locale]/llms/[[...url]]/route.ts`).
 *
 * @param options - Locales, mounted URLs, generated segment helpers, and Markdown reader.
 * @returns `generateStaticParams` and `GET` handlers.
 *
 * @example
 * export const { generateStaticParams, GET } = llmsMarkdownRoute({ locales, urls: mountedUrls, segmentsOf, urlOf, read });
 */
export function llmsMarkdownRoute<L extends string>(options: LlmsMarkdownRouteOptions<L>): LlmsMarkdownRoute<L> {
  const { locales, urls, segmentsOf, urlOf, read } = options;
  const knownLocale = (value: string): L | undefined => locales.find((candidate) => candidate === value);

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

      const markdown = await read(urlOf(valid, url));

      return markdown === undefined
        ? new Response(null, { status: 404 })
        : new Response(markdown, { headers: { 'content-type': CONTENT_TYPES.markdown } });
    },
  };
}

/** Options of `createMarkdownProxy`. */
export interface MarkdownProxyOptions {
  /** Declared locales of the site. */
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
  /** Declared locales of the site. */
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
  /** Declared locales of the site. */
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
  /** Reads the entry's title. */
  readonly titleOf: (entry: E) => string;
  /** Reads the entry's localized authors (`{ name, url }`). */
  readonly authorsOf: (
    entry: E,
  ) =>
    | Promise<readonly { readonly name: string; readonly url?: string | undefined }[]>
    | readonly { readonly name: string; readonly url?: string | undefined }[];
  /** Site origin and name. */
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
  const { locales, urls, collection, segmentsOf, urlOf, find, titleOf, authorsOf, site } = options;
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

      return Response.json(oEmbedOf({ title: titleOf(entry), locale: entry.locale, authors }, site));
    },
  };
}
