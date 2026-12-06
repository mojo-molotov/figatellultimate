/**
 * Blog conventions over generated collections: card projections, taxonomy facets, chronological archives and paged
 * listings. Field names are driven by `MetadataFields` (generated `metadataFields.<collection>`), never hardcoded;
 * applications supply only their translated labels.
 */
import { CARD_CHUNK, indexStrategyOf, ranksOf, termsOf } from '@figatellultimate/facets';

import { archiveOf, type ArchiveYear } from './archive.js';
import type { CardData, PagedFolder, PagedListing } from './blog-card.js';
import type { PostItem } from './blog-facets.js';
import { parseDate, text } from './shared.js';
import type { MetadataFields } from './types.js';

export type { CardData, PagedFolder, PagedListing, SectionData } from './blog-card.js';
export { SORTS, listingFacets, postsEngine, type Facet, type PostItem } from './blog-facets.js';

/** Minimal post shape accepted by blog listing projections, driven by configured `MetadataFields`. */
export interface BlogListingPost {
  readonly url: string;
  readonly data: Readonly<Record<string, unknown>>;
  readonly terms: { readonly authors: readonly string[]; readonly tags: readonly string[] };
}

/** Compact wire representation of a large blog listing. */
export interface SplitBlogIndex {
  readonly strategy: 'split';
  readonly base: string;
  readonly chunk: number;
  readonly terms: { readonly tags: readonly string[]; readonly authors: readonly string[] };
  readonly items: readonly (readonly [string, readonly number[], readonly number[], number, number])[];
}

/** A localized taxonomy author. */
export interface BlogAuthor<K extends string = string> {
  readonly key: K;
  readonly name: string;
  readonly avatar?: string | undefined;
  readonly bio?: string | undefined;
  readonly url?: string | undefined;
}

/** Reads a frontmatter string field by configured name (falling back to a conventional default). */
function readField(
  data: Readonly<Record<string, unknown>>,
  configured: string | undefined,
  fallback: string,
): string | undefined {
  const name = configured ?? fallback;

  return Object.hasOwn(data, name) ? text(data[name]) : undefined;
}

/**
 * Projects an author's pill for a card or post footer, suppressing the self-link and bio preview on their own page.
 *
 * @param author - The localized author reference.
 * @param current - Optional author key of the current author page.
 * @returns The serializable author pill for `EntryCard` / `EntryCardAuthor`.
 *
 * @example
 * authorPillOf(author, 'igor');
 */
export function authorPillOf(author: BlogAuthor, current?: string): CardData['authors'][number] {
  const { key, name, avatar, bio, url } = author;

  return {
    key,
    name,
    ...(avatar === undefined ? {} : { avatar }),
    ...(key === current
      ? {}
      : {
          ...(bio === undefined ? {} : { bio }),
          ...(url === undefined ? {} : { href: url }),
        }),
  };
}

/**
 * Builds serializable card previews keyed by canonical URL, reading frontmatter fields via `fields` (generated
 * `metadataFields.blog`, with conventional defaults `title`, `description`, `image`, `date`).
 *
 * @param posts - The posts to project.
 * @param options - Locale, translated UI labels, authors, tag/reading formatters, optional `fields` and `series`.
 * @returns A map from post URL to `CardData`.
 *
 * @example
 * blogCardsOf(posts, { locale: 'fr', fields: metadataFields.blog, labels, authors, tag, reading });
 */
export function blogCardsOf<
  K extends string,
  P extends BlogListingPost & {
    readonly reading?: { readonly minutes: number } | undefined;
    readonly terms: { readonly tags: readonly K[] };
  },
>(
  posts: readonly P[],
  options: {
    readonly locale: string;
    readonly fields?: MetadataFields | undefined;
    readonly labels: CardData['labels'];
    readonly authors: readonly BlogAuthor[];
    readonly currentAuthor?: string | undefined;
    readonly tag: (key: K) => string;
    readonly reading?: ((minutes: number) => string) | undefined;
    readonly series?: ((post: P) => CardData['series']) | undefined;
  },
): Record<string, CardData> {
  const { fields } = options;
  const authors = new Map(options.authors.map((author) => [author.key, author]));

  return Object.fromEntries(
    posts.map((post): [string, CardData] => {
      const tags: readonly K[] = post.terms.tags;
      const title = readField(post.data, fields?.title, 'title') ?? post.url;
      const description = readField(post.data, fields?.description, 'description');
      const image = readField(post.data, fields?.image, 'image');
      const date = readField(post.data, fields?.publishedTime, 'date');
      const reading =
        options.reading === undefined || post.reading === undefined ? undefined : options.reading(post.reading.minutes);
      const series = options.series?.(post);

      return [
        post.url,
        {
          href: post.url,
          title,
          ...(description === undefined ? {} : { description }),
          ...(image === undefined ? {} : { image }),
          ...(date === undefined ? {} : { date }),
          ...(reading === undefined ? {} : { reading }),
          locale: options.locale,
          labels: options.labels,
          tags: tags.map((key) => ({ key, label: options.tag(key) })),
          authors: post.terms.authors.flatMap((key) => {
            const author = authors.get(key);

            return author === undefined ? [] : [authorPillOf(author, options.currentAuthor)];
          }),
          ...(series === undefined ? {} : { series }),
        },
      ];
    }),
  );
}

/**
 * Groups a locale's public posts by publication year, loading only entries of that locale.
 *
 * @param index - The generated collection index (`blogIndex`).
 * @param locale - Target locale.
 * @param fields - Optional `MetadataFields` (defaults to `title` and `date`).
 * @returns Years newest first, each holding its dated posts newest first.
 *
 * @example
 * await blogArchiveOf(blogIndex, 'fr', metadataFields.blog);
 */
export async function blogArchiveOf(
  index: readonly {
    readonly locale: string;
    readonly reserved: boolean;
    readonly url: string;
    readonly load: () => Promise<{ readonly data: Readonly<Record<string, unknown>> }>;
  }[],
  locale: string,
  fields?: MetadataFields,
): Promise<readonly ArchiveYear<{ readonly url: string; readonly title: string; readonly date: string }>[]> {
  const loaded = await Promise.all(
    index
      .filter((item) => item.locale === locale && !item.reserved)
      .map(async (item) => ({ url: item.url, data: (await item.load()).data })),
  );
  const dated = loaded.flatMap(({ url, data }) => {
    const date = readField(data, fields?.publishedTime, 'date');

    if (date === undefined) return [];

    return [{ url, title: readField(data, fields?.title, 'title') ?? url, date }];
  });

  return archiveOf(dated, (entry) => entry.date);
}

/**
 * What the listing's engine knows of each post: its ranks by date and by title among these posts (`ranksOf`), the
 * titles compared in the locale.
 *
 * @param posts - A listing's posts, or a page's: ranks only order the posts given together.
 * @param locale - Their locale, whose collation orders the titles.
 * @param fields - Optional `MetadataFields` (defaults to `title` and `date`).
 * @returns Each post's item, in the posts' order.
 *
 * @example
 * itemsOf(posts, 'fr', metadataFields.blog);
 */
export function itemsOf(posts: readonly BlogListingPost[], locale: string, fields?: MetadataFields): PostItem[] {
  // By the moment each date is, never its text: `2019-08-14 21:00` and `2019-08-14T23:00+02:00` are the same.
  const time = (post: BlogListingPost): number => {
    const raw = readField(post.data, fields?.publishedTime, 'date');

    return raw === undefined ? 0 : (parseDate(raw)?.getTime() ?? 0);
  };
  const titleOf = (post: BlogListingPost): string => readField(post.data, fields?.title, 'title') ?? post.url;
  const byDate = ranksOf(posts, (a, b) => time(a) - time(b));
  const byTitle = ranksOf(posts, (a, b) => titleOf(a).localeCompare(titleOf(b), locale));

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
 * Encodes a large listing's items into a compact split index (relative slugs, term dictionaries and integer ranks);
 * cards travel in separate chunks beside it.
 *
 * @param items - The listing's items in default order.
 * @returns The compact split index JSON payload.
 *
 * @example
 * splitBlogIndex(itemsOf(posts, 'fr'));
 */
export function splitBlogIndex(items: readonly PostItem[]): SplitBlogIndex {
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
  };
}

/**
 * A split listing's count of card chunks: `0` for a whole index (which carries its cards inline).
 *
 * @param count - The listing's count of posts.
 * @returns Its count of chunks.
 *
 * @example
 * chunkCountOf(500); // 17
 */
export const chunkCountOf = (count: number): number =>
  indexStrategyOf(count) === 'split' ? Math.ceil(count / CARD_CHUNK) : 0;

/**
 * A subfolder's unique key among its parent folder's children: its segment values joined with `/`.
 *
 * @param subfolder - A generated folder or subfolder descriptor.
 * @returns The key string.
 *
 * @example
 * subfolderKey(subfolder); // 'maquis/corsicamon'
 */
export const subfolderKey = (subfolder: { readonly segments: Readonly<Record<string, string>> }): string =>
  Object.values(subfolder.segments).join('/');

/**
 * Builds the `PagedListing` props from a generated folder or term page descriptor.
 *
 * @param page - A generated folder or term page carrying `index`.
 * @param segment - The configured page URL segment (`pageSegment` of `#figatellultimate/urls`).
 * @returns Frozen `PagedListing` props.
 * @throws {Error} When the descriptor has no `index` configured.
 *
 * @example
 * pagedListingOf(folder, pageSegment);
 */
export function pagedListingOf(
  page: {
    readonly page: number;
    readonly pages: number;
    readonly perPage?: number | undefined;
    readonly first: string;
    readonly url: string;
    readonly index?: string | undefined;
    readonly entries: readonly unknown[];
  },
  segment: string,
): PagedListing {
  if (page.index === undefined)
    throw new Error(`${page.url} has no listing index: declare \`index\` in its folderPages or its taxonomy's pages.`);

  return Object.freeze({
    page: page.page,
    pages: page.pages,
    total: page.entries.length,
    perPage: page.perPage ?? page.entries.length,
    first: page.first,
    segment,
    index: page.index,
  });
}

/**
 * Builds the `PagedFolder` props from a generated folder descriptor holding subfolders.
 *
 * @param folder - A generated folder descriptor.
 * @param segment - The configured page URL segment (`pageSegment` of `#figatellultimate/urls`).
 * @returns Frozen `PagedFolder` props.
 *
 * @example
 * pagedFolderOf(folder, pageSegment);
 */
export function pagedFolderOf(
  folder: {
    readonly page: number;
    readonly pages: number;
    readonly perPage?: number | undefined;
    readonly first: string;
    readonly batches?: string | undefined;
    readonly subfolders: readonly unknown[];
  },
  segment: string,
): PagedFolder {
  return Object.freeze({
    page: folder.page,
    pages: folder.pages,
    total: folder.subfolders.length,
    perPage: folder.perPage ?? folder.subfolders.length,
    first: folder.first,
    segment,
    ...(folder.batches === undefined ? {} : { batches: folder.batches }),
  });
}

/** A generated collection index item, directly or inside a taxonomy term page. */
export type BlogReference = { readonly url: string } | { readonly item: { readonly url: string } };

/** A static listing's data operations. Each chunk and page loads just its requested slice. */
export interface BlogListing<L extends string, P extends BlogListingPost> {
  readonly postsOf: (entries: readonly BlogReference[]) => Promise<P[]>;
  readonly index: (
    entries: readonly BlogReference[],
    locale: L,
    author?: string,
  ) => Promise<
    | SplitBlogIndex
    | { readonly strategy: 'whole'; readonly items: PostItem[]; readonly cards: Record<string, CardData> }
  >;
  readonly chunk: (
    entries: readonly BlogReference[],
    locale: L,
    chunk: number,
    author?: string,
  ) => Promise<{ readonly cards: Record<string, CardData> }>;
  readonly batch: (
    entries: readonly BlogReference[],
    locale: L,
    author?: string,
  ) => Promise<{ readonly keys: string[]; readonly cards: Record<string, CardData> }>;
}

/**
 * Connects a generated post lookup and localized card projection to the standard static blog listing protocol.
 *
 * @param find - The collection's generated URL lookup (`findBlogPostByUrl`).
 * @param cards - Projects one slice of posts to localized cards keyed by URL.
 * @param fields - Optional `MetadataFields` (generated `metadataFields.blog`) used for date and title ranking.
 * @returns The operations used by folder and author listing routes.
 *
 * @example
 * const blogListing = defineBlogListing(findBlogPostByUrl, cardDataOf, metadataFields.blog);
 */
export function defineBlogListing<L extends string, P extends BlogListingPost>(
  find: (url: string) => Promise<P | undefined>,
  cards: (posts: readonly P[], locale: L, author?: string) => Promise<Record<string, CardData>>,
  fields?: MetadataFields,
): BlogListing<L, P> {
  const postsOf = async (entries: readonly BlogReference[]): Promise<P[]> => {
    const found = await Promise.all(
      entries.map(async (entry): Promise<readonly P[]> => {
        const post = await find('item' in entry ? entry.item.url : entry.url);

        return post === undefined ? [] : [post];
      }),
    );

    return found.flat();
  };

  return {
    postsOf,
    async index(entries, locale, author) {
      const posts = await postsOf(entries);
      const items = itemsOf(posts, locale, fields);

      return indexStrategyOf(posts.length) === 'split'
        ? splitBlogIndex(items)
        : { strategy: 'whole', items, cards: await cards(posts, locale, author) };
    },
    async chunk(entries, locale, chunk, author) {
      const posts = await postsOf(entries.slice(chunk * CARD_CHUNK, (chunk + 1) * CARD_CHUNK));

      return { cards: await cards(posts, locale, author) };
    },
    async batch(entries, locale, author) {
      const posts = await postsOf(entries);

      return { keys: posts.map((post) => post.url), cards: await cards(posts, locale, author) };
    },
  };
}
