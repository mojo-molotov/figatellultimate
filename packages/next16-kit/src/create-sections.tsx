/**
 * High-level paged-section page factory (`createNextSections`) for Next.js 16: binds `sectionPage`,
 * `<NextSectionPages>`, and `<Pager>` to a `NextSiteKit` and pure `NextSectionBatchesKit` in its own entry point
 * (`@figatellultimate/next16-kit/sections`) so non-section routes never pull batch pagination JS.
 */
import {
  paginationLabelsFrom,
  type PaginationCompiledLoader,
  type PaginationStaticLabelKey,
} from '@figatellultimate/facets-react/blog';
import { sectionPage, type AppPageRoute } from '@figatellultimate/next16/pages';
import { neighboursOf } from '@figatellultimate/site';
import { entryCardLabelsFrom, Pager, type EntryCardLabelKey } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';

import type { NextSiteKit, NextSiteLookupResult, SiteTranslator } from './create-site.js';
import type { NextSectionBatchesKit } from './routes.js';
import { NextSectionPages } from './section-pages.js';

/** Static message keys consumed by `createNextSections`. */
export type SectionsStaticLabelKey =
  | EntryCardLabelKey
  | PaginationStaticLabelKey
  | 'ui.pager.nav'
  | 'ui.pager.previous'
  | 'ui.pager.next'
  | 'ui.batches.unavailable'
  | 'ui.batches.retry'
  | 'ui.batches.more';

/** Translator shape required by `createNextSections`. */
export interface SectionsTranslator<K extends string = string> extends SiteTranslator<K> {
  (key: SectionsStaticLabelKey): string;
}

/** Options of `createNextSections`. */
export interface CreateNextSectionsOptions<Base extends string> {
  /** Route base serving section pages (e.g. `''`). */
  readonly base: Base;
}

/** Bound section page kit returned by `createNextSections`. */
export interface NextSectionsKit {
  /** Ready-to-export root/section `page.tsx` handlers (`generateStaticParams`, `generateMetadata`, `Page`). */
  readonly pagesRoute: AppPageRoute;
}

/**
 * Creates bound `pagesRoute` handlers over an existing `NextSiteKit` and `NextSectionBatchesKit`.
 *
 * @param siteKit - Bound React site kit returned by `createNextSite`.
 * @param sectionBatches - Pure server section-batch kit returned by `createNextSectionBatches`.
 * @param options - Route base serving the section pages (e.g. `{ base: '' }`).
 * @returns `{ pagesRoute }`.
 *
 * @example
 * const sections = createNextSections(siteKit, sectionBatches, { base: '' });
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
  options: CreateNextSectionsOptions<Base>,
): NextSectionsKit {
  const { base } = options;
  const { batches, batchSize } = sectionBatches;
  const { site, locales, urls, navigationOf, i18n, EntryPage, entryMetadata } = siteKit;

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
    render: async ({ found, sectionPage: page, pageUrl, indexed }) => {
      const { entry } = found;
      const t = await i18n.getTranslations(entry.locale);
      const { previous, next } = neighboursOf(navigationOf(entry.locale), entry.url);
      const items = await batches.itemsOf(entry.locale, entry.url, (key) => t(key));
      const section =
        items.length === 0 ? null : (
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
            batchLabels={{
              unavailable: t('ui.batches.unavailable'),
              retry: t('ui.batches.retry'),
              more: t('ui.batches.more'),
            }}
          />
        );

      return (
        <EntryPage
          found={found}
          listing={batches.listingLocales(entry.alternates)}
          pageUrl={pageUrl}
          indexed={indexed}
          section={section}
          footer={
            <Pager
              previous={previous}
              next={next}
              labels={{ nav: t('ui.pager.nav'), previous: t('ui.pager.previous'), next: t('ui.pager.next') }}
            />
          }
        />
      );
    },
  });

  return { pagesRoute };
}
