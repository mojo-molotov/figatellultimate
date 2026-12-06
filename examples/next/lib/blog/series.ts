/**
 * A post's series, delegating ordered navigation and metadata resolution to `blogSeriesOf` (`@figatellultimate/site/blog`).
 */
import { blogSeriesOf, type BlogPostSeries } from '@figatellultimate/site/blog';
import { getTranslations } from 'next-intl/server';

import type { BlogPost } from '#figatellultimate/blog';
import { metadataFields } from '#figatellultimate/urls';

import { postsOf, seriesPageOf } from './data';

/**
 * A post's series, with every part's title in reading order.
 *
 * @param post - The post, in its locale.
 * @returns Its series, or `undefined` when it belongs to none.
 */
export async function seriesOfPost(post: BlogPost): Promise<BlogPostSeries | undefined> {
  return blogSeriesOf({
    postUrl: post.url,
    page: seriesPageOf(post),
    loadPosts: postsOf,
    fields: metadataFields.blog,
    describe: async (locale, term) => {
      const t = await getTranslations({ locale });

      return {
        title: t(`taxonomies.series.${term}.title`),
        description: t(`taxonomies.series.${term}.description`),
      };
    },
  });
}
