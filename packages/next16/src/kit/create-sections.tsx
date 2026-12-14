/**
 * High-level paged-section page factory (`createNextSections`) for Next.js 16: binds `sectionPage`,
 * `<NextSectionPages>`, optional `<NextArchivePages>`, a section's box and `<Pager>` to a `NextSiteKit` and pure
 * `NextSectionBatchesKit` in its own entry point (`@figatellultimate/next16/kit/sections`) so non-section routes never
 * pull batch pagination JS.
 *
 * Key design decisions:
 *     - A page of a section (a documentation's) opens on the section's box, the series' own (`<Series>`, open on the
 *       first page and closed on the next ones): its place ("Page 2 of 12", `ui.section.progress`), the section's other
 *       pages in reading order and a link to the section's page. Its end keeps the previous and next pages alone, as a
 *       series' post does. Rejected: the place as "2 / 12" between the pager's links, a widget of its own beside one
 *       that already lists the pages.
 *     - A page outside every section (the home page, a legal notice) has no box: its neighbours are no series.
 *     - The box is navigation only: the page claims no series in its structured data.
 *     - A page's own page is the app's `page.tsx` at its URL, which Next serves before this route: no declaration, and
 *       the page stays mounted everywhere. `own` builds its `generateMetadata` and `Page`
 *       from the page a generated getter returns, rendered as the route does (`createNextBlog`'s `own` does the same
 *       for a post).
 *
 * Invariants, checked by the test each one names:
 *     - The box, its place and its links, and the pager without a place, on the example's documentation
 *       (`examples/next/scripts/verify.ts`).
 *     - The section's pages (`packages/site/src/__tests__/neighbours.test.ts`).
 */
import {
  paginationLabelsFrom,
  type PaginationCompiledLoader,
  type PaginationStaticLabelKey,
} from '@figatellultimate/facets/react';
import { neighboursOf, sectionPagesOf, seriesOf } from '@figatellultimate/site';
import { entryCardLabelsFrom, Pager, Series, type EntryCardLabelKey } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import { notFound } from 'next/navigation.js';
import type { ReactNode } from 'react';

import { ownPage, sectionPage, type AppPageRoute, type OwnPage } from '../pages.js';

import { NextArchivePages } from './archive-pages.js';
import type {
  NextSiteEntry,
  NextSiteFoundEntry,
  NextSiteKit,
  NextSiteLookupResult,
  SiteTranslator,
} from './create-site.js';
import type { RequiredMessages } from './required-messages.js';
import type { NextArchiveBatchesKit, NextSectionBatchesKit } from './routes.js';
import { NextSectionPages } from './section-pages.js';

/** Static message keys consumed by `createNextSections`. */
export type SectionsStaticLabelKey =
  | EntryCardLabelKey
  | PaginationStaticLabelKey
  | 'ui.pager.nav'
  | 'ui.pager.previous'
  | 'ui.pager.next'
  | 'ui.section.overview'
  | 'ui.batches.unavailable'
  | 'ui.batches.retry'
  | 'ui.batches.more'
  | 'ui.archive.showAll'
  | 'ui.archive.paginate';

/** Translator shape required by `createNextSections`. */
export interface SectionsTranslator<K extends string = string> extends SiteTranslator<K> {
  (key: SectionsStaticLabelKey): string;
  (key: 'ui.section.nav', values: { readonly title: string }): string;
  (key: 'ui.section.progress', values: { readonly position: number; readonly total: number }): string;
}

/** Options of `createNextSections`. */
export interface CreateNextSectionsOptions<Base extends string, L extends string = string> {
  /** Route base serving section pages (e.g. `''`). */
  readonly base: Base;
  /** Optional pure archive-batch kit (from `createNextArchiveBatches`) to paginate the archive page on this route. */
  readonly archive?: NextArchiveBatchesKit<L> | undefined;
}

/** Bound section page kit returned by `createNextSections`. */
export interface NextSectionsKit<L extends string = string> {
  /** Ready-to-export root/section `page.tsx` handlers (`generateStaticParams`, `generateMetadata`, `Page`). */
  readonly pagesRoute: AppPageRoute;
  /**
   * `generateMetadata` and `Page` of an app's own `page.tsx` at a page's URL (which Next serves before the route): the
   * page `get` returns in the URL's locale, as the route renders it (its first page, for a section), `children` added
   * at its end.
   */
  readonly own: (get: (locale: L) => Promise<{ readonly url: string }>, children?: ReactNode) => OwnPage;
}

/**
 * Creates bound `pagesRoute` handlers over an existing `NextSiteKit` and `NextSectionBatchesKit` (plus optional
 * `NextArchiveBatchesKit` for a paginated archive page).
 *
 * @param siteKit - Bound React site kit returned by `createNextSite`.
 * @param sectionBatches - Pure server section-batch kit returned by `createNextSectionBatches`.
 * @param options - Route base serving the section pages (e.g. `{ base: '' }`) and optional archive-batch kit.
 * @returns `{ pagesRoute }`, and `own` for an app's own page at a page's URL.
 *
 * @example
 * const sections = createNextSections(siteKit, sectionBatches, { base: '', archive: archiveBatches });
 */
export function createNextSections<
  L extends string,
  Base extends string,
  C extends string,
  K extends string,
  Found extends NextSiteLookupResult<L, C>,
  T extends SectionsTranslator<K>,
  Compiler extends PaginationCompiledLoader<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>(
  siteKit: NextSiteKit<L, Base, C, K, Found, T, Compiler>,
  sectionBatches: NextSectionBatchesKit<L, K>,
  options: CreateNextSectionsOptions<Base, L> &
    RequiredMessages<T, SectionsStaticLabelKey | 'ui.section.nav' | 'ui.section.progress'>,
): NextSectionsKit<L> {
  const { base, archive } = options;
  const { batches, batchSize } = sectionBatches;
  const { site, locales, urls, navigationOf, i18n, EntryPage, entryMetadata } = siteKit;

  /** A page of the route, its section's list and box, its pager, and `extra` at the end of its footer. */
  async function renderPage(
    {
      found,
      sectionPage: page,
      pageUrl,
      indexed,
    }: {
      readonly found: NextSiteFoundEntry<L, C>;
      readonly sectionPage: number;
      readonly pageUrl: string;
      readonly indexed: boolean;
    },
    extra?: ReactNode,
  ): Promise<ReactNode> {
    const { entry } = found;
    const t = await i18n.getTranslations(entry.locale);
    const navigation = navigationOf(entry.locale);
    const { previous, next } = neighboursOf(navigation, entry.url);
    const sectionPages = sectionPagesOf(navigation, entry.url);
    const place = sectionPages === undefined ? undefined : seriesOf(sectionPages.pages, entry.url);
    const isArchive = archive !== undefined && entry.url === archive.pageUrlOf(entry.locale);

    const batchLabels = {
      unavailable: t('ui.batches.unavailable'),
      retry: t('ui.batches.retry'),
      more: t('ui.batches.more'),
    };

    let section = null;
    let listing = batches.listingLocales(entry.alternates);

    if (isArchive) {
      const archiveBatches = await archive.batchesOf(entry.locale);

      listing = archive.listingLocales(entry.alternates);
      section = (
        <NextArchivePages
          batches={archiveBatches}
          url={entry.url}
          page={page}
          pageSegment={urls.pageSegment}
          batchSize={archive.batchSize}
          batchUrl={(index) => archive.batchUrl(entry.locale, index)}
          locale={entry.locale}
          dir={locales.info[entry.locale].dir}
          paginationLabels={paginationLabelsFrom({ t, compile: await i18n.compileFor(entry.locale) })}
          batchLabels={batchLabels}
          toggleLabels={{ showAll: t('ui.archive.showAll'), paginate: t('ui.archive.paginate') }}
        />
      );
    } else {
      const items = await batches.itemsOf(entry.locale, entry.url, (key) => t(key));

      if (items.length > 0) {
        section = (
          <NextSectionPages
            items={items}
            url={entry.url}
            page={page}
            pageSegment={urls.pageSegment}
            batchSize={batchSize}
            batchUrl={(index) => batches.batchUrl(entry.locale, entry.url, index)}
            locale={entry.locale}
            dir={locales.info[entry.locale].dir}
            cardLabels={entryCardLabelsFrom(t)}
            paginationLabels={paginationLabelsFrom({ t, compile: await i18n.compileFor(entry.locale) })}
            batchLabels={batchLabels}
          />
        );
      }
    }

    return (
      <EntryPage
        found={found}
        listing={listing}
        pageUrl={pageUrl}
        indexed={indexed}
        section={section}
        intro={
          sectionPages === undefined || place === undefined ? undefined : (
            <Series
              key={entry.url}
              title={t(sectionPages.label)}
              parts={place.parts}
              href={sectionPages.url}
              defaultOpen={place.position === 1}
              labels={{
                nav: t('ui.section.nav', { title: t(sectionPages.label) }),
                progress: t('ui.section.progress', { position: place.position, total: place.total }),
                overview: t('ui.section.overview'),
              }}
            />
          )
        }
        footer={
          <>
            <Pager
              previous={previous}
              next={next}
              labels={{
                nav: t('ui.pager.nav'),
                previous: t('ui.pager.previous'),
                next: t('ui.pager.next'),
              }}
            />
            {extra}
          </>
        }
      />
    );
  }

  const pagesRoute = sectionPage({
    base,
    locales: locales.list,
    routeParamsOf: urls.routeParamsOf,
    pageAt: urls.pageAt,
    matchEntry: (found) => (siteKit.isEntry(found) ? found : undefined),
    navigationOf,
    segmentsOf: urls.segmentsOf,
    metadataFields: urls.metadataFields,
    pageSegment: urls.pageSegment,
    batchSize,
    site,
    entryMetadata,
    extraPaged:
      archive === undefined
        ? undefined
        : (locale) => {
            const count = archive.batchCountOf(locale);

            return count > 1 ? [{ url: archive.pageUrlOf(locale), batches: count }] : [];
          },
    render: (rendered) => renderPage(rendered),
  });

  const knownCollections = new Set<string>(Object.keys(urls.metadataFields));

  function isLoadedEntry(value: unknown): value is NextSiteEntry<L> & { readonly collection: C } {
    if (typeof value !== 'object' || value === null) return false;

    const collection: unknown = Reflect.get(value, 'collection');

    return (
      typeof collection === 'string' &&
      knownCollections.has(collection) &&
      typeof Reflect.get(value, 'locale') === 'string' &&
      typeof Reflect.get(value, 'url') === 'string' &&
      typeof Reflect.get(value, 'body') === 'string' &&
      typeof Reflect.get(value, 'alternates') === 'object' &&
      Reflect.get(value, 'alternates') !== null &&
      typeof Reflect.get(value, 'data') === 'object' &&
      Reflect.get(value, 'data') !== null
    );
  }

  /** The site's entry for a page: resolved directly when loaded from a getter (including reserved entries), else by URL. */
  async function foundOf(page: { readonly url: string }): Promise<NextSiteFoundEntry<L, C>> {
    if (isLoadedEntry(page)) return { kind: 'entry', collection: page.collection, entry: page };

    const found = await urls.findByUrl(page.url);

    if (found === undefined || !siteKit.isEntry(found)) notFound();

    return found;
  }

  return {
    pagesRoute,
    own: (get, children) =>
      ownPage({
        locales: locales.list,
        get,
        metadata: async (page) => entryMetadata(await foundOf(page)),
        render: async (page) => {
          const found = await foundOf(page);

          return renderPage(
            { found, sectionPage: 1, pageUrl: page.url, indexed: found.entry.indexed !== false },
            children,
          );
        },
      }),
  };
}
