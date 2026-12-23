/**
 * Each mounted page's date, indexing and declared canonical. An entry is dated by its modification date, else its
 * publication date, and indexed unless its robots say otherwise. A folder or term page is dated by its newest indexed
 * entry, compared as a moment (`parseContentDate`) and not as text, which would put `2026-01-15 01:00+09:00` after
 * `2026-01-15`. `noindex` pages stay mounted but leave the sitemap. An explicit frontmatter exclusion also removes the
 * entry from feeds and local search. An indexed entry whose frontmatter names its original carries that address as
 * written, so that the sitemap lists originals only; under `noindex` it is not announced, and not carried.
 */
import {
  entryIndexing,
  parseContentDate,
  type Entry,
  type FigatellultimateConfig,
  type FolderPage,
} from '@figatellultimate/core';

import type { TermData } from './files/terms.js';

/** A mounted page's date, indexing and declared canonical. */
export interface PageSeo {
  /** Its modification date, else its publication date; a folder or term page's newest indexed entry's. */
  readonly modified?: string;
  /** `false` when the collection, taxonomy or entry robots forbid indexing: still mounted, never listed in sitemaps. */
  readonly indexed: boolean;
  /** `true` when the entry's own frontmatter robots forbid indexing (also excluded from local search). */
  readonly entryNoindex?: boolean;
  /** The address of its original an indexed entry declares, as written: an absolute URL or a path of the site. */
  readonly canonical?: string;
}

const text = (value: unknown): string | undefined => (typeof value === 'string' && value !== '' ? value : undefined);

/** A date's moment, for comparing: dates written with different zones or precisions compare as what they are. */
const momentOf = (date: string): number => parseContentDate(date)?.getTime() ?? Number.NEGATIVE_INFINITY;

/**
 * The newest of some dates.
 *
 * @param dates - ISO dates, `undefined` where there is none.
 * @returns The newest, `undefined` when there is none.
 */
export const newest = (dates: readonly (string | undefined)[]): string | undefined =>
  dates.reduce<string | undefined>(
    (latest, date) =>
      date === undefined || (latest !== undefined && momentOf(latest) >= momentOf(date)) ? latest : date,
    undefined,
  );

/**
 * Every mounted page's date and indexing, by URL: entries from their declared fields; folder and
 * term pages from the indexed entries they list. Pure; an entry without anything to say is absent (indexed, undated).
 *
 * @param config - The config: metadata fields.
 * @param entries - The kept entries.
 * @param folders - The folder pages.
 * @param terms - The term pages' data.
 * @param url - An entry's URL.
 * @param fallbackModified - Optional fallback modification dates keyed by `${collection}\u0000${sourcePath}`.
 * @returns By URL, the pages with a date, not indexed or with a declared canonical.
 */
export function pageSeo(
  config: FigatellultimateConfig,
  entries: readonly Entry[],
  folders: readonly FolderPage[],
  terms: readonly TermData[],
  url: (entry: Entry) => string,
  fallbackModified?: ReadonlyMap<string, string>,
): ReadonlyMap<string, PageSeo> {
  const byUrl = new Map<string, PageSeo>();
  const folderModified = new Map<string, string>();

  const folderKey = (collection: string, locale: string, values: readonly string[]): string =>
    [collection, locale, ...values].join('\u0000');

  const recordFolderDate = (key: string, modified: string): void => {
    const previous = folderModified.get(key);

    if (previous === undefined || momentOf(modified) > momentOf(previous)) folderModified.set(key, modified);
  };

  for (const entry of entries) {
    const collection = config.collections[entry.descriptor.collection];

    if (entry.descriptor.reserved || collection?.mounted === false) continue;

    const fields = collection?.metadata ?? {};
    const read = (field: string | undefined): unknown => (field === undefined ? undefined : entry.data[field]);
    const entryKey = `${entry.descriptor.collection}\u0000${entry.descriptor.sourcePath}`;

    const modified =
      text(read(fields.modifiedTime)) ?? fallbackModified?.get(entryKey) ?? text(read(fields.publishedTime));

    const { entryNoindex, indexed } = entryIndexing(
      read(fields.robots),
      read(fields.noindex),
      collection?.indexed === false ? 'noindex' : undefined,
    );

    const canonical = indexed ? text(read(fields.canonical)) : undefined;

    const seo: PageSeo = {
      ...(modified === undefined ? {} : { modified }),
      indexed,
      ...(entryNoindex ? { entryNoindex: true } : {}),
      ...(canonical === undefined ? {} : { canonical }),
    };

    byUrl.set(url(entry), seo);

    if (seo.indexed && modified !== undefined) {
      const values: string[] = [];

      recordFolderDate(folderKey(entry.descriptor.collection, entry.descriptor.locale, values), modified);

      for (const part of collection?.grammar ?? []) {
        if (part.kind !== 'segment') continue;

        values.push(entry.descriptor.segments[part.name] ?? '');
        recordFolderDate(folderKey(entry.descriptor.collection, entry.descriptor.locale, values), modified);
      }
    }
  }

  const pages = new Map<string, PageSeo>();

  for (const [key, seo] of byUrl)
    if (seo.modified !== undefined || !seo.indexed || seo.canonical !== undefined) pages.set(key, seo);

  for (const folder of folders) {
    const collection = config.collections[folder.collection];
    const values: string[] = [];

    for (const part of collection?.grammar ?? []) {
      if (part.kind !== 'segment') continue;

      if (!Object.hasOwn(folder.segments, part.name)) break;

      values.push(folder.segments[part.name] ?? '');
    }

    if (values.length !== Object.keys(folder.segments).length) continue;

    const modified = folderModified.get(folderKey(folder.collection, folder.locale, values));
    const indexed = collection?.indexed !== false;

    if (modified !== undefined || !indexed)
      pages.set(folder.url, { ...(modified === undefined ? {} : { modified }), indexed });
  }

  for (const term of terms) {
    const modified = newest(
      term.entries.map((entry) => byUrl.get(entry.url)).flatMap((seo) => (seo?.indexed === true ? [seo.modified] : [])),
    );

    const indexed = config.taxonomies?.[term.taxonomy]?.pages?.indexed !== false;

    if (modified === undefined && indexed) continue;

    // Its further pages list the same entries: the same date and indexing.
    for (const page of [term.url, ...term.slices.map((slice) => slice.url)])
      pages.set(page, { ...(modified === undefined ? {} : { modified }), indexed });
  }

  return pages;
}
