/** A series' page: its title and description, then its parts in reading order, each as a post's card. */
import { listingLocalesOf } from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { findSeriesTermByUrl, type SeriesTermPage } from '#figatellultimate/terms';

import { SiteHeader } from '../components/site-header';
import { cardsOf } from './folder-page';
import { postsOf } from './posts-data';

/**
 * A series' title and description, from its messages in the page's locale.
 *
 * @param page - The series' page.
 * @returns Its title and its description.
 */
export async function seriesTexts(
  page: SeriesTermPage,
): Promise<{ readonly title: string; readonly description: string }> {
  const t = await getTranslations({ locale: page.locale });

  return {
    title: t(`taxonomies.series.${page.term}.title`),
    description: t(`taxonomies.series.${page.term}.description`),
  };
}

/**
 * A series' page, rendered from figatellultimate's neutral data: every part translated in the page's locale, in its
 * reading order (`seriesOrder`), never sorted otherwise: a series is read from its first part.
 *
 * @param props - The series' page.
 * @returns The page: its header, then its parts' cards.
 */
export async function SeriesPage({ page }: { readonly page: SeriesTermPage }): Promise<ReactNode> {
  const { locale } = page;
  const { title, description } = await seriesTexts(page);
  const posts = await postsOf(page.entries.map((entry) => entry.item));
  const cards = await cardsOf(posts, locale, 'series');

  return (
    <>
      <SiteHeader
        locale={locale}
        url={page.url}
        title={title}
        listing={listingLocalesOf(findSeriesTermByUrl(page.first) ?? page, findSeriesTermByUrl)}
      />
      <main id="content" data-listing="series">
        <header data-slot="series-header">
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        <ol data-slot="listing-cards">
          {posts.map((post) => (
            <li key={post.url}>{cards[post.url]}</li>
          ))}
        </ol>
      </main>
    </>
  );
}
