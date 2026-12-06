/**
 * Precompiled listing and pagination labels for client views: formatted on the server, with parameterized ICU messages
 * precompiled so client components never import `next-intl`.
 */
import type { BlogListingLabelsInput, PaginationLabelsInput } from '@figatellultimate/facets-react/blog';
import { SORTS } from '@figatellultimate/site/blog';
import type { Precompiled } from '@figatellultimate/use-intl/precompile';
import { getTranslations } from 'next-intl/server';

import type { Locale } from '#figatellultimate/locales';
import { taxonomies } from '#figatellultimate/taxonomies';

import { compiled } from '../../i18n/labels';

type CountMessage = Precompiled<
  'ui.facets.tags.trigger' | 'ui.facets.authors.trigger' | 'ui.facets.unit' | 'ui.options.trigger' | 'ui.listing.total'
>;
type PageMessage = Precompiled<'ui.pagination.page'>;
type PageOfMessage = Precompiled<'ui.pagination.current' | 'ui.pagination.short' | 'ui.pagination.spoken'>;
type RangeMessage = Precompiled<'ui.pagination.more'>;

/** Serialized pagination labels passed from server to client. */
export type PaginationLabels = PaginationLabelsInput<PageMessage, PageOfMessage, RangeMessage>;

/** Serialized listing labels passed from server to client. */
export type ListingLabels = BlogListingLabelsInput<CountMessage, PageMessage, PageOfMessage, RangeMessage>;

/** Pagination texts for one locale, shared by listings, folder pages and `/docs`. */
export async function paginationLabels(locale: Locale): Promise<PaginationLabels> {
  const t = await getTranslations({ locale });

  return {
    nav: t('ui.pagination.nav'),
    previous: t('ui.pagination.previous'),
    next: t('ui.pagination.next'),
    page: await compiled(locale, 'ui.pagination.page'),
    current: await compiled(locale, 'ui.pagination.current'),
    more: await compiled(locale, 'ui.pagination.more'),
    jump: t('ui.pagination.jump'),
    short: await compiled(locale, 'ui.pagination.short'),
    spoken: await compiled(locale, 'ui.pagination.spoken'),
  };
}

/** Full blog listing texts (facets, sorts, reset, failure, options, total, pagination) for one locale. */
export async function listingLabels(locale: Locale): Promise<ListingLabels> {
  const t = await getTranslations({ locale });

  return {
    facets: {
      tags: {
        trigger: await compiled(locale, 'ui.facets.tags.trigger'),
        filter: t('ui.facets.tags.filter'),
        list: t('ui.facets.tags.list'),
        empty: t('ui.facets.tags.empty'),
        clear: t('ui.facets.tags.clear'),
        unavailable: t('ui.facets.unavailable'),
        unit: await compiled(locale, 'ui.facets.unit'),
        terms: Object.fromEntries(taxonomies.tags.terms.map((term) => [term, t(`taxonomies.tags.${term}.label`)])),
      },
      authors: {
        trigger: await compiled(locale, 'ui.facets.authors.trigger'),
        filter: t('ui.facets.authors.filter'),
        list: t('ui.facets.authors.list'),
        empty: t('ui.facets.authors.empty'),
        clear: t('ui.facets.authors.clear'),
        unavailable: t('ui.facets.unavailable'),
        unit: await compiled(locale, 'ui.facets.unit'),
        terms: Object.fromEntries(taxonomies.authors.terms.map((term) => [term, t(`taxonomies.authors.${term}.name`)])),
      },
    },
    sort: {
      trigger: t('ui.sort.trigger'),
      names: Object.fromEntries(SORTS.map((sort) => [sort, t(`ui.sort.${sort}`)])),
      spoken: { 'title-asc': t('ui.sort.spoken.title-asc'), 'title-desc': t('ui.sort.spoken.title-desc') },
    },
    reset: t('ui.reset'),
    failure: { unavailable: t('ui.facets.unavailable'), retry: t('ui.batches.retry'), more: t('ui.batches.more') },
    options: { trigger: await compiled(locale, 'ui.options.trigger'), content: t('ui.options.content') },
    total: await compiled(locale, 'ui.listing.total'),
    pagination: await paginationLabels(locale),
  };
}
