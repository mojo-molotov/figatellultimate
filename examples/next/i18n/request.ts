/** next-intl's request configuration: the locale and its generated messages. */
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';

import { requestMessages } from './precompiled';
import { routing } from './routing';

// Each request's messages: figatellultimate's, validated at build time in every locale, loaded lazily, precompiled. The locale
// comes from the `[locale]` root segment (`next/root-params`, Next ≥ 16.3): no `setRequestLocale` in pages.
export default getRequestConfig(async ({ locale: explicit }) => {
  // An explicit locale (`getTranslations({ locale })`) wins; otherwise the root segment's.
  const requested = explicit ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  // Precompiled (`precompiled.ts`): no page ships the ICU parser.
  return { locale: requested, messages: await requestMessages(requested) };
});
