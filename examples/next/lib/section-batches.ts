/**
 * Static JSON batches for a section's list of pages (`/docs`, `/docs/page/2`, …): delegates item projection,
 * batching, listing-locale discovery and static param generation to `@figatellultimate/site`.
 */
import {
  pagedSectionsOf,
  sectionBatchItemsOf,
  sectionBatchParamsOf,
  sectionListingLocalesOf,
  type ListingLocales,
  type SectionBatchItem,
} from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';

import { locales, type Locale } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { findPageByUrl } from '#figatellultimate/pages';
import { metadataFields, segmentsOf, urlOf } from '#figatellultimate/urls';

/** How many cards each section page prerenders and how many each JSON batch holds. */
export const SECTION_BATCH_SIZE = 4;

/** The public URL of a section's JSON batch (`batchIndex` from 0). */
export function sectionBatchUrl(locale: Locale, url: string, batchIndex: number): string {
  return urlOf(locale, ['section-batches', ...segmentsOf(url, locale), String(batchIndex)]);
}

function sectionPageCount(locale: Locale, url: string): number {
  return pagedSectionsOf(navigationOf(locale), SECTION_BATCH_SIZE).find((entry) => entry.url === url)?.batches ?? 0;
}

/** Listing descriptors per locale for a multi-page section so `usePagedLocaleLinks` follows `/page/N`. */
export function sectionListingLocales(
  alternates: Readonly<Partial<Record<string, string>>>,
): ListingLocales | undefined {
  return sectionListingLocalesOf(alternates, { locales, pagesOf: sectionPageCount });
}

/** Every item of a section in its reading order, with each page's frontmatter description and image. */
export async function sectionItemsOf(locale: Locale, url: string): Promise<readonly SectionBatchItem[]> {
  const t = await getTranslations({ locale });

  return sectionBatchItemsOf({
    navigation: navigationOf(locale),
    url,
    find: findPageByUrl,
    fields: metadataFields.pages,
    translate: t,
  });
}

/** Every `{ locale, slug }` parameter for `app/[locale]/section-batches/[...slug]/route.ts` (batches `0..N-1`). */
export function allSectionBatchParams(): { readonly locale: Locale; readonly slug: readonly string[] }[] {
  return [
    ...sectionBatchParamsOf({
      locales,
      navigationOf,
      segmentsOf,
      batchSize: SECTION_BATCH_SIZE,
    }),
  ];
}
