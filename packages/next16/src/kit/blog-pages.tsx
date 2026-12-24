/**
 * Server-rendered blog index pages for Next.js 16: folder pages (blog root, category, subcategory), author profile
 * pages, tag pages and their list, and series pages, wiring desktop LCP card preloading (`preloadDesktopCards`),
 * schema.org JSON-LD, `<NextSiteShell>`, `<NextPostCard>`, `<NextBlogPosts>`, and `<NextBlogFolderSections>`.
 */
import type { PaginationLabelsInput } from '@figatellultimate/facets/react';
import {
  collectionPageOf,
  creativeWorkSeriesOf,
  personOf,
  translatedBreadcrumbListOf,
  type NavigationNode,
  type Site,
} from '@figatellultimate/site';
import type { CardData, Facet, PagedFolder, PagedListing, PostItem, SectionData } from '@figatellultimate/site/blog';
import { CATEGORY_CARD_IMAGE_SIZES } from '@figatellultimate/themes';
import { ENTRY_CARD_IMAGE_SIZES, TermList, type EntryCardLabels, type TermListItem } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import type { ReactNode } from 'react';

import { NextBlogFolderSections, NextBlogPosts } from '#kit/lists';

import { preloadDesktopCards } from '../images.js';
import type { BlogListingLabelsInput } from './blog-labels.js';
import type { NextFilteredPosts } from './blog-views.js';

import { NextImage } from './next-interop.js';
import { NextPostCard } from './post-card.js';
import { NextSiteShell } from './site-shell.js';

/** Default above-the-fold eager/preload card counts per blog page kind. */
export const BLOG_CARD_PRIORITY = {
  root: { mobile: 1, desktop: 4 },
  category: { mobile: 1, desktop: 4 },
  listing: { mobile: 1, desktop: 2 },
} as const;

/**
 * Pre-renders a map of `<NextPostCard>` nodes keyed by URL and emits desktop-only `<link rel="preload" media>` tags
 * for cards above the fold on desktop (`mobile <= rank < desktop`).
 *
 * @param cards - Serializable card data keyed by canonical URL (e.g. from `blogCardsOf`).
 * @param priority - Mobile eager and desktop preload counts (defaults to `BLOG_CARD_PRIORITY.listing`).
 * @returns Record of rendered `<NextPostCard>` elements keyed by URL.
 *
 * @example
 * const nodes = renderBlogCards(cardData);
 */
export function renderBlogCards(
  cards: Readonly<Record<string, CardData>>,
  priority: { readonly mobile: number; readonly desktop: number } = BLOG_CARD_PRIORITY.listing,
): Record<string, ReactNode> {
  const entries = Object.entries(cards);

  preloadDesktopCards(
    entries.map(([, card]) => card.image),
    { ...priority, sizes: ENTRY_CARD_IMAGE_SIZES },
  );

  return Object.fromEntries(
    entries.map(([url, card], index) => [
      url,
      <NextPostCard key={url} card={card} priority={index < priority.mobile} />,
    ]),
  );
}

/** Props of `NextBlogFolderPage`. */
export interface NextBlogFolderPageProps<
  K extends string = string,
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Site descriptor used for print URLs and breadcrumb JSON-LD. */
  readonly site: Site;
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Folder page URL (e.g. `/blog/maquis/page/2`). */
  readonly url: string;
  /** Folder's first page URL (for breadcrumbs). */
  readonly first: string;
  /** Localized folder heading. */
  readonly title: string;
  readonly header: ReactNode;
  /** Locale's navigation tree for schema.org `BreadcrumbList`. */
  readonly navigation: readonly NavigationNode<K>[];
  /** Translates section message keys in `navigation`. */
  readonly translate: (key: K) => string;
  /** Leaf listing view (subcategory) or subfolder sections view (blog root / category). */
  readonly view:
    | {
        readonly kind: 'listing';
        /** Listing slug applied to `<main data-listing="…">`. */
        readonly listingKey: string;
        readonly items: readonly PostItem[];
        readonly cards: Readonly<Record<string, CardData>>;
        readonly facets?: readonly Facet[] | undefined;
        readonly paged?: PagedListing | undefined;
        readonly labels: BlogListingLabelsInput<
          Precompiled<KCount>,
          Precompiled<KPage>,
          Precompiled<KPageOf>,
          Precompiled<KRange>
        >;
      }
    | {
        readonly kind: 'sections';
        readonly level: string | null;
        readonly keys: readonly string[];
        readonly sections: Readonly<Record<string, SectionData>>;
        readonly paged: PagedFolder;
        readonly scrollBatches: boolean;
        readonly paginationLabels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
        readonly failureLabels: BlogListingLabelsInput['failure'];
        readonly cardLabels: EntryCardLabels;
        /** The blog root's posts as one listing, shown when the address filters them. */
        readonly filtered?:
          | NextFilteredPosts<Precompiled<KCount>, Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>
          | undefined;
      };
}

/**
 * Renders a blog root, category, or subcategory page inside `<NextSiteShell>`, with automatic desktop LCP card
 * preloading and schema.org `BreadcrumbList`.
 *
 * @param props - Site, folder metadata, header, navigation and either a leaf listing or subfolder sections view.
 * @returns The full SSG blog folder page.
 *
 * @example
 * <NextBlogFolderPage site={site} locale={locale} url={folder.url} first={folder.first} title={title} header={header} navigation={nav} translate={t} view={view} />
 */
export function NextBlogFolderPage<
  K extends string = string,
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>({
  site,
  locale,
  dir = 'ltr',
  url,
  first,
  title,
  header,
  navigation,
  translate,
  view,
}: NextBlogFolderPageProps<K, KCount, KPage, KPageOf, KRange>): ReactNode {
  const structuredData = [translatedBreadcrumbListOf(navigation, first, translate, site)];

  if (view.kind === 'listing') {
    return (
      <NextSiteShell
        site={site}
        url={url}
        title={title}
        header={header}
        structuredData={structuredData}
        main={{ 'data-listing': view.listingKey }}
      >
        <NextBlogPosts
          heading={<h1>{title}</h1>}
          labels={view.labels}
          items={view.items}
          locale={locale}
          dir={dir}
          cards={renderBlogCards(view.cards)}
          eagerCards={BLOG_CARD_PRIORITY.listing.mobile}
          facets={view.facets}
          paged={view.paged}
        />
      </NextSiteShell>
    );
  }

  if (view.level === null) {
    preloadDesktopCards(
      view.keys.map((key) => view.sections[key]?.image),
      { ...BLOG_CARD_PRIORITY.root, sizes: ENTRY_CARD_IMAGE_SIZES },
    );
  } else {
    preloadDesktopCards(
      view.keys.flatMap((key) => (view.sections[key]?.posts ?? []).map((card) => card.image)),
      { ...BLOG_CARD_PRIORITY.category, sizes: CATEGORY_CARD_IMAGE_SIZES },
    );
  }

  return (
    <NextSiteShell
      site={site}
      url={url}
      title={title}
      header={header}
      structuredData={structuredData}
      main={{ 'data-folder': view.level ?? 'root', 'data-scroll-batches': view.scrollBatches ? '' : undefined }}
    >
      <NextBlogFolderSections
        level={view.level}
        title={title}
        keys={view.keys}
        sections={view.sections}
        paged={view.paged}
        locale={locale}
        dir={dir}
        labels={view.paginationLabels}
        failureLabels={view.failureLabels}
        cardLabels={view.cardLabels}
        eagerCategories={BLOG_CARD_PRIORITY.root.mobile}
        eagerPosts={BLOG_CARD_PRIORITY.category.mobile}
        filtered={view.filtered}
      />
    </NextSiteShell>
  );
}

/** Props of `NextAuthorPage`. */
export interface NextAuthorPageProps<
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Site descriptor used for print URLs and schema.org `Person`. */
  readonly site: Site;
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Rendered page URL (may be `/page/N`). */
  readonly url: string;
  /** Author's first page URL (used as canonical `Person.url`). */
  readonly first: string;
  /** Author's localized display name. */
  readonly name: string;
  /** Author's localized short bio. */
  readonly bio: string;
  readonly avatar: string;
  /** Optional long-form biography rendered under the header (e.g. `<Body code={bio.data.mdx} />`). */
  readonly bioContent?: ReactNode;
  readonly header: ReactNode;
  readonly items: readonly PostItem[];
  /** Serializable card data keyed by canonical URL. */
  readonly cards: Readonly<Record<string, CardData>>;
  readonly labels: BlogListingLabelsInput<
    Precompiled<KCount>,
    Precompiled<KPage>,
    Precompiled<KPageOf>,
    Precompiled<KRange>
  >;
  /** Facets shown on the author's listing. */
  readonly facets?: readonly Facet[] | undefined;
  /** Paginated index and batch URLs. */
  readonly paged?: PagedListing | undefined;
}

/**
 * Renders an author profile page inside `<NextSiteShell>`: eager avatar header, optional MDX bio, schema.org `Person`,
 * and `<NextBlogPosts>` with desktop LCP card preloading.
 *
 * @param props - Site, author profile data, optional bio content, header and listing props.
 * @returns The full SSG author page.
 *
 * @example
 * <NextAuthorPage site={site} locale={locale} url={page.url} first={page.first} name={name} bio={bio} avatar={avatar} header={header} items={items} cards={cards} labels={labels} />
 */
export function NextAuthorPage<
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>({
  site,
  locale,
  dir = 'ltr',
  url,
  first,
  name,
  bio,
  avatar,
  bioContent,
  header,
  items,
  cards,
  labels,
  facets,
  paged,
}: NextAuthorPageProps<KCount, KPage, KPageOf, KRange>): ReactNode {
  const person = personOf({ name, url: first, image: avatar, description: bio }, site);

  return (
    <NextSiteShell
      site={site}
      url={url}
      title={name}
      header={header}
      structuredData={[person]}
      main={{ 'data-listing': 'author' }}
    >
      <header data-slot="author-header">
        <NextImage src={avatar} alt="" width={96} height={96} priority />
        <div>
          <h1>{name}</h1>
          <p>{bio}</p>
        </div>
      </header>
      {bioContent === undefined || bioContent === null ? null : <section data-slot="author-bio">{bioContent}</section>}
      <NextBlogPosts
        labels={labels}
        items={items}
        locale={locale}
        dir={dir}
        cards={renderBlogCards(cards)}
        eagerCards={BLOG_CARD_PRIORITY.listing.mobile}
        facets={facets}
        paged={paged}
      />
    </NextSiteShell>
  );
}

/** Props of `NextTagPage`. */
export interface NextTagPageProps<
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> extends Pick<
  NextAuthorPageProps<KCount, KPage, KPageOf, KRange>,
  'site' | 'locale' | 'dir' | 'url' | 'header' | 'items' | 'cards' | 'labels' | 'facets' | 'paged'
> {
  /** Tag's localized label. */
  readonly title: string;
  /** Tag's localized description, for a site whose tags have one. */
  readonly description?: string | undefined;
  /** The posts of this page, for its schema.org `CollectionPage`. */
  readonly parts: readonly { readonly name: string; readonly url: string }[];
}

/**
 * Renders a tag's page inside `<NextSiteShell>`: its title, its description when it has one, schema.org
 * `CollectionPage`, and `<NextBlogPosts>` with its posts.
 *
 * @param props - Site, tag label, header and listing props.
 * @returns The full SSG tag page.
 *
 * @example
 * <NextTagPage site={site} locale={locale} url={page.url} title={label} parts={parts} header={header} items={items} cards={cards} labels={labels} />
 */
export function NextTagPage<
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>({
  site,
  locale,
  dir = 'ltr',
  url,
  title,
  description,
  parts,
  header,
  items,
  cards,
  labels,
  facets,
  paged,
}: NextTagPageProps<KCount, KPage, KPageOf, KRange>): ReactNode {
  const collection = collectionPageOf({ name: title, url, description, locale, items: parts }, site);

  return (
    <NextSiteShell
      site={site}
      url={url}
      title={title}
      header={header}
      structuredData={[collection]}
      main={{ 'data-listing': 'tag' }}
    >
      <header data-slot="tag-header">
        <h1>{title}</h1>
        {description === undefined ? null : <p>{description}</p>}
      </header>
      <NextBlogPosts
        labels={labels}
        items={items}
        locale={locale}
        dir={dir}
        cards={renderBlogCards(cards)}
        eagerCards={BLOG_CARD_PRIORITY.listing.mobile}
        facets={facets}
        paged={paged}
      />
    </NextSiteShell>
  );
}

/** Props of `NextTagListPage`. */
export interface NextTagListPageProps {
  /** Site descriptor used for print URLs and schema.org `CollectionPage`. */
  readonly site: Site;
  readonly locale: string;
  readonly url: string;
  readonly title: string;
  /** A text above the tags. */
  readonly description?: string | undefined;
  readonly header: ReactNode;
  /** The tags, in the order they are shown. */
  readonly terms: readonly TermListItem[];
}

/**
 * Renders the list of the tags inside `<NextSiteShell>`: its title, its text when it has one, each tag leading to its
 * page, and schema.org `CollectionPage`.
 *
 * @param props - Site, title, header and the tags in order.
 * @returns The full SSG page.
 *
 * @example
 * <NextTagListPage site={site} locale={locale} url="/tags" title="Tags" header={header} terms={terms} />
 */
export function NextTagListPage({
  site,
  locale,
  url,
  title,
  description,
  header,
  terms,
}: NextTagListPageProps): ReactNode {
  const items = terms.map(({ label, href }) => ({ name: label, url: href }));

  return (
    <NextSiteShell
      site={site}
      url={url}
      title={title}
      header={header}
      structuredData={[collectionPageOf({ name: title, url, description, locale, items }, site)]}
      main={{ 'data-listing': 'tags' }}
    >
      <header data-slot="tag-header">
        <h1>{title}</h1>
        {description === undefined ? null : <p>{description}</p>}
      </header>
      <TermList terms={terms} label={title} />
    </NextSiteShell>
  );
}

/** One ordered post reference passed to `NextSeriesPage`. */
export interface NextSeriesPartItem {
  readonly url: string;
  readonly title: string;
}

/** Props of `NextSeriesPage`. */
export interface NextSeriesPageProps {
  /** Site descriptor used for print URLs and schema.org `CreativeWorkSeries`. */
  readonly site: Site;
  readonly locale: string;
  readonly url: string;
  readonly title: string;
  readonly description: string;
  readonly header: ReactNode;
  /** Ordered posts belonging to the series. */
  readonly parts: readonly NextSeriesPartItem[];
  /** Serializable card data keyed by canonical post URL. */
  readonly cards: Readonly<Record<string, CardData>>;
}

/**
 * Renders a series page inside `<NextSiteShell>`: title, description, schema.org `CreativeWorkSeries`, and ordered
 * post cards with desktop LCP preloading.
 *
 * @param props - Site, series metadata, header, ordered parts and card data.
 * @returns The full SSG series page.
 *
 * @example
 * <NextSeriesPage site={site} locale={locale} url={page.url} title={title} description={description} header={header} parts={parts} cards={cards} />
 */
export function NextSeriesPage({
  site,
  locale,
  url,
  title,
  description,
  header,
  parts,
  cards,
}: NextSeriesPageProps): ReactNode {
  const renderedCards = renderBlogCards(cards);

  const series = creativeWorkSeriesOf(
    {
      name: title,
      url,
      description,
      locale,
      parts: parts.map((part, index) => ({ name: part.title, url: part.url, position: index + 1 })),
    },
    site,
  );

  return (
    <NextSiteShell
      site={site}
      url={url}
      title={title}
      header={header}
      structuredData={[series]}
      main={{ 'data-listing': 'series' }}
    >
      <header data-slot="series-header">
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <ol data-slot="listing-cards">
        {parts.map((part) => (
          <li key={part.url}>{renderedCards[part.url]}</li>
        ))}
      </ol>
    </NextSiteShell>
  );
}
