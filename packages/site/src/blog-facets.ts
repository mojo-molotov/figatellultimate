/** The blog's faceted collection: its items, facets, sorts and page size, shared by the server and the client. */
import { defineFacetedCollection, type Engine } from '@figatellultimate/facets';

/**
 * What the listing knows of a post: its key (its URL), what it filters on, and its ranks in its listing by date and by
 * title, computed at build time by `ranksOf`. The browser sorts by these numbers, so it reproduces the build's order
 * exactly and no date or title travels in a large listing's index.
 */
export interface PostItem {
  readonly url: string;
  readonly tags: readonly string[];
  readonly authors: readonly string[];
  readonly byDate: number;
  readonly byTitle: number;
}

/** The sorts' names, in the order the select lists them (the first is the default). */
export const SORTS = ['date-desc', 'date-asc', 'title-asc', 'title-desc'] as const;

/**
 * A listing's faceted engine: two facets (`tags`, `authors`), four sorts by the items' precomputed ranks, and the
 * listing's page size. Shared by the server (prerendered default view) and the client (interactive filtering/sorting).
 *
 * @param items - The listing's post items in their natural order.
 * @param perPage - Items per page.
 * @returns The faceted collection engine.
 *
 * @example
 * const engine = postsEngine(items, 6);
 */
export function postsEngine(items: readonly PostItem[], perPage: number): Engine<PostItem> {
  const byDate = (a: PostItem, b: PostItem): number => a.byDate - b.byDate;
  const byTitle = (a: PostItem, b: PostItem): number => a.byTitle - b.byTitle;

  return defineFacetedCollection<PostItem>({
    items,
    key: (post) => post.url,
    facets: { tags: { values: (post) => post.tags }, authors: { values: (post) => post.authors } },
    sorts: {
      'date-desc': (a, b) => byDate(b, a),
      'date-asc': byDate,
      'title-asc': byTitle,
      'title-desc': (a, b) => byTitle(b, a),
    },
    perPage,
  });
}

/** The facets the blog's listings filter on, in their order (a series is a box of its own, never a filter). */
const FACETS = ['tags', 'authors'] as const;

/**
 * The parameters by which an address selects posts, a listing's page aside: its facets and its sort. For the page that
 * shows them and for the script that prepares it before the first paint (`filteredListingScript`).
 *
 * @example
 * filteredListingScript(undefined, POSTS_SELECTION);
 */
export const POSTS_SELECTION: readonly (Facet | 'sort')[] = [...FACETS, 'sort'];

/** A listing's facet. */
export type Facet = (typeof FACETS)[number];

/** Frontmatter field names referencing the blog's taxonomies when renamed from their defaults. */
export interface BlogTermFields {
  readonly tags?: string | undefined;
  readonly authors?: string | undefined;
  readonly series?: string | undefined;
}

/**
 * The facets a listing offers: of those the blog filters on, the ones its posts carry a term of.
 *
 * @param carried - The listing's `facets`, as the build read them over its every post.
 * @param fields - Optional frontmatter field names when `tags` or `authors` was renamed via `field`.
 * @returns The blog's facets among them, in the blog's order; none when no post has a term.
 *
 * @example
 * listingFacets(folder.facets); // ['tags', 'authors']
 */
export const listingFacets = (carried: readonly string[], fields?: BlogTermFields): Facet[] => {
  const fieldOf: Record<Facet, string> = {
    tags: fields?.tags ?? 'tags',
    authors: fields?.authors ?? 'authors',
  };

  return FACETS.filter((facet) => carried.includes(fieldOf[facet]));
};
