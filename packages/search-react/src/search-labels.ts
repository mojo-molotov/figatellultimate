/**
 * Conventional `ui.search.*` label builder (`searchLabelsFrom`, server-safe) and client formatter
 * (`formatSearchLabels`) for `SearchDialog` and `SearchBox`.
 */
import { SEARCH_SORTS, type SearchSort } from '@figatellultimate/search';

import type { SearchBoxLabels, SearchBoxProps } from './search-box.js';
import type { SearchDialogLabels } from './search-dialog.js';

/** Static message keys consumed by `searchLabelsFrom`. */
export type SearchStaticLabelKey =
  | 'ui.search.trigger'
  | 'ui.search.shortcut.mac'
  | 'ui.search.shortcut.other'
  | 'ui.search.title'
  | 'ui.search.close'
  | 'ui.search.input'
  | 'ui.search.placeholder'
  | 'ui.search.results'
  | 'ui.search.searching'
  | 'ui.search.unavailable'
  | 'ui.search.more'
  | 'ui.search.pause'
  | 'ui.search.sort.trigger'
  | 'ui.search.sort.relevance'
  | 'ui.sort.date-desc'
  | 'ui.sort.date-asc'
  | 'ui.sort.title-asc'
  | 'ui.sort.title-desc'
  | 'ui.sort.spoken.title-asc'
  | 'ui.sort.spoken.title-desc';

/** Serializable search labels passed from a Server Component to a Client Component. */
export interface SerializedSearchLabels<MTooShort = unknown, MFound = MTooShort> {
  readonly trigger: string;
  readonly shortcut: { readonly mac: string; readonly other: string };
  readonly title: string;
  readonly close: string;
  readonly input: string;
  readonly placeholder: string;
  readonly results: string;
  readonly searching: string;
  readonly unavailable: string;
  readonly more: string;
  readonly pause: string;
  readonly sortTrigger: string;
  readonly sorts: Readonly<Record<string, string>>;
  readonly spoken: Readonly<Record<string, string>>;
  readonly collections: Readonly<Partial<Record<string, string>>>;
  readonly tooShort: MTooShort;
  readonly found: MFound;
}

/** Compiled message loader accepted by `searchLabelsFrom`. */
export interface SearchCompiledLoader<MTooShort, MFound> {
  (key: 'ui.search.tooShort'): MTooShort;
  (key: 'ui.search.found'): MFound;
}

/** Callable formatter accepted by `formatSearchLabels` (compatible with `createPrecompiledFormatter`). */
export interface SearchLabelFormatFn<MTooShort, MFound> {
  (message: MTooShort, values: { readonly minimum: number }): string;
  (message: MFound, values: { readonly count: number }): string;
}

/**
 * Builds serializable search labels on the server from a translator following the `ui.search.*` / `ui.sort.*`
 * convention and a precompiled message compiler.
 *
 * @param options - Translator `t`, precompiled message `compile`, and localized `collections` display names.
 * @returns Serializable `SerializedSearchLabels` ready to pass across the RSC boundary.
 *
 * @example
 * const search = searchLabelsFrom({ t, compile, collections: { pages: t('ui.collections.pages'), blog: t('ui.collections.blog') } });
 */
export function searchLabelsFrom<MTooShort, MFound>(options: {
  readonly t: (key: SearchStaticLabelKey) => string;
  readonly compile: SearchCompiledLoader<MTooShort, MFound>;
  readonly collections: Readonly<Partial<Record<string, string>>>;
}): SerializedSearchLabels<MTooShort, MFound> {
  const { t, compile, collections } = options;

  return {
    trigger: t('ui.search.trigger'),
    shortcut: { mac: t('ui.search.shortcut.mac'), other: t('ui.search.shortcut.other') },
    title: t('ui.search.title'),
    close: t('ui.search.close'),
    input: t('ui.search.input'),
    placeholder: t('ui.search.placeholder'),
    results: t('ui.search.results'),
    searching: t('ui.search.searching'),
    unavailable: t('ui.search.unavailable'),
    more: t('ui.search.more'),
    pause: t('ui.search.pause'),
    sortTrigger: t('ui.search.sort.trigger'),
    sorts: Object.fromEntries(
      SEARCH_SORTS.map((sort) => [sort, sort === 'relevance' ? t('ui.search.sort.relevance') : t(`ui.sort.${sort}`)]),
    ),
    spoken: {
      'title-asc': t('ui.sort.spoken.title-asc'),
      'title-desc': t('ui.sort.spoken.title-desc'),
    },
    collections,
    tooShort: compile('ui.search.tooShort'),
    found: compile('ui.search.found'),
  };
}

/** Ready-to-pass `SearchDialog` label groups produced by `formatSearchLabels`. */
export interface FormattedSearchLabels<C extends string = string> {
  readonly dialog: SearchDialogLabels;
  readonly box: SearchBoxLabels<C>;
  readonly sort: NonNullable<SearchBoxProps<C>['sort']>;
}

/**
 * Turns `SerializedSearchLabels` into ready-to-pass `dialog`, `box`, and `sort` props for `<SearchDialog>`.
 *
 * @param labels - Serialized search labels from `searchLabelsFrom`.
 * @param options - Minimum query length (`search.minLength`) and callable formatter (e.g. `createPrecompiledFormatter(locale)`).
 * @returns `{ dialog, box, sort }` props for `<SearchDialog>`.
 *
 * @example
 * const formatted = formatSearchLabels(labels.search, { minLength: search.minLength, format: createPrecompiledFormatter(locale) });
 */
export function formatSearchLabels<MTooShort, MFound, C extends string = string>(
  labels: SerializedSearchLabels<MTooShort, MFound>,
  options: {
    readonly minLength: number;
    readonly format: SearchLabelFormatFn<MTooShort, MFound>;
  },
): FormattedSearchLabels<C> {
  const { minLength, format } = options;

  return {
    dialog: {
      trigger: labels.trigger,
      shortcut: labels.shortcut,
      title: labels.title,
      close: labels.close,
    },
    box: {
      input: labels.input,
      placeholder: labels.placeholder,
      collection: (collection) => labels.collections[collection] ?? collection,
      results: labels.results,
      status: {
        tooShort: (minimum) => format(labels.tooShort, { minimum }),
        searching: labels.searching,
        unavailable: labels.unavailable,
        found: (count) => format(labels.found, { count }),
      },
      more: labels.more,
      pause: labels.pause,
      spoken: { placeholder: format(labels.tooShort, { minimum: minLength }) },
    },
    sort: {
      sorts: SEARCH_SORTS,
      labels: {
        trigger: labels.sortTrigger,
        sort: (sort: SearchSort) => labels.sorts[sort] ?? sort,
        spoken: (sort: SearchSort) => labels.spoken[sort] ?? labels.sorts[sort] ?? sort,
      },
    },
  };
}
