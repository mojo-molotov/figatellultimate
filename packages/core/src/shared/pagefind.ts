/** Names shared by the Pagefind index producer and its browser client. */
export const PAGEFIND_COLLECTION_FILTER = 'collection';
/** Pagefind filter name for declared search scopes (`config.search.filters`). */
export const PAGEFIND_SCOPE_FILTER = 'scope';
/** Pagefind metadata holding a result's publication date. */
export const PAGEFIND_DATE_META = 'date';
/** Pagefind sort keys for titles and both chronological directions. */
export const PAGEFIND_SORT_KEYS = { title: 'title', newest: 'newest', oldest: 'oldest' } as const;
