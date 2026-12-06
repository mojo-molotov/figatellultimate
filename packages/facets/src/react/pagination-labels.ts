/**
 * Serializable pagination label payloads and formatters for `@figatellultimate/facets/react`: lets a Server Component
 * pass precompiled ICU messages (or any template type) across the RSC boundary while preserving per-shape argument
 * typing (`{ page }`, `{ page, pages }`, `{ from, to }`).
 */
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

/** Formats pagination template messages by their ICU argument shape. */
export interface PaginationFormatter<MPage, MPageOf = MPage, MRange = MPage> {
  readonly page: (message: MPage, values: { readonly page: number }) => string;
  readonly pageOf: (message: MPageOf, values: { readonly page: number; readonly pages: number }) => string;
  readonly range: (message: MRange, values: { readonly from: number; readonly to: number }) => string;
}

/** Formats a homogeneous serialized template `M` with named numeric arguments. */
export type MessageFormatter<M> = (message: M, values: Readonly<Record<string, number>>) => string;

/** Callable formatter matching every pagination message shape (works with key-typed formatters like `createPrecompiledFormatter`). */
export interface PaginationFormatFn<MPage, MPageOf = MPage, MRange = MPage> {
  (message: MPage, values: { readonly page: number }): string;
  (message: MPageOf, values: { readonly page: number; readonly pages: number }): string;
  (message: MRange, values: { readonly from: number; readonly to: number }): string;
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
