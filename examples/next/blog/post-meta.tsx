/**
 * A post's line above its title: its date, its modification date when it was updated since, and its reading time.
 * Out of the indexed body: the search indexes what the post says.
 */
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { BlogPost } from '#figatellultimate/blog';

/**
 * A post's date, its modification and its reading time, for its locale.
 *
 * @param props - The post.
 * @returns The line: dates long for the locale, in UTC so that they never shift by a day; its modification only when
 *   it differs from its publication.
 */
export async function PostMeta({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const t = await getTranslations({ locale: post.locale });
  const long = new Intl.DateTimeFormat(post.locale, { dateStyle: 'long', timeZone: 'UTC' });
  const { date, updated } = post.data;

  return (
    <p data-slot="post-meta" data-pagefind-ignore="all">
      <time data-slot="post-meta-date" dateTime={date}>
        {long.format(new Date(date))}
      </time>
      {updated === undefined || updated === date ? null : (
        <time data-slot="post-meta-updated" dateTime={updated}>
          {t('ui.article.updated', { date: long.format(new Date(updated)) })}
        </time>
      )}
      <span data-slot="post-meta-reading">{t('ui.article.reading', { minutes: post.reading.minutes })}</span>
    </p>
  );
}
