/**
 * Static JSON batches for a section's list of pages (`/docs`, `/docs/page/2`, …): delegates item projection,
 * batching, listing-locale discovery and static param generation to `createSectionBatches` (`@figatellultimate/site`).
 */
import { createSectionBatches, type SectionBatchItem } from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';

import { locales, type Locale } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { findPageByUrl } from '#figatellultimate/pages';
import { metadataFields, segmentsOf, urlOf } from '#figatellultimate/urls';

/** How many cards each section page prerenders and how many each JSON batch holds. */
export const SECTION_BATCH_SIZE = 4;

const batches = createSectionBatches({
  locales,
  navigationOf,
  find: findPageByUrl,
  fields: metadataFields.pages,
  segmentsOf,
  urlOf,
  batchSize: SECTION_BATCH_SIZE,
});

/** The public URL of a section's JSON batch (`batchIndex` from 0). */
export const sectionBatchUrl = batches.batchUrl;

/** Listing descriptors per locale for a multi-page section so `usePagedLocaleLinks` follows `/page/N`. */
export const sectionListingLocales = batches.listingLocales;

/** Every `{ locale, slug }` parameter for `app/[locale]/section-batches/[...slug]/route.ts` (batches `0..N-1`). */
export const allSectionBatchParams = batches.allParams;

/** Every item of a section in its reading order, with each page's frontmatter description and image. */
export async function sectionItemsOf(locale: Locale, url: string): Promise<readonly SectionBatchItem[]> {
  return batches.itemsOf(locale, url, await getTranslations({ locale }));
}
