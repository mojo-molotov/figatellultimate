/**
 * Blog data projections without UI: delegates card, section, series-badge and listing projections to
 * `@figatellultimate/site/blog`.
 */
import { listingLocalesOf, type ListingLocales } from '@figatellultimate/site';
import {
  blogCardsOf,
  blogSectionsOf,
  blogSeriesBadgeOf,
  defineBlogListing,
  type CardData,
  type SectionData,
} from '@figatellultimate/site/blog';
import { getTranslations } from 'next-intl/server';

import {
  findBlogFolderByUrl,
  findBlogPostByUrl,
  type BlogFolder,
  type BlogPost,
  type BlogSubfolder,
} from '#figatellultimate/blog';
import type { Locale } from '#figatellultimate/locales';
import { taxonomies } from '#figatellultimate/taxonomies';
import { findSeriesTermByUrl, seriesTermUrl, type SeriesTermPage } from '#figatellultimate/terms';
import { metadataFields } from '#figatellultimate/urls';

import { authorsOf } from './authors';

/** The series page in the post's locale, when the post belongs to a series. */
export function seriesPageOf(post: Pick<BlogPost, 'terms' | 'locale'>): SeriesTermPage | undefined {
  const key = post.terms.series[0];
  const url = key === undefined ? undefined : seriesTermUrl(key, post.locale);

  return url === undefined ? undefined : findSeriesTermByUrl(url);
}

/** Serializable card previews keyed by canonical URL, with translated tags, authors, reading time and series badge. */
export async function cardDataOf(
  posts: readonly BlogPost[],
  locale: Locale,
  currentAuthor?: string,
): Promise<Record<string, CardData>> {
  const t = await getTranslations({ locale });
  const labels = { tags: t('ui.card.tags'), authors: t('ui.card.authors'), more: t('ui.card.more') };

  return blogCardsOf(posts, {
    locale,
    fields: metadataFields.blog,
    labels,
    currentAuthor,
    authors: await authorsOf(taxonomies.authors.terms, locale),
    tag: (key: BlogPost['terms']['tags'][number]) => t(`taxonomies.tags.${key}.label`),
    reading: (minutes) => t('ui.article.reading', { minutes }),
    series: (post) =>
      blogSeriesBadgeOf({
        postUrl: post.url,
        page: seriesPageOf(post),
        title: (term) => t(`taxonomies.series.${term}.title`),
        label: (values) => t('ui.series.badge', values),
      }),
  });
}

/** Subfolder section previews keyed by `subfolderKey`, for the blog root and category pages. */
export async function sectionDataOf(
  subfolders: readonly BlogSubfolder[],
  locale: Locale,
  root: boolean,
): Promise<Record<string, SectionData>> {
  const t = await getTranslations({ locale });

  return blogSectionsOf(subfolders, {
    root,
    loadPosts: postsOf,
    cardsOf: (posts) => cardDataOf(posts, locale),
    label: (key) => t(key),
    description: (key) => t(key),
    more: (count) => t('ui.folder.more', { count }),
  });
}

/** Static blog listing adapter shared by folder and author JSON routes. */
export const blogListing = defineBlogListing(findBlogPostByUrl, cardDataOf, metadataFields.blog);
export const { postsOf } = blogListing;

/** Paginated folder descriptors per locale so the locale switcher follows `/page/N`. */
export const folderLocalesOf = (folder: BlogFolder): ListingLocales =>
  listingLocalesOf(findBlogFolderByUrl(folder.first) ?? folder, findBlogFolderByUrl);
