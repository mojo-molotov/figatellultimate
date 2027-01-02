/**
 * High-level React UI site composition root (`createNextSite`) for Next.js 16: binds appearance, MDX, header/footer,
 * locale layout, 404 and entry pages over a pure `NextSiteCore` (from `@figatellultimate/next16/kit/routes`)
 * without pulling blog or section-batch client code into unrelated pages.
 *
 * Key design decisions:
 *     - A locale's home page takes the plain layout, without a table of contents, unless its route asks otherwise: it
 *       is the site's front, whose headings are its parts, not a reading order.
 *     - For the same reason, its headings do not link to themselves, unless its route asks otherwise; every other
 *       page's do, at the levels of `headingLinks` (`h2` to `h4` by default, `false` for none). The links are drawn
 *       when rendering (`@figatellultimate/ui`'s MDX components), so that a page can do without them with no plugin of
 *       its own.
 *     - An app's own `page.tsx` at an entry's URL is served by Next before the catch-all route, with nothing to
 *       declare: the entry stays mounted (sitemap, search, locale switcher, llms.txt), and `own` renders it as the
 *       route does, with the page's own additions. Rejected: `reserved`, which would unmount it from all of these.
 *     - The feeds are announced by each page's metadata, the page's own before the site's: Next writes a page's
 *       metadata after what the layout puts in the head, and a feed reader follows the first feed it finds.
 *     - The search and the feed show only when the app declares them (`search`, `head.feedSegment`): the kit cannot
 *       know whether an index is built or a feed served, and a button that finds nothing, or a link to a missing feed,
 *       is worse than none.
 */
import { translatedCodeGroupLabel, type CodeGroupMessageKey } from '@figatellultimate/core';

import { toNextMetadata } from '../index.js';
import { SiteBackdrop } from '../images.js';
import { contentPage, ownPage, type AppPageRoute, type OwnPage } from '../pages.js';
import {
  searchLabelsFrom,
  type SearchBoxFilter,
  type SearchBoxFilterOption,
  type SearchBoxInitial,
  type SearchCompiledLoader,
  type SearchStaticLabelKey,
} from '@figatellultimate/search/react';
import {
  absoluteUrl,
  formatTitle,
  localeLinksOf,
  metadataOf,
  searchableCollectionsOf,
  type ListingLocales,
  type Person,
  type SeriesRef,
} from '@figatellultimate/site';
import type { SitePalette } from '@figatellultimate/themes';
import type { TocOptions } from '@figatellultimate/toc';
import {
  appearanceLabelsFrom,
  BackToTop,
  calloutLabelsFrom,
  type AppearanceLabelKey,
  type BaseMdxComponents,
  type CalloutLabelKey,
  type MdxHeadingLevel,
  type NavbarPosition,
} from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation.js';
import type { ReactNode } from 'react';

import {
  resolveSiteAppearance,
  type CustomPalette,
  type NextSiteAppearance,
  type SitePaletteEntry,
} from './appearance.js';
import type { FeedTerms } from '../feed-posts.js';
import { NextEntryPage } from './entry-page.js';
import { isLoadedEntryOf } from './loaded-entry.js';
import { NextLocaleDocument } from './locale-document.js';
import { createNextMdxComponents, type NextMdxCoreComponents } from './mdx-components.js';
import { NextLink } from './next-interop.js';
import type {
  NextSiteCore,
  NextSiteEntry,
  NextSiteFoundEntry,
  NextSiteLookupResult,
  SiteCoreTranslator,
  SiteLocaleMeta,
} from './routes.js';
import { NextSiteFooter, SITE_FOOTER_ID, type NextSiteFooterLink } from './site-footer.js';
import type { RequiredMessages } from './required-messages.js';
import { NextSiteHeader } from './site-header.js';
import { NextSiteShell } from './site-shell.js';

export type {
  CustomPalette,
  NextSiteAppearance,
  NextSiteEntry,
  NextSiteFoundEntry,
  NextSiteLookupResult,
  SiteLocaleMeta,
  SitePaletteEntry,
};

/** The heading levels linking to themselves when `mdx.headingLinks` is left out: `h2` to `h4`. */
const DEFAULT_HEADING_LINKS = [2, 3, 4] as const;

/** Static message keys consumed by `createNextSite`. */
export type SiteStaticLabelKey =
  | AppearanceLabelKey
  | CalloutLabelKey
  | SearchStaticLabelKey
  | 'ui.skip'
  | 'ui.navbar.nav'
  | 'ui.navbar.menu'
  | 'ui.locales.language'
  | 'ui.appearance.centered'
  | 'ui.appearance.full'
  | 'ui.appearance.maquis'
  | 'ui.appearance.calanque'
  | 'ui.appearance.scandola'
  | 'ui.breadcrumb.nav'
  | 'ui.toc.title'
  | 'ui.toc.toggle'
  | 'ui.footer.nav'
  | 'ui.footer.made'
  | 'ui.footer.love'
  | 'ui.code.copy'
  | 'ui.code.copied'
  | 'ui.code.tabs'
  | 'ui.image.close'
  | 'ui.notFound.title'
  | 'ui.notFound.text'
  | 'ui.notFound.home'
  | 'ui.error.title'
  | 'ui.error.text'
  | 'ui.error.retry'
  | 'ui.error.home';

/** Translator shape required by `createNextSite`. */
export interface SiteTranslator<K extends string = string> extends SiteCoreTranslator<K> {
  (key: SiteStaticLabelKey | CodeGroupMessageKey): string;
  (key: 'ui.image.open', values: { readonly alt: string }): string;
  /** Checks whether an optional code-group label exists before formatting it. */
  has?(key: string): boolean;
}

/** Optional multi-select filter toolbar for the search dialog: raw collections or declared `search.filters` scopes. */
export type NextSiteSearchFilter<T> =
  | {
      /** Accessible name of the filter toolbar (e.g. `(t) => t('ui.search.filter')`). */
      readonly label: (t: T) => string;
      /** Searchable collection names shown as toggle buttons, in display order. */
      readonly collections: readonly string[];
    }
  | {
      /** Accessible name of the filter toolbar (e.g. `(t) => t('ui.search.filter')`). */
      readonly label: (t: T) => string;
      /** Declared `search.filters` scopes shown as toggle buttons, with their localized labels. */
      readonly scopes: (t: T) => readonly SearchBoxFilterOption[];
    };

/** Static message keys consumed by `createNextSite` regardless of which palettes are offered. */
type SiteBaseStaticLabelKey = Exclude<
  SiteStaticLabelKey,
  'ui.appearance.maquis' | 'ui.appearance.calanque' | 'ui.appearance.scandola'
>;

/** Message keys required by `createNextSite` for the shipped palettes included in `appearance.palettes`. */
type SiteRequiredLabelKey<Shipped extends SitePalette = never> =
  SiteBaseStaticLabelKey | `ui.appearance.${Shipped}` | 'ui.image.open';

/** UI options of `createNextSite`. */
export interface CreateNextSiteOptions<
  L extends string,
  T,
  Shipped extends SitePalette = SitePalette,
  Custom extends string = string,
> {
  /** Theme layouts, shipped or custom palettes, and optional stylesheet base path. */
  readonly appearance: NextSiteAppearance<Shipped, Custom, T>;
  /** Heading depths included in the table of contents. Defaults to `h2` through `h3`. */
  readonly toc?: TocOptions | undefined;
  /** MDX rendering and custom shortcodes. */
  readonly mdx: {
    /** Renders compiled MDX `code` with the generated component map (e.g. `(code, components) => <MDXContent code={code} components={components} />`). */
    readonly render: (code: string, components: BaseMdxComponents & NextMdxCoreComponents) => ReactNode;
    /** Optional custom MDX shortcodes or overrides (e.g. `{ Archive, TailwindDemo }`). */
    readonly components?: Readonly<Record<string, unknown>> | undefined;
    /** Client shortcodes with separate import boundaries. Only those named by the document's metadata are passed to MDX. */
    readonly lazyComponents?: Readonly<Record<string, unknown>> | undefined;
    /** Responsive `sizes` for `<ImageZoom>`. */
    readonly imageSizes?: string | undefined;
    /**
     * The heading levels whose headings link to themselves, `false` for none. Default: `[2, 3, 4]`. A locale's home
     * page has none unless its `EntryPage` asks for them.
     */
    readonly headingLinks?: readonly MdxHeadingLevel[] | false | undefined;
  };
  /** The search dialog of the header, for a site whose build indexes its pages; none when left out. */
  readonly search?: {
    /** Localized collection names shown on search results (e.g. `(t) => ({ pages: t('ui.collections.pages'), blog: t('ui.collections.blog') })`). */
    readonly collections: (t: T) => Readonly<Partial<Record<string, string>>>;
    /** Optional filter toggles inside the search dialog (omitted by default). */
    readonly filter?: NextSiteSearchFilter<T> | undefined;
    /**
     * What the dialog checks and sorts by on each opening, e.g. `{ filter: ['docs'] }` for one scope of `filter`. The
     * reader changes it freely. The field always starts empty: no option fills it.
     */
    readonly initial?: SearchBoxInitial | undefined;
  };
  readonly header?: {
    /** Trailing element inside the navbar menu (e.g. a GitHub link). */
    readonly end?: ReactNode;
    /**
     * Where the navbar stays: `'page'` scrolls away with the page, `'sticky'` stays at the top, never detached. A
     * function decides page by page, e.g. `({ url }) => (url === '/' ? 'page' : undefined)`. Default: the theme's own.
     */
    readonly navbar?:
      NavbarPosition | ((page: { readonly locale: L; readonly url: string }) => NavbarPosition | undefined) | undefined;
  };
  readonly footer?: {
    /** Trailing element inside the site footer. */
    readonly end?: ReactNode;
    /** Extra footer links per locale (e.g. archive page link). */
    readonly extraLinks?: ((locale: L) => Promise<readonly NextSiteFooterLink[]>) | undefined;
  };
  /** Optional `<head>` discovery links customization. */
  readonly head?: {
    /** ARD manifest URL announced in `<head>` (defaults to `'/.well-known/ard.json'` when `agents` is configured on `siteCore`). */
    readonly ardUrl?: string | undefined;
    /** Segment of the RSS feed announced in `<head>`, e.g. `'feed.xml'`; no feed is announced when left out. */
    readonly feedSegment?: string | undefined;
    /**
     * The collection that feed serves, e.g. `'blog'`: its author and series pages then announce their own feed, the
     * site's narrowed to them. Left out, they announce the site's alone, whose posts the kit cannot tell.
     */
    readonly feedCollection?: string | undefined;
  };
  /**
   * Optional back-to-top buttons: mounts the floating button coordinated with the revealed footer and the inline
   * reveal button inside the footer without referencing internal footer IDs or theme classes.
   */
  readonly backToTop?: {
    /** Accessible label for the floating back-to-top button (e.g. `(t) => t('ui.backToTop')`). */
    readonly label: (t: T) => string;
    /** Visible label for the inline footer button (defaults to `label(t)`). */
    readonly footerLabel?: ((t: T) => string) | undefined;
  };
}

/** Props of `siteKit.SiteHeader`. */
export interface BoundSiteHeaderProps<L extends string> {
  readonly locale: L;
  readonly url: string;
  readonly translates?: string | undefined;
  readonly crumbs?: string | undefined;
  readonly title?: string | undefined;
  /** The page above this one in the breadcrumb, when the navigation lists neither. */
  readonly parent?: { readonly url: string; readonly title: string } | undefined;
  readonly listing?: ListingLocales | undefined;
  readonly breadcrumb?: boolean | undefined;
}

/** Props of `siteKit.EntryPage`. */
export interface BoundEntryPageProps<F> {
  readonly found: F;
  /** The layout: `true` the article's, `false` the plain one; left out, from the headings (a home page: plain). */
  readonly article?: boolean | undefined;
  /** Whether its headings link to themselves (at the site's `headingLinks` levels); left out, all but a home page's. */
  readonly headingLinks?: boolean | undefined;
  readonly authors?: readonly Person[] | undefined;
  readonly section?: ReactNode;
  readonly meta?: ReactNode;
  readonly intro?: ReactNode;
  readonly series?: SeriesRef | undefined;
  readonly oembed?: string | undefined;
  readonly footer?: ReactNode;
  readonly listing?: ListingLocales | undefined;
  readonly pageUrl?: string | undefined;
  readonly indexed?: boolean | undefined;
}

/** Props of `siteKit.LocaleLayout`. */
export interface BoundLocaleLayoutProps {
  readonly params: Promise<{ readonly locale: string }>;
  readonly head?: ReactNode;
  readonly bodyEnd?: ReactNode;
  readonly effects?: boolean | undefined;
  readonly preloadBatchPagination?: boolean | undefined;
  readonly children: ReactNode;
}

/** A page's own feed: the site's, narrowed to what the page lists. */
export interface OwnFeed {
  /** The collection the page lists: its feed is announced only when the site's feed serves it (`head.feedCollection`). */
  readonly collection: string;
  /** The terms, per filter of the feed: `{ authors: ['ada'] }`. */
  readonly terms: FeedTerms;
  /** The name a feed reader offers it under. */
  readonly title: string;
}

/** Bound React site kit returned by `createNextSite`. */
export interface NextSiteKit<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteTranslator<K>,
  Compiler,
> extends NextSiteCore<L, Base, C, K, Found, T, Compiler> {
  /** Renders compiled MDX body inside `<div data-slot="mdx">`, its headings linking to themselves unless `headingLinks` is `false`. */
  readonly Body: (props: {
    readonly code: string;
    readonly headingLinks?: boolean | undefined;
    readonly componentNames?: readonly string[] | undefined;
  }) => ReactNode;
  /** Server header bound to this site's navigation, search, locale switcher and appearance picker. */
  readonly SiteHeader: (props: BoundSiteHeaderProps<L>) => Promise<ReactNode>;
  /** Server footer bound to this site's navigation and signature. */
  readonly SiteFooter: (props: { readonly locale: L }) => Promise<ReactNode>;
  /**
   * The path of a locale's announced RSS feed (`head.feedSegment`), narrowed to the terms given per facet as the blog's
   * listing writes them (`{ authors: ['ada'] }`); `undefined` when the site announces none.
   */
  readonly feedUrlOf: (locale: L, terms?: FeedTerms) => string | undefined;
  /**
   * Adds the site's feed to a page's metadata, after the page's `own` when it has one: a feed reader given the page's
   * address follows the first. The kit's routes do it; an app's hand-written page calls it. Unchanged when the site
   * announces no feed.
   */
  readonly announceFeeds: (metadata: Metadata, locale: L, own?: OwnFeed) => Metadata;
  /** Static locale params for `app/[locale]/layout.tsx`. */
  readonly generateLocaleStaticParams: () => { locale: string }[];
  /** Root locale layout component (`app/[locale]/layout.tsx`). */
  readonly LocaleLayout: (props: BoundLocaleLayoutProps) => Promise<ReactNode>;
  /** Localized 404 page component (`app/[locale]/not-found.tsx`). */
  readonly NotFound: (props: { readonly backdrop?: string | undefined }) => Promise<ReactNode>;
  /** Computes Next.js `Metadata` for any mounted entry. */
  readonly entryMetadata: (
    found: NextSiteFoundEntry<L, C>,
    extra?: { readonly authors?: readonly Person[] | undefined; readonly authorLabel?: string | undefined },
  ) => Metadata;
  /** Renders any mounted entry with Pagefind metadata, LLM/oEmbed links, JSON-LD, TOC and header. */
  readonly EntryPage: (props: BoundEntryPageProps<NextSiteFoundEntry<L, C>>) => Promise<ReactNode>;
  /** Builds `{ generateStaticParams, generateMetadata, Page }` for an entry-only route (e.g. `'lp'`). */
  readonly entryRoute: (base: Base) => AppPageRoute;
  /**
   * `generateMetadata` and `Page` of an app's own `page.tsx` at an entry's URL (which Next serves before the route):
   * the entry `get` returns in the URL's locale, as `entryRoute` renders it, `children` added at its end.
   */
  readonly own: (get: (locale: L) => Promise<{ readonly url: string }>, children?: ReactNode) => OwnPage;
}

/**
 * Creates a bound Next.js 16 React site kit over a pure `NextSiteCore` (from `@figatellultimate/next16/kit/routes`).
 * Keeps the core bundle free of blog and section-batch client code so `splitRoutes: true` stays strictly isolated.
 *
 * @param core - Pure server core returned by `createNextSiteCore`.
 * @param options - Appearance, MDX renderer, table of contents, search labels and optional page slots.
 * @returns Bound React components, metadata helpers and entry-page factory.
 *
 * @example
 * const siteKit = createNextSite(siteCore, { appearance, mdx, search: { collections } });
 */
export function createNextSite<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteTranslator<K>,
  Compiler extends SearchCompiledLoader<Precompiled<KTooShort>, Precompiled<KFound>>,
  KTooShort extends keyof RegisteredTable = keyof RegisteredTable,
  KFound extends keyof RegisteredTable = keyof RegisteredTable,
  const Custom extends string = never,
>(
  core: NextSiteCore<L, Base, C, K, Found, T, Compiler>,
  options: CreateNextSiteOptions<L, T, never, Custom> & RequiredMessages<T, SiteRequiredLabelKey>,
): NextSiteKit<L, Base, C, K, Found, T, Compiler>;
export function createNextSite<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteTranslator<K>,
  Compiler extends SearchCompiledLoader<Precompiled<KTooShort>, Precompiled<KFound>>,
  KTooShort extends keyof RegisteredTable = keyof RegisteredTable,
  KFound extends keyof RegisteredTable = keyof RegisteredTable,
  const Shipped extends SitePalette = SitePalette,
  const Custom extends string = never,
>(
  core: NextSiteCore<L, Base, C, K, Found, T, Compiler>,
  options: CreateNextSiteOptions<L, T, Shipped, Custom> & RequiredMessages<T, SiteRequiredLabelKey<NoInfer<Shipped>>>,
): NextSiteKit<L, Base, C, K, Found, T, Compiler>;
export function createNextSite<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SiteTranslator<K>,
  Compiler extends SearchCompiledLoader<Precompiled<KTooShort>, Precompiled<KFound>>,
  KTooShort extends keyof RegisteredTable = keyof RegisteredTable,
  KFound extends keyof RegisteredTable = keyof RegisteredTable,
  Shipped extends SitePalette = SitePalette,
  Custom extends string = string,
>(
  core: NextSiteCore<L, Base, C, K, Found, T, Compiler>,
  options: CreateNextSiteOptions<L, T, Shipped, Custom> & RequiredMessages<T, SiteRequiredLabelKey<Shipped>>,
): NextSiteKit<L, Base, C, K, Found, T, Compiler> {
  const { site, locales, urls, addresses, navigationOf, i18n, llms, hasAgents, isEntry } = core;
  const { appearance: rawAppearance, mdx, toc, search, header, footer, head, backToTop } = options;
  const resolvedAppearance = resolveSiteAppearance(rawAppearance);
  const { appearance, swatches } = resolvedAppearance;
  const searchable = searchableCollectionsOf(urls.mounted);
  const indexedByUrl = new Map(urls.mounted.map((item) => [item.url, item.indexed !== false]));

  const localeNames: Readonly<Record<string, string>> = Object.fromEntries(
    locales.list.map((code) => [code, locales.info[code].label]),
  );

  const mdxOptions = {
    getLabels: async () => {
      const requested = await i18n.getLocale();
      const locale = locales.resolve(requested) ?? locales.default;
      const t = await i18n.getTranslations(locale);

      return {
        code: { copy: t('ui.code.copy'), copied: t('ui.code.copied'), tabs: t('ui.code.tabs') },
        translateGroup: (group: string, tab?: string) => translatedCodeGroupLabel(t, group, tab),
        image: { open: (alt) => t('ui.image.open', { alt }), close: t('ui.image.close') },
        callouts: calloutLabelsFrom(t),
      };
    },
    getDir: async () => {
      const requested = await i18n.getLocale();
      const locale = locales.resolve(requested);

      return locale === undefined ? undefined : locales.info[locale].dir;
    },
    imageSizes: mdx.imageSizes,
    overrides: mdx.components,
  } as const satisfies Parameters<typeof createNextMdxComponents>[0];

  const linkedComponents = createNextMdxComponents({
    ...mdxOptions,
    headingLinks: mdx.headingLinks === false ? [] : (mdx.headingLinks ?? DEFAULT_HEADING_LINKS),
  });

  const plainComponents = createNextMdxComponents(mdxOptions);
  const lazyComponents = Object.entries(mdx.lazyComponents ?? {});

  function Body({
    code,
    headingLinks = true,
    componentNames,
  }: {
    readonly code: string;
    readonly headingLinks?: boolean | undefined;
    readonly componentNames?: readonly string[] | undefined;
  }): ReactNode {
    const base = headingLinks ? linkedComponents : plainComponents;

    const components =
      lazyComponents.length === 0
        ? base
        : {
            ...base,
            ...Object.fromEntries(
              lazyComponents.filter(([name]) => componentNames === undefined || componentNames.includes(name)),
            ),
          };

    return <div data-slot="mdx">{mdx.render(code, components)}</div>;
  }

  async function SiteHeader({
    locale,
    url,
    title,
    parent,
    breadcrumb,
    crumbs = url,
    translates = url,
    listing,
  }: BoundSiteHeaderProps<L>): Promise<ReactNode> {
    const [t, compile] = await Promise.all([i18n.getTranslations(locale), i18n.compileFor(locale)]);

    const searchFilter: SearchBoxFilter<string> | undefined =
      search?.filter === undefined
        ? undefined
        : 'scopes' in search.filter
          ? { label: search.filter.label(t), scopes: search.filter.scopes(t) }
          : {
              label: search.filter.label(t),
              collections: search.filter.collections.filter((name) => searchable.includes(name)),
            };

    return (
      <NextSiteHeader
        locale={locale}
        dir={locales.info[locale].dir}
        url={url}
        navigation={navigationOf(locale)}
        translate={(key) => t(key)}
        links={localeLinksOf(translates, addresses, locales.list)}
        localeNames={localeNames}
        labels={{
          navbar: { nav: t('ui.navbar.nav'), menu: t('ui.navbar.menu') },
          search:
            search === undefined ? undefined : searchLabelsFrom({ t, compile, collections: search.collections(t) }),
          language: t('ui.locales.language'),
          appearance: {
            labels: appearanceLabelsFrom(t),
            names: {
              layouts: { maquis: t('ui.appearance.centered'), scandola: t('ui.appearance.full') },
              palettes: resolvedAppearance.paletteLabels(t, (palette) => t(`ui.appearance.${palette}`)),
            },
          },
        }}
        breadcrumbLabel={t('ui.breadcrumb.nav')}
        appearance={appearance}
        swatches={swatches}
        searchable={searchable}
        searchFilter={searchFilter}
        searchInitial={search?.initial}
        segment={urls.pageSegment}
        title={title}
        parent={parent}
        crumbs={crumbs}
        listing={listing}
        breadcrumb={breadcrumb}
        navbarPosition={typeof header?.navbar === 'function' ? header.navbar({ locale, url }) : header?.navbar}
        menuEnd={header?.end}
      />
    );
  }

  async function SiteFooter({ locale }: { readonly locale: L }): Promise<ReactNode> {
    const [t, extraLinks] = await Promise.all([
      i18n.getTranslations(locale),
      footer?.extraLinks === undefined ? Promise.resolve([]) : footer.extraLinks(locale),
    ]);

    return (
      <NextSiteFooter
        navigation={navigationOf(locale)}
        translate={(key) => t(key)}
        navLabel={t('ui.footer.nav')}
        siteName={site.name}
        madeLabel={t('ui.footer.made')}
        loveLabel={t('ui.footer.love')}
        extraLinks={extraLinks}
        end={footer?.end}
        backToTopLabel={backToTop === undefined ? undefined : (backToTop.footerLabel ?? backToTop.label)(t)}
      />
    );
  }

  function feedUrlOf(locale: L, terms: FeedTerms = {}): string | undefined {
    if (head?.feedSegment === undefined) return undefined;

    const query = new URLSearchParams(
      Object.entries(terms).flatMap(([facet, values]) => (values ?? []).map((value) => [facet, value])),
    ).toString();

    return `${urls.urlOf(locale, [head.feedSegment])}${query === '' ? '' : `?${query}`}`;
  }

  function announceFeeds(metadata: Metadata, locale: L, own?: OwnFeed): Metadata {
    const url = feedUrlOf(locale);

    if (url === undefined) return metadata;

    const types = metadata.alternates?.types;
    const announced = types?.['application/rss+xml'] ?? [];

    const ownUrl =
      own !== undefined && own.collection === head?.feedCollection ? feedUrlOf(locale, own.terms) : undefined;

    const added = [
      ...(own === undefined || ownUrl === undefined ? [] : [{ url: absoluteUrl(site, ownUrl), title: own.title }]),
      { url: absoluteUrl(site, url), title: site.name },
    ];

    // The page's feeds stay, before the site's, one announced twice kept once.
    const kept = (Array.isArray(announced) ? announced : [{ url: announced }]).filter(
      (feed) => !added.some(({ url: known }) => known === String(feed.url)),
    );

    const feeds = [...added.slice(0, -1), ...kept, ...added.slice(-1)];

    return { ...metadata, alternates: { ...metadata.alternates, types: { ...types, 'application/rss+xml': feeds } } };
  }

  async function LocaleLayout({
    params,
    head: extraHead,
    bodyEnd,
    effects,
    preloadBatchPagination,
    children,
  }: BoundLocaleLayoutProps): Promise<ReactNode> {
    const { locale: requested } = await params;
    const locale = locales.resolve(requested);

    if (locale === undefined) notFound();

    const t = await i18n.getTranslations(locale);
    const ardUrl = head?.ardUrl ?? (hasAgents ? '/.well-known/ard.json' : undefined);

    return (
      <NextLocaleDocument
        locale={locale}
        dir={locales.info[locale].dir}
        appearance={appearance}
        skipLabel={t('ui.skip')}
        ardUrl={ardUrl}
        head={extraHead}
        footer={<SiteFooter locale={locale} />}
        effects={effects}
        preloadBatchPagination={preloadBatchPagination}
        bodyEnd={
          backToTop === undefined ? (
            bodyEnd
          ) : (
            <>
              <BackToTop label={backToTop.label(t)} footerId={SITE_FOOTER_ID} />
              {bodyEnd}
            </>
          )
        }
        error={{
          homeUrl: urls.urlOf(locale, []),
          labels: {
            title: t('ui.error.title'),
            text: t('ui.error.text'),
            retry: t('ui.error.retry'),
            home: t('ui.error.home'),
          },
        }}
      >
        {children}
      </NextLocaleDocument>
    );
  }

  async function NotFound({ backdrop }: { readonly backdrop?: string | undefined }): Promise<ReactNode> {
    const requested = await i18n.getLocale();
    const locale = locales.resolve(requested) ?? locales.default;
    const t = await i18n.getTranslations(locale);
    const home = urls.urlOf(locale, []);
    const title = t('ui.notFound.title');

    return (
      <NextSiteShell
        site={site}
        url=""
        header={<SiteHeader locale={locale} url="" translates={home} breadcrumb={false} />}
        head={<title>{formatTitle(title, site)}</title>}
        main={{ 'data-page': 'not-found' }}
      >
        <h1>{title}</h1>
        <p>{t('ui.notFound.text')}</p>
        <p>
          <NextLink href={home}>{t('ui.notFound.home')}</NextLink>
        </p>
        {backdrop === undefined ? null : <SiteBackdrop src={backdrop} />}
      </NextSiteShell>
    );
  }

  function entryMetadata(
    found: NextSiteFoundEntry<L, C>,
    extra?: { readonly authors?: readonly Person[] | undefined; readonly authorLabel?: string | undefined },
  ): Metadata {
    const robots = indexedByUrl.get(found.entry.url) === false ? 'noindex' : undefined;

    return announceFeeds(
      toNextMetadata(metadataOf(found.entry, urls.metadataFields[found.collection], site, { ...extra, robots })),
      found.entry.locale,
    );
  }

  async function EntryPage({
    found,
    article,
    headingLinks,
    authors,
    section,
    meta,
    intro,
    series,
    oembed,
    footer,
    listing,
    pageUrl,
    indexed,
  }: BoundEntryPageProps<NextSiteFoundEntry<L, C>>): Promise<ReactNode> {
    const { entry } = found;
    const t = await i18n.getTranslations(entry.locale);
    const home = entry.url === urls.urlOf(entry.locale, []);

    return (
      <NextEntryPage
        site={site}
        collection={found.collection}
        entry={entry}
        fields={urls.metadataFields[found.collection]}
        title={entry.data.title}
        headings={entry.data.headings ?? []}
        cover={entry.data.featuredPictureUrl}
        navigation={navigationOf(entry.locale)}
        translate={(key) => t(key)}
        dir={locales.info[entry.locale].dir}
        renderHeader={(ctx) => <SiteHeader locale={entry.locale} {...ctx} />}
        toc={toc}
        tocLabels={{ title: t('ui.toc.title'), toggle: t('ui.toc.toggle') }}
        breadcrumbLabel={t('ui.breadcrumb.nav')}
        body={
          <Body
            code={entry.data.mdx ?? ''}
            headingLinks={headingLinks ?? !home}
            componentNames={entry.data.mdxComponents}
          />
        }
        article={article ?? (home ? false : undefined)}
        authors={authors}
        series={series}
        llmsExposed={llms.isExposed(entry.url)}
        llmsTxtUrl={urls.urlOf(entry.locale, ['llms.txt'])}
        oembed={oembed}
        listing={listing}
        pageUrl={pageUrl}
        indexed={indexed}
        section={section}
        meta={meta}
        intro={intro}
        footer={footer}
      />
    );
  }

  function entryRoute(base: Base): AppPageRoute {
    return contentPage({
      base,
      routeParamsOf: urls.routeParamsOf,
      pageAt: urls.pageAt,
      match: (found) => (isEntry(found) ? found : undefined),
      metadata: (found) => entryMetadata(found),
      render: (found) => <EntryPage found={found} />,
    });
  }

  async function foundOf(entry: { readonly url: string }): Promise<NextSiteFoundEntry<L, C>> {
    if (isLoadedEntryOf<L, C>(entry, urls.metadataFields))
      return { kind: 'entry', collection: entry.collection, entry };

    const found = await urls.findByUrl(entry.url);

    if (found === undefined || !isEntry(found)) notFound();

    return found;
  }

  return {
    ...core,
    Body,
    SiteHeader,
    SiteFooter,
    feedUrlOf,
    announceFeeds,
    generateLocaleStaticParams: () => locales.list.map((locale) => ({ locale })),
    LocaleLayout,
    NotFound,
    entryMetadata,
    EntryPage,
    entryRoute,
    own: (get, children) =>
      ownPage({
        locales: locales.list,
        get,
        metadata: async (entry) => entryMetadata(await foundOf(entry)),
        render: async (entry) => <EntryPage found={await foundOf(entry)} footer={children} />,
      }),
  };
}
