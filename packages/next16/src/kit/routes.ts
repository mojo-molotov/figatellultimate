/**
 * `@figatellultimate/next16/kit/routes`: pure server route-handler composition roots (`createNextSiteCore`,
 * `createNextSectionBatches`, `createNextBlogRoutes`) with zero React, `next/link`, `next/image` or client imports so
 * Next.js 16 App Route Handlers (`route.ts`, `robots.ts`) never pull React or router client modules into the
 * `app-route` module layer.
 *
 * Key design decisions:
 *     - The blog's root lists folders, yet an address may ask it for posts (`/blog?authors=ada&authors=grace`: a
 *       co-written post's oEmbed author link, a filtered feed's page). It then filters every post of its locale
 *       (`rootListingOf`), from an index of its own at the root of the listings' route, loaded for such an address
 *       only. Rejected: merging the subfolders' indexes, whose ranks compare within their own listing only.
 *
 * Invariants, checked by `kit-blog.test.tsx`:
 *     - A paginated root's index holds every post of its locale, and its folders' batches stay beside it.
 *     - A co-written post's oEmbed response links the root filtered on its authors.
 */
import { batchItems } from '@figatellultimate/facets';
import { toNextRobots } from '../index.js';
import {
  blogListingRoute as createBlogListingRoute,
  listingIndexRoute,
  sectionBatchesRoute as createSectionBatchesRoute,
  type ListingIndexRoute,
} from '../listing-index.js';
import {
  aiCatalogRoute,
  ardRoute,
  blogFeedRoute,
  blogJsonFeedRoute,
  llmsFullRoute,
  llmsMarkdownRoute,
  llmsTxtRoute,
  oembedRoute as createOembedRoute,
  sitemapRoute,
  type ContentRouteParams,
  type LlmsMarkdownRoute,
  type LocaleTextRoute,
  type StaticGetRoute,
} from '../routes.js';
import type { RequiredMessages } from './required-messages.js';
import {
  createLlms,
  createSectionBatches,
  splitArchiveBatches,
  type AgentCatalog,
  type ArchiveBatchItem,
  type ExposedLookup,
  type ListingLocales,
  type LlmsHelpers,
  type MetadataFields,
  type MountedUrl,
  type NavigationNode,
  type SectionBatchHelpers,
  type Site,
  type SiteEntryWithData,
} from '@figatellultimate/site';
import {
  blogArchiveOf,
  blogCardsOf,
  blogEditorialOf,
  blogSectionsOf,
  blogSeriesBadgeOf,
  blogSeriesOf,
  defineBlogListing,
  postsEngine,
  subfolderKey,
  type BlogAuthor,
  type BlogFeedIndexItem,
  type BlogListingPost,
  type BlogPostSeries,
  type BlogReference,
  type BlogSectionSubfolder,
  type BlogTermFields,
  type CardData,
  type SectionData,
} from '@figatellultimate/site/blog';
import type { Heading } from '@figatellultimate/toc';
import type { MetadataRoute } from 'next';

/** Static message keys consumed by `createNextSiteCore`. */
export type SiteCoreStaticLabelKey = 'ui.llms.summary' | 'ui.llms.docs';

/** The messages `createNextSiteCore` reads, required of the app's translator. */
type CoreMessages<T> = RequiredMessages<T, SiteCoreStaticLabelKey>;

/** Minimal translator shape required by `createNextSiteCore`. */
export interface SiteCoreTranslator<K extends string = string> {
  (key: SiteCoreStaticLabelKey): string;
  (key: K): string;
}

/** Per-locale metadata shape matching `#figatellultimate/locales`. */
export interface SiteLocaleMeta {
  readonly label: string;
  readonly dir: 'ltr' | 'rtl';
}

/** Mounted entry shape handled by `createNextSiteCore` and `createNextSite`. */
export interface NextSiteEntry<L extends string = string> extends SiteEntryWithData {
  readonly locale: L;
  readonly data: Readonly<Record<string, unknown>> & {
    readonly title?: string | undefined;
    readonly headings?: readonly Heading[] | undefined;
    readonly mdx?: string | undefined;
    readonly mdxComponents?: readonly string[] | undefined;
    readonly featuredPictureUrl?: string | undefined;
  };
  readonly body: string;
}

/** Entry match returned by generated `findByUrl` / `pageAt`. */
export interface NextSiteFoundEntry<
  L extends string = string,
  C extends string = string,
  E extends NextSiteEntry<L> = NextSiteEntry<L>,
> {
  readonly kind: 'entry';
  readonly collection: C;
  readonly entry: E;
}

/** Minimal `UrlEntry` union returned by generated `findByUrl` / `pageAt`. */
export type NextSiteLookupResult<
  L extends string = string,
  C extends string = string,
  E extends NextSiteEntry<L> = NextSiteEntry<L>,
> = NextSiteFoundEntry<L, C, E> | { readonly kind: 'folder' | 'term' };

/** Generated `#figatellultimate/urls` exports grouped on `#figatellultimate/site`'s `siteManifest`. */
export interface NextSiteUrls<L extends string, Base extends string, C extends string, Found> {
  readonly mounted: readonly MountedUrl[];
  readonly findByUrl: (url: string) => Promise<Found | undefined>;
  readonly pageAt: (params: Promise<ContentRouteParams>, base: Base) => Promise<Found | undefined>;
  readonly routeParamsOf: (base: Base) => { locale: string; url: string[] }[];
  readonly segmentsOf: (url: string, locale: L) => string[];
  readonly urlOf: (locale: L, segments?: readonly string[]) => string;
  readonly metadataFields: Readonly<Record<C, MetadataFields>>;
  readonly pageSegment: string;
}

/** Limits of isolated MDX evaluation forwarded by the generated site manifest. */
export interface NextMdxEvaluation {
  readonly timeoutMs?: number | undefined;
  readonly memoryLimitMb?: number | undefined;
}

/** A term whose page is exposed to LLMs, as `#figatellultimate/site` gives it. */
export interface ExposedTerm<L extends string, K extends string> {
  readonly locale: L;
  readonly title: K;
  readonly description?: K;
  readonly entries: readonly string[];
}

/** The page listing a taxonomy's terms in a locale, as `#figatellultimate/terms` generates it (`tagsTermLists`). */
export interface NextTermList<L extends string = string, Term extends string = string, K extends string = string> {
  readonly kind: 'terms';
  /** Its taxonomy. */
  readonly collection: string;
  readonly url: string;
  readonly locale: L;
  readonly alternates: Readonly<Partial<Record<L, string>>>;
  readonly searchable: false;
  readonly llms: boolean;
  readonly key: '';
  readonly modified?: string | undefined;
  readonly indexed: boolean;
  /** The message keys of its title, and of the text above its terms. */
  readonly title?: K | undefined;
  readonly description?: K | undefined;
  /** Whether it shows each term's number of entries. */
  readonly counts: boolean;
  readonly terms: readonly {
    readonly term: Term;
    readonly url: string;
    readonly entries: number;
    readonly name?: K | undefined;
  }[];
}

/** Generated `#figatellultimate/site` manifest shape consumed directly by `createNextSiteCore`. */
export interface NextSiteManifest<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
> {
  /** Generated `#figatellultimate/locales` exports. */
  readonly locales: {
    readonly list: readonly L[];
    readonly default: L;
    readonly info: Readonly<Record<L, SiteLocaleMeta>>;
  };
  /** Generated `#figatellultimate/urls` exports. */
  readonly urls: NextSiteUrls<L, Base, C, Found>;
  /** Generated `navigationOf(locale)` from `#figatellultimate/navigation`, omitted when the site has no navigation. */
  readonly navigationOf?: ((locale: L) => readonly NavigationNode<K>[]) | undefined;
  /**
   * Generated when a taxonomy exposes its term pages to LLMs (`pages.llms`): the message keys of a term's texts and
   * the URLs of its entries, by its page's URL.
   */
  readonly exposedTermOf?: ((url: string) => ExposedTerm<L, K> | undefined) | undefined;
  /** Generated when a taxonomy lists its terms at the root of their pages (`pages.root`): every list, in each locale. */
  readonly termLists?: readonly NextTermList<L, string, K>[] | undefined;
  /** Limits of isolated MDX evaluation, declared in `figatellultimate.config.ts`. */
  readonly evaluation?: NextMdxEvaluation | undefined;
}

/** The ARD / AI Catalog an app offers agents (`agents` of `createNextSiteCore`). */
export interface NextSiteAgents {
  readonly catalog: () => AgentCatalog;
}

/** The static ARD and AI Catalog routes, ready to export from `.well-known/ard.json` and `.well-known/ai-catalog.json`. */
export interface NextArdRoutes {
  readonly ard: StaticGetRoute;
  readonly aiCatalog: StaticGetRoute;
}

/** Application-owned runtime options of `createNextSiteCore`. */
export interface CreateNextSiteCoreOptions<L extends string, T, Compiler> {
  /** Site origin, name and default locale. */
  readonly site: Site;
  /** Server i18n hooks bound once for the whole app. */
  readonly i18n: {
    readonly getTranslations: (locale: L) => Promise<T>;
    readonly getLocale: () => Promise<string>;
    readonly compileFor: (locale: L) => Promise<Compiler>;
  };
  /** Converts a raw MDX body to Markdown for LLMs (`llmsMarkdownOf`). */
  readonly toMarkdown: (body: string, options?: { readonly evaluation?: NextMdxEvaluation | undefined }) => string;
  /** Optional ARD / AI Catalog builder. */
  readonly agents?: NextSiteAgents | undefined;
}

/**
 * Pure server core returned by `createNextSiteCore` (safe in App Route Handlers and `robots.ts`). `A` is
 * whether the app gave `agents`: its ARD routes are then there, by type, and never a value a route must check.
 */
export interface NextSiteCore<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteCoreTranslator<K>,
  Compiler,
  A extends NextSiteAgents | undefined = NextSiteAgents | undefined,
> {
  readonly site: Site;
  readonly locales: {
    readonly list: readonly L[];
    readonly default: L;
    readonly info: Readonly<Record<L, SiteLocaleMeta>>;
    readonly resolve: (value: string) => L | undefined;
  };
  readonly urls: NextSiteUrls<L, Base, C, Found>;
  /** Every address of the site: `urls.mounted`, and the lists of terms, whose pages are routes of their own. */
  readonly addresses: readonly MountedUrl[];
  readonly navigationOf: (locale: L) => readonly NavigationNode<K>[];
  readonly i18n: {
    readonly getTranslations: (locale: L) => Promise<T>;
    readonly getLocale: () => Promise<string>;
    readonly compileFor: (locale: L) => Promise<Compiler>;
  };
  readonly llms: LlmsHelpers;
  /** Whether ARD / AI Catalog routes are configured. */
  readonly hasAgents: A extends NextSiteAgents ? true : false;
  /** Type guard narrowing any `findByUrl` / `pageAt` result to a mounted entry. */
  readonly isEntry: (found: Found) => found is Found & NextSiteFoundEntry<L, C>;
  /** Ready-to-export static LLM routes (`llms.txt`, `llms-full.txt`, `llms/[[...url]]`). */
  readonly llmsRoutes: {
    readonly txt: LocaleTextRoute<L>;
    readonly full: LocaleTextRoute<L>;
    readonly markdown: LlmsMarkdownRoute<L>;
  };
  /** Ready-to-export static ARD and AI Catalog routes: there when `agents` is given, by type; `undefined` otherwise. */
  readonly ardRoutes: A extends NextSiteAgents ? NextArdRoutes : undefined;
  /** Ready-to-export static sitemap route (`app/sitemap.xml/route.ts`). */
  readonly sitemapRoute: StaticGetRoute;
  /** Ready-to-export `app/robots.ts` default function. */
  readonly robots: () => MetadataRoute.Robots;
}

/**
 * Creates the pure server core of a Next.js 16 site from `#figatellultimate/site`'s generated `siteManifest` plus the
 * app's `site`, i18n hooks, Markdown converter and optional ARD catalog, with zero React or UI imports so Route
 * Handlers (`route.ts`, `robots.ts`) can import it directly.
 *
 * @param manifest - Generated `siteManifest` from `#figatellultimate/site`.
 * @param options - Site descriptor, i18n hooks, Markdown converter and optional ARD catalog.
 * @returns Pure server core and static protocol routes.
 *
 * @example
 * const siteCore = createNextSiteCore(siteManifest, { site, i18n, toMarkdown: llmsMarkdownOf, agents });
 * // `.well-known/ard.json/route.ts`: no check, `agents` given
 * export const { GET, generateStaticParams } = siteCore.ardRoutes.ard;
 */
export function createNextSiteCore<
  L extends string,
  Base extends string,
  C extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteCoreTranslator<K>,
  Compiler,
  K extends string = never,
>(
  manifest: NextSiteManifest<L, Base, C, K, Found>,
  options: CreateNextSiteCoreOptions<L, T, Compiler> & { readonly agents: NextSiteAgents } & CoreMessages<T>,
): NextSiteCore<L, Base, C, K, Found, T, Compiler, NextSiteAgents>;
export function createNextSiteCore<
  L extends string,
  Base extends string,
  C extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteCoreTranslator<K>,
  Compiler,
  K extends string = never,
>(
  manifest: NextSiteManifest<L, Base, C, K, Found>,
  options: CreateNextSiteCoreOptions<L, T, Compiler> & { readonly agents?: undefined } & CoreMessages<T>,
): NextSiteCore<L, Base, C, K, Found, T, Compiler, undefined>;
export function createNextSiteCore<
  L extends string,
  Base extends string,
  C extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteCoreTranslator<K>,
  Compiler,
  K extends string = never,
>(
  manifest: NextSiteManifest<L, Base, C, K, Found>,
  options: CreateNextSiteCoreOptions<L, T, Compiler> & CoreMessages<T>,
): NextSiteCore<L, Base, C, K, Found, T, Compiler> {
  const { locales, urls } = manifest;
  const navigationOf: (locale: L) => readonly NavigationNode<K>[] = manifest.navigationOf ?? (() => []);
  const { site, i18n, toMarkdown, agents } = options;
  const resolveLocale = (value: string): L | undefined => locales.list.find((candidate) => candidate === value);
  const isEntry = (found: Found): found is Found & NextSiteFoundEntry<L, C> => found.kind === 'entry';

  const termLists = manifest.termLists ?? [];
  const addresses: readonly MountedUrl[] = termLists.length === 0 ? urls.mounted : [...urls.mounted, ...termLists];

  const llms = createLlms({
    urls: addresses,
    find: async (url): Promise<ExposedLookup | undefined> => {
      const list = termLists.find((candidate) => candidate.url === url);

      // The config refuses a list exposed without its title nor its terms' names.
      if (list?.title !== undefined) {
        const t = await i18n.getTranslations(list.locale);
        const description = list.description === undefined ? {} : { description: t(list.description) };

        const terms = list.terms
          .map(({ term, name, url: page }) => ({ title: name === undefined ? term : t(name), url: page }))
          .sort((a, b) => a.title.localeCompare(b.title, list.locale));

        return { kind: 'terms', list: { title: t(list.title), ...description, terms } };
      }

      const term = manifest.exposedTermOf?.(url);

      if (term !== undefined) {
        const t = await i18n.getTranslations(term.locale);
        const description = term.description === undefined ? {} : { description: t(term.description) };

        return { kind: 'term', term: { title: t(term.title), ...description, entries: term.entries } };
      }

      const found = await urls.findByUrl(url);

      if (found === undefined || !isEntry(found)) return undefined;

      return { kind: 'entry', collection: found.collection, entry: found.entry };
    },
    fields: urls.metadataFields,
    toMarkdown: (body) => toMarkdown(body, { evaluation: manifest.evaluation }),
  });

  const llmsRoutes = {
    txt: llmsTxtRoute({
      locales: locales.list,
      pagesOf: llms.exposedPagesOf,
      site,
      forLocale: async (locale) => {
        const t = await i18n.getTranslations(locale);

        return { summary: t('ui.llms.summary'), sectionTitle: t('ui.llms.docs') };
      },
    }),
    full: llmsFullRoute({
      locales: locales.list,
      pagesOf: llms.exposedPagesOf,
      site,
      forLocale: async (locale) => {
        const t = await i18n.getTranslations(locale);

        return { summary: t('ui.llms.summary') };
      },
    }),
    markdown: llmsMarkdownRoute({
      site,
      locales: locales.list,
      urls: addresses,
      segmentsOf: urls.segmentsOf,
      urlOf: urls.urlOf,
      read: llms.exposedMarkdownOf,
    }),
  };

  const ardRoutes =
    agents === undefined
      ? undefined
      : {
          ard: ardRoute(agents.catalog),
          aiCatalog: aiCatalogRoute(agents.catalog),
        };

  return {
    site,
    locales: { ...locales, resolve: resolveLocale },
    urls,
    addresses,
    navigationOf,
    i18n,
    llms,
    hasAgents: agents !== undefined,
    isEntry,
    llmsRoutes,
    ardRoutes,
    sitemapRoute: sitemapRoute({ urls: addresses, site }),
    robots: () => toNextRobots(site),
  };
}

/** Collection descriptor from `siteManifest.collections.<name>` accepted by `createNextSectionBatches`. */
export interface NextSectionSource<C extends string> {
  /** Collection name in `metadataFields` (e.g. `'pages'`). */
  readonly collection: C;
  /** Generated entry lookup by URL (e.g. `findPageByUrl`). */
  readonly findByUrl: (url: string) => Promise<{ readonly data: Readonly<Record<string, unknown>> } | undefined>;
}

/** Options of `createNextSectionBatches`. */
export interface CreateNextSectionBatchesOptions {
  /** Number of cards per section page and JSON batch. */
  readonly batchSize: number;
  /** Route base segment serving the static JSON batches (defaults to `'section-batches'`). */
  readonly batchesBase?: string | undefined;
}

/** Pure server section-batch kit returned by `createNextSectionBatches`. */
export interface NextSectionBatchesKit<L extends string, K extends string> {
  /** Number of cards per section page and JSON batch. */
  readonly batchSize: number;
  /** Underlying bound `SectionBatchHelpers`. */
  readonly batches: SectionBatchHelpers<L, K>;
  /** Ready-to-export static JSON batch route (`section-batches/[...slug]/route.ts`). */
  readonly sectionBatchesRoute: ListingIndexRoute<Readonly<Record<string, string | readonly string[] | undefined>>>;
}

/**
 * Creates pure server section-batch helpers and the `section-batches` Route Handler over a `NextSiteCore` and a
 * generated collection source (`siteManifest.collections.pages`) with zero React or client imports. Pass the returned
 * kit to `createNextSections(siteKit, sectionBatches, { base })` for the React page route.
 *
 * @param siteCore - Pure server core returned by `createNextSiteCore`.
 * @param source - Generated collection descriptor (e.g. `siteManifest.collections.pages`).
 * @param options - Batch size and optional batches route base.
 * @returns `{ batchSize, batches, sectionBatchesRoute }`.
 *
 * @example
 * const sectionBatches = createNextSectionBatches(siteCore, siteManifest.collections.pages, { batchSize: 4 });
 */
export function createNextSectionBatches<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteCoreTranslator<K>,
  Compiler,
>(
  siteCore: NextSiteCore<L, Base, C, K, Found, T, Compiler>,
  source: NextSectionSource<C>,
  options: CreateNextSectionBatchesOptions,
): NextSectionBatchesKit<L, K> {
  const { collection, findByUrl } = source;
  const { batchSize, batchesBase } = options;
  const { locales, urls, navigationOf, i18n } = siteCore;
  const fields: MetadataFields = urls.metadataFields[collection];

  const batches = createSectionBatches({
    locales: locales.list,
    navigationOf,
    find: findByUrl,
    fields,
    segmentsOf: urls.segmentsOf,
    urlOf: urls.urlOf,
    batchSize,
    base: batchesBase,
  });

  const route = createSectionBatchesRoute({
    listings: batches.allParams,
    urlOf: urls.urlOf,
    itemsOf: async (locale, url) => {
      const t = await i18n.getTranslations(locale);

      return batches.itemsOf(locale, url, (key) => t(key));
    },
    isCard: (item) => item.kind === 'card',
    batchSize,
  });

  return {
    batchSize,
    batches,
    sectionBatchesRoute: route,
  };
}

/** Collection source shape accepted by `createNextArchiveBatches` (matches `siteManifest.collections.blog`). */
export interface NextArchiveSource<C extends string> {
  /** Collection name in `metadataFields` (e.g. `'blog'`). */
  readonly collection: C;
  /** Generated collection index (e.g. `blogIndex`). */
  readonly index: readonly {
    readonly locale: string;
    readonly reserved: boolean;
    readonly url: string;
    /**
     * Its publication instant (generated), `null` when undated, or when the collection names no `publishedTime` field:
     * the archive then reads each entry's `date`, and counts them all.
     */
    readonly published?: number | null | undefined;
    readonly load: () => Promise<{ readonly data: Readonly<Record<string, unknown>> }>;
  }[];
}

/** Options of `createNextArchiveBatches`. */
export interface CreateNextArchiveBatchesOptions {
  /** Path segments of the archive page below the locale (e.g. `['archive']`). */
  readonly segments: readonly string[];
  /** Number of archive entries per page / JSON batch (e.g. `50`). */
  readonly batchSize: number;
  /** Route base segment serving the static JSON batches (defaults to `'archive-batches'`). */
  readonly batchesBase?: string | undefined;
}

/** Pure server archive-batch kit returned by `createNextArchiveBatches`. */
export interface NextArchiveBatchesKit<L extends string> {
  /** Number of entries per archive page and JSON batch. */
  readonly batchSize: number;
  /** Public page-1 URL of the archive in one locale (e.g. `'/archive'` or `'/en/archive'`). */
  readonly pageUrlOf: (locale: L) => string;
  /** Total number of static batches / pages in one locale. */
  readonly batchCountOf: (locale: L) => number;
  /** Public static JSON batch URL for a 0-based batch index in one locale. */
  readonly batchUrl: (locale: L, batchIndex: number) => string;
  /** Loads and caches the serialized archive batches for one locale. */
  readonly batchesOf: (locale: L) => Promise<readonly (readonly ArchiveBatchItem[])[]>;
  /** Paginated locale links for `<LocaleSwitcher>` from the archive entry's `alternates`. */
  readonly listingLocales: (alternates: Readonly<Partial<Record<string, string>>>) => ListingLocales;
  /** Ready-to-export static JSON batch route (`app/[locale]/archive-batches/[batch]/route.ts`). */
  readonly archiveBatchesRoute: ListingIndexRoute<Readonly<Record<string, string | readonly string[] | undefined>>>;
}

/**
 * Creates pure server archive-batch helpers and the `archive-batches` Route Handler over a `NextSiteCore` and a
 * generated collection source (`siteManifest.collections.blog`) with zero React or client imports. Pass the returned
 * kit to `createNextSections(siteKit, sectionBatches, { base, archive })` so `/archive` renders progressively on
 * phones and paginates statically (`/archive/page/2+`) on desktops.
 *
 * @param siteCore - Pure server core returned by `createNextSiteCore`.
 * @param source - Generated collection descriptor whose dated entries form the archive (e.g. `siteManifest.collections.blog`).
 * @param options - Archive page segments, batch size and optional batches route base.
 * @returns Archive batch helpers and static JSON route handler.
 *
 * @example
 * const archiveBatches = createNextArchiveBatches(siteCore, siteManifest.collections.blog, { segments: ['archive'], batchSize: 50 });
 */
export function createNextArchiveBatches<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteCoreTranslator<K>,
  Compiler,
>(
  siteCore: NextSiteCore<L, Base, C, K, Found, T, Compiler>,
  source: NextArchiveSource<C>,
  options: CreateNextArchiveBatchesOptions,
): NextArchiveBatchesKit<L> {
  const { segments, batchSize, batchesBase = 'archive-batches' } = options;
  const { locales, urls } = siteCore;
  const fields = urls.metadataFields[source.collection];
  const cache = new Map<L, Promise<readonly (readonly ArchiveBatchItem[])[]>>();

  const pageUrlOf = (locale: L): string => urls.urlOf(locale, segments);

  const batchCountOf = (locale: L): number => {
    // Known from the index alone, without loading an entry: what `batchesOf` will leave out is not counted. The index
    // dates entries by `metadata.publishedTime` only: without it, `batchesOf` reads `date` and all may have one.
    const isDated = (published: number | null | undefined) => fields.publishedTime === undefined || published !== null;

    const dated = source.index.filter((item) => item.locale === locale && !item.reserved && isDated(item.published));

    return Math.ceil(dated.length / batchSize);
  };

  const batchUrl = (locale: L, batchIndex: number): string => urls.urlOf(locale, [batchesBase, String(batchIndex)]);

  const batchesOf = (locale: L): Promise<readonly (readonly ArchiveBatchItem[])[]> => {
    const cached = cache.get(locale);

    if (cached !== undefined) return cached;

    const pending = blogArchiveOf(source.index, locale, fields)
      .then((years) => splitArchiveBatches(years, batchSize, locale))
      .catch((error: unknown) => {
        if (cache.get(locale) === pending) cache.delete(locale);

        throw error;
      });

    cache.set(locale, pending);

    return pending;
  };

  const listingLocales = (alternates: Readonly<Partial<Record<string, string>>>): ListingLocales =>
    Object.fromEntries(
      locales.list.flatMap((locale) => {
        const first = alternates[locale];

        return first === undefined ? [] : [[locale, { first, pages: Math.max(1, batchCountOf(locale)) }]];
      }),
    );

  const archiveBatchesRoute = listingIndexRoute({
    listings: () =>
      locales.list.flatMap((locale) => Array.from({ length: batchCountOf(locale) }, (_, batch) => ({ locale, batch }))),
    params: ({ locale, batch }) => ({ locale, batch: String(batch) }),
    build: async ({ locale, batch }) => (await batchesOf(locale))[batch] ?? [],
  });

  return {
    batchSize,
    pageUrlOf,
    batchCountOf,
    batchUrl,
    batchesOf,
    listingLocales,
    archiveBatchesRoute,
  };
}

/** Static message keys consumed by `createNextBlogRoutes`. */
export type BlogRoutesStaticLabelKey =
  'ui.card.tags' | 'ui.card.authors' | 'ui.card.more' | 'ui.feed.title' | 'ui.feed.description';

/** Translator shape required by `createNextBlogRoutes`. */
export interface BlogRoutesTranslator<
  K extends string = string,
  Tag extends string = string,
  Author extends string = string,
  Series extends string = string,
> extends SiteCoreTranslator<K> {
  (key: BlogRoutesStaticLabelKey): string;
  (key: 'ui.article.reading', values: { readonly minutes: number }): string;
  (key: 'ui.folder.more', values: { readonly count: number }): string;
  (
    key: 'ui.series.badge',
    values: { readonly title: string; readonly position: number; readonly total: number },
  ): string;
  (
    // eslint-disable-next-line @typescript-eslint/unified-signatures -- keep literal union separate from template-literal keys for static key-usage analysis
    key:
      | `taxonomies.tags.${Tag}.label`
      | `taxonomies.authors.${Author}.name`
      | `taxonomies.authors.${Author}.bio`
      | `taxonomies.series.${Series}.title`
      | `taxonomies.series.${Series}.description`,
  ): string;
}

/** Generated blog post shape consumed by `createNextBlogRoutes` and `createNextBlog`. */
export interface NextBlogPost<L extends string = string> extends BlogListingPost {
  readonly locale: L;
  readonly terms: Readonly<Record<string, readonly string[] | undefined>>;
  readonly reading: { readonly minutes: number };
  readonly data: Readonly<Record<string, unknown>> & {
    readonly seriesOpened?: boolean | undefined;
  };
  readonly related: readonly string[];
}

/** Generated blog folder shape consumed by `createNextBlogRoutes` and `createNextBlog`. */
export interface NextBlogFolder<L extends string = string, K extends string = string> {
  readonly url: string;
  readonly locale: L;
  readonly segments: Readonly<Record<string, string>>;
  readonly level: string | null;
  readonly label: K | null;
  readonly metadata: { readonly description?: K | undefined };
  readonly image?: string | undefined;
  readonly alternates: Readonly<Partial<Record<string, string>>>;
  readonly subfolders: readonly BlogSectionSubfolder<K, K>[];
  readonly entries: readonly BlogReference[];
  readonly facets: readonly string[];
  readonly page: number;
  readonly pages: number;
  readonly first: string;
  readonly perPage?: number | undefined;
  readonly index?: string | undefined;
  readonly batches?: string | undefined;
}

/** Generated author term page shape consumed by `createNextBlogRoutes` and `createNextBlog`. */
export interface NextAuthorTermPage<
  L extends string = string,
  Author extends string = string,
  K extends string = string,
> {
  readonly url: string;
  readonly locale: L;
  readonly term: Author;
  readonly alternates: Readonly<Partial<Record<string, string>>>;
  readonly entries: readonly BlogReference[];
  readonly facets: readonly string[];
  readonly page: number;
  readonly pages: number;
  readonly first: string;
  readonly perPage?: number | undefined;
  readonly index?: string | undefined;
  readonly metadata: { readonly description?: K | undefined };
  readonly content?:
    | {
        readonly load: () => Promise<{
          readonly data: { readonly mdx: string; readonly mdxComponents?: readonly string[] };
        }>;
      }
    | undefined;
}

/** Generated tag term page shape consumed by `createNextBlogRoutes` and `createNextBlog`. */
export type NextTagTermPage<L extends string = string, Tag extends string = string, K extends string = string> = Omit<
  NextAuthorTermPage<L, Tag, K>,
  'content'
>;

/** Generated series term page shape consumed by `createNextBlogRoutes` and `createNextBlog`. */
export interface NextSeriesTermPage<L extends string = string, Series extends string = string> {
  readonly url: string;
  readonly locale: L;
  readonly term: Series;
  readonly alternates: Readonly<Partial<Record<string, string>>>;
  readonly entries: readonly {
    readonly collection?: string | undefined;
    readonly item: { readonly url: string };
  }[];
  readonly page: number;
  readonly pages: number;
  readonly first: string;
}

/** Generated blog collection descriptor (`siteManifest.collections.blog`) consumed by `createNextBlogRoutes`. */
export interface NextBlogSource<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Tag extends string,
  Author extends string,
  Series extends string,
  Post extends NextBlogPost<L>,
  Folder extends NextBlogFolder<L, K>,
  AuthorPage extends NextAuthorTermPage<L, Author, K>,
  SeriesPage extends NextSeriesTermPage<L, Series>,
> {
  /** Collection name in `metadataFields` and `mountedUrls` (e.g. `'blog'`). */
  readonly collection: C;
  /** Route base serving blog posts and folders (e.g. `'blog'`). */
  readonly base: Base;
  /** Generated `blogIndex` from `#figatellultimate/blog`. */
  readonly index: readonly BlogFeedIndexItem<L>[];
  /** Generated `findBlogPostByUrl` from `#figatellultimate/blog`. */
  readonly findByUrl: (url: string) => Promise<Post | undefined>;
  /** Generated `findBlogFolderByUrl` from `#figatellultimate/blog`. */
  readonly findFolderByUrl: (url: string) => Folder | undefined;
  /** Generated `blogListingIndexes` from `#figatellultimate/blog`. */
  readonly listingIndexes: () => readonly Folder[];
  /** Generated `blogFolderBatches` from `#figatellultimate/blog`. */
  readonly folderBatches: () => readonly Folder[];
  /** Generated referenced taxonomies and their term-page helpers. */
  readonly taxonomies: {
    /** Its page helpers are there when the tags have pages (`blogPreset`'s `tags.pages`), all together. */
    readonly tags: {
      readonly terms: readonly Tag[];
      readonly field?: string | undefined;
      readonly base?: Base | undefined;
      readonly findByUrl?: ((url: string) => NextTagTermPage<L, Tag, K> | undefined) | undefined;
      readonly listingIndexes?: (() => readonly NextTagTermPage<L, Tag, K>[]) | undefined;
      readonly termUrl?: ((term: Tag, locale: L) => string | undefined) | undefined;
      /** The page listing the tags, in each locale; absent when the site has none (`tags.pages.root`). */
      readonly termLists?: readonly NextTermList<L, Tag, K>[] | undefined;
    };
    readonly authors: {
      readonly base: Base;
      readonly field?: string | undefined;
      readonly terms: readonly Author[];
      readonly data: Readonly<Record<Author, { readonly avatar: string }>>;
      readonly findByUrl: (url: string) => AuthorPage | undefined;
      readonly termUrl: (term: Author, locale: L) => string | undefined;
      readonly listingIndexes: () => readonly AuthorPage[];
    };
    /** Absent from a blog configured without series. */
    readonly series?: {
      readonly base: Base;
      readonly field?: string | undefined;
      readonly orderField?: string | undefined;
      readonly terms: readonly Series[];
      readonly findByUrl: (url: string) => SeriesPage | undefined;
      readonly termUrl: (term: Series, locale: L) => string | undefined;
    };
  };
}

/** Posts per page of the filtered root when no listing of its locale is paginated. */
const DEFAULT_ROOT_POSTS = 12;

/** The blog root as one listing: its locale's every post, whatever their folder. */
export interface BlogRootListing<L extends string> {
  readonly locale: L;
  /** None: its index lies at the root of the listings' route. */
  readonly segments: Readonly<Record<string, string>>;
  readonly url: string;
  readonly first: string;
  readonly page: number;
  readonly pages: number;
  /** Posts per page: a listing's, never the root's own, which counts folders. */
  readonly perPage: number;
  readonly index: string;
  readonly entries: readonly BlogReference[];
  readonly facets: readonly string[];
}

/** Pure server blog routes and shared data helpers returned by `createNextBlogRoutes`. */
export interface NextBlogRoutesKit<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Tag extends string,
  Author extends string,
  Series extends string,
  Post extends NextBlogPost<L>,
  Folder extends NextBlogFolder<L, K>,
  AuthorPage extends NextAuthorTermPage<L, Author, K>,
  SeriesPage extends NextSeriesTermPage<L, Series>,
> {
  /** Bound generated blog source reused by `createNextBlog`. */
  readonly source: NextBlogSource<L, Base, C, K, Tag, Author, Series, Post, Folder, AuthorPage, SeriesPage>;
  readonly fields: MetadataFields;
  /** Loads full posts from lightweight generated references. */
  readonly postsOf: (references: readonly BlogReference[]) => Promise<Post[]>;
  /** Resolves localized author records for a post. */
  readonly authorsOf: (keys: readonly Author[], locale: L) => Promise<readonly BlogAuthor<Author>[]>;
  /** Serializes post cards for static listings and pages. */
  readonly cardDataOf: (posts: readonly Post[], locale: L, currentAuthor?: string) => Promise<Record<string, CardData>>;
  /** Serializes subfolder preview sections for folder pages and batches. */
  readonly sectionDataOf: (
    subfolders: readonly BlogSectionSubfolder<K, K>[],
    locale: L,
    root: boolean,
  ) => Promise<Record<string, SectionData>>;
  /**
   * The blog root read as one listing of its locale's every post, for an address that filters it; `undefined` for any
   * other folder, and for a root without batches (`folderPages.index` and a page size), which has no route to serve it.
   */
  readonly rootListingOf: (folder: Folder) => BlogRootListing<L> | undefined;
  /** Computes full series navigation data for a post. */
  readonly seriesOfPost: (post: Post) => Promise<BlogPostSeries<Series> | undefined>;
  /** Ready-to-export `app/[locale]/feed.xml/route.ts` handlers. */
  readonly feedRoute: LocaleTextRoute<L>;
  /** Ready-to-export `app/[locale]/feed.json/route.ts` handlers. */
  readonly jsonFeedRoute: LocaleTextRoute<L>;
  /** Ready-to-export `app/[locale]/oembed/[...url]/route.ts` handlers. */
  readonly oembedRoute: {
    readonly generateStaticParams: () => { readonly locale: L; readonly url: string[] }[];
    readonly GET: (
      request: Request,
      context: { readonly params: Promise<{ readonly locale: string; readonly url: readonly string[] }> },
    ) => Promise<Response>;
  };
  /** Ready-to-export `app/[locale]/listing/[[...folder]]/route.ts` handlers. */
  readonly blogListingRoute: ListingIndexRoute<Readonly<Record<string, string | readonly string[] | undefined>>>;
  /** Ready-to-export `app/[locale]/author-listing/[...term]/route.ts` handlers. */
  readonly authorListingRoute: ListingIndexRoute<Readonly<Record<string, string | readonly string[] | undefined>>>;
  /** Ready-to-export `app/[locale]/tag-listing/[...term]/route.ts` handlers; no address without tag pages. */
  readonly tagListingRoute: ListingIndexRoute<Readonly<Record<string, string | readonly string[] | undefined>>>;
}

/**
 * Creates pure server blog Route Handlers (`feedRoute`, `oembedRoute`, `blogListingRoute`, `authorListingRoute`,
 * `tagListingRoute`) and shared data loaders over a `NextSiteCore` and a generated blog collection source (`siteManifest.collections.blog`)
 * with zero React or client imports. Pass the returned kit to `createNextBlog(siteKit, blogRoutes)` for the React
 * blog/author/tag/series page routes.
 *
 * @param siteCore - Pure server core returned by `createNextSiteCore`.
 * @param source - Generated blog collection descriptor (e.g. `siteManifest.collections.blog`).
 * @returns Pure server blog routes and reusable data helpers.
 *
 * @example
 * const blogRoutes = createNextBlogRoutes(siteCore, siteManifest.collections.blog);
 */
export function createNextBlogRoutes<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Tag extends string,
  Author extends string,
  Series extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends BlogRoutesTranslator<K, Tag, Author, Series>,
  Compiler,
  Post extends NextBlogPost<L>,
  Folder extends NextBlogFolder<L, K>,
  AuthorPage extends NextAuthorTermPage<L, Author, K>,
  SeriesPage extends NextSeriesTermPage<L, Series>,
>(
  siteCore: NextSiteCore<L, Base, C, K, Found, T, Compiler> &
    RequiredMessages<T, BlogRoutesStaticLabelKey | 'ui.article.reading' | 'ui.folder.more' | 'ui.series.badge'>,
  source: NextBlogSource<L, Base, C, K, Tag, Author, Series, Post, Folder, AuthorPage, SeriesPage>,
): NextBlogRoutesKit<L, Base, C, K, Tag, Author, Series, Post, Folder, AuthorPage, SeriesPage> {
  const { collection, base, index, findByUrl, findFolderByUrl, listingIndexes, folderBatches, taxonomies } = source;
  const { authors, series } = taxonomies;
  const { site, locales, urls, i18n } = siteCore;
  const blogFields = urls.metadataFields[collection];
  const tagsField = taxonomies.tags.field ?? 'tags';
  const authorsField = authors.field ?? 'authors';
  const seriesField = series?.field ?? 'series';
  const termFields: BlogTermFields = { tags: tagsField, authors: authorsField, series: seriesField };

  const narrowTerms = <Term extends string>(
    raw: readonly string[] | undefined,
    known: readonly Term[],
  ): readonly Term[] => {
    if (raw === undefined || raw.length === 0) return [];

    const byKey = new Map<string, Term>(known.map((term) => [term, term]));

    return raw.flatMap((value) => {
      const matched = byKey.get(value);

      return matched === undefined ? [] : [matched];
    });
  };

  const readTermField = (
    terms: Readonly<Record<string, readonly string[] | undefined>>,
    field: string,
  ): readonly string[] | undefined => (Object.hasOwn(terms, field) ? terms[field] : undefined);

  async function authorsOf(keys: readonly Author[], locale: L): Promise<readonly BlogAuthor<Author>[]> {
    const t = await i18n.getTranslations(locale);

    return keys.map((key) => ({
      key,
      name: t(`taxonomies.authors.${key}.name`),
      bio: t(`taxonomies.authors.${key}.bio`),
      avatar: authors.data[key].avatar,
      url: authors.termUrl(key, locale),
    }));
  }

  function seriesPageOf(post: Pick<Post, 'terms' | 'locale'>): SeriesPage | undefined {
    if (series === undefined) return undefined;

    const key = narrowTerms(readTermField(post.terms, seriesField), series.terms)[0];

    if (key === undefined) return undefined;

    const url = series.termUrl(key, post.locale);

    return url === undefined ? undefined : series.findByUrl(url);
  }

  async function cardDataOf(
    posts: readonly Post[],
    locale: L,
    currentAuthor?: string,
  ): Promise<Record<string, CardData>> {
    const [t, allAuthors] = await Promise.all([i18n.getTranslations(locale), authorsOf(authors.terms, locale)]);

    const tagLabels = new Map<string, string>(
      taxonomies.tags.terms.map((key) => [key, t(`taxonomies.tags.${key}.label`)]),
    );

    return blogCardsOf<Post>(posts, {
      locale,
      fields: blogFields,
      termFields,
      labels: { tags: t('ui.card.tags'), authors: t('ui.card.authors'), more: t('ui.card.more') },
      currentAuthor,
      authors: allAuthors,
      tag: (key) => tagLabels.get(key) ?? key,
      reading: (minutes) => t('ui.article.reading', { minutes }),
      series: (post) =>
        blogSeriesBadgeOf({
          postUrl: post.url,
          page: seriesPageOf(post),
          collection,
          title: (term) => t(`taxonomies.series.${term}.title`),
          label: (values) => t('ui.series.badge', values),
        }),
    });
  }

  const listing = defineBlogListing(findByUrl, cardDataOf, blogFields, termFields, collection);
  const { postsOf } = listing;

  function rootListingOf(folder: Folder): BlogRootListing<L> | undefined {
    if (folder.level !== null || folder.subfolders.length === 0 || folder.batches === undefined) return undefined;

    const { locale } = folder;
    const entries = index.filter((item) => item.locale === locale && item.reserved !== true);
    const perPage = listingIndexes().find((leaf) => leaf.locale === locale)?.perPage ?? DEFAULT_ROOT_POSTS;

    return {
      locale,
      segments: {},
      url: folder.first,
      first: folder.first,
      page: 1,
      pages: Math.max(1, Math.ceil(entries.length / perPage)),
      perPage,
      index: folder.batches,
      entries,
      facets: [tagsField, authorsField].filter((field) =>
        entries.some((entry) => (readTermField(entry.terms, field) ?? []).length > 0),
      ),
    };
  }

  const rootListings = (): readonly BlogRootListing<L>[] =>
    folderBatches().flatMap((folder) => rootListingOf(folder) ?? []);

  // Each locale's root, found once: a build asks for it at every post.
  const roots = new Map<L, { readonly first: string } | undefined>();

  /** The page listing the posts of several authors: the blog's root, whether it lists folders or the posts themselves. */
  function authorsUrlOf(keys: readonly Author[], locale: L): string | undefined {
    if (keys.length < 2) return undefined;

    if (!roots.has(locale))
      roots.set(
        locale,
        [...folderBatches().filter((folder) => rootListingOf(folder) !== undefined), ...listingIndexes()].find(
          (listed) => listed.locale === locale && listed.level === null,
        ),
      );

    const root = roots.get(locale);

    if (root === undefined) return undefined;

    const engine = postsEngine([], 1);

    return `${root.first}${engine.write({ facets: { authors: keys }, sort: engine.sorts[0] ?? '', page: 1 })}`;
  }

  async function sectionDataOf(
    subfolders: readonly BlogSectionSubfolder<K, K>[],
    locale: L,
    root: boolean,
  ): Promise<Record<string, SectionData>> {
    const t = await i18n.getTranslations(locale);

    return blogSectionsOf(subfolders, {
      root,
      loadPosts: postsOf,
      cardsOf: (posts) => cardDataOf(posts, locale),
      label: (key) => t(key),
      description: (key) => t(key),
      more: (count) => t('ui.folder.more', { count }),
    });
  }

  async function seriesOfPost(post: Post): Promise<BlogPostSeries<Series> | undefined> {
    return blogSeriesOf({
      postUrl: post.url,
      page: seriesPageOf(post),
      loadPosts: postsOf,
      fields: blogFields,
      ...(series?.orderField === undefined ? {} : { orderField: series.orderField }),
      describe: async (locale, term) => {
        const t = await i18n.getTranslations(locale);

        return {
          title: t(`taxonomies.series.${term}.title`),
          description: t(`taxonomies.series.${term}.description`),
        };
      },
    });
  }

  const feedOptions = {
    locales: locales.list,
    index,
    urls: urls.mounted,
    fields: blogFields,
    termFields,
    site,
    urlOf: urls.urlOf,
    findFolder: findFolderByUrl,
    collection,
    base,
    forLocale: async (locale: L) => {
      const t = await i18n.getTranslations(locale);

      const tagLabels = new Map<string, string>(
        taxonomies.tags.terms.map((key) => [key, t(`taxonomies.tags.${key}.label`)]),
      );

      const seriesLabels = new Map<string, string>(
        (series?.terms ?? []).map((key) => [key, t(`taxonomies.series.${key}.title`)]),
      );

      return {
        title: t('ui.feed.title'),
        description: t('ui.feed.description'),
        label: (key: K) => t(key),
        tag: (key: string) => tagLabels.get(key) ?? key,
        series: (key: string) => seriesLabels.get(key) ?? key,
        authors: async (keys: readonly string[]) =>
          (await authorsOf(narrowTerms(keys, authors.terms), locale)).map(({ name }) => name),
      };
    },
  };

  const feedRoute = blogFeedRoute(feedOptions);
  const jsonFeedRoute = blogJsonFeedRoute(feedOptions);

  const oembedRoute = createOembedRoute({
    locales: locales.list,
    urls: urls.mounted,
    collection,
    segmentsOf: urls.segmentsOf,
    urlOf: urls.urlOf,
    find: findByUrl,
    titleOf: (entry) => blogEditorialOf(entry, blogFields).title,
    authorsOf: (entry) => authorsOf(narrowTerms(readTermField(entry.terms, authorsField), authors.terms), entry.locale),
    authorsUrlOf: (entry) =>
      authorsUrlOf(narrowTerms(readTermField(entry.terms, authorsField), authors.terms), entry.locale),
    site,
  });

  const blogListingRoute = createBlogListingRoute<L, Folder | BlogRootListing<L>>({
    listings: () => [...listingIndexes(), ...rootListings()],
    batches: folderBatches,
    listing,
    segment: 'folder',
    collection,
    sections: (folder, range) => {
      if (!('subfolders' in folder) || folder.subfolders.length === 0) return undefined;

      const folders = batchItems(folder.subfolders, range, folder.perPage);

      return sectionDataOf(folders, folder.locale, folder.level === null).then((sections) => ({
        keys: folders.map(subfolderKey),
        sections,
      }));
    },
  });

  const authorListingRoute = createBlogListingRoute({
    listings: authors.listingIndexes,
    listing,
    segment: 'term',
    collection,
  });

  const tagListingRoute = createBlogListingRoute({
    listings: taxonomies.tags.listingIndexes ?? (() => []),
    listing,
    segment: 'term',
    collection,
  });

  return {
    source,
    fields: blogFields,
    postsOf,
    authorsOf,
    cardDataOf,
    sectionDataOf,
    rootListingOf,
    seriesOfPost,
    feedRoute,
    jsonFeedRoute,
    oembedRoute,
    blogListingRoute,
    authorListingRoute,
    tagListingRoute,
  };
}
