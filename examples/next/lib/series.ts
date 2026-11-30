/**
 * A post's series, as the pages showing it read it: its title and page, the post's place in it, and every part in
 * reading order, from the series' term page (`seriesOrder`, an ordered taxonomy) and its translated messages.
 *
 *     post.terms.series ──> seriesTermUrl ──> findSeriesTermByUrl ──> parts in reading order ──> seriesOf
 *
 * Key design decisions:
 *     - A post belongs to at most one series (an ordered taxonomy takes one term): its box, its pager and its card's
 *       badge never have to choose.
 *     - The parts are the series' page's, in the post's locale: a part not translated there is not listed, so that no
 *       link leaves the reader's language.
 */
import { seriesOf, type SeriesNavigation } from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';

import type { BlogPost } from '#figatellultimate/blog';
import { postsOf, seriesPageOf } from '../blog/posts-data';

/** A post's series: its key, translated title and description, page, and the post's place among its parts. */
export interface PostSeries {
  readonly key: string;
  readonly title: string;
  readonly description: string;
  /** The series' own page, its parts in reading order. */
  readonly url: string;
  readonly navigation: SeriesNavigation;
}

/**
 * A post's series, with every part's title in reading order.
 *
 * @param post - The post, in its locale.
 * @returns Its series, or `undefined` when it belongs to none.
 */
export async function seriesOfPost(post: BlogPost): Promise<PostSeries | undefined> {
  const page = seriesPageOf(post);

  if (page === undefined) return undefined;

  const t = await getTranslations({ locale: page.locale });
  const parts = await postsOf(page.entries.map((entry) => entry.item));
  const navigation = seriesOf(
    parts.map((part) => ({ url: part.url, title: part.data.title, order: part.data.seriesOrder })),
    post.url,
  );

  return navigation === undefined
    ? undefined
    : {
        key: page.term,
        title: t(`taxonomies.series.${page.term}.title`),
        description: t(`taxonomies.series.${page.term}.description`),
        url: page.url,
        navigation,
      };
}
