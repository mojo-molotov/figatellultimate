/**
 * A listing's index: every post's item (what the engine filters and sorts), a static JSON per listing
 * (`app/[locale]/listing/[[...folder]]/route.ts`), fetched by the browser on the first filter or sort, never sent with
 * the page; and the batches beside it, a listing's runs of posts or a folder page's runs of sections, loaded on idle.
 * Each checked by its schema before it is read, cached once per URL (`createIndexLoader`).
 *
 *     whole (up to SPLIT_INDEX_AT posts) ──> { items, cards }                        every card at hand
 *     split (beyond it)                  ──> { base, terms, items: [slug, tags, authors, byDate, byTitle] }
 *                                              + <index>/cards/<n>: CARD_CHUNK cards by default position
 *
 * Key design decisions:
 *     - The strategy is the build's, by the listing's volume (`listingIndexOf` in `posts-data.ts`), and read here from
 *       the file itself: the page never needs to know which it gets.
 *     - Both read into the same `ListingIndex`: a split one's items decoded back to `PostItem`, its cards empty and
 *       its `chunk` set, so that the listing loads the chunks its view needs (`useIndexChunks`).
 */
import { createIndexLoader } from '@figatellultimate/facets-react';
import * as v from 'valibot';

import { Card, Section, type CardData, type SectionData } from './card-data';
import type { PostItem } from './facets';

const Rank = v.pipe(v.number(), v.integer(), v.minValue(0));
const Whole = v.object({
  strategy: v.literal('whole'),
  items: v.array(
    v.object({ url: v.string(), tags: v.array(v.string()), authors: v.array(v.string()), byDate: Rank, byTitle: Rank }),
  ),
  cards: v.record(v.string(), Card),
});
const Split = v.object({
  strategy: v.literal('split'),
  base: v.string(),
  chunk: v.pipe(v.number(), v.integer(), v.minValue(1)),
  terms: v.object({ tags: v.array(v.string()), authors: v.array(v.string()) }),
  items: v.array(v.tuple([v.string(), v.array(Rank), v.array(Rank), Rank, Rank])),
});
const Index = v.variant('strategy', [Whole, Split]);

/**
 * A listing's index: its items in their natural order, and each one's card for a whole index; for a split one, no card
 * and the size of its chunks, its cards loaded by chunk (`loadListingChunk`).
 */
export interface ListingIndex {
  readonly items: readonly PostItem[];
  readonly cards: Readonly<Record<string, CardData>>;
  readonly chunk?: number | undefined;
}

/** A split index's items, their numbers read back to terms and URLs. */
function decode(index: v.InferOutput<typeof Split>): ListingIndex {
  const termOf = (terms: readonly string[]) => (id: number) => terms[id] ?? '';

  return {
    items: index.items.map(([slug, tags, authors, byDate, byTitle]) => ({
      url: `${index.base}${slug}`,
      tags: tags.map(termOf(index.terms.tags)),
      authors: authors.map(termOf(index.terms.authors)),
      byDate,
      byTitle,
    })),
    cards: {},
    chunk: index.chunk,
  };
}

/**
 * A listing's index, fetched once (`createIndexLoader`), checked by its schema before it is read, whole or split.
 *
 * @param url - The index's URL.
 * @returns The index; rejects when it cannot be fetched or does not match its schema (a broken build).
 */
export const loadListingIndex: (url: string) => Promise<ListingIndex> = createIndexLoader((json) => {
  const index = v.parse(Index, json);

  return index.strategy === 'whole' ? { items: index.items, cards: index.cards } : decode(index);
});

const Chunk = v.object({ cards: v.record(v.string(), Card) });

/** A chunk of a split index's cards: those of a run of its posts in the default order, keyed by URL. */
export interface ListingChunk {
  readonly cards: Readonly<Record<string, CardData>>;
}

/**
 * A chunk of a split listing's cards, fetched once, checked by its schema before it is read.
 *
 * @param url - The chunk's URL (`<index>/cards/<n>`).
 * @returns The chunk; rejects when it cannot be fetched or does not match its schema.
 */
export const loadListingChunk: (url: string) => Promise<ListingChunk> = createIndexLoader((json) =>
  v.parse(Chunk, json),
);

const Batch = v.object({ keys: v.array(v.string()), cards: v.record(v.string(), Card) });

/** A run of a listing's pages (`batchesOf`): their posts' keys in the default order, and each one's card. */
export interface ListingBatch {
  readonly keys: readonly string[];
  readonly cards: Readonly<Record<string, CardData>>;
}

/**
 * A listing's batch, fetched once, checked by its schema before it is read: the pages it holds shown without the
 * server.
 *
 * @param url - The batch's URL (`<index>/pages/<first page>`).
 * @returns The batch; rejects when it cannot be fetched or does not match its schema.
 */
export const loadListingBatch: (url: string) => Promise<ListingBatch> = createIndexLoader((json) =>
  v.parse(Batch, json),
);

const FolderBatch = v.object({ keys: v.array(v.string()), sections: v.record(v.string(), Section) });

/** A run of a folder page's pages (`batchesOf`): their subfolders' keys in the folders' order, and each one's section. */
export interface FolderBatch {
  readonly keys: readonly string[];
  readonly sections: Readonly<Record<string, SectionData>>;
}

/**
 * A folder page's batch (the blog's, a category's), fetched once, checked by its schema before it is read: the pages
 * it holds shown without the server.
 *
 * @param url - The batch's URL (`<folder.batches>/pages/<first page>`).
 * @returns The batch; rejects when it cannot be fetched or does not match its schema.
 */
export const loadFolderBatch: (url: string) => Promise<FolderBatch> = createIndexLoader((json) =>
  v.parse(FolderBatch, json),
);
