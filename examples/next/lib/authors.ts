/**
 * A post's authors as its pages and data name them: each one's name and short bio in the page's language, their avatar
 * and their own page; and an author's pill on a card or under a post (`authorPillOf`).
 */
import type { EntryAuthor } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';

import type { Locale } from '#figatellultimate/locales';
import { taxonomies } from '#figatellultimate/taxonomies';
import { authorsTermUrl, type AuthorsTerm } from '#figatellultimate/terms';

/** An author as a page names them: their translated name and bio, their avatar, and their page in its locale. */
export interface AuthorRef {
  readonly key: AuthorsTerm;
  readonly name: string;
  readonly bio: string;
  readonly avatar: string;
  readonly url: string | undefined;
}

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

/**
 * An author's pill, on a card or under a post: their avatar and name, linking their page with a preview of their bio.
 *
 * @param author - The author, as `authorsOf` names them.
 * @param current - The author whose own page this is: a plain name there, neither a link to the page itself nor a
 *   preview of the bio the page already shows.
 * @returns What `EntryCard` and `EntryCardAuthor` take.
 */
export function authorPillOf(author: AuthorRef, current?: string): EntryAuthor {
  return {
    key: author.key,
    name: author.name,
    avatar: author.avatar,
    ...(author.key === current ? {} : { bio: author.bio, ...(author.url === undefined ? {} : { href: author.url }) }),
  };
}
