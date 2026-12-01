/**
 * The blog's archive: every post of the page's language, by year, newest first (`archiveOf` of
 * `@figatellultimate/site`), rendered by `Archive` of `@figatellultimate/ui`. Written in a page's MDX (`<Archive />`).
 */
import { archiveOf } from '@figatellultimate/site';
import { Archive as UiArchive } from '@figatellultimate/ui';
import { getLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { blogIndex } from '#figatellultimate/blog';

/** Every post of the page's language, by year: a heading a year, then its posts, their dates for the locale. */
export async function Archive(): Promise<ReactNode> {
  const locale = await getLocale();
  const posts = await Promise.all(
    blogIndex
      .filter((item) => item.locale === locale && !item.reserved)
      .map(async (item) => {
        const { title, date } = (await item.load()).data;

        return { url: item.url, title, date };
      }),
  );

  return <UiArchive years={archiveOf(posts, (post) => post.date)} locale={locale} />;
}
