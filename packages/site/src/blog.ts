/**
 * Blog conventions over generated collections: card projections, taxonomy facets, chronological archives and paged
 * listings. Field names are driven by `MetadataFields` (generated `metadataFields.<collection>`), never hardcoded;
 * applications supply only their translated labels.
 */
import { createError } from '@figatellultimate/core';
import { CARD_CHUNK, indexStrategyOf, ranksOf, termsOf } from '@figatellultimate/facets';

import { archiveOf, type ArchiveYear } from './archive.js';
import type { CardData, PagedFolder, PagedListing, SectionData } from './blog-card.js';
import type { BlogTermFields, PostItem } from './blog-facets.js';
import {
  feedSize,
  jsonFeedOfSelection,
  rssOfSelection,
  selectFeedEntries,
  type FeedInput,
  type JsonFeed,
} from './feed.js';
import { seriesOf, type SeriesNavigation } from './index.js';
import { parseDate, text } from './shared.js';
import type { MetadataFields, Site } from './types.js';

export type { CardData, PagedFolder, PagedListing, SectionData } from './blog-card.js';
export {
  POSTS_SELECTION,
  SORTS,
  listingFacets,
  postsEngine,
  type BlogTermFields,
  type Facet,
  type PostItem,
} from './blog-facets.js';

/** Minimal post shape accepted by blog listing projections, driven by configured `MetadataFields`. */
export interface BlogListingPost {
  readonly url: string;
  readonly data: Readonly<Record<string, unknown>>;
  readonly terms: Readonly<Record<string, readonly string[] | undefined>>;
}

function readTerms(terms: Readonly<Record<string, readonly string[] | undefined>>, field: string): readonly string[] {
  const value = Object.hasOwn(terms, field) ? terms[field] : undefined;

  return value ?? [];
}

/**
 * Editorial fields shared by every rendering and protocol view of a blog post.
 *
 * @param post - The post and its frontmatter.
 * @param fields - The collection's configured metadata fields.
 * @returns Its title, publication date and optional modification date, with conventional names as fallbacks.
 *
 * @example
 * blogEditorialOf(post, { title: 'headline', publishedTime: 'publishedAt' });
 */
export function blogEditorialOf(
  post: Pick<BlogListingPost, 'url' | 'data'>,
  fields: MetadataFields,
): { readonly title: string; readonly date: string; readonly updated: string | undefined } {
  return {
    title: readField(post.data, fields.title, 'title') ?? post.url,
    date: readField(post.data, fields.publishedTime, 'date') ?? '',
    updated: readField(post.data, fields.modifiedTime, 'updated'),
  };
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
  P extends BlogListingPost & {
    readonly reading?: { readonly minutes: number } | undefined;
  },
>(
  posts: readonly P[],
  options: {
    readonly locale: string;
    readonly fields?: MetadataFields | undefined;
    readonly termFields?: BlogTermFields | undefined;
    readonly labels: CardData['labels'];
    readonly authors: readonly BlogAuthor[];
    readonly currentAuthor?: string | undefined;
    readonly tag: (key: string) => string;
    readonly reading?: ((minutes: number) => string) | undefined;
    readonly series?: ((post: P) => CardData['series']) | undefined;
  },
): Record<string, CardData> {
  const { fields, termFields } = options;
  const tagsField = termFields?.tags ?? 'tags';
  const authorsField = termFields?.authors ?? 'authors';
  const authors = new Map(options.authors.map((author) => [author.key, author]));

  return Object.fromEntries(
    posts.map((post): [string, CardData] => {
      const tags = readTerms(post.terms, tagsField);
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
          authors: readTerms(post.terms, authorsField).flatMap((key) => {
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
 * @param termFields - Optional frontmatter field names when `tags`, `authors` or `series` was renamed via `field`.
 * @returns Each post's item, in the posts' order.
 *
 * @example
 * itemsOf(posts, 'fr', metadataFields.blog);
 */
export function itemsOf(
  posts: readonly BlogListingPost[],
  locale: string,
  fields?: MetadataFields,
  termFields?: BlogTermFields,
): PostItem[] {
  const tagsField = termFields?.tags ?? 'tags';
  const authorsField = termFields?.authors ?? 'authors';

  // By the moment each date is, never its text: `2019-08-14 21:00` and `2019-08-14T23:00+02:00` are the same.
  const times = new Map<BlogListingPost, number>(
    posts.map((post) => {
      const raw = readField(post.data, fields?.publishedTime, 'date');

      return [
        post,
        raw === undefined ? Number.NEGATIVE_INFINITY : (parseDate(raw)?.getTime() ?? Number.NEGATIVE_INFINITY),
      ];
    }),
  );

  const titles = new Map<BlogListingPost, string>(
    posts.map((post) => [post, readField(post.data, fields?.title, 'title') ?? post.url]),
  );

  const collator = new Intl.Collator(locale);

  const byDate = ranksOf(posts, (a, b) => {
    const ta = times.get(a) ?? Number.NEGATIVE_INFINITY;
    const tb = times.get(b) ?? Number.NEGATIVE_INFINITY;

    return ta === tb ? 0 : ta < tb ? -1 : 1;
  });

  const byTitle = ranksOf(posts, (a, b) => collator.compare(titles.get(a) ?? a.url, titles.get(b) ?? b.url));

  return posts.map((post, index) => ({
    url: post.url,
    tags: readTerms(post.terms, tagsField),
    authors: readTerms(post.terms, authorsField),
    byDate: byDate[index] ?? 0,
    byTitle: byTitle[index] ?? 0,
  }));
}

/** The longest folder every URL lies in, with its trailing slash: what a split index's slugs are relative to. */
function baseOf(urls: readonly string[]): string {
  const [first = '', ...others] = urls;
  let base = first.slice(0, first.lastIndexOf('/') + 1);

  while (base.length > 0 && !others.every((url) => url.startsWith(base)))
    base = base.length < 2 ? '' : base.slice(0, base.lastIndexOf('/', base.length - 2) + 1);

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
 * chunkCountOf(500); // 21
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
 * The paginated listings of entries that lack their listing index (`index` of `folderPages`, or of a taxonomy's
 * `pages`), whose filters and sorts would have nothing to read across their pages. They are found all at once where a
 * kit is made, rather than as each page renders. A listing that is not paginated holds every entry and needs no index.
 *
 * @param listings - Folder or term pages: each one's `subfolders` (none for a listing of entries), page size and
 *   `index`.
 * @returns The URLs of the paginated listings without an index, in the order given; none when each has its own.
 *
 * @example
 * paginatedListingsWithoutIndex(blogFolders); // ['/blog/news'] when it is paginated with no `index`
 */
export function paginatedListingsWithoutIndex(
  listings: readonly {
    readonly url: string;
    readonly subfolders?: readonly unknown[] | undefined;
    readonly perPage?: number | undefined;
    readonly index?: string | undefined;
  }[],
): string[] {
  return listings.flatMap((listing) =>
    (listing.subfolders?.length ?? 0) === 0 && listing.perPage !== undefined && listing.index === undefined
      ? [listing.url]
      : [],
  );
}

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
    throw createError(
      'missing-listing-index',
      `${page.url} has no listing index: declare \`index\` in its folderPages or its taxonomy's pages.`,
    );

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
export type BlogReference =
  { readonly url: string } | { readonly collection?: string | undefined; readonly item: { readonly url: string } };

/** Keeps only references belonging to `collection` (or untagged references without a `collection` discriminator). */
function filterBlogReferences(entries: readonly BlogReference[], collection?: string): readonly BlogReference[] {
  if (collection === undefined) return entries;

  return entries.filter(
    (entry) => !('collection' in entry) || entry.collection === undefined || entry.collection === collection,
  );
}

/** A static listing's data operations. Each chunk and page loads its requested slice only. */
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
 * @param termFields - Optional frontmatter field names when `tags`, `authors` or `series` was renamed via `field`.
 * @param collection - Optional collection name restricting cross-collection term references to that collection.
 * @returns The operations used by folder and author listing routes.
 *
 * @example
 * const blogListing = defineBlogListing(findBlogPostByUrl, cardDataOf, metadataFields.blog);
 */
export function defineBlogListing<L extends string, P extends BlogListingPost>(
  find: (url: string) => Promise<P | undefined>,
  cards: (posts: readonly P[], locale: L, author?: string) => Promise<Record<string, CardData>>,
  fields?: MetadataFields,
  termFields?: BlogTermFields,
  collection?: string,
): BlogListing<L, P> {
  const postsOf = async (entries: readonly BlogReference[]): Promise<P[]> => {
    const scoped = filterBlogReferences(entries, collection);

    const found = await Promise.all(
      scoped.map(async (entry): Promise<readonly P[]> => {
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
      const items = itemsOf(posts, locale, fields, termFields);

      return indexStrategyOf(posts.length) === 'split'
        ? splitBlogIndex(items)
        : { strategy: 'whole', items, cards: await cards(posts, locale, author) };
    },
    async chunk(entries, locale, chunk, author) {
      const scoped = filterBlogReferences(entries, collection);
      const posts = await postsOf(scoped.slice(chunk * CARD_CHUNK, (chunk + 1) * CARD_CHUNK));

      return { cards: await cards(posts, locale, author) };
    },
    async batch(entries, locale, author) {
      const posts = await postsOf(entries);

      return { keys: posts.map((post) => post.url), cards: await cards(posts, locale, author) };
    },
  };
}

/** Minimal generated blog index entry accepted by `blogRssOf`. */
export interface BlogFeedIndexItem<L extends string = string> {
  readonly url: string;
  readonly locale: L;
  readonly alternates: Readonly<Partial<Record<string, string>>>;
  readonly reserved?: boolean | undefined;
  /** Its publication instant in milliseconds, `null` when undated (generated): a feed then loads its newest entries only. */
  readonly published?: number | null | undefined;
  readonly segments: Readonly<Record<string, string>>;
  readonly terms: Readonly<Record<string, readonly string[] | undefined>>;
  readonly load: () => Promise<{ readonly data: Readonly<Record<string, unknown>> }>;
}

/** Options of `blogRssOf`. */
export interface BlogRssOptions<L extends string, FLabel extends string = string> {
  /** Locale whose feed is built. */
  readonly locale: L;
  /** Generated collection index (e.g. `blogIndex`). */
  readonly index: readonly BlogFeedIndexItem<L>[];
  /** Collection metadata fields (e.g. `metadataFields.blog`). */
  readonly fields: MetadataFields;
  /** Optional frontmatter field names when `tags`, `authors` or `series` was renamed via `field`. */
  readonly termFields?: BlogTermFields | undefined;
  readonly site: Site;
  /** Feed channel title, description, page URL and self feed URL. */
  readonly channel: {
    readonly title: string;
    readonly description: string;
    readonly url: string;
    readonly feed?: string | undefined;
  };
  /** Optional folder URL lookup to resolve folder labels as RSS categories. */
  readonly findFolder?: ((url: string) => { readonly label: FLabel | null } | undefined) | undefined;
  /** Builds a folder URL from locale and `[base, ...prefix]`; required when `findFolder` is provided. */
  readonly urlOf?: ((locale: L, segments: readonly string[]) => string) | undefined;
  /** Collection URL base prefix for folder lookups; default `'blog'`. */
  readonly base?: string | undefined;
  /** Translates a folder's message label key when `findFolder` is provided. */
  readonly label?: ((key: FLabel) => string) | undefined;
  /** Translates a tag key to its RSS category name. */
  readonly tag?: ((key: string) => string) | undefined;
  /** Translates a series key to its RSS category name. */
  readonly series?: ((key: string) => string) | undefined;
  /** Translates an entry's author keys to display names. */
  readonly authors?: ((keys: readonly string[]) => readonly string[] | Promise<readonly string[]>) | undefined;
  /** Optional taxonomy term filter (e.g. `{ field: 'authors', value: 'ada' }` or `{ field: 'tags', value: 'ts' }`). */
  readonly term?: { readonly field: string; readonly value: string } | undefined;
  /** Optional predicate applied before loading entries (e.g. to scope a feed to one category or collection). */
  readonly filter?: ((item: BlogFeedIndexItem<L>) => boolean) | undefined;
  /** Maximum number of newest entries included; default 20. */
  readonly limit?: number | undefined;
}

/** Entries in a feed's order by the dates the index carries; `undefined` when one does not say (an index not generated). */
function newestFirst<L extends string>(
  items: readonly BlogFeedIndexItem<L>[],
): readonly BlogFeedIndexItem<L>[] | undefined {
  if (items.some(({ published }) => published === undefined)) return undefined;

  const time = ({ published }: BlogFeedIndexItem<L>): number => published ?? -Infinity;

  return [...items].sort((a, b) =>
    time(a) === time(b) ? (a.url < b.url ? -1 : a.url > b.url ? 1 : 0) : time(b) - time(a),
  );
}

async function prepareBlogFeed<L extends string, FLabel extends string = string>(
  options: BlogRssOptions<L, FLabel>,
): Promise<{
  readonly input: FeedInput;
  readonly selected: ReturnType<typeof selectFeedEntries>;
}> {
  const {
    locale,
    index,
    fields,
    termFields,
    site,
    channel,
    findFolder,
    urlOf,
    base = 'blog',
    label,
    tag,
    series,
    authors,
    term,
    filter,
    limit,
  } = options;

  const tagsField = termFields?.tags ?? 'tags';
  const authorsField = termFields?.authors ?? 'authors';
  const seriesField = termFields?.series ?? 'series';

  const items = index.filter(
    (item) =>
      item.locale === locale &&
      item.reserved !== true &&
      (term === undefined || readTerms(item.terms, term.field).includes(term.value)) &&
      (filter === undefined || filter(item)),
  );

  const loadAll = (some: readonly BlogFeedIndexItem<L>[]) =>
    Promise.all(
      some.map(async (item) => ({
        url: item.url,
        locale: item.locale,
        alternates: item.alternates,
        data: (await item.load()).data,
        item,
      })),
    );

  const ranked = newestFirst(items);
  let selected: ReturnType<typeof selectFeedEntries<Awaited<ReturnType<typeof loadAll>>[number]>>;

  if (ranked === undefined) selected = selectFeedEntries(await loadAll(items), fields, limit);
  else {
    const size = feedSize(limit);
    const loaded: Awaited<ReturnType<typeof loadAll>> = [];

    selected = [];

    // An entry its robots exclude leaves its place to the next one, known once loaded.
    for (let from = 0; from < ranked.length && selected.length < size; from += size) {
      loaded.push(...(await loadAll(ranked.slice(from, from + size))));
      selected = selectFeedEntries(loaded, fields, limit);
    }
  }

  const folderLabelsOf = (item: BlogFeedIndexItem<L>): readonly string[] => {
    if (findFolder === undefined || urlOf === undefined || label === undefined) return [];

    const values = Object.values(item.segments);
    const out: string[] = [];

    for (let depth = 1; depth <= values.length; depth += 1) {
      const folder = findFolder(urlOf(locale, [...(base === '' ? [] : [base]), ...values.slice(0, depth)]));

      if (folder !== undefined && folder.label !== null) out.push(label(folder.label));
    }

    return out;
  };

  const categoriesByUrl = new Map<string, readonly string[]>(
    selected.map(({ entry: { item } }) => [
      item.url,
      [
        ...(tag === undefined ? [] : readTerms(item.terms, tagsField).map(tag)),
        ...folderLabelsOf(item),
        ...(series === undefined ? [] : readTerms(item.terms, seriesField).map(series)),
      ],
    ]),
  );

  const authorsByUrl =
    authors === undefined
      ? undefined
      : new Map<string, readonly string[]>(
          await Promise.all(
            selected.map(async ({ entry: { item } }): Promise<readonly [string, readonly string[]]> => [
              item.url,
              await authors(readTerms(item.terms, authorsField)),
            ]),
          ),
        );

  const input: FeedInput = {
    channel: { ...channel, locale },
    entries: selected.map(({ entry }) => entry),
    fields,
    site,
    ...(authorsByUrl === undefined ? {} : { authors: (entry) => authorsByUrl.get(entry.url) ?? [] }),
    ...(tag !== undefined || findFolder !== undefined || series !== undefined
      ? { categories: (entry) => categoriesByUrl.get(entry.url) ?? [] }
      : {}),
  };

  return { input, selected };
}

/**
 * Builds a locale's RSS 2.0 XML feed directly from a generated blog index, translating tags, folder hierarchy, series
 * and authors without manual entry remapping.
 *
 * @param options - Locale, generated index, metadata fields, site, channel info and localized formatters.
 * @returns The serialized RSS 2.0 XML string.
 *
 * @example
 * const xml = await blogRssOf({ locale, index: blogIndex, fields: metadataFields.blog, site, channel, tag, authors });
 */
export async function blogRssOf<L extends string, FLabel extends string = string>(
  options: BlogRssOptions<L, FLabel>,
): Promise<string> {
  const { input, selected } = await prepareBlogFeed(options);

  return rssOfSelection(input, selected);
}

/**
 * Builds a locale's JSON Feed 1.1 document directly from a generated blog index, reusing the same selection,
 * localized categories/authors and French typography preservation as `blogRssOf`.
 *
 * @param options - Locale, generated index, metadata fields, site, channel info and localized formatters.
 * @returns A frozen JSON Feed 1.1 object ready for JSON serialization.
 *
 * @example
 * const feed = await blogJsonFeedOf({ locale, index: blogIndex, fields: metadataFields.blog, site, channel });
 */
export async function blogJsonFeedOf<L extends string, FLabel extends string = string>(
  options: BlogRssOptions<L, FLabel>,
): Promise<JsonFeed> {
  const { input, selected } = await prepareBlogFeed(options);

  return jsonFeedOfSelection(input, selected);
}

/** A post's resolved series: its key, localized title and description, series page URL, and ordered navigation. */
export interface BlogPostSeries<S extends string = string> {
  readonly key: S;
  readonly title: string;
  readonly description: string;
  /** The series' own page, listing its parts in reading order. */
  readonly url: string;
  readonly navigation: SeriesNavigation;
}

/** Options of `blogSeriesOf`. */
export interface BlogSeriesOptions<L extends string, S extends string> {
  /** The canonical URL of the post currently being read. */
  readonly postUrl: string;
  /** The ordered series term page for this post's locale, or `undefined` when the post has no series. */
  readonly page:
    | {
        readonly locale: L;
        readonly term: S;
        readonly url: string;
        readonly entries: readonly BlogReference[];
      }
    | undefined;
  /** Loads the ordered series entries into posts carrying `url` and frontmatter `data`. */
  readonly loadPosts: (
    entries: readonly BlogReference[],
  ) => Promise<readonly { readonly url: string; readonly data: Readonly<Record<string, unknown>> }[]>;
  /** Collection metadata fields (`metadataFields.blog`) used to read each part's title. */
  readonly fields?: MetadataFields | undefined;
  /** Frontmatter field holding the optional numeric part order; default `'seriesOrder'`. */
  readonly orderField?: string | undefined;
  /** Resolves the localized series title and description for `(locale, term)`. */
  readonly describe: (
    locale: L,
    term: S,
  ) =>
    | { readonly title: string; readonly description: string }
    | Promise<{ readonly title: string; readonly description: string }>;
}

/**
 * Resolves a blog post's series navigation, title, description and page URL from its ordered taxonomy term page,
 * reading each part's title via `fields` and optional numeric order via `orderField` (default `'seriesOrder'`).
 *
 * @param options - Post URL, series term page, entry loader, optional `fields`/`orderField`, and localized metadata callback.
 * @returns Frozen `BlogPostSeries`, or `undefined` when the post does not belong to the series page.
 *
 * @example
 * const series = await blogSeriesOf({
 *   postUrl: post.url,
 *   page: seriesPageOf(post),
 *   loadPosts: postsOf,
 *   fields: metadataFields.blog,
 *   describe: (locale, term) => ({ title: term, description: '' }),
 * });
 */
export async function blogSeriesOf<L extends string, S extends string>(
  options: BlogSeriesOptions<L, S>,
): Promise<BlogPostSeries<S> | undefined> {
  const { page, postUrl, loadPosts, fields, orderField = 'seriesOrder', describe } = options;

  if (page === undefined) return undefined;

  const [parts, info] = await Promise.all([loadPosts(page.entries), describe(page.locale, page.term)]);

  const navigation = seriesOf(
    parts.map((part) => {
      const title = readField(part.data, fields?.title, 'title') ?? part.url;
      const rawOrder = Object.hasOwn(part.data, orderField) ? part.data[orderField] : undefined;
      const order = typeof rawOrder === 'number' && Number.isFinite(rawOrder) ? rawOrder : undefined;

      return { url: part.url, title, ...(order === undefined ? {} : { order }) };
    }),
    postUrl,
  );

  if (navigation === undefined) return undefined;

  return Object.freeze({
    key: page.term,
    title: info.title,
    description: info.description,
    url: page.url,
    navigation,
  });
}

/**
 * Computes the series badge for a blog card (`CardData['series']`) from the post's URL and its ordered series term
 * page, returning `undefined` when the post does not belong to the page.
 *
 * @param options - Post URL, optional series term page, localized series title, and badge label formatter.
 * @returns The card series badge `{ title, label, href }`, or `undefined`.
 *
 * @example
 * blogSeriesBadgeOf({
 *   postUrl: post.url,
 *   page: seriesPageOf(post),
 *   title: (term) => t(`taxonomies.series.${term}.title`),
 *   label: (values) => t('ui.series.badge', values),
 * });
 */
export function blogSeriesBadgeOf<S extends string>(options: {
  readonly postUrl: string;
  readonly page:
    | {
        readonly term: S;
        readonly url: string;
        readonly entries: readonly BlogReference[];
      }
    | undefined;
  readonly collection?: string | undefined;
  readonly title: (term: S) => string;
  readonly label: (values: { readonly title: string; readonly position: number; readonly total: number }) => string;
}): CardData['series'] {
  const { postUrl, page, collection } = options;

  if (page === undefined) return undefined;

  const entries = filterBlogReferences(page.entries, collection);
  const position = entries.findIndex((entry) => ('item' in entry ? entry.item.url : entry.url) === postUrl);

  if (position === -1) return undefined;

  const title = options.title(page.term);

  return {
    title,
    label: options.label({ title, position: position + 1, total: entries.length }),
    href: page.url,
  };
}

/** Minimal generated subfolder shape accepted by `blogSectionsOf`. */
export interface BlogSectionSubfolder<LKey extends string = string, DKey extends string = string> {
  readonly level: string;
  readonly url?: string | undefined;
  readonly label: LKey;
  readonly segments: Readonly<Record<string, string>>;
  readonly messages: { readonly description?: DKey | undefined };
  readonly image?: string | undefined;
  readonly total: number;
  readonly latest: readonly BlogReference[];
}

/**
 * Projects generated blog subfolders into `SectionData` records keyed by `subfolderKey`, for blog root and category
 * folder pages.
 *
 * @param subfolders - Subfolders for the current page slice.
 * @param options - Root flag, post/card loaders, message translators, optional leaf level (`'subcategory'`) and "see more" label.
 * @returns Map from `subfolderKey` to serializable `SectionData`.
 *
 * @example
 * await blogSectionsOf(subfolders, {
 *   root: folder.level === null,
 *   loadPosts: postsOf,
 *   cardsOf: (posts) => cardDataOf(posts, locale),
 *   label: t,
 *   description: t,
 *   more: (count) => t('ui.folder.more', { count }),
 * });
 */
export async function blogSectionsOf<
  P extends { readonly url: string },
  LKey extends string = string,
  DKey extends string = string,
>(
  subfolders: readonly BlogSectionSubfolder<LKey, DKey>[],
  options: {
    readonly root: boolean;
    readonly loadPosts: (entries: readonly BlogReference[]) => Promise<readonly P[]>;
    readonly cardsOf: (posts: readonly P[]) => Promise<Readonly<Record<string, CardData>>>;
    readonly label: (key: LKey) => string;
    readonly description?: ((key: DKey) => string) | undefined;
    readonly moreLevel?: string | undefined;
    readonly more?: ((count: number) => string) | undefined;
  },
): Promise<Record<string, SectionData>> {
  const { root, loadPosts, cardsOf, label, description, moreLevel = 'subcategory', more } = options;

  return Object.fromEntries(
    await Promise.all(
      subfolders.map(async (subfolder): Promise<[string, SectionData]> => {
        const descriptionKey = subfolder.messages.description;
        const posts = root ? [] : await loadPosts(subfolder.latest);
        const cards = posts.length === 0 ? {} : await cardsOf(posts);

        const moreLink =
          more !== undefined &&
          subfolder.url !== undefined &&
          subfolder.level === moreLevel &&
          subfolder.total > subfolder.latest.length
            ? { href: subfolder.url, text: more(subfolder.total) }
            : undefined;

        return [
          subfolderKey(subfolder),
          {
            title: label(subfolder.label),
            ...(subfolder.url === undefined ? {} : { href: subfolder.url }),
            ...(root && description !== undefined && descriptionKey !== undefined
              ? { description: description(descriptionKey) }
              : {}),
            ...(root && subfolder.image !== undefined ? { image: subfolder.image } : {}),
            posts: posts.flatMap((post) => cards[post.url] ?? []),
            ...(moreLink === undefined ? {} : { more: moreLink }),
          },
        ];
      }),
    ),
  );
}
