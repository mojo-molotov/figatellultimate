/**
 * Serializable label payloads and formatters for `@figatellultimate/facets-react/blog`: lets a server component pass
 * precompiled ICU messages (or any template type) across the RSC boundary while preserving per-shape argument typing
 * (`{ count }`, `{ page }`, `{ page, pages }`, `{ from, to }`).
 */
import { SORTS } from '@figatellultimate/site/blog';

import type { BlogListingViewLabels } from './blog-views.js';
import type { PageSelectLabels } from './components/page-select.js';
import type { PaginationLabels } from './components/pagination.js';

/** Serializable pagination messages passed from server to client. */
export interface PaginationLabelsInput<MPage = unknown, MPageOf = MPage, MRange = MPage> {
  readonly nav: string;
  readonly previous: string;
  readonly next: string;
  readonly page: MPage;
  readonly current: MPageOf;
  readonly more: MRange;
  readonly jump: string;
  readonly short: MPageOf;
  readonly spoken: MPageOf;
}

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

/** Formats pagination template messages by their ICU argument shape. */
export interface PaginationFormatter<MPage, MPageOf = MPage, MRange = MPage> {
  readonly page: (message: MPage, values: { readonly page: number }) => string;
  readonly pageOf: (message: MPageOf, values: { readonly page: number; readonly pages: number }) => string;
  readonly range: (message: MRange, values: { readonly from: number; readonly to: number }) => string;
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

/** Formats a homogeneous serialized template `M` with named numeric arguments. */
export type MessageFormatter<M> = (message: M, values: Readonly<Record<string, number>>) => string;

/** Callable formatter matching every pagination message shape (works with key-typed formatters like `createPrecompiledFormatter`). */
export interface PaginationFormatFn<MPage, MPageOf = MPage, MRange = MPage> {
  (message: MPage, values: { readonly page: number }): string;
  (message: MPageOf, values: { readonly page: number; readonly pages: number }): string;
  (message: MRange, values: { readonly from: number; readonly to: number }): string;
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
 * Turns serialized pagination messages into `PageSelectLabels` and `PaginationLabels`.
 *
 * @param labels - Serialized pagination messages.
 * @param format - Either a shape-typed formatter object or a single callable formatter (e.g. `createPrecompiledFormatter(locale)`).
 * @returns Ready-to-pass `{ pageSelect, pagination }` label objects.
 *
 * @example
 * const { pageSelect, pagination } = formatPaginationLabels(labels, createPrecompiledFormatter(locale));
 */
export function formatPaginationLabels<MPage, MPageOf = MPage, MRange = MPage>(
  labels: PaginationLabelsInput<MPage, MPageOf, MRange>,
  format: PaginationFormatter<MPage, MPageOf, MRange> | PaginationFormatFn<MPage, MPageOf, MRange>,
): { readonly pageSelect: PageSelectLabels; readonly pagination: PaginationLabels } {
  const fmt: PaginationFormatter<MPage, MPageOf, MRange> =
    typeof format === 'function'
      ? {
          page: (message, values) => format(message, values),
          pageOf: (message, values) => format(message, values),
          range: (message, values) => format(message, values),
        }
      : format;

  return {
    pageSelect: {
      trigger: labels.jump,
      current: (page, pages) => fmt.pageOf(labels.short, { page, pages }),
      spoken: (page, pages) => fmt.pageOf(labels.spoken, { page, pages }),
      page: (page) => fmt.page(labels.page, { page }),
    },
    pagination: {
      nav: labels.nav,
      previous: labels.previous,
      next: labels.next,
      page: (page) => fmt.page(labels.page, { page }),
      current: (page, pages) => fmt.pageOf(labels.current, { page, pages }),
      more: (hidden) => fmt.range(labels.more, { from: hidden[0] ?? 0, to: hidden.at(-1) ?? 0 }),
    },
  };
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

/** Static message keys consumed by `paginationLabelsFrom`. */
export type PaginationStaticLabelKey =
  'ui.pagination.nav' | 'ui.pagination.previous' | 'ui.pagination.next' | 'ui.pagination.jump';

/** Compiled message loader accepted by `paginationLabelsFrom`. */
export interface PaginationCompiledLoader<MPage, MPageOf, MRange> {
  (key: 'ui.pagination.page'): MPage;
  (key: 'ui.pagination.current' | 'ui.pagination.short' | 'ui.pagination.spoken'): MPageOf;
  (key: 'ui.pagination.more'): MRange;
}

/**
 * Builds serializable `PaginationLabelsInput` on the server from a translator following the `ui.pagination.*`
 * convention and a precompiled message compiler (`precompiledFor`).
 *
 * @param options - Translator `t` and precompiled message `compile`.
 * @returns Serializable `PaginationLabelsInput` ready to pass to client components.
 *
 * @example
 * const pagination = paginationLabelsFrom({ t, compile });
 */
export function paginationLabelsFrom<MPage, MPageOf, MRange>(options: {
  readonly t: (key: PaginationStaticLabelKey) => string;
  readonly compile: PaginationCompiledLoader<MPage, MPageOf, MRange>;
}): PaginationLabelsInput<MPage, MPageOf, MRange> {
  const { t, compile } = options;

  return {
    nav: t('ui.pagination.nav'),
    previous: t('ui.pagination.previous'),
    next: t('ui.pagination.next'),
    page: compile('ui.pagination.page'),
    current: compile('ui.pagination.current'),
    more: compile('ui.pagination.more'),
    jump: t('ui.pagination.jump'),
    short: compile('ui.pagination.short'),
    spoken: compile('ui.pagination.spoken'),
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
