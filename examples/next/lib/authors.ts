/** A post's authors as its pages and data name them: each one's name in the page's language, and their own page. */
import { getTranslations } from 'next-intl/server';

import type { Locale } from '#figatellultimate/locales';
import { authorsTermUrl, type AuthorsTerm } from '#figatellultimate/terms';

/** An author as a page names them: their translated name, and their page in its locale, when they have one. */
export interface AuthorRef {
  readonly key: AuthorsTerm;
  readonly name: string;
  readonly url: string | undefined;
}

/**
 * Some authors, named in a locale, each with their page there.
 *
 * @param keys - The authors' terms, e.g. a post's `terms.authors`.
 * @param locale - The page's locale.
 * @returns Each author's name and page, in the given order.
 */
export async function authorsOf(keys: readonly AuthorsTerm[], locale: Locale): Promise<readonly AuthorRef[]> {
  const t = await getTranslations({ locale });

  return keys.map((key) => ({ key, name: t(`taxonomies.authors.${key}.name`), url: authorsTermUrl(key, locale) }));
}
