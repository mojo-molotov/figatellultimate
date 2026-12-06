/**
 * A post's authors as its pages and data name them: each one's name and short bio in the page's language, their avatar
 * and their own page; and an author's pill on a card or under a post (`authorPillOf`).
 */
import type { BlogAuthor } from '@figatellultimate/site/blog';
import { getTranslations } from 'next-intl/server';

import type { Locale } from '#figatellultimate/locales';
import { taxonomies } from '#figatellultimate/taxonomies';
import { authorsTermUrl, type AuthorsTerm } from '#figatellultimate/terms';

export type AuthorRef = BlogAuthor<AuthorsTerm>;

/**
 * Some authors, named in a locale, each with their page there.
 *
 * @param keys - The authors' terms, e.g. a post's `terms.authors`.
 * @param locale - The page's locale.
 * @returns Each author's name, bio, avatar and page, in the given order.
 */
export async function authorsOf(keys: readonly AuthorsTerm[], locale: Locale): Promise<readonly AuthorRef[]> {
  const t = await getTranslations({ locale });

  return keys.map((key) => ({
    key,
    name: t(`taxonomies.authors.${key}.name`),
    bio: t(`taxonomies.authors.${key}.bio`),
    avatar: taxonomies.authors.data[key].avatar,
    url: authorsTermUrl(key, locale),
  }));
}
