/**
 * The blog's posts as data, without a component: the items a listing's engine filters and sorts, the cards' data, and
 * a listing's index URL. Shared by the folder pages (their slice, rendered on the server) and the listings' JSON
 * index (`app/[locale]/listing/[[...folder]]/route.ts`, every post, rendered in the browser on a filter or a sort).
 */
import { getTranslations } from 'next-intl/server';

import { CARD_CHUNK, indexStrategyOf, ranksOf, termsOf } from '@figatellultimate/facets';
import { listingLocalesOf, parseDate, type ListingLocales } from '@figatellultimate/site';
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

import { authorPillOf, authorsOf } from '../lib/authors';
import type { CardData, SectionData } from './cards';
import type { PostItem } from './facets';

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
  const people = new Map((await authorsOf(taxonomies.authors.terms, locale)).map((author) => [author.key, author]));

  return Object.fromEntries(
    posts.map((post): [string, CardData] => {
      // Terms were checked against their taxonomies at build time: typed by them.
      const { tags, authors } = post.terms;

      return [
        post.url,
        {
          href: post.url,
          title: post.data.title,
          description: post.data.metadescription,
          image: post.data.featuredPictureUrl,
          date: post.data.date,
          reading: t('ui.article.reading', { minutes: post.reading.minutes }),
          locale,
          tags: tags.map((key) => ({ key, label: t(`taxonomies.tags.${key}.label`) })),
          authors: authors.flatMap((key) => {
            const author = people.get(key);

            return author === undefined ? [] : [authorPillOf(author, currentAuthor)];
          }),
          labels,
          ...seriesBadge(post),
        },
      ];
    }),
  );

  /** A card's series badge: the series' title, the post's place in it and its count, read from the series' page. */
  function seriesBadge(post: BlogPost): Pick<CardData, 'series'> {
    const page = seriesPageOf(post);
    const position = page === undefined ? -1 : page.entries.findIndex((entry) => entry.item.url === post.url);

    if (page === undefined || position === -1) return {};

    const title = t(`taxonomies.series.${page.term}.title`);

    return {
      series: {
        title,
        label: t('ui.series.badge', { title, position: position + 1, total: page.entries.length }),
        href: page.url,
      },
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

/** A subfolder's key among its folder's: its segments, unique there. */
export const subfolderKey = (subfolder: BlogSubfolder): string => Object.values(subfolder.segments).join('/');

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

/** The posts of index items, loaded. */
export const postsOf = async (items: readonly { readonly url: string }[]): Promise<BlogPost[]> =>
  (await Promise.all(items.map((item) => findBlogPostByUrl(item.url)))).filter((post) => post !== undefined);

/**
 * What the listing's engine knows of each post: its ranks by date and by title among these posts (`ranksOf`), the
 * titles compared in the locale.
 *
 * @param posts - A listing's posts, or a page's: ranks only order the posts given together.
 * @param locale - Their locale, whose collation orders the titles.
 * @returns Each post's item, in the posts' order.
 */
export function itemsOf(posts: readonly BlogPost[], locale: Locale): PostItem[] {
  // By the moment each date is, never its text: `2019-08-14 21:00` and `2019-08-14T23:00+02:00` are the same.
  const time = (post: BlogPost): number => parseDate(post.data.date)?.getTime() ?? 0;
  const byDate = ranksOf(posts, (a, b) => time(a) - time(b));
  const byTitle = ranksOf(posts, (a, b) => a.data.title.localeCompare(b.data.title, locale));

  return posts.map((post, index) => ({
    url: post.url,
    tags: post.terms.tags,
    authors: post.terms.authors,
    byDate: byDate[index] ?? 0,
    byTitle: byTitle[index] ?? 0,
  }));
}

/** The longest folder every URL lies in, with its trailing slash: what a split index's slugs are relative to. */
function baseOf(urls: readonly string[]): string {
  const [first = '', ...others] = urls;
  let base = first.slice(0, first.lastIndexOf('/') + 1);

  while (!others.every((url) => url.startsWith(base))) base = base.slice(0, base.lastIndexOf('/', base.length - 2) + 1);

  return base;
}

/**
 * A listing's index, by its volume (`indexStrategyOf`): whole, every item and card in one file; or split, every item
 * as numbers (its slug from a base, its terms' numbers in a dictionary, its ranks), the cards in chunks beside it
 * (`listingChunkOf`). Read back by `listing-index.ts`.
 *
 * @param posts - The listing's posts, in its default order.
 * @param locale - Their locale.
 * @param currentAuthor - On an author's listing, that author (a plain name on the cards).
 * @returns The index's JSON.
 */
export async function listingIndexOf(posts: readonly BlogPost[], locale: Locale, currentAuthor?: string) {
  const items = itemsOf(posts, locale);

  if (indexStrategyOf(posts.length) === 'whole')
    return { strategy: 'whole', items, cards: await cardDataOf(posts, locale, currentAuthor) } as const;

  const base = baseOf(items.map((item) => item.url));
  const tags = termsOf(items.map((item) => item.tags));
  const authors = termsOf(items.map((item) => item.authors));

  return {
    strategy: 'split',
    base,
    chunk: CARD_CHUNK,
    terms: { tags: tags.terms, authors: authors.terms },
    items: items.map((item, index) => [
      item.url.slice(base.length),
      tags.ids[index] ?? [],
      authors.ids[index] ?? [],
      item.byDate,
      item.byTitle,
    ]),
  } as const;
}

/**
 * A split listing's count of card chunks: none for a whole one, which holds its cards.
 *
 * @param count - The listing's count of posts.
 * @returns Its count of chunks.
 */
export const chunkCountOf = (count: number): number =>
  indexStrategyOf(count) === 'split' ? Math.ceil(count / CARD_CHUNK) : 0;

/**
 * A chunk of a split listing's cards, by default position (`chunkOf`), keyed by URL. Only the chunk's own posts are
 * loaded: a listing of n posts has n / CARD_CHUNK chunks, and loading every post for each one made its build
 * quadratic.
 *
 * @param entries - The listing's light index items, in its default order.
 * @param locale - Their locale.
 * @param chunk - The chunk's number.
 * @param currentAuthor - On an author's listing, that author.
 * @returns The chunk's JSON.
 */
export async function listingChunkOf(
  entries: readonly { readonly url: string }[],
  locale: Locale,
  chunk: number,
  currentAuthor?: string,
): Promise<{ readonly cards: Record<string, CardData> }> {
  const posts = await postsOf(entries.slice(chunk * CARD_CHUNK, (chunk + 1) * CARD_CHUNK));

  return { cards: await cardDataOf(posts, locale, currentAuthor) };
}

/**
 * A paginated listing's index URL, from the generated data (`folderPages.index`, `pages.index` in the config).
 *
 * @param page - A folder or term page.
 * @returns Its index's URL.
 * @throws {Error} When it has none: the config does not declare its listing's index.
 */
export function indexOf(page: { readonly url: string; readonly index?: string }): string {
  if (page.index === undefined)
    throw new Error(`${page.url} has no listing index: declare \`index\` in its folderPages or its taxonomy's pages.`);

  return page.index;
}

/**
 * A paginated folder in each locale (`listingLocalesOf`): a subcategory's listing, or a folder of folders, whose pages
 * the browser shows from their batches.
 *
 * @param folder - A page of the folder.
 * @returns Each locale's first page and count of pages.
 */
export const folderLocalesOf = (folder: BlogFolder): ListingLocales =>
  listingLocalesOf(findBlogFolderByUrl(folder.first) ?? folder, findBlogFolderByUrl);
