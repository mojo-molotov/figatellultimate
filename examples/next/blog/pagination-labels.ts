/** Shared formatters turning precompiled pagination messages into `PageSelect` and `Pagination` label objects. */
import type { PageSelectLabels, PaginationLabels } from '@figatellultimate/facets-react';
import { formatPrecompiled } from '@figatellultimate/use-intl/format';

import type { Locale } from '#figatellultimate/locales';

import type { ListingLabels } from './listing-labels';

/** Builds `PageSelect` labels from precompiled pagination messages. */
export function pageSelectLabelsOf(labels: ListingLabels['pagination'], locale: Locale): PageSelectLabels {
  return {
    trigger: labels.jump,
    current: (page, pages) => formatPrecompiled(labels.short, locale, { page, pages }),
    spoken: (page, pages) => formatPrecompiled(labels.spoken, locale, { page, pages }),
    page: (page) => formatPrecompiled(labels.page, locale, { page }),
  };
}

/** Builds `Pagination` labels from precompiled pagination messages. */
export function paginationLabelsOf(labels: ListingLabels['pagination'], locale: Locale): PaginationLabels {
  return {
    nav: labels.nav,
    previous: labels.previous,
    next: labels.next,
    page: (page) => formatPrecompiled(labels.page, locale, { page }),
    current: (page, pages) => formatPrecompiled(labels.current, locale, { page, pages }),
    more: (hidden) => formatPrecompiled(labels.more, locale, { from: hidden[0] ?? 0, to: hidden.at(-1) ?? 0 }),
  };
}
