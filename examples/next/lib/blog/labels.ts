/**
 * Precompiled listing and pagination labels for client views: delegates to `paginationLabelsFrom` and
 * `blogListingLabelsFrom` of `@figatellultimate/facets-react/blog`.
 */
import { blogListingLabelsFrom, paginationLabelsFrom } from '@figatellultimate/facets-react/blog';
import { getTranslations } from 'next-intl/server';

import type { Locale } from '#figatellultimate/locales';
import { taxonomies } from '#figatellultimate/taxonomies';

import { compiledFor } from '../../i18n/labels';

/** Pagination texts for one locale, shared by listings, folder pages and `/docs`. */
export async function paginationLabels(locale: Locale) {
  const [t, compile] = await Promise.all([getTranslations({ locale }), compiledFor(locale)]);

  return paginationLabelsFrom({ t, compile });
}

/** Full blog listing texts (facets, sorts, reset, failure, options, total, pagination) for one locale. */
export async function listingLabels(locale: Locale) {
  const [t, compile] = await Promise.all([getTranslations({ locale }), compiledFor(locale)]);

  return blogListingLabelsFrom({
    t,
    compile,
    tags: Object.fromEntries(taxonomies.tags.terms.map((term) => [term, t(`taxonomies.tags.${term}.label`)])),
    authors: Object.fromEntries(taxonomies.authors.terms.map((term) => [term, t(`taxonomies.authors.${term}.name`)])),
  });
}
