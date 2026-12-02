/**
 * The blog's faceted collection: its items, facets, sorts and page size, shared by the server and the client; and the
 * facets a listing offers (`facetsOf`): those its posts carry a term of, read on the server from the whole listing,
 * since a paginated page holds its own posts only. A facet without a term is left out (its list would be empty);
 * none left, no options at all, the sort alone beside the heading. Checked on every listing by `scripts/verify.ts`.
 */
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

/** A listing's facets. */
export type Facet = 'tags' | 'authors';

/**
 * The facets a listing offers: of those it may, the ones at least one of its posts carries a term of.
 *
 * @param entries - Every post of the listing, each with its terms (not the page's only).
 * @param offered - The facets the listing may offer, in their order; default both.
 * @returns The offered facets its posts carry, in the same order; none when no post has a term.
 */
export function facetsOf(
  entries: readonly { readonly terms: Readonly<Record<Facet, readonly string[]>> }[],
  offered: readonly Facet[] = ['tags', 'authors'],
): Facet[] {
  return offered.filter((facet) => entries.some((entry) => entry.terms[facet].length > 0));
}
