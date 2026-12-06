/** The root route: the pages (the home, the documentation and its `/page/N` slices), prerendered with their metadata. */
import { sectionPage } from '@figatellultimate/next16/pages';
import { NextSectionPages } from '@figatellultimate/next16-kit';
import { neighboursOf } from '@figatellultimate/site';
import { entryCardLabelsFrom, Pager } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';

import { localeInfo, locales } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { metadataFields, pageAt, pageSegment, routeParamsOf, segmentsOf } from '#figatellultimate/urls';

import { EntryPage, entryMetadata } from '../../../components/content/entry-page';
import { paginationLabels } from '../../../lib/blog/labels';
import {
  SECTION_BATCH_SIZE,
  sectionBatchUrl,
  sectionItemsOf,
  sectionListingLocales,
} from '../../../lib/section-batches';
import { site } from '../../../site';

// Every page (and each section's `/page/2+` slice) is prerendered; an unknown URL renders the locale's 404 on demand.
export const dynamicParams = true;

const route = sectionPage({
  base: '',
  locales,
  routeParamsOf,
  pageAt,
  matchEntry: (found) => (found.kind === 'entry' ? found : undefined),
  navigationOf,
  segmentsOf,
  metadataFields,
  pageSegment,
  batchSize: SECTION_BATCH_SIZE,
  site,
  entryMetadata,
  render: async ({ found, sectionPage: page, pageUrl, indexed }) => {
    const { entry } = found;
    const t = await getTranslations({ locale: entry.locale });
    const { previous, next } = neighboursOf(navigationOf(entry.locale), entry.url);
    const sectionItems = await sectionItemsOf(entry.locale, entry.url);

    return (
      <EntryPage
        found={found}
        listing={sectionListingLocales(entry.alternates)}
        pageUrl={pageUrl}
        indexed={indexed}
        section={
          sectionItems.length === 0 ? null : (
            <NextSectionPages
              items={sectionItems}
              url={entry.url}
              page={page}
              pageSegment={pageSegment}
              batchSize={SECTION_BATCH_SIZE}
              batchUrl={(index) => sectionBatchUrl(entry.locale, entry.url, index)}
              locale={entry.locale}
              dir={localeInfo[entry.locale].dir}
              cardLabels={entryCardLabelsFrom(t)}
              paginationLabels={await paginationLabels(entry.locale)}
              batchLabels={{
                unavailable: t('ui.batches.unavailable'),
                retry: t('ui.batches.retry'),
                more: t('ui.batches.more'),
              }}
            />
          )
        }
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

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
