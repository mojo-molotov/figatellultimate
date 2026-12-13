'use client';

/**
 * The React binding of the headless search: rendering stays the app's, or the search box's.
 *
 * Invariants, checked by `hook.test.ts`:
 *     - A late answer never replaces a newer one.
 *     - Results stay shown while a new search runs.
 */
import type { QueryOptions, Search, SearchPage, SearchResult } from '../index.js';
import { useCallback, useEffect, useRef, useState } from 'react';

/** What the binding is doing: idle without a term, then searching, done, or why not. */
export type SearchBindingStatus = 'idle' | 'too-short' | 'searching' | 'done' | 'unavailable';

/** What the hook gives a search UI. */
export interface SearchBinding<C extends string> {
  readonly status: SearchBindingStatus;
  /** True while a newer query runs over an already-settled `'done'` page (so UI counters need not flash "searching"). */
  readonly stale: boolean;
  /** The results loaded so far; kept while a newer query searches, so the list does not flicker. */
  readonly results: readonly SearchResult<C>[];
  readonly total: number;
  /** Loads the next batch ("see more"); `undefined` when every result is shown. */
  readonly more: (() => void) | undefined;
}

/** The latest answer, and the query it answers: a different current query means "searching". */
interface Answer<C extends string> {
  readonly search: Search<C>;
  readonly key: string;
  readonly page: SearchPage<C>;
}

/**
 * The React binding of a headless search.
 *
 * @param search - The search (`createSearch`).
 * @param term - What the reader typed.
 * @param options - The collections and the sort; a change of options alone searches at once.
 * @returns The status, the results loaded so far (kept while a newer query searches, so the list never flickers),
 *   the total and `more`. Superseded answers are ignored; the term is preloaded.
 *
 * @example
 * const { status, results, more } = useSearch(search, term, { sort: 'date-desc' });
 */
export function useSearch<C extends string>(
  search: Search<C>,
  term: string,
  options: QueryOptions<C> = {},
): SearchBinding<C> {
  const [answer, setAnswer] = useState<Answer<C> | undefined>(undefined);
  // The latest query: an answer to any older one is ignored (the client may also answer it with null).
  const latest = useRef(0);
  const loadingMore = useRef(false);
  const trimmed = term.trim();
  // A stable identity for each filter list: a new but equal array does not search again (state adjusted while rendering).
  const requested = options.collections ?? [];
  const [list, setList] = useState(requested);
  const collections = requested.join('\u0000');

  if (list.join('\u0000') !== collections) setList(requested);

  const requestedScopes = options.scopes ?? [];
  const [scopeList, setScopeList] = useState(requestedScopes);
  const scopes = requestedScopes.join('\u0000');

  if (scopeList.join('\u0000') !== scopes) setScopeList(requestedScopes);

  const sort = options.sort ?? 'relevance';
  const key = `${trimmed}\u0001${collections}\u0001${scopes}\u0001${sort}`;

  // The term, filters and sort of the previous query: when only the sort or filter changed, search at once.
  const previous = useRef<
    | { readonly trimmed: string; readonly collections: string; readonly scopes: string; readonly sort: string }
    | undefined
  >(undefined);

  useEffect(() => {
    let active = true;
    const current = ++latest.current;

    loadingMore.current = false;
    const prev = previous.current;

    const immediate =
      prev !== undefined &&
      prev.trimmed === trimmed &&
      (prev.collections !== collections || prev.scopes !== scopes || prev.sort !== sort);

    previous.current = { trimmed, collections, scopes, sort };

    if (trimmed === '') {
      if (prev !== undefined && prev.trimmed !== '') void search.query('', { immediate: true }).catch(() => undefined);

      return undefined;
    }

    const filterOptions = {
      collections: list,
      ...(scopeList.length === 0 ? {} : { scopes: scopeList }),
    };

    void search.preload(trimmed, filterOptions).catch(() => undefined);
    void search.query(trimmed, { ...filterOptions, sort, ...(immediate ? { immediate } : {}) }).then(
      (page) => {
        if (active && page !== null && current === latest.current) setAnswer({ search, key, page });
      },
      () => undefined,
    );

    return () => {
      active = false;
    };
  }, [search, trimmed, list, collections, scopeList, scopes, sort, key]);

  // Derived, never stored: idle without a term, searching until the current query is answered.
  const answered = answer !== undefined && answer.search === search && answer.key === key;
  const status: SearchBindingStatus = trimmed === '' ? 'idle' : answered ? answer.page.status : 'searching';
  const page = trimmed === '' || answer?.search !== search ? undefined : answer.page;
  const stale = status === 'searching' && page?.status === 'done';

  const loadMore = answered ? answer.page.more : undefined;

  const more = useCallback(() => {
    if (loadMore === undefined || loadingMore.current) return;

    loadingMore.current = true;
    const current = latest.current;

    void loadMore()
      .then(
        (next) => {
          if (current === latest.current) setAnswer({ search, key, page: next });
        },
        () => undefined,
      )
      .finally(() => {
        if (current === latest.current) loadingMore.current = false;
      });
  }, [loadMore, search, key]);

  return {
    status,
    stale,
    results: page?.results ?? [],
    total: page?.total ?? 0,
    more: status === 'done' && loadMore !== undefined ? more : undefined,
  };
}
