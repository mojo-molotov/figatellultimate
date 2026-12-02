/** The blog's faceted collection: its items, facets, sorts and page size, shared by the server and the client. */
import { defineFacetedCollection, type Engine } from '@figatellultimate/facets';

/**
 * What the subcategory page knows of a post: its key (URL), what it filters on, and its ranks in its listing by date
 * and by title (`ranksOf`, at build time): the browser sorts by numbers, in the build's order exactly, and no date
 * nor title travels in a large listing's index.
 */
export interface PostItem {
  readonly url: string;
  readonly tags: readonly string[];
  readonly authors: readonly string[];
  readonly byDate: number;
  readonly byTitle: number;
}

/** Posts per page on a listing that is not a folder page (an author's): the folders' own is `perPage`. */
export const PER_PAGE = 2;

/** The sorts' names, in the order the select lists them (the first is the default). */
export const SORTS = ['date-desc', 'date-asc', 'title-asc', 'title-desc'] as const;

/**
 * A listing's collection: two facets, four sorts by the items' ranks, the folder's `perPage` (`PER_PAGE` otherwise).
 * Shared by the server (the prerendered default view) and the client (the interactive one); nothing here is
 * blog-specific in figatellultimate.
 */
export function postsEngine(items: readonly PostItem[], perPage = PER_PAGE): Engine<PostItem> {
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
    // Facet indexes built from the listing's own items: never the whole blog's, sent to every listing.
  });
}

/** The facets the blog's listings filter on, in their order (a series is a box of its own, never a filter). */
const FACETS = ['tags', 'authors'] as const;

/** A listing's facet. */
export type Facet = (typeof FACETS)[number];

/**
 * The facets a listing offers: of those the blog filters on, the ones its posts carry a term of.
 *
 * @param carried - The listing's `facets`, as the build read them over its every post.
 * @returns The blog's facets among them, in the blog's order; none when no post has a term.
 */
export const listingFacets = (carried: readonly string[]): Facet[] => FACETS.filter((facet) => carried.includes(facet));
