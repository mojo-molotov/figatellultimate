/**
 * High-level blog page composition factory (`createNextBlog`) for Next.js 16: binds `blogRoute`, `authorsRoute`,
 * `tagsRoute` and `seriesRoute` to a `NextSiteKit` and pure `NextBlogRoutesKit` in `@figatellultimate/next16/kit/blog`
 * so non-blog routes stay strictly isolated.
 *
 * Key design decisions:
 *     - Every paginated listing of the blog (a folder's, an author's, a tag's) needs its index, which its filters and
 *       sorts read across its pages. This is checked once, when the kit is made (`next build` loading the route), for
 *       every listing at once, and the message names each one. Rejected: letting each listing page fail as it
 *       renders, which stops the build at the first one it happens to prerender. A listing that is not paginated holds
 *       every post and needs no index.
 *     - A post's own page is the app's `page.tsx` at its URL, which Next serves before the blog's catch-all route: no
 *       declaration, and the post stays mounted everywhere (sitemap, language switcher, search, llms.txt). `own` builds
 *       its `generateMetadata` and `Page` from the post a generated getter returns, rendered as the blog's route
 *       does, so that such a page adds to the post without rewriting it. Rejected: `reserved`, which takes the
 *       post out of every listing of the site.
 *
 * Invariants, checked by `kit-blog.test.tsx`:
 *     - Without tag pages or series, their routes answer 404.
 *     - `own` renders a post as the blog's route does, its children added.
 */
import { createError } from '@figatellultimate/core';
import { pageItems } from '@figatellultimate/facets';
import { notFound } from 'next/navigation.js';
import { absoluteUrl, listingLocalesOf, type ListingLocales } from '@figatellultimate/site';
import {
  blogEditorialOf,
  itemsOf,
  listingFacets,
  paginatedListingsWithoutIndex,
  pagedFolderOf,
  pagedListingOf,
  subfolderKey,
  type BlogReference,
  type BlogTermFields,
} from '@figatellultimate/site/blog';
import { entryCardLabelsFrom, type EntryCardLabelKey } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { feedable, type FeedTerms } from '../feed-posts.js';
import { toNextPageMetadata } from '../index.js';
import { contentPage, ownPage, type AppPageRoute, type OwnPage } from '../pages.js';
import { oembedUrlOf } from '../routes.js';
import {
  blogListingLabelsFrom,
  type BlogListingCompiledLoader,
  type BlogListingStaticLabelKey,
} from './blog-labels.js';

import { NextAuthorPage, NextBlogFolderPage, NextSeriesPage, NextTagListPage, NextTagPage } from './blog-pages.js';
import {
  NextPostFooter,
  NextPostMeta,
  NextPostSeries,
  NextPostSeriesPager,
  type NextPostFooterProps,
} from './blog-post.js';
import type { NextSiteFoundEntry, NextSiteKit, NextSiteLookupResult, SiteTranslator } from './create-site.js';
import { isLoadedEntry } from './loaded-entry.js';
import type { RequiredMessages } from './required-messages.js';
import type {
  BlogRoutesTranslator,
  NextAuthorTermPage,
  NextBlogFolder,
  NextBlogPost,
  NextBlogRoutesKit,
  NextSeriesTermPage,
  NextTagTermPage,
} from './routes.js';

export type { NextAuthorTermPage, NextBlogFolder, NextBlogPost, NextSeriesTermPage, NextTagTermPage };

/** Static message keys consumed by `createNextBlog`. */
export type BlogStaticLabelKey =
  | EntryCardLabelKey
  | BlogListingStaticLabelKey
  | 'nav.blog'
  | 'ui.meta.writtenBy'
  | 'ui.series.overview'
  | 'ui.series.pager'
  | 'ui.pager.previous'
  | 'ui.pager.next'
  | 'ui.share.share'
  | 'ui.share.copy'
  | 'ui.share.copied'
  | 'ui.related.title';

/** Translator shape required by `createNextBlog`. */
export interface BlogTranslator<
  K extends string = string,
  Tag extends string = string,
  Author extends string = string,
  Series extends string = string,
>
  extends SiteTranslator<K>, BlogRoutesTranslator<K, Tag, Author, Series> {
  (key: BlogStaticLabelKey): string;
  (key: 'ui.article.updated', values: { readonly date: string }): string;
  (key: 'ui.series.progress', values: { readonly position: number; readonly total: number }): string;
  (key: 'ui.series.nav', values: { readonly title: string }): string;
  (key: 'ui.listing.total', values: { readonly count: number }): string;
}

/** Bound React blog page routes returned by `createNextBlog`. */
export interface NextBlogKit<L extends string = string, P = NextBlogPost> {
  /** Ready-to-export `app/[locale]/blog/[[...url]]/page.tsx` handlers. */
  readonly blogRoute: AppPageRoute;
  /** Ready-to-export `app/[locale]/authors/[...url]/page.tsx` handlers. */
  readonly authorsRoute: AppPageRoute;
  /** Ready-to-export `app/[locale]/tags/[...url]/page.tsx` handlers; a 404 without tag pages. */
  readonly tagsRoute: AppPageRoute;
  /** Ready-to-export `app/[locale]/tags/page.tsx` handlers, the list of the tags; a 404 without one. */
  readonly tagListRoute: OwnPage;
  /** Ready-to-export `app/[locale]/series/[...url]/page.tsx` handlers. */
  readonly seriesRoute: AppPageRoute;
  /**
   * `generateMetadata` and `Page` of an app's own `page.tsx` at a post's URL (which Next serves before the blog's
   * route): the post `get` returns in the URL's locale, as the blog's route renders it, `children` added at its end.
   */
  readonly own: (get: (locale: L) => Promise<P>, children?: ReactNode) => OwnPage;
}

/**
 * Creates all bound Next.js 16 React blog page routes (`blogRoute`, `authorsRoute`, `tagsRoute`, `tagListRoute`,
 * `seriesRoute`) over an existing `NextSiteKit` and pure `NextBlogRoutesKit` (from `@figatellultimate/next16/kit/routes`).
 *
 * @param siteKit - Bound React site kit returned by `createNextSite`.
 * @param blogRoutes - Pure server blog routes and data helpers returned by `createNextBlogRoutes`.
 * @returns Ready-to-export App Router page handlers for posts, folders, authors, tags and series.
 * @throws {Error} When a paginated listing of the blog has no listing index (`folderPages.index`, or its authors'
 *   `pages.index`): an invalid configuration, raised as the kit is made, at build. `tagsRoute` raises the same for
 *   the tags' `pages.index`, as Next lists its pages.
 *
 * @example
 * const blog = createNextBlog(siteKit, blogRoutes);
 */
export function createNextBlog<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Tag extends string,
  Author extends string,
  Series extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends BlogTranslator<K, Tag, Author, Series>,
  Compiler extends BlogListingCompiledLoader<
    Precompiled<KCount>,
    Precompiled<KPage>,
    Precompiled<KPageOf>,
    Precompiled<KRange>
  >,
  Post extends NextBlogPost<L>,
  Folder extends NextBlogFolder<L, K>,
  AuthorPage extends NextAuthorTermPage<L, Author, K>,
  SeriesPage extends NextSeriesTermPage<L, Series>,
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>(
  siteKit: NextSiteKit<L, Base, C, K, Found, T, Compiler> &
    RequiredMessages<T, BlogStaticLabelKey | 'ui.article.updated' | 'ui.series.progress' | 'ui.series.nav'>,
  blogRoutes: NextBlogRoutesKit<L, Base, C, K, Tag, Author, Series, Post, Folder, AuthorPage, SeriesPage>,
): NextBlogKit<L, Post> {
  const { collection, base, findByUrl: findPostByUrl, findFolderByUrl, taxonomies } = blogRoutes.source;
  const { authors, series, tags } = taxonomies;
  const { base: authorsBase } = authors;
  const { fields: blogFields, postsOf, authorsOf, cardDataOf, sectionDataOf, seriesOfPost } = blogRoutes;

  const { site, locales, urls, navigationOf, i18n, Body, SiteHeader, EntryPage, entryMetadata, announceFeeds } =
    siteKit;

  const tagsField = taxonomies.tags.field ?? 'tags';
  const authorsField = authors.field ?? 'authors';
  const seriesField = series?.field ?? 'series';
  const termFields: BlogTermFields = { tags: tagsField, authors: authorsField, series: seriesField };

  const narrowTerms = <Term extends string>(
    terms: Readonly<Record<string, readonly string[] | undefined>>,
    field: string,
    known: readonly Term[],
  ): readonly Term[] => {
    const raw = Object.hasOwn(terms, field) ? terms[field] : undefined;

    if (raw === undefined || raw.length === 0) return [];

    const byKey = new Map<string, Term>(known.map((term) => [term, term]));

    return raw.flatMap((value) => {
      const matched = byKey.get(value);

      return matched === undefined ? [] : [matched];
    });
  };

  const blogEntriesOf = (entries: readonly BlogReference[]): readonly BlogReference[] =>
    entries.filter(
      (entry) => !('collection' in entry) || entry.collection === undefined || entry.collection === collection,
    );

  const isFeedable = feedable(urls.mounted, blogFields);

  /**
   * A term page's own feed; none when it would answer 404. The page's entries do not tell: they may carry the term in
   * another collection or another field, so the feed's own index is read, by the field the feed filters on.
   */
  const ownFeedOf = (facet: keyof FeedTerms, term: string, locale: L, title: string) => {
    const field = { authors: authorsField, series: seriesField, tags: tagsField }[facet];

    const served = blogRoutes.source.index.some(
      (item) =>
        item.locale === locale &&
        item.reserved !== true &&
        isFeedable(item.url) &&
        (item.terms[field] ?? []).includes(term),
    );

    return served ? { collection, terms: { [facet]: [term] }, title } : undefined;
  };

  /** Refuses the paginated listings that `listingAt` finds without an index, which their filters load. */
  const requireIndexes = (
    listingAt: (
      item: (typeof urls.mounted)[number],
    ) => Parameters<typeof paginatedListingsWithoutIndex>[0][number] | undefined,
  ): void => {
    const unindexed = paginatedListingsWithoutIndex(
      urls.mounted.flatMap((item) => {
        const listing = listingAt(item);

        return listing === undefined ? [] : [listing];
      }),
    );

    if (unindexed.length === 0) return;

    throw createError(
      'missing-listing-index',
      `createNextBlog: ${unindexed.join(', ')} paginate${unindexed.length === 1 ? 's' : ''} posts with no listing ` +
        `index: declare \`index\` in the \`${collection}\` collection's folderPages, or in its authors' or tags' pages.`,
    );
  };

  requireIndexes((item) =>
    item.kind === 'folder' && item.collection === collection
      ? findFolderByUrl(item.url)
      : item.kind === 'term'
        ? authors.findByUrl(item.url)
        : undefined,
  );

  async function listingLabels(locale: L) {
    const [t, compile] = await Promise.all([i18n.getTranslations(locale), i18n.compileFor(locale)]);

    return blogListingLabelsFrom({
      t,
      compile,
      tags: Object.fromEntries(taxonomies.tags.terms.map((term) => [term, t(`taxonomies.tags.${term}.label`)])),
      authors: Object.fromEntries(taxonomies.authors.terms.map((term) => [term, t(`taxonomies.authors.${term}.name`)])),
    });
  }

  async function folderTitle(folder: Folder): Promise<string> {
    const t = await i18n.getTranslations(folder.locale);

    return folder.label === null ? t('nav.blog') : t(folder.label);
  }

  function folderLocalesOf(folder: Folder): ListingLocales {
    return listingLocalesOf(findFolderByUrl(folder.first) ?? folder, findFolderByUrl);
  }

  const indexedByUrl = new Map(urls.mounted.map((item) => [item.url, item.indexed !== false]));
  const robotsOf = (url: string): string | undefined => (indexedByUrl.get(url) === false ? 'noindex' : undefined);

  /** A post's metadata, its authors named. */
  async function postMetadataOf(found: NextSiteFoundEntry<L, C>, post: Post): Promise<Metadata> {
    const [t, postAuthors] = await Promise.all([
      i18n.getTranslations(post.locale),
      authorsOf(narrowTerms(post.terms, authorsField, authors.terms), post.locale),
    ]);

    return entryMetadata(found, { authors: postAuthors, authorLabel: t('ui.meta.writtenBy') });
  }

  /** A related entry's link: a post with its reading time, or an entry of another collection, by its own fields. */
  async function relatedOf(url: string, locale: L): Promise<NonNullable<NextPostFooterProps['related']>> {
    const related = await findPostByUrl(url);

    if (related !== undefined) {
      const t = await i18n.getTranslations(locale);
      const { title, date } = blogEditorialOf(related, blogFields);

      return [{ url, title, date, reading: t('ui.article.reading', { minutes: related.reading.minutes }) }];
    }

    const found = await urls.findByUrl(url);

    if (found === undefined || !siteKit.isEntry(found)) return [];

    const { title, date } = blogEditorialOf(found.entry, urls.metadataFields[found.collection]);

    return [{ url, title, date }];
  }

  /** A post's page, as the blog's route renders it, with `extra` at the end of its footer. */
  async function renderPost(found: NextSiteFoundEntry<L, C>, post: Post, extra?: ReactNode): Promise<ReactNode> {
    const [t, postAuthors, postSeries, relatedPosts] = await Promise.all([
      i18n.getTranslations(post.locale),
      authorsOf(narrowTerms(post.terms, authorsField, authors.terms), post.locale),
      seriesOfPost(post),
      Promise.all(post.related.map((url) => relatedOf(url, post.locale))),
    ]);

    const editorial = blogEditorialOf(post, blogFields);

    return (
      <EntryPage
        found={found}
        article
        authors={postAuthors}
        meta={
          <NextPostMeta
            date={editorial.date}
            locale={post.locale}
            updated={editorial.updated}
            formatUpdated={(date) => t('ui.article.updated', { date })}
            reading={t('ui.article.reading', { minutes: post.reading.minutes })}
            share={{
              url: absoluteUrl(site, post.url),
              title: editorial.title,
              labels: { share: t('ui.share.share'), copy: t('ui.share.copy'), copied: t('ui.share.copied') },
            }}
          />
        }
        oembed={oembedUrlOf(site, urls.urlOf, urls.segmentsOf, post)}
        {...(postSeries === undefined
          ? {}
          : {
              series: { name: postSeries.title, url: postSeries.url, position: postSeries.navigation.position },
              intro: (
                <NextPostSeries
                  key={post.url}
                  series={postSeries}
                  defaultOpen={post.data.seriesOpened}
                  labels={{
                    nav: t('ui.series.nav', { title: postSeries.title }),
                    progress: t('ui.series.progress', {
                      position: postSeries.navigation.position,
                      total: postSeries.navigation.total,
                    }),
                    overview: t('ui.series.overview'),
                  }}
                />
              ),
            })}
        footer={
          <>
            {postSeries === undefined ? null : (
              <NextPostSeriesPager
                series={postSeries}
                labels={{ nav: t('ui.series.pager'), previous: t('ui.pager.previous'), next: t('ui.pager.next') }}
              />
            )}
            <NextPostFooter
              site={site}
              url={post.url}
              title={editorial.title}
              date={editorial.date}
              locale={post.locale}
              tags={narrowTerms(post.terms, tagsField, taxonomies.tags.terms).map((key) => ({
                key,
                label: t(`taxonomies.tags.${key}.label`),
                href: taxonomies.tags.termUrl?.(key, post.locale),
              }))}
              authors={postAuthors}
              related={relatedPosts.flat()}
              labels={{ tags: t('ui.card.tags'), authors: t('ui.card.authors'), related: t('ui.related.title') }}
            />
            {extra}
          </>
        }
      />
    );
  }

  /** The site's entry for a post: resolved directly when loaded from a getter (including reserved entries), else by URL. */
  async function foundOf(post: Post): Promise<NextSiteFoundEntry<L, C>> {
    if (isLoadedEntry<L>(post)) return { kind: 'entry', collection, entry: post };

    const found = await urls.findByUrl(post.url);

    if (found === undefined || !siteKit.isEntry(found) || found.collection !== collection) notFound();

    return found;
  }

  type BlogMatch =
    | { readonly kind: 'folder'; readonly folder: Folder }
    | { readonly kind: 'entry'; readonly found: NextSiteFoundEntry<L, C>; readonly post: Post };

  const blogRoute = contentPage<Base, BlogMatch>({
    base,
    routeParamsOf: urls.routeParamsOf,
    pageAt: async (params, routeBase) => {
      const { locale, url = [] } = await params;
      const valid = locales.resolve(locale);

      if (valid === undefined) return undefined;

      const baseParts = routeBase.split('/').filter((part) => part !== '');
      const pageUrl = urls.urlOf(valid, [...baseParts, ...url]);
      const folder = findFolderByUrl(pageUrl);

      if (folder !== undefined) return { kind: 'folder', folder };

      const found = await urls.findByUrl(pageUrl);
      const post = await findPostByUrl(pageUrl);

      if (found === undefined || !siteKit.isEntry(found) || found.collection !== collection || post === undefined)
        return undefined;

      return { kind: 'entry', found, post };
    },
    match: (matched) => matched,
    metadata: async (matched) => {
      if (matched.kind === 'entry') return postMetadataOf(matched.found, matched.post);

      const [t, title] = await Promise.all([i18n.getTranslations(matched.folder.locale), folderTitle(matched.folder)]);

      return announceFeeds(
        toNextPageMetadata(
          matched.folder,
          { title, translate: (key) => t(key), robots: robotsOf(matched.folder.url) },
          site,
        ),
        matched.folder.locale,
      );
    },
    render: async (matched) => {
      if (matched.kind === 'folder') {
        const { folder } = matched;
        const { locale } = folder;

        const [t, title, labels] = await Promise.all([
          i18n.getTranslations(locale),
          folderTitle(folder),
          listingLabels(locale),
        ]);

        const folderListing = folder.batches === undefined ? undefined : folderLocalesOf(folder);

        const header = (
          <SiteHeader locale={locale} url={folder.url} crumbs={folder.first} title={title} listing={folderListing} />
        );

        if (folder.subfolders.length === 0) {
          const posts = await postsOf(pageItems(folder.entries, folder.page, folder.perPage));

          return (
            <NextBlogFolderPage
              site={site}
              locale={locale}
              dir={locales.info[locale].dir}
              url={folder.url}
              first={folder.first}
              title={title}
              header={header}
              navigation={navigationOf(locale)}
              translate={(key) => t(key)}
              view={{
                kind: 'listing',
                listingKey: Object.values(folder.segments).join('/'),
                items: itemsOf(posts, locale, blogFields, termFields),
                cards: await cardDataOf(posts, locale),
                facets: listingFacets(folder.facets, termFields),
                // Not paginated: every post at hand, no index to read.
                paged: folder.index === undefined ? undefined : pagedListingOf(folder, urls.pageSegment),
                labels,
              }}
            />
          );
        }

        const subfolders = pageItems(folder.subfolders, folder.page, folder.perPage);
        const sections = await sectionDataOf(subfolders, locale, folder.level === null);
        const rootListing = blogRoutes.rootListingOf(folder);

        return (
          <NextBlogFolderPage
            site={site}
            locale={locale}
            dir={locales.info[locale].dir}
            url={folder.url}
            first={folder.first}
            title={title}
            header={header}
            navigation={navigationOf(locale)}
            translate={(key) => t(key)}
            view={{
              kind: 'sections',
              level: folder.level,
              keys: subfolders.map(subfolderKey),
              sections,
              paged: pagedFolderOf(folder, urls.pageSegment),
              scrollBatches: folder.page === 1 && folder.pages > 1 && folder.batches !== undefined,
              paginationLabels: labels.pagination,
              failureLabels: labels.failure,
              cardLabels: entryCardLabelsFrom(t),
              filtered:
                rootListing === undefined
                  ? undefined
                  : {
                      paged: pagedListingOf(rootListing, urls.pageSegment),
                      facets: listingFacets(rootListing.facets, termFields),
                      labels,
                    },
            }}
          />
        );
      }

      return renderPost(matched.found, matched.post);
    },
  });

  const authorsRoute = contentPage<Base, AuthorPage>({
    base: authorsBase,
    routeParamsOf: urls.routeParamsOf,
    pageAt: async (params, routeBase) => {
      const { locale, url = [] } = await params;
      const valid = locales.resolve(locale);

      const baseParts = routeBase.split('/').filter((part) => part !== '');

      return valid === undefined ? undefined : authors.findByUrl(urls.urlOf(valid, [...baseParts, ...url]));
    },
    match: (page) => page,
    metadata: async (page) => {
      const t = await i18n.getTranslations(page.locale);
      const title = t(`taxonomies.authors.${page.term}.name`);

      const metadata = toNextPageMetadata(
        page,
        {
          title,
          image: taxonomies.authors.data[page.term].avatar,
          translate: (key) => t(key),
          robots: robotsOf(page.url),
        },
        site,
      );

      return announceFeeds(metadata, page.locale, ownFeedOf('authors', page.term, page.locale, title));
    },
    render: async (page) => {
      const { locale, term } = page;
      const scopedEntries = blogEntriesOf(page.entries);

      const scopedPages = page.perPage === undefined ? 1 : Math.max(1, Math.ceil(scopedEntries.length / page.perPage));

      if (page.page > scopedPages) notFound();

      const [t, posts, bio, labels] = await Promise.all([
        i18n.getTranslations(locale),
        postsOf(pageItems(scopedEntries, page.page, page.perPage)),
        page.content?.load(),
        listingLabels(locale),
      ]);

      const name = t(`taxonomies.authors.${term}.name`);
      const authorListing = listingLocalesOf(authors.findByUrl(page.first) ?? page, authors.findByUrl);
      const scopedPage = { ...page, entries: scopedEntries, pages: scopedPages };

      return (
        <NextAuthorPage
          site={site}
          locale={locale}
          dir={locales.info[locale].dir}
          url={page.url}
          first={page.first}
          name={name}
          bio={t(`taxonomies.authors.${term}.bio`)}
          avatar={taxonomies.authors.data[term].avatar}
          bioContent={
            bio === undefined ? undefined : <Body code={bio.data.mdx} componentNames={bio.data.mdxComponents} />
          }
          header={<SiteHeader locale={locale} url={page.url} title={name} listing={authorListing} />}
          items={itemsOf(posts, locale, blogFields, termFields)}
          cards={await cardDataOf(posts, locale, term)}
          labels={labels}
          facets={listingFacets(page.facets, termFields)}
          paged={page.index === undefined ? undefined : pagedListingOf(scopedPage, urls.pageSegment)}
        />
      );
    },
  });

  /** The route of a kind of page the blog is configured without: a 404 everywhere. */
  const absent = (absentBase: string): AppPageRoute =>
    contentPage({
      base: absentBase,
      routeParamsOf: () => [],
      pageAt: () => Promise.resolve(undefined),
      match: () => undefined,
      metadata: () => ({}),
      render: () => null,
    });

  const { base: tagsBase, findByUrl: findTagByUrl, termLists: tagLists = [] } = tags;
  const tagListOf = (locale: string) => tagLists.find((list) => list.locale === locale);

  const listTitleOf = (t: T, { title }: { readonly title?: K | undefined }): string =>
    title === undefined ? t('ui.facets.tags.list') : t(title);

  const tagListRoute: OwnPage = {
    generateMetadata: async ({ params }) => {
      const page = tagListOf((await params).locale);

      if (page === undefined) return {};

      const t = await i18n.getTranslations(page.locale);
      const { url, locale, alternates, indexed, description } = page;

      return toNextPageMetadata(
        { url, locale, alternates, metadata: description === undefined ? {} : { description } },
        {
          title: listTitleOf(t, page),
          translate: (key) => t(key),
          robots: indexed ? undefined : 'noindex',
        },
        site,
      );
    },
    Page: async ({ params }) => {
      const page = tagListOf((await params).locale);

      if (page === undefined) notFound();

      const { url, locale, description, counts } = page;
      const t = await i18n.getTranslations(locale);
      const title = listTitleOf(t, page);
      const numbers = new Intl.NumberFormat(locale);

      const terms = page.terms
        .map(({ term, url: href, entries }) => ({
          key: term,
          label: t(`taxonomies.tags.${term}.label`),
          href,
          count: counts
            ? { short: numbers.format(entries), full: t('ui.listing.total', { count: entries }) }
            : undefined,
        }))
        .sort((a, b) => a.label.localeCompare(b.label, locale));

      return (
        <NextTagListPage
          site={site}
          locale={locale}
          url={url}
          title={title}
          description={description === undefined ? undefined : t(description)}
          header={<SiteHeader locale={locale} url={url} title={title} />}
          terms={terms}
        />
      );
    },
  };

  const servedTags: AppPageRoute =
    tagsBase === undefined || findTagByUrl === undefined
      ? absent('tags')
      : contentPage<Base, NextTagTermPage<L, Tag, K>>({
          base: tagsBase,
          routeParamsOf: urls.routeParamsOf,
          pageAt: async (params, routeBase) => {
            const { locale, url = [] } = await params;
            const valid = locales.resolve(locale);
            const baseParts = routeBase.split('/').filter((part) => part !== '');

            return valid === undefined ? undefined : findTagByUrl(urls.urlOf(valid, [...baseParts, ...url]));
          },
          match: (page) => page,
          metadata: async (page) => {
            const t = await i18n.getTranslations(page.locale);
            const title = t(`taxonomies.tags.${page.term}.label`);

            const metadata = toNextPageMetadata(
              page,
              { title, translate: (key) => t(key), robots: robotsOf(page.url) },
              site,
            );

            return announceFeeds(metadata, page.locale, ownFeedOf('tags', page.term, page.locale, title));
          },
          render: async (page) => {
            const { locale } = page;
            const entries = blogEntriesOf(page.entries);
            const pages = page.perPage === undefined ? 1 : Math.max(1, Math.ceil(entries.length / page.perPage));

            if (page.page > pages) notFound();

            const [t, posts, labels] = await Promise.all([
              i18n.getTranslations(locale),
              postsOf(pageItems(entries, page.page, page.perPage)),
              listingLabels(locale),
            ]);

            const title = t(`taxonomies.tags.${page.term}.label`);
            const { description } = page.metadata;
            const tagListing = listingLocalesOf(findTagByUrl(page.first) ?? page, findTagByUrl);
            const list = tagListOf(locale);

            return (
              <NextTagPage
                site={site}
                locale={locale}
                dir={locales.info[locale].dir}
                url={page.url}
                title={title}
                description={description === undefined ? undefined : t(description)}
                parts={posts.map((post) => ({ name: blogEditorialOf(post, blogFields).title, url: post.url }))}
                header={
                  <SiteHeader
                    locale={locale}
                    url={page.url}
                    title={title}
                    parent={list && { url: list.url, title: listTitleOf(t, list) }}
                    listing={tagListing}
                  />
                }
                items={itemsOf(posts, locale, blogFields, termFields)}
                cards={await cardDataOf(posts, locale)}
                labels={labels}
                facets={listingFacets(page.facets, termFields)}
                paged={
                  page.index === undefined ? undefined : pagedListingOf({ ...page, entries, pages }, urls.pageSegment)
                }
              />
            );
          },
        });

  const seriesRoute: AppPageRoute =
    series === undefined
      ? absent('series')
      : contentPage<Base, SeriesPage>({
          base: series.base,
          routeParamsOf: urls.routeParamsOf,
          pageAt: async (params, routeBase) => {
            const { locale, url = [] } = await params;
            const valid = locales.resolve(locale);

            const baseParts = routeBase.split('/').filter((part) => part !== '');

            return valid === undefined ? undefined : series.findByUrl(urls.urlOf(valid, [...baseParts, ...url]));
          },
          match: (page) => page,
          metadata: async (page) => {
            const t = await i18n.getTranslations(page.locale);
            const title = t(`taxonomies.series.${page.term}.title`);

            const metadata = toNextPageMetadata(
              page,
              {
                title,
                description: t(`taxonomies.series.${page.term}.description`),
                robots: robotsOf(page.url),
              },
              site,
            );

            return announceFeeds(metadata, page.locale, ownFeedOf('series', page.term, page.locale, title));
          },
          render: async (page) => {
            const { locale, term } = page;

            const [t, posts] = await Promise.all([i18n.getTranslations(locale), postsOf(blogEntriesOf(page.entries))]);

            const title = t(`taxonomies.series.${term}.title`);
            const description = t(`taxonomies.series.${term}.description`);
            const seriesListing = listingLocalesOf(series.findByUrl(page.first) ?? page, series.findByUrl);

            return (
              <NextSeriesPage
                site={site}
                locale={locale}
                url={page.url}
                title={title}
                description={description}
                header={<SiteHeader locale={locale} url={page.url} title={title} listing={seriesListing} />}
                parts={posts.map((post) => ({ url: post.url, title: blogEditorialOf(post, blogFields).title }))}
                cards={await cardDataOf(posts, locale)}
              />
            );
          },
        });

  // Checked as the route is built, not as the kit is made: an app may serve its tags' pages by itself.
  const tagsRoute: AppPageRoute = {
    ...servedTags,
    generateStaticParams: () => {
      requireIndexes((item) => (item.kind === 'term' ? findTagByUrl?.(item.url) : undefined));

      return servedTags.generateStaticParams();
    },
  };

  return {
    blogRoute,
    authorsRoute,
    tagsRoute,
    tagListRoute,
    seriesRoute,
    own: (get, children) =>
      ownPage({
        locales: locales.list,
        get,
        metadata: async (post) => postMetadataOf(await foundOf(post), post),
        render: async (post) => renderPost(await foundOf(post), post, children),
      }),
  };
}
