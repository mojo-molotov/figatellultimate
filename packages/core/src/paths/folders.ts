/**
 * Folder pages: a collection's folders mounted like entries (a category, a subcategory), each in the locales where
 * it holds content. Their data is neutral; the app renders them.
 *
 * Key design decision: a folder holding more items than its level's page size (`folderPages.perPage`) is mounted
 * once per slice, its first page at its own URL, the next ones at `…/page/2`, `…/page/3`: each one prerendered with
 * its slice only, rather than every item in one page. Its items are its entries when no named segment lies below it,
 * else its subfolders. A page is one more folder page: mounted, in the sitemap, translated, checked for collisions.
 *
 * Key design decision: every folder its level paginates gets batches under the index's prefix
 * (`folderPages.index`), no option of its own: a listing's at its index, a folder of folders' at its own place there.
 * The one URL they can share, a listing's index with a batch two levels up (a category named `pages`, a subcategory
 * named by a page's number), is an error on the listing's entries (`listing-index-collision`).
 *
 * Invariants (`folders.test.ts`): only where an entry is kept; each URL once; an entry at a folder page's URL is a
 * collision, a slice's included; a folder's pages by its page size; batches for every paginated folder, an index for
 * a listing of entries; a listing's index at a batch's URL is a collision.
 */
import type { Collection } from '../declarations/collection.js';
import type { Locales } from '../declarations/locales.js';
import type { EntryDescriptor } from './descriptor.js';
import { createUrlBuilder, type UrlBuilder } from './url.js';

/** A folder with a page of its own, in one locale. */
export interface FolderPage {
  readonly collection: string;
  readonly locale: string;
  /** `null` for the collection's own page, else the segment whose folders this level is. */
  readonly level: string | null;
  /** The folder's segment values, in grammar order (empty for the root). */
  readonly segments: Readonly<Record<string, string>>;
  /** URL without locale prefix (`'/blog/patch-notes'`). */
  readonly route: string;
  readonly url: string;
  /** Its page among the folder's slices, from 1. */
  readonly page: number;
  /** How many pages the folder has: 1 without a page size, or when it holds no more than one page. */
  readonly pages: number;
  /** The URL of the folder's first page: its own. */
  readonly first: string;
  /**
   * The URL of its listing's index (`folderPages.index`), shared by every page of a paginated folder listing entries:
   * `/<index>/<its segments>` in its locale. None otherwise.
   */
  readonly index?: string;
  /**
   * The URL its batches live under (`folderPages.index`), shared by every page of a folder its level paginates: a
   * listing's index, `/<index>/<its segments>` in its locale (`/listing`, `/listing/news`); each batch at
   * `<batches>/pages/<its first page>`, which the browser loads to show those pages itself. None otherwise.
   */
  readonly batches?: string;
}

/** What `folderPagesOf` reads: the declarations, the URL strategy and the kept entries. */
export interface FolderPagesInput {
  readonly locales: Locales;
  readonly collections: Readonly<Record<string, Collection>>;
  /** The project's URL strategy. Default: `createUrlBuilder(locales)`. */
  readonly urls?: UrlBuilder | undefined;
  /** The entries that count: the kept ones of a build (reserved entries never do). */
  readonly entries: readonly EntryDescriptor[];
}

const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Every folder page of the content.
 *
 * @param input - The locales, the collections, the URL strategy, and the kept entries' descriptors.
 * @returns For each collection declaring `folderPages`, its root and the folders of its levels, in each locale where
 *   they hold a kept, unreserved entry (no fallback of content), each URL once, sorted by URL.
 *
 * @example
 * folderPagesOf({ locales, collections, urls, entries }); // [{ collection: 'blog', url: '/blog', level: null, … }, …]
 */
export function folderPagesOf(input: FolderPagesInput): readonly FolderPage[] {
  const urls = input.urls ?? createUrlBuilder(input.locales);
  const pages = new Map<string, FolderPage>();
  const entryCounts = new Map<string, number>();
  const subfolderValues = new Map<string, Set<string>>();
  const namedByCollection = new Map<string, readonly string[]>();

  for (const [name, collection] of Object.entries(input.collections)) {
    namedByCollection.set(
      name,
      collection.grammar.flatMap((part) => (part.kind === 'segment' ? [part.name] : [])),
    );
  }

  for (const entry of input.entries) {
    if (entry.reserved) continue;

    const collection = input.collections[entry.collection];
    const declared = collection?.folderPages;

    if (collection === undefined || declared === null || declared === undefined) continue;

    const named = namedByCollection.get(entry.collection) ?? [];
    const base = collection.base === '' ? [] : [collection.base];
    const add = (level: string | null, segments: Readonly<Record<string, string>>, values: readonly string[]): void => {
      const route = `/${[...base, ...values].join('/')}`;
      const url = urls.url({ locale: entry.locale, route });
      const key = `${entry.collection}\u0000${url}`;

      if (!pages.has(key))
        pages.set(
          key,
          Object.freeze({
            collection: entry.collection,
            locale: entry.locale,
            level,
            segments,
            route,
            url,
            page: 1,
            pages: 1,
            first: url,
          }),
        );

      const next = named[values.length];

      if (next === undefined) {
        entryCounts.set(key, (entryCounts.get(key) ?? 0) + 1);
      } else {
        let bucket = subfolderValues.get(key);

        if (bucket === undefined) {
          bucket = new Set<string>();
          subfolderValues.set(key, bucket);
        }

        bucket.add(entry.segments[next] ?? '');
      }
    };

    if (declared.root) add(null, Object.freeze({}), []);

    const segments: Record<string, string> = {};
    const values: string[] = [];

    for (const part of collection.grammar) {
      if (part.kind !== 'segment') continue;

      const value = entry.segments[part.name] ?? '';

      segments[part.name] = value;
      values.push(value);

      if (declared.levels.includes(part.name)) add(part.name, Object.freeze({ ...segments }), [...values]);
    }
  }

  const sliced = [...pages.entries()].flatMap(([key, folder]) => {
    const items = entryCounts.get(key) ?? subfolderValues.get(key)?.size ?? 0;

    return slicesOf(folder, items, namedByCollection.get(folder.collection) ?? [], input, urls);
  });

  return Object.freeze(sliced.sort((a, b) => compare(a.url, b.url)));
}

/**
 * A folder's pages: its first one, then one per further slice of its items (entries, or subfolders when a named
 * segment lies below it), by its level's page size.
 */
function slicesOf(
  folder: FolderPage,
  items: number,
  named: readonly string[],
  input: FolderPagesInput,
  urls: UrlBuilder,
): FolderPage[] {
  const collection = input.collections[folder.collection];
  const perPage = collection?.folderPages?.perPage;
  const levelKey = folder.level ?? 'root';
  const size = perPage !== undefined && Object.hasOwn(perPage, levelKey) ? perPage[levelKey] : undefined;

  if (collection === undefined || size === undefined) return [folder];

  const next = named[Object.keys(folder.segments).length];
  const pages = Math.max(1, Math.ceil(items / size));
  const prefix = collection.folderPages?.index;
  // Under the index's prefix, every page sharing them: a paginated folder's batches; a listing of entries' index too.
  const data =
    prefix === undefined
      ? undefined
      : urls.url({ locale: folder.locale, route: `/${[prefix, ...Object.values(folder.segments)].join('/')}` });
  const index = data === undefined ? {} : next === undefined ? { index: data, batches: data } : { batches: data };

  return Array.from({ length: pages }, (_, position): FolderPage => {
    const page = position + 1;

    if (page === 1) return Object.freeze({ ...folder, pages, ...index });

    const route = `${folder.route === '/' ? '' : folder.route}/${urls.options.page}/${String(page)}`;

    return Object.freeze({ ...folder, route, url: urls.url({ locale: folder.locale, route }), page, pages, ...index });
  });
}
