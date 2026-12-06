/**
 * The blog's posts as data, without a component: the items a listing's engine filters and sorts, the cards' data, and
 * a listing's index URL. Shared by the folder pages (their slice, rendered on the server) and the listings' JSON
 * index (`app/[locale]/listing/[[...folder]]/route.ts`, every post, rendered in the browser on a filter or a sort).
 */
import { getTranslations } from 'next-intl/server';

import { defineBlogListing, blogCardsOf, subfolderKey } from '@figatellultimate/site/blog';
import { listingLocalesOf, type ListingLocales } from '@figatellultimate/site';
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

export { subfolderKey };

import { authorsOf } from '../lib/authors';
import type { CardData, SectionData } from './cards';

/**
 * The cards of some posts as data, keyed by URL: their terms translated, rendered by `PostCard` on the server (a
 * page's slice) or in the browser (a filtered view, from the listing's index). On an author's page, that author is a
 * plain name on the cards: neither a link to the page itself nor a preview of the bio the page already shows.
 */
export async function cardDataOf(
  posts: readonly BlogPost[],
  locale: Locale,
  currentAuthor?: string,
): Promise<Record<string, CardData>> {
  const t = await getTranslations({ locale });
  const labels = { tags: t('ui.card.tags'), authors: t('ui.card.authors'), more: t('ui.card.more') };

  // Every author once, named in the locale: each card picks its own.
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

  /** A card's series badge: the series' title, the post's place in it and its count, read from the series' page. */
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

/**
 * The series' page in the post's locale, where its series has one: its parts in reading order.
 *
 * @param post - The post's terms and locale.
 * @returns The series' page, or `undefined` when the post belongs to no series.
 */
export function seriesPageOf(post: Pick<BlogPost, 'terms' | 'locale'>): SeriesTermPage | undefined {
  const key = post.terms.series[0];
  const url = key === undefined ? undefined : seriesTermUrl(key, post.locale);

  return url === undefined ? undefined : findSeriesTermByUrl(url);
}

/**
 * Some subfolders' sections as data, keyed by `subfolderKey`, their texts translated: a folder page's slice, rendered
 * on the server, or a batch's, rendered in the browser (`folder-sections.tsx`). At the root, a category's card; below,
 * a subcategory's latest posts and its "see more".
 */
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
        // Only towards a list of posts: a category's page lists subcategories, its heading already links it.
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

/** Static blog listings share the generated post lookup and the localized card projection. */
export const blogListing = defineBlogListing(findBlogPostByUrl, cardDataOf, metadataFields.blog);
export const { postsOf } = blogListing;

/**
 * A paginated folder in each locale (`listingLocalesOf`): a subcategory's listing, or a folder of folders, whose pages
 * the browser shows from their batches.
 *
 * @param folder - A page of the folder.
 * @returns Each locale's first page and count of pages.
 */
export const folderLocalesOf = (folder: BlogFolder): ListingLocales =>
  listingLocalesOf(findBlogFolderByUrl(folder.first) ?? folder, findBlogFolderByUrl);
