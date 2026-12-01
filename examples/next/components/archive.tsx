/**
 * The blog's archive: every post of the page's language, by year, newest first (`archiveOf` of
 * `@figatellultimate/site`), each one its date and its title. Written in a page's MDX (`<Archive />`): the page is
 * content, its title and its words the author's, and the list follows the posts.
 */
import { archiveOf, formatDate } from '@figatellultimate/site';
import { getLocale } from 'next-intl/server';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { blogIndex } from '#figatellultimate/blog';

/** Every post of the page's language, by year: a heading a year, then its posts, their dates for the locale. */
export async function Archive(): Promise<ReactNode> {
  const locale = await getLocale();
  const posts = await Promise.all(
    blogIndex
      .filter((item) => item.locale === locale && !item.reserved)
      .map(async (item) => ({ url: item.url, data: (await item.load()).data })),
  );

  return (
    // Out of the search: the archive lists every title, and would come up for any of them beside the post itself.
    <div data-slot="archive" data-pagefind-ignore="all">
      {archiveOf(posts, (post) => post.data.date).map(({ year, entries }) => (
        <section key={year} data-slot="archive-year" aria-labelledby={`archive-${String(year)}`}>
          <h2 data-slot="page-h2" id={`archive-${String(year)}`}>
            {year}
          </h2>
          <ol data-slot="archive-posts">
            {entries.map((post) => (
              <li key={post.url} data-slot="archive-post">
                <time data-slot="archive-date" dateTime={post.data.date}>
                  {formatDate(post.data.date, locale, { day: 'numeric', month: 'long' })}
                </time>
                <NextLink data-slot="archive-link" href={post.url}>
                  {post.data.title}
                </NextLink>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
