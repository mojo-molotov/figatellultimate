/**
 * A page's search markers, out of its indexed text: its collection as a Pagefind filter, its date as a meta, its sort
 * keys (its title without case or accents, its date), inserted before `</body>`. Internal to the package.
 *
 * Invariant (`markers.test.ts`): every value as written, escaped, whatever it holds (`$&`, `$$`: a replacement
 * string would read them as patterns).
 */
import {
  PAGEFIND_COLLECTION_FILTER,
  PAGEFIND_DATE_META,
  PAGEFIND_SCOPE_FILTER,
  PAGEFIND_SORT_KEYS,
} from '@figatellultimate/core';

/** A built page to index: its URL, locale and collection come from figatellultimate (one rule). */
export interface SearchPage {
  readonly url: string;
  readonly locale: string;
  readonly collection: string;
  /** Optional declared search filter scopes matching this page (`data-pagefind-filter="scope:<name>"`). */
  readonly scopes?: readonly string[] | undefined;
  /** The full built HTML, `<html>` included, or what reads it: called once, when the page's turn comes. */
  readonly html: string | (() => Promise<string>);
  /** What the search sorts it by: its title, its displayed publication date, and optionally a normalized sort key for that date. */
  readonly sort?:
    | {
        readonly title?: string | undefined;
        readonly date?: string | undefined;
        readonly dateOrder?: string | undefined;
      }
    | undefined;
}

/**
 * The sort keys every page gets, read by `@figatellultimate/search`: `title` lowercased without accents (Pagefind
 * compares raw strings), and the date twice, so that undated pages come last both newest and oldest first.
 */
export { PAGEFIND_SORT_KEYS as SORT_KEYS } from '@figatellultimate/core';
const UNDATED = { newest: '0000-00-00', oldest: '9999-12-31' } as const;

const titleKey = (title: string): string =>
  title
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('en')
    .trim();

const attribute = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The page with its collection as a Pagefind filter, its sort keys and its date, out of the indexed text.
 *
 * @param page - The page: its HTML, its collection, its title and date to sort by.
 * @returns Its HTML, the hidden markers before `</body>` (at the end without one).
 *
 * @example
 * withMarkers({ url: '/a', locale: 'fr', collection: 'blog', html, sort: { title: 'Écrire', date: '2026-01-01' } });
 */
export function withMarkers(page: SearchPage & { readonly html: string }): string {
  const date = page.sort?.date;
  const dateOrder = page.sort?.dateOrder ?? date;

  const keys: [string, string][] = [
    [PAGEFIND_SORT_KEYS.title, titleKey(page.sort?.title ?? page.url)],
    [PAGEFIND_SORT_KEYS.newest, dateOrder ?? UNDATED.newest],
    [PAGEFIND_SORT_KEYS.oldest, dateOrder ?? UNDATED.oldest],
  ];

  const marker = [
    `<span hidden data-pagefind-ignore data-pagefind-filter="${PAGEFIND_COLLECTION_FILTER}:${attribute(page.collection)}"></span>`,
    ...(page.scopes ?? []).map(
      (scope) =>
        `<span hidden data-pagefind-ignore data-pagefind-filter="${PAGEFIND_SCOPE_FILTER}:${attribute(scope)}"></span>`,
    ),
    // Its date, shown by the search's results.
    ...(date === undefined
      ? []
      : [`<span hidden data-pagefind-ignore data-pagefind-meta="${PAGEFIND_DATE_META}:${attribute(date)}"></span>`]),
    ...keys.map(
      ([key, value]) => `<span hidden data-pagefind-ignore data-pagefind-sort="${key}:${attribute(value)}"></span>`,
    ),
  ].join('');

  let closeIndex = -1;

  for (const match of page.html.matchAll(/<\/body>/gi)) closeIndex = match.index;

  return closeIndex === -1
    ? `${page.html}${marker}`
    : `${page.html.slice(0, closeIndex)}${marker}${page.html.slice(closeIndex)}`;
}
