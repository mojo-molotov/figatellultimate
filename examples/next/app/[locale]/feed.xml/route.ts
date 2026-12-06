/** The blog's RSS feed, one per locale, prerendered. */
import { blogFeedRoute } from '@figatellultimate/next16/routes';
import { getTranslations } from 'next-intl/server';

import { blogIndex, findBlogFolderByUrl } from '#figatellultimate/blog';
import { locales } from '#figatellultimate/locales';
import { metadataFields, mountedUrls, urlOf } from '#figatellultimate/urls';

import { authorsOf } from '../../../lib/blog/authors';
import { site } from '../../../site';

// The blog's RSS feed per locale, prerendered: `/feed.xml` and `/en/feed.xml` (the proxy serves the former).
export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = blogFeedRoute({
  locales,
  index: blogIndex,
  urls: mountedUrls,
  fields: metadataFields.blog,
  site,
  urlOf,
  findFolder: findBlogFolderByUrl,
  forLocale: async (locale) => {
    const t = await getTranslations({ locale });

    return {
      title: t('ui.feed.title'),
      description: t('ui.feed.description'),
      label: (key) => t(key),
      tag: (key) => t(`taxonomies.tags.${key}.label`),
      series: (key) => t(`taxonomies.series.${key}.title`),
      authors: async (keys) => (await authorsOf(keys, locale)).map(({ name }) => name),
    };
  },
});
