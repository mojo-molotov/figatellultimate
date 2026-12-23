/**
 * What the generated modules say of each list of terms (`pages.root`): its translations, its date, its texts and its
 * options, from the core's `termListsOf` and the dates of the terms' pages.
 */
import { termListOptionsOf, type FigatellultimateConfig, type TermList } from '@figatellultimate/core';

import type { TermListData } from './files/terms.js';
import { newest, type PageSeo } from './seo.js';

/**
 * The lists of terms with what their page needs: translations, date, texts and options.
 *
 * @param config - The config: each taxonomy's `pages`.
 * @param lists - The lists (core's `termListsOf`).
 * @param seo - Each mounted page's date (`pageSeo`).
 * @returns One per list, in the same order.
 */
export function termListData(
  config: FigatellultimateConfig,
  lists: readonly TermList[],
  seo: ReadonlyMap<string, PageSeo>,
): readonly TermListData[] {
  return lists.flatMap(({ taxonomy, locale, url, terms }): TermListData[] => {
    const pages = config.taxonomies?.[taxonomy]?.pages;
    const options = termListOptionsOf(pages);

    if (options === undefined) return [];

    const field = pages?.metadata?.title;
    const modified = newest(terms.map((term) => seo.get(term.url)?.modified));
    const { title, description, counts, indexed, llms } = options;

    return [
      {
        kind: 'terms',
        collection: taxonomy,
        url,
        locale,
        alternates: Object.fromEntries(
          lists.filter((list) => list.taxonomy === taxonomy).map((list) => [list.locale, list.url]),
        ),
        searchable: false,
        llms,
        key: '',
        ...(modified === undefined ? {} : { modified }),
        indexed,
        ...(title === undefined ? {} : { title }),
        ...(description === undefined ? {} : { description }),
        counts,
        terms: terms.map(({ term, url: page, entries }) => ({
          term,
          url: page,
          entries,
          ...(field === undefined ? {} : { name: ['taxonomies', taxonomy, term, field].join('.') }),
        })),
      },
    ];
  });
}
