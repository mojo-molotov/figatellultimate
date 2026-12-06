/** The root route: the pages (the home, the documentation and its `/page/N` slices), prerendered with their metadata. */
import { sectionPage } from '@figatellultimate/next16/pages';
import { neighboursOf } from '@figatellultimate/site';
import { Pager } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';

import { locales } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { metadataFields, pageAt, pageSegment, routeParamsOf, segmentsOf } from '#figatellultimate/urls';

import { EntryPage, entryMetadata } from '../../../components/content/entry-page';
import { SectionPages } from '../../../components/sections/section-pages';
import { SECTION_BATCH_SIZE, sectionListingLocales } from '../../../lib/section-batches';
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

    return (
      <EntryPage
        found={found}
        listing={sectionListingLocales(entry.alternates)}
        pageUrl={pageUrl}
        indexed={indexed}
        section={<SectionPages locale={entry.locale} url={entry.url} page={page} />}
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
