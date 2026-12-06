/**
 * Blog data projections without UI: card data, folder section previews, series lookup, and the static listing adapter.
 */
import { listingLocalesOf, type ListingLocales } from '@figatellultimate/site';
import {
  blogCardsOf,
  defineBlogListing,
  subfolderKey,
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

import { authorsOf } from '../lib/authors';

export { subfolderKey };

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
    series: seriesBadge,
  });

  function seriesBadge(post: BlogPost): CardData['series'] {
    const page = seriesPageOf(post);
    const position = page === undefined ? -1 : page.entries.findIndex((entry) => entry.item.url === post.url);

    if (page === undefined || position === -1) return undefined;

    const title = t(`taxonomies.series.${page.term}.title`);

    return {
      title,
      label: t('ui.series.badge', { title, position: position + 1, total: page.entries.length }),
      href: page.url,
    };
  }
}

/** The series page in the post's locale, when the post belongs to a series. */
export function seriesPageOf(post: Pick<BlogPost, 'terms' | 'locale'>): SeriesTermPage | undefined {
  const key = post.terms.series[0];
  const url = key === undefined ? undefined : seriesTermUrl(key, post.locale);

  return url === undefined ? undefined : findSeriesTermByUrl(url);
}

/** Subfolder section previews keyed by `subfolderKey`, for the blog root and category pages. */
export async function sectionDataOf(
  subfolders: readonly BlogSubfolder[],
  locale: Locale,
  root: boolean,
): Promise<Record<string, SectionData>> {
  const t = await getTranslations({ locale });

  return Object.fromEntries(
    await Promise.all(
      subfolders.map(async (subfolder): Promise<[string, SectionData]> => {
        const description = subfolder.messages.description;
        const posts = root ? [] : await postsOf(subfolder.latest);
        const cards = await cardDataOf(posts, locale);
        const more =
          subfolder.url !== undefined && subfolder.level === 'subcategory' && subfolder.total > subfolder.latest.length
            ? { href: subfolder.url, text: t('ui.folder.more', { count: subfolder.total }) }
            : undefined;

        return [
          subfolderKey(subfolder),
          {
            title: t(subfolder.label),
            href: subfolder.url,
            ...(root && description !== undefined ? { description: t(description) } : {}),
            ...(root && subfolder.image !== undefined ? { image: subfolder.image } : {}),
            posts: posts.flatMap((post) => cards[post.url] ?? []),
            ...(more === undefined ? {} : { more }),
          },
        ];
      }),
    ),
  );
}

/** Static blog listing adapter shared by folder and author JSON routes. */
export const blogListing = defineBlogListing(findBlogPostByUrl, cardDataOf, metadataFields.blog);
export const { postsOf } = blogListing;

/** Paginated folder descriptors per locale so the locale switcher follows `/page/N`. */
export const folderLocalesOf = (folder: BlogFolder): ListingLocales =>
  listingLocalesOf(findBlogFolderByUrl(folder.first) ?? folder, findBlogFolderByUrl);
