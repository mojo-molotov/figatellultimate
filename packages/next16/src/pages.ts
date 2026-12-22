/**
 * `@figatellultimate/next16/pages`: reusable Next.js 16 App Router page factories (`contentPage`, `sectionPage`) that
 * eliminate repetitive `generateStaticParams`, `pageAt` resolution, `notFound()`, and paged-section metadata wiring.
 *
 * Key design decision: an app's own `page.tsx` at a content entry's URL (which Next serves before the catch-all
 * route) is built by `ownPage` from the generated getter of that entry, so that the page names the entry once, typed
 * by the content, and reads and checks the URL's locale through the kit. Rejected: generating such pages, which would
 * make the generated modules import the app's own kit.
 *
 * Key design decision: a route without any page yet (a blog whose posts are all drafts) prerenders one address, which
 * answers 404. With Cache Components, which `create-next-app` turns on, Next refuses to build a route whose
 * `generateStaticParams` returns nothing; without them, the extra address changes nothing: it is mounted nowhere, so
 * neither the sitemap nor the search knows it.
 *
 * Invariants, checked by the test each one names:
 *     - `ownPage` answers a locale outside the site's with a 404, before reading the entry (`kit-site.test.tsx`).
 *     - A route without pages never prerenders nothing (`pages.test.ts`).
 */
import { pagedHref } from '@figatellultimate/facets';
import {
  metadataOf,
  pagedAlternatesOf,
  pagedSectionsOf,
  parsePagedSegments,
  sectionPageParamsOf,
  type MetadataFields,
  type NavigationNode,
  type Site,
  type SiteEntryWithData,
} from '@figatellultimate/site';
import type { Metadata } from 'next';
// With its extension: `next` declares no `exports`, and an ES module resolved as `nodenext` needs the real file.
import { notFound } from 'next/navigation.js';
import type { ReactNode } from 'react';

import { toNextMetadata } from './index.js';
import type { ContentRouteParams } from './routes.js';

/** Next.js App Router page props carrying async catch-all `{ locale, url? }` params. */
export interface ContentPageProps {
  readonly params: Promise<ContentRouteParams>;
}

/** The params of a prerendered page; without a `locale`, Next prerenders it in each of the layout's. */
export interface PrerenderedParams {
  readonly locale?: string;
  readonly url: string[];
}

/** Handlers returned by `contentPage` and `sectionPage`. */
export interface AppPageRoute {
  /** Every page of the route; for a route without pages, one address answering 404. */
  readonly generateStaticParams: () => PrerenderedParams[];
  readonly generateMetadata: (props: ContentPageProps) => Promise<Metadata>;
  readonly Page: (props: ContentPageProps) => Promise<ReactNode>;
}

/** The address a route without pages prerenders as a 404: no file name gives it. */
const NO_PAGE = '__empty__';

const atLeastOne = (params: PrerenderedParams[]): PrerenderedParams[] =>
  params.length === 0 ? [{ url: [NO_PAGE] }] : params;

/** Props Next.js gives an app's own `page.tsx` under `app/[locale]/`. */
export interface OwnPageProps {
  readonly params: Promise<{ readonly locale: string }>;
}

/** `generateMetadata` and `Page` returned by `ownPage`, ready to export from an app's own `page.tsx`. */
export interface OwnPage {
  readonly generateMetadata: (props: OwnPageProps) => Promise<Metadata>;
  readonly Page: (props: OwnPageProps) => Promise<ReactNode>;
}

/** Options of `ownPage`. */
export interface OwnPageOptions<L extends string, E> {
  /** The site's locales; any other in the URL is a 404. */
  readonly locales: readonly L[];
  /** The entry in a locale, usually a generated getter (`getBlogPost`, `getPage`, `getLandingPage`). */
  readonly get: (locale: L) => Promise<E>;
  /** The entry's metadata, as its route gives it. */
  readonly metadata: (entry: E) => Promise<Metadata>;
  /** The entry's page, as its route renders it. */
  readonly render: (entry: E) => Promise<ReactNode>;
}

/**
 * Builds `generateMetadata` and `Page` for an app's own `page.tsx` at a content entry's URL: Next serves it before the
 * catch-all route, and the entry stays mounted everywhere else (sitemap, search, language switcher, llms.txt).
 *
 * @param options - The site's locales, the entry's getter, and its route's metadata and rendering.
 * @returns `{ generateMetadata, Page }`; a locale outside `locales` is a 404.
 *
 * @example
 * const own = ownPage({ locales, get: (locale) => getPage({ locale, slug: 'about' }), metadata, render });
 * export const { generateMetadata } = own;
 * export default own.Page;
 */
export function ownPage<L extends string, E>({ locales, get, metadata, render }: OwnPageOptions<L, E>): OwnPage {
  async function entryOf(props: OwnPageProps): Promise<E> {
    const { locale } = await props.params;
    const known = locales.find((candidate) => candidate === locale);

    if (known === undefined) notFound();

    return get(known);
  }

  return {
    generateMetadata: async (props) => metadata(await entryOf(props)),
    Page: async (props) => render(await entryOf(props)),
  };
}

/** Options of `contentPage`. */
export interface ContentPageOptions<Base extends string, Found, Matched = Found> {
  /** Route base segment (e.g. `'blog'`, `'authors'`, `'series'`, `'lp'`, or `''`). */
  readonly base: Base;
  /** Generated `routeParamsOf(base)` returning prerendered `{ locale, url }` params for `base`. */
  readonly routeParamsOf: (base: Base) => { locale: string; url: string[] }[];
  /** Generated `pageAt(params, base)` resolving a route's params to its entry, folder or term. */
  readonly pageAt: (params: Promise<ContentRouteParams>, base: Base) => Promise<Found | undefined>;
  /** Guard narrowing `Found` to the kind/collection/taxonomy owned by this route. */
  readonly match: (found: Found) => Matched | undefined;
  /** Produces Next.js `Metadata` for a matched page. */
  readonly metadata: (matched: Matched) => Metadata | Promise<Metadata>;
  /** Renders the matched page; `notFound()` is triggered automatically when unresolved. */
  readonly render: (matched: Matched) => ReactNode | Promise<ReactNode>;
}

/**
 * Builds `generateStaticParams`, `generateMetadata` and `Page` for a split or unified content route.
 *
 * @param options - Route base, generated `routeParamsOf`/`pageAt`, matcher, metadata builder and renderer.
 * @returns `{ generateStaticParams, generateMetadata, Page }` ready to re-export from `page.tsx`.
 *
 * @example
 * const route = contentPage({ base: 'lp', routeParamsOf, pageAt, match, metadata, render });
 * export const { generateStaticParams, generateMetadata } = route;
 * export default route.Page;
 */
export function contentPage<Base extends string, Found, Matched = Found>(
  options: ContentPageOptions<Base, Found, Matched>,
): AppPageRoute {
  const { base, routeParamsOf, pageAt, match, metadata, render } = options;

  async function resolve(props: ContentPageProps): Promise<Matched | undefined> {
    const found = await pageAt(props.params, base);

    return found === undefined ? undefined : match(found);
  }

  return {
    generateStaticParams: () => atLeastOne(routeParamsOf(base)),
    generateMetadata: async (props) => {
      const matched = await resolve(props);

      return matched === undefined ? {} : metadata(matched);
    },
    Page: async (props) => {
      const matched = await resolve(props);

      if (matched === undefined) notFound();

      return render(matched);
    },
  };
}

/** Entry shape resolved by `sectionPage`. */
export interface SectionPageEntry<L extends string = string, C extends string = string> {
  readonly kind: 'entry';
  readonly collection: C;
  readonly entry: SiteEntryWithData & { readonly locale: L };
}

/** Context passed to `sectionPage`'s `render` callback. */
export interface SectionPageRenderContext<F> {
  /** Resolved base entry (e.g. `/docs`). */
  readonly found: F;
  /** 1-based page number (`1` on `/docs`, `2` on `/docs/page/2`). */
  readonly sectionPage: number;
  /** Canonical URL of the rendered page slice (`/docs` or `/docs/page/2`). */
  readonly pageUrl: string;
  /** `true` on page 1, `false` on `/page/2+` slices so search never duplicates the intro body. */
  readonly indexed: boolean;
}

/** Options of `sectionPage`. */
export interface SectionPageOptions<
  Base extends string,
  L extends string,
  C extends string,
  Found extends { readonly kind: string },
  EntryFound extends SectionPageEntry<L, C>,
> {
  /** Route base segment (typically `''`). */
  readonly base: Base;
  readonly locales: readonly L[];
  /** Generated `routeParamsOf(base)`. */
  readonly routeParamsOf: (base: Base) => { locale: string; url: string[] }[];
  /** Generated `pageAt(params, base)`. */
  readonly pageAt: (params: Promise<ContentRouteParams>, base: Base) => Promise<Found | undefined>;
  /** Narrows `Found` to an entry served by this route (e.g. `(f) => f.kind === 'entry' ? f : undefined`). */
  readonly matchEntry: (found: Found) => EntryFound | undefined;
  /** Generated `navigationOf(locale)`. */
  readonly navigationOf: (locale: L) => readonly NavigationNode[];
  /** Generated `segmentsOf(url, locale)`. */
  readonly segmentsOf: (url: string, locale: L) => string[];
  /** Generated `metadataFields` keyed by collection name. */
  readonly metadataFields: Readonly<Record<C, MetadataFields>>;
  /** Generated `pageSegment` (e.g. `'page'`). */
  readonly pageSegment: string;
  /** Number of section cards per page / batch. */
  readonly batchSize: number;
  /** Site origin, name and default locale. */
  readonly site: Site;
  /** Metadata builder for page 1 entries (e.g. `entryMetadata`). */
  readonly entryMetadata: (found: EntryFound) => Metadata | Promise<Metadata>;
  /** Optional additional paginated entries outside the navigation tree (e.g. a paginated `/archive` page). */
  readonly extraPaged?: ((locale: L) => readonly { readonly url: string; readonly batches: number }[]) | undefined;
  readonly render: (context: SectionPageRenderContext<EntryFound>) => ReactNode | Promise<ReactNode>;
}

/**
 * Builds `generateStaticParams`, `generateMetadata` and `Page` for a content route whose multi-page navigation
 * sections also prerender `/<pageSegment>/2+` slices (e.g. `/docs`, `/docs/page/2`).
 *
 * @param options - Base, locales, generated helpers, batch size, site, page-1 metadata builder and renderer.
 * @returns `{ generateStaticParams, generateMetadata, Page }` ready to re-export from `page.tsx`.
 *
 * @example
 * const route = sectionPage({ base: '', locales, routeParamsOf, pageAt, matchEntry, navigationOf, segmentsOf, metadataFields, pageSegment, batchSize: 4, site, entryMetadata, render });
 * export const { generateStaticParams, generateMetadata } = route;
 * export default route.Page;
 */
export function sectionPage<
  Base extends string,
  L extends string,
  C extends string,
  Found extends { readonly kind: string },
  EntryFound extends SectionPageEntry<L, C>,
>(options: SectionPageOptions<Base, L, C, Found, EntryFound>): AppPageRoute {
  const {
    base,
    locales,
    routeParamsOf,
    pageAt,
    matchEntry,
    navigationOf,
    segmentsOf,
    metadataFields,
    pageSegment,
    batchSize,
    site,
    entryMetadata,
    extraPaged,
    render,
  } = options;

  const baseParts = base.split('/').filter(Boolean);

  const withoutBase = (url: readonly string[]): string[] | undefined =>
    baseParts.every((part, index) => url[index] === part) ? url.slice(baseParts.length) : undefined;

  const urlOfPage = (first: string, page: number): string =>
    pagedHref(first, page > 1 ? `?page=${String(page)}` : '', { segment: pageSegment });

  const pagesOf = (locale: L, url: string): number =>
    pagedSectionsOf(navigationOf(locale), batchSize).find((entry) => entry.url === url)?.batches ??
    extraPaged?.(locale).find((entry) => entry.url === url)?.batches ??
    0;

  async function resolve(
    props: ContentPageProps,
  ): Promise<{ readonly found: EntryFound; readonly sectionPage: number } | undefined> {
    const direct = await pageAt(props.params, base);
    const matched = direct === undefined ? undefined : matchEntry(direct);

    if (matched !== undefined) return { found: matched, sectionPage: 1 };

    const { locale, url = [] } = await props.params;
    const parsed = parsePagedSegments([...baseParts, ...url], pageSegment);

    if (parsed === undefined) return undefined;

    const localBase = withoutBase(parsed.base);

    if (localBase === undefined) return undefined;

    const baseFound = await pageAt(Promise.resolve({ locale, url: localBase }), base);
    const entry = baseFound === undefined ? undefined : matchEntry(baseFound);

    if (entry === undefined || parsed.page > pagesOf(entry.entry.locale, entry.entry.url)) return undefined;

    return { found: entry, sectionPage: parsed.page };
  }

  return {
    generateStaticParams: () =>
      atLeastOne([
        ...routeParamsOf(base),
        ...sectionPageParamsOf({ locales, navigationOf, segmentsOf, batchSize, pageSegment }).flatMap(
          ({ locale, url }) => {
            const local = withoutBase(url);

            return local === undefined ? [] : [{ locale, url: local }];
          },
        ),
        ...(extraPaged === undefined
          ? []
          : locales.flatMap((locale) =>
              extraPaged(locale).flatMap(({ url, batches }) => {
                const local = withoutBase(segmentsOf(url, locale));

                return local === undefined
                  ? []
                  : Array.from({ length: Math.max(0, batches - 1) }, (_, index) => ({
                      locale,
                      url: [...local, pageSegment, String(index + 2)],
                    }));
              }),
            )),
      ]),
    generateMetadata: async (props) => {
      const resolved = await resolve(props);

      if (resolved === undefined) return {};

      const { found, sectionPage: page } = resolved;
      const baseMeta = await entryMetadata(found);

      if (page === 1) return baseMeta;

      const { entry } = found;

      const alternates = pagedAlternatesOf(entry.alternates, page, {
        pagesOf: (code, target) => {
          const known = locales.find((candidate): candidate is L => candidate === code);

          return known === undefined ? 0 : pagesOf(known, target);
        },
        urlOfPage,
      });

      const pagedMeta = toNextMetadata(
        metadataOf({ ...entry, url: urlOfPage(entry.url, page), alternates }, metadataFields[found.collection], site),
      );

      const pagedOg = pagedMeta.openGraph;

      return {
        ...baseMeta,
        // The feeds announced are the section's, whatever its page.
        alternates: {
          ...pagedMeta.alternates,
          ...(baseMeta.alternates?.types === undefined ? {} : { types: baseMeta.alternates.types }),
        },
        ...(pagedOg === undefined || pagedOg === null
          ? {}
          : {
              openGraph: {
                ...baseMeta.openGraph,
                url: pagedOg.url,
                locale: pagedOg.locale,
                alternateLocale: pagedOg.alternateLocale,
              },
            }),
      };
    },
    Page: async (props) => {
      const resolved = await resolve(props);

      if (resolved === undefined) notFound();

      const { found, sectionPage: page } = resolved;

      return render({
        found,
        sectionPage: page,
        pageUrl: urlOfPage(found.entry.url, page),
        indexed: page === 1,
      });
    },
  };
}
