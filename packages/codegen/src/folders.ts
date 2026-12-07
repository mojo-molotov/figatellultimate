/**
 * Folder pages' data, pure: each folder's subfolders (entry count, latest entries by date, image, message keys),
 * direct entries and translations, once per folder; its further pages (`…/page/N`, by its level's page size) listed
 * with their own URLs and translations, the app slicing the folder's items for each.
 *
 * Key design decisions:
 *     - A listing's facets (`facets`): the reference fields at least one of its entries carries a term of, read over
 *       the whole listing at build time, since a page holds its own slice only: an app offers no filter whose list
 *       would be empty, and none at all when no entry has a term. A folder of folders lists no entry, so no facet.
 *     - Newest first by the moment each date is (`parseContentDate`), never its text.
 *
 * Invariants (`folders.test.ts`): a listing's facets those its entries carry, in the references' order, none
 * without a term.
 */
import { parseContentDate, type Collection, type Entry, type FolderPage } from '@figatellultimate/core';

import { compareText } from './model.js';

/** A subfolder of a folder page: entries by URL, resolved from the light index at runtime. */
interface SubfolderData {
  readonly segments: Readonly<Record<string, string>>;
  /** The subfolder's segment name: whether its page lists folders or entries is the app's to tell. */
  readonly level: string;
  readonly label: string;
  /** The message key of each field its level declares (`messages`), e.g. its `description`. */
  readonly messages: Readonly<Record<string, string>>;
  readonly url?: string;
  /** Declared for its path, else its newest entry's image. */
  readonly image?: string;
  readonly total: number;
  /** Newest first by the collection's date field, at most `preview`. */
  readonly latest: readonly string[];
}

/** The data of one folder page, entries by URL. */
export interface FolderData {
  readonly url: string;
  readonly locale: string;
  readonly segments: Readonly<Record<string, string>>;
  readonly level: string | null;
  readonly label: string | null;
  /** The message key of each field its level declares; the collection's own page, its `messages.$root`. */
  readonly messages: Readonly<Record<string, string>>;
  /** Its SEO (`folderPages.metadata`): the message key of its description. */
  readonly metadata: { readonly description?: string };
  /** Declared for its path, else its newest entry's image. */
  readonly image?: string;
  readonly alternates: Readonly<Record<string, string>>;
  readonly subfolders: readonly SubfolderData[];
  readonly entries: readonly string[];
  /** The reference fields its entries carry a term of, in the references' order: the facets its listing offers. */
  readonly facets: readonly string[];
  /** How many pages the folder has (1 without a page size). */
  readonly pages: number;
  /** Its level's page size, when it has one. */
  readonly perPage?: number;
  /** Its listing's index URL (`folderPages.index`), shared by its every page; none otherwise. */
  readonly index?: string;
  /** The URL its batches live under (`folderPages.index`), shared by its every page; none when its level has no page size. */
  readonly batches?: string;
  /** Its pages after the first: each one's URL, number and translations (a locale may have fewer pages). */
  readonly slices: readonly {
    readonly url: string;
    readonly page: number;
    readonly alternates: Readonly<Record<string, string>>;
  }[];
}

/** The content message key of a folder's field: `content.<collection>.<…values>.$.<field>`. */
const keyOf = (collection: string, values: readonly string[], field: string): string =>
  ['content', collection, ...values, '$', field].join('.');

/** The content message key of a folder's title. */
const labelOf = (collection: string, values: readonly string[]): string => keyOf(collection, values, 'title');

/**
 * Every folder page's data of one collection: its subfolders (the next named segment), each with its
 * entry count, its latest entries by date and its own page when its level has one; its direct entries when no named
 * segment lies below it; its translations. Pure and deterministic.
 *
 * @param name - The collection's name.
 * @param collection - Its declaration (folder pages, messages, date and image fields).
 * @param entries - Its kept entries.
 * @param folders - Its folder pages (core's `folderPagesOf`).
 * @param url - An entry's URL.
 * @returns One record per folder page, in the folders' order.
 */
export function folderData(
  name: string,
  collection: Collection,
  entries: readonly Entry[],
  folders: readonly FolderPage[],
  url: (entry: Entry) => string,
): readonly FolderData[] {
  const declared = collection.folderPages;

  if (declared === null) return [];

  const images = declared.images;
  // Each declared field of a level, as the folder's message keys.
  const fields: Readonly<Record<string, readonly string[] | undefined>> = collection.messages;
  // The collection's own page reads `messages.$root`, its keys under the collection's `$`.
  const messagesOf = (level: string | null, values: readonly string[]): Record<string, string> => {
    const key = level ?? '$root';
    const declaredFields = Object.hasOwn(fields, key) ? (fields[key] ?? []) : [];

    return Object.fromEntries(declaredFields.map((field) => [field, keyOf(name, values, field)]));
  };
  const all = folders.filter((folder) => folder.collection === name);
  // A folder's data once, at its first page; its further pages are slices of it.
  const mine = all.filter((folder) => folder.page === 1);
  const named = collection.grammar.flatMap((part) => (part.kind === 'segment' ? [part.name] : []));
  const dateField = collection.metadata.publishedTime;
  const moments = new Map<Entry, number>(
    entries.map((entry) => {
      const value = dateField === undefined ? undefined : entry.data[dateField];
      const date = typeof value === 'string' ? parseContentDate(value) : undefined;

      return [entry, date?.getTime() ?? Number.NEGATIVE_INFINITY];
    }),
  );
  // Newest first; without a date field (or equal dates), the content's order (by key).
  const newestFirst = (a: Entry, b: Entry): number => {
    const ma = moments.get(a) ?? Number.NEGATIVE_INFINITY;
    const mb = moments.get(b) ?? Number.NEGATIVE_INFINITY;

    return (ma === mb ? 0 : mb > ma ? 1 : -1) || compareText(a.descriptor.key, b.descriptor.key);
  };
  // The facets a listing offers: the reference fields its entries carry a term of.
  const facetsOf = (listed: readonly Entry[]): string[] =>
    Object.keys(collection.references).filter((field) => listed.some((entry) => (entry.terms[field] ?? []).length > 0));
  const byRoute = new Map(mine.map((folder) => [`${folder.locale}\u0000${folder.route}`, folder]));
  // A folder's image: declared for its path, else its newest entry's (the collection's image field).
  const imageField = collection.metadata.image;
  const imageOf = (path: readonly string[], folderEntries: readonly Entry[]): { image?: string } => {
    const at = path.join('/');
    // Its own key only: a folder named `constructor` would find `Object.prototype`'s, a function, otherwise.
    const chosen = path.length === 0 || !Object.hasOwn(images, at) ? undefined : images[at];

    if (chosen !== undefined) return { image: chosen };

    for (const entry of [...folderEntries].sort(newestFirst)) {
      const value = imageField === undefined ? undefined : entry.data[imageField];

      if (typeof value === 'string' && value !== '') return { image: value };
    }

    return {};
  };

  const byPrefix = new Map<string, Entry[]>();
  const addToPrefix = (key: string, entry: Entry): void => {
    const bucket = byPrefix.get(key);

    if (bucket === undefined) byPrefix.set(key, [entry]);
    else bucket.push(entry);
  };

  for (const entry of entries) {
    if (entry.descriptor.reserved) continue;

    let prefix = entry.descriptor.locale;

    addToPrefix(prefix, entry);

    for (const segment of named) {
      prefix = `${prefix}\u0000${entry.descriptor.segments[segment] ?? ''}`;
      addToPrefix(prefix, entry);
    }
  }

  const mineAlternates = new Map<string, Record<string, string>>();

  for (const folder of mine) {
    const group = mineAlternates.get(folder.route) ?? {};

    group[folder.locale] = folder.url;
    mineAlternates.set(folder.route, group);
  }

  const allAlternates = new Map<string, Record<string, string>>();
  const slicesByFirst = new Map<string, FolderPage[]>();

  for (const folder of all) {
    const group = allAlternates.get(folder.route) ?? {};

    group[folder.locale] = folder.url;
    allAlternates.set(folder.route, group);

    if (folder.page > 1) {
      const bucket = slicesByFirst.get(folder.first);

      if (bucket === undefined) slicesByFirst.set(folder.first, [folder]);
      else bucket.push(folder);
    }
  }

  return mine.map((folder): FolderData => {
    const values: string[] = [];

    for (const segment of named) {
      if (!Object.hasOwn(folder.segments, segment)) break;

      values.push(folder.segments[segment] ?? '');
    }

    const contiguous = values.length === Object.keys(folder.segments).length;
    const inside = contiguous ? (byPrefix.get([folder.locale, ...values].join('\u0000')) ?? []) : [];
    const next = named[values.length];
    const groups = new Map<string, Entry[]>();

    if (next !== undefined) {
      for (const entry of inside) {
        const value = entry.descriptor.segments[next] ?? '';
        const bucket = groups.get(value);

        if (bucket === undefined) groups.set(value, [entry]);
        else bucket.push(entry);
      }
    }

    const subfolders = [...groups.keys()].sort(compareText).flatMap((value): SubfolderData[] => {
      const group = [...(groups.get(value) ?? [])].sort(newestFirst);
      const route = `${folder.route === '/' ? '' : folder.route}/${value}`;
      const page = byRoute.get(`${folder.locale}\u0000${route}`);

      // Groups only exist below a named segment.
      if (next === undefined) return [];

      return [
        {
          segments: { ...folder.segments, [next]: value },
          level: next,
          label: labelOf(name, [...values, value]),
          messages: messagesOf(next, [...values, value]),
          ...(page === undefined ? {} : { url: page.url }),
          ...imageOf([...values, value], group),
          total: group.length,
          latest: group.slice(0, declared.preview).map(url),
        },
      ];
    });
    const alternates = { ...(mineAlternates.get(folder.route) ?? {}) };
    const levelKey = folder.level ?? 'root';
    const perPage = Object.hasOwn(declared.perPage, levelKey) ? declared.perPage[levelKey] : undefined;
    const slices = (slicesByFirst.get(folder.url) ?? []).map((slice) => ({
      url: slice.url,
      page: slice.page,
      alternates: { ...(allAlternates.get(slice.route) ?? {}) },
    }));

    return {
      url: folder.url,
      locale: folder.locale,
      segments: folder.segments,
      level: folder.level,
      label: folder.level === null ? null : labelOf(name, values),
      messages: messagesOf(folder.level, values),
      metadata:
        declared.metadata.description === undefined
          ? {}
          : { description: keyOf(name, values, declared.metadata.description) },
      ...imageOf(values, inside),
      alternates,
      subfolders,
      entries: next === undefined ? [...inside].sort(newestFirst).map(url) : [],
      facets: next === undefined ? facetsOf(inside) : [],
      pages: folder.pages,
      ...(perPage === undefined ? {} : { perPage }),
      ...(folder.index === undefined ? {} : { index: folder.index }),
      ...(folder.batches === undefined ? {} : { batches: folder.batches }),
      slices,
    };
  });
}
