/**
 * The messages precompiled, once per locale (server), with `@figatellultimate/use-intl/precompile`: next-intl's translator
 * reads them (its `format-only` runtime, `withPrecompiledMessages` in `next.config.ts`), and client components get
 * the few whose values only the browser knows, precompiled, to format with `formatPrecompiled`. Every other text
 * reaches them as a plain string: no client component imports next-intl, no page carries the catalog of messages.
 */
import {
  precompiledFor,
  precompiledLoader,
  type Precompiled,
  type PrecompiledMessages,
} from '@figatellultimate/use-intl/precompile';

import type { Locale } from '#figatellultimate/locales';
import { loadMessages, type MessageKey } from '#figatellultimate/messages';

/**
 * A locale's messages, precompiled, once per process.
 *
 * @param locale - The locale.
 * @returns Its messages, every ICU message compiled.
 */
export const precompiledMessages: (locale: Locale) => Promise<PrecompiledMessages> = precompiledLoader(loadMessages);

/**
 * Returns a key-typed compiler `(key) => Precompiled<K>` for one locale, ready for conventional label builders
 * (`paginationLabelsFrom`, `blogListingLabelsFrom`, `searchLabelsFrom`).
 *
 * @param locale - The page's locale.
 * @returns Key-typed precompiled message compiler.
 */
export async function compiledFor(locale: Locale): Promise<<K extends MessageKey>(key: K) => Precompiled<K>> {
  return precompiledFor(await precompiledMessages(locale));
}
