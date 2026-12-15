/** next-intl's locale routing, matching figatellultimate's URLs. */
import { defineRouting } from 'next-intl/routing';

import { defaultLocale, locales } from '#figatellultimate/locales';

/**
 * Locale routing by next-intl: figatellultimate does none. It mirrors figatellultimate's URL strategy (implicit
 * by default): the default locale unprefixed, the others under their prefix. `example:verify` checks they agree.
 * No locale detection: a URL always shows the same locale, as the canonical URLs and the sitemap say.
 * No `Link` header either: it would announce every locale at every URL, missing translations and 404s included, where
 * each page's own `hreflang` tags name the translations that exist.
 */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
  localeDetection: false,
  alternateLinks: false,
});
