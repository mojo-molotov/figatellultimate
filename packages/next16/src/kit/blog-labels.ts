/**
 * Serializable blog listing label payloads and formatters for `@figatellultimate/next16/kit/blog`: lets a Server
 * Component pass precompiled ICU messages across the RSC boundary while preserving per-shape argument typing
 * (`{ count }`, `{ page }`, `{ page, pages }`, `{ from, to }`).
 */
import {
  formatPaginationLabels,
  paginationLabelsFrom,
  type PaginationCompiledLoader,
  type PaginationFormatFn,
  type PaginationFormatter,
  type PaginationLabelsInput,
  type PaginationStaticLabelKey,
} from '@figatellultimate/facets/react';
import { SORTS } from '@figatellultimate/site/blog';

import type { BlogListingViewLabels } from './blog-listing-views.js';

/** Serializable facet messages passed from server to client. */
export interface FacetLabelsInput<MCount = unknown> {
  readonly trigger: MCount;
  readonly filter: string;
  readonly list: string;
  readonly empty: string;
  readonly clear: string;
  readonly unavailable: string;
  readonly unit: MCount;
  readonly terms: Readonly<Record<string, string>>;
}

/** Serializable blog listing messages passed from server to client. */
export interface BlogListingLabelsInput<MCount = unknown, MPage = MCount, MPageOf = MCount, MRange = MCount> {
  readonly facets: { readonly tags: FacetLabelsInput<MCount>; readonly authors: FacetLabelsInput<MCount> };
  readonly sort: {
    readonly trigger: string;
    readonly names: Readonly<Record<string, string>>;
    readonly spoken: Readonly<Record<string, string>>;
  };
  readonly reset: string;
  readonly failure: { readonly unavailable: string; readonly retry: string; readonly more: string };
  readonly options: { readonly trigger: MCount; readonly content: string };
  readonly total: MCount;
  readonly pagination: PaginationLabelsInput<MPage, MPageOf, MRange>;
}

/** Formats blog listing template messages by their ICU argument shape. */
export interface BlogListingFormatter<
  MCount,
  MPage = MCount,
  MPageOf = MCount,
  MRange = MCount,
> extends PaginationFormatter<MPage, MPageOf, MRange> {
  readonly count: (message: MCount, values: { readonly count: number }) => string;
}

/** Callable formatter matching every blog listing message shape (works with key-typed formatters like `createPrecompiledFormatter`). */
export interface BlogListingFormatFn<
  MCount,
  MPage = MCount,
  MPageOf = MCount,
  MRange = MCount,
> extends PaginationFormatFn<MPage, MPageOf, MRange> {
  (message: MCount, values: { readonly count: number }): string;
}

/**
 * Turns serialized blog listing messages into `BlogListingViewLabels`.
 *
 * @param labels - Serialized listing messages.
 * @param format - Either a shape-typed formatter object or a single callable formatter (e.g. `createPrecompiledFormatter(locale)`).
 * @returns Ready-to-pass `BlogListingViewLabels` for `<BlogListingView>`.
 *
 * @example
 * const viewLabels = formatBlogListingLabels(labels, createPrecompiledFormatter(locale));
 */
export function formatBlogListingLabels<MCount, MPage = MCount, MPageOf = MCount, MRange = MCount>(
  labels: BlogListingLabelsInput<MCount, MPage, MPageOf, MRange>,
  format: BlogListingFormatter<MCount, MPage, MPageOf, MRange> | BlogListingFormatFn<MCount, MPage, MPageOf, MRange>,
): BlogListingViewLabels {
  const fmt: BlogListingFormatter<MCount, MPage, MPageOf, MRange> =
    typeof format === 'function'
      ? {
          count: (message, values) => format(message, values),
          page: (message, values) => format(message, values),
          pageOf: (message, values) => format(message, values),
          range: (message, values) => format(message, values),
        }
      : format;

  const facet = (text: FacetLabelsInput<MCount>) => ({
    trigger: (count: number) => fmt.count(text.trigger, { count }),
    filter: text.filter,
    list: text.list,
    empty: text.empty,
    term: (key: string) => text.terms[key] ?? key,
    clear: text.clear,
    unavailable: text.unavailable,
    unit: (count: number) => fmt.count(text.unit, { count }),
  });

  return {
    total: (count) => fmt.count(labels.total, { count }),
    sort: {
      trigger: labels.sort.trigger,
      sort: (name) => labels.sort.names[name] ?? name,
      spoken: (name) => labels.sort.spoken[name] ?? labels.sort.names[name] ?? name,
    },
    options: {
      trigger: (count) => fmt.count(labels.options.trigger, { count }),
      content: labels.options.content,
    },
    facets: { tags: facet(labels.facets.tags), authors: facet(labels.facets.authors) },
    reset: labels.reset,
    failure: labels.failure,
    ...formatPaginationLabels(labels.pagination, fmt),
  };
}

/** Static message keys consumed by `blogListingLabelsFrom`. */
export type BlogListingStaticLabelKey =
  | PaginationStaticLabelKey
  | 'ui.facets.tags.filter'
  | 'ui.facets.tags.list'
  | 'ui.facets.tags.empty'
  | 'ui.facets.tags.clear'
  | 'ui.facets.authors.filter'
  | 'ui.facets.authors.list'
  | 'ui.facets.authors.empty'
  | 'ui.facets.authors.clear'
  | 'ui.facets.unavailable'
  | 'ui.sort.trigger'
  | 'ui.sort.date-desc'
  | 'ui.sort.date-asc'
  | 'ui.sort.title-asc'
  | 'ui.sort.title-desc'
  | 'ui.sort.spoken.title-asc'
  | 'ui.sort.spoken.title-desc'
  | 'ui.reset'
  | 'ui.batches.retry'
  | 'ui.batches.more'
  | 'ui.options.content';

/** Compiled message loader accepted by `blogListingLabelsFrom`. */
export interface BlogListingCompiledLoader<MCount, MPage, MPageOf, MRange> extends PaginationCompiledLoader<
  MPage,
  MPageOf,
  MRange
> {
  (
    key:
      | 'ui.facets.tags.trigger'
      | 'ui.facets.authors.trigger'
      | 'ui.facets.unit'
      | 'ui.options.trigger'
      | 'ui.listing.total',
  ): MCount;
}

/**
 * Builds serializable `BlogListingLabelsInput` on the server from a translator following the `ui.*` convention, a
 * precompiled message compiler (`precompiledFor`), and localized tag/author term maps.
 *
 * @param options - Translator `t`, precompiled message `compile`, and localized `tags` / `authors` maps.
 * @returns Serializable `BlogListingLabelsInput` ready to pass across the RSC boundary.
 *
 * @example
 * const labels = blogListingLabelsFrom({ t, compile, tags, authors });
 */
export function blogListingLabelsFrom<MCount, MPage, MPageOf, MRange>(options: {
  readonly t: (key: BlogListingStaticLabelKey) => string;
  readonly compile: BlogListingCompiledLoader<MCount, MPage, MPageOf, MRange>;
  readonly tags: Readonly<Record<string, string>>;
  readonly authors: Readonly<Record<string, string>>;
}): BlogListingLabelsInput<MCount, MPage, MPageOf, MRange> {
  const { t, compile, tags, authors } = options;

  return {
    facets: {
      tags: {
        trigger: compile('ui.facets.tags.trigger'),
        filter: t('ui.facets.tags.filter'),
        list: t('ui.facets.tags.list'),
        empty: t('ui.facets.tags.empty'),
        clear: t('ui.facets.tags.clear'),
        unavailable: t('ui.facets.unavailable'),
        unit: compile('ui.facets.unit'),
        terms: tags,
      },
      authors: {
        trigger: compile('ui.facets.authors.trigger'),
        filter: t('ui.facets.authors.filter'),
        list: t('ui.facets.authors.list'),
        empty: t('ui.facets.authors.empty'),
        clear: t('ui.facets.authors.clear'),
        unavailable: t('ui.facets.unavailable'),
        unit: compile('ui.facets.unit'),
        terms: authors,
      },
    },
    sort: {
      trigger: t('ui.sort.trigger'),
      names: Object.fromEntries(SORTS.map((sort) => [sort, t(`ui.sort.${sort}`)])),
      spoken: {
        'title-asc': t('ui.sort.spoken.title-asc'),
        'title-desc': t('ui.sort.spoken.title-desc'),
      },
    },
    reset: t('ui.reset'),
    failure: {
      unavailable: t('ui.facets.unavailable'),
      retry: t('ui.batches.retry'),
      more: t('ui.batches.more'),
    },
    options: {
      trigger: compile('ui.options.trigger'),
      content: t('ui.options.content'),
    },
    total: compile('ui.listing.total'),
    pagination: paginationLabelsFrom({ t, compile }),
  };
}
