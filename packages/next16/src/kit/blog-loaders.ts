'use client';

/**
 * Static blog listing index, chunk and batch loaders (`@figatellultimate/next16/kit/blog`).
 *
 * Each JSON payload built by `blogListingRoute` is validated with zero-dependency structural guards before use and
 * cached once per URL (`createIndexLoader`).
 *
 *     whole (up to SPLIT_INDEX_AT posts) ──> { items, cards }
 *     split (beyond it)                  ──> { base, terms, items: [slug, tags, authors, byDate, byTitle] }
 *                                              + <index>/cards/<n>: CARD_CHUNK cards by default position
 */
import { createTypeError } from '@figatellultimate/core';
import { createIndexLoader } from '@figatellultimate/facets/react';
import type { CardData, PostItem, SectionData } from '@figatellultimate/site/blog';

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function fail(expected: string): never {
  throw createTypeError(
    'invalid-listing-payload',
    `Invalid listing payload: expected ${expected}. Rebuild the static listing index with figatellultimate build.`,
  );
}

function asRecord(value: unknown, label: string): Readonly<Record<string, unknown>> {
  if (!isRecord(value)) fail(label);

  return value;
}

function asString(value: unknown, label: string): string {
  if (typeof value !== 'string') fail(label);

  return value;
}

function asOptionalString(value: unknown, label: string): string | undefined {
  if (value === undefined) return undefined;

  return asString(value, label);
}

function asRank(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) fail(label);

  return value;
}

function asStringArray(value: unknown, label: string): string[] {
  if (!Array.isArray(value)) fail(label);

  return value.map((item) => asString(item, `${label}[]`));
}

function asRankArray(value: unknown, label: string): number[] {
  if (!Array.isArray(value)) fail(label);

  return value.map((item) => asRank(item, `${label}[]`));
}

function parseCard(value: unknown): CardData {
  const raw = asRecord(value, 'card');
  const labelsRaw = asRecord(raw['labels'], 'card.labels');
  const tagsRaw = raw['tags'];
  const authorsRaw = raw['authors'];

  if (!Array.isArray(tagsRaw)) fail('card.tags');

  if (!Array.isArray(authorsRaw)) fail('card.authors');

  const seriesValue = raw['series'];
  let series: CardData['series'];

  if (seriesValue !== undefined) {
    const s = asRecord(seriesValue, 'card.series');

    series = {
      title: asString(s['title'], 'card.series.title'),
      label: asString(s['label'], 'card.series.label'),
      href: asString(s['href'], 'card.series.href'),
    };
  }

  const description = asOptionalString(raw['description'], 'card.description');
  const image = asOptionalString(raw['image'], 'card.image');
  const date = asOptionalString(raw['date'], 'card.date');
  const reading = asOptionalString(raw['reading'], 'card.reading');

  return {
    href: asString(raw['href'], 'card.href'),
    title: asString(raw['title'], 'card.title'),
    ...(description === undefined ? {} : { description }),
    ...(image === undefined ? {} : { image }),
    ...(date === undefined ? {} : { date }),
    ...(reading === undefined ? {} : { reading }),
    locale: asString(raw['locale'], 'card.locale'),
    tags: tagsRaw.map((entry) => {
      const term = asRecord(entry, 'card.tags[]');

      return { key: asString(term['key'], 'card.tags[].key'), label: asString(term['label'], 'card.tags[].label') };
    }),
    authors: authorsRaw.map((entry) => {
      const author = asRecord(entry, 'card.authors[]');
      const avatar = asOptionalString(author['avatar'], 'card.authors[].avatar');
      const bio = asOptionalString(author['bio'], 'card.authors[].bio');
      const href = asOptionalString(author['href'], 'card.authors[].href');

      return {
        key: asString(author['key'], 'card.authors[].key'),
        name: asString(author['name'], 'card.authors[].name'),
        ...(avatar === undefined ? {} : { avatar }),
        ...(bio === undefined ? {} : { bio }),
        ...(href === undefined ? {} : { href }),
      };
    }),
    labels: {
      tags: asString(labelsRaw['tags'], 'card.labels.tags'),
      authors: asString(labelsRaw['authors'], 'card.labels.authors'),
      more: asString(labelsRaw['more'], 'card.labels.more'),
    },
    ...(series === undefined ? {} : { series }),
  };
}

function parseCardMap(value: unknown, label: string): Readonly<Record<string, CardData>> {
  const raw = asRecord(value, label);

  return Object.fromEntries(Object.entries(raw).map(([key, card]) => [key, parseCard(card)]));
}

function parseSection(value: unknown): SectionData {
  const raw = asRecord(value, 'section');
  const postsRaw = raw['posts'];

  if (!Array.isArray(postsRaw)) fail('section.posts');

  const href = asOptionalString(raw['href'], 'section.href');
  const description = asOptionalString(raw['description'], 'section.description');
  const image = asOptionalString(raw['image'], 'section.image');
  const moreValue = raw['more'];
  let more: SectionData['more'];

  if (moreValue !== undefined) {
    const m = asRecord(moreValue, 'section.more');

    more = { href: asString(m['href'], 'section.more.href'), text: asString(m['text'], 'section.more.text') };
  }

  return {
    title: asString(raw['title'], 'section.title'),
    ...(href === undefined ? {} : { href }),
    ...(description === undefined ? {} : { description }),
    ...(image === undefined ? {} : { image }),
    posts: postsRaw.map(parseCard),
    ...(more === undefined ? {} : { more }),
  };
}

function parseWholeItem(value: unknown): PostItem {
  const raw = asRecord(value, 'item');

  return {
    url: asString(raw['url'], 'item.url'),
    tags: asStringArray(raw['tags'], 'item.tags'),
    authors: asStringArray(raw['authors'], 'item.authors'),
    byDate: asRank(raw['byDate'], 'item.byDate'),
    byTitle: asRank(raw['byTitle'], 'item.byTitle'),
  };
}

function parseIndex(json: unknown): ListingIndex {
  const raw = asRecord(json, 'listing index');
  const strategy = raw['strategy'];

  if (strategy === 'whole') {
    const itemsRaw = raw['items'];

    if (!Array.isArray(itemsRaw)) fail('listing index items');

    return { items: itemsRaw.map(parseWholeItem), cards: parseCardMap(raw['cards'], 'listing index cards') };
  }

  if (strategy === 'split') {
    const base = asString(raw['base'], 'split index base');
    const chunk = raw['chunk'];

    if (typeof chunk !== 'number' || !Number.isInteger(chunk) || chunk < 1) fail('split index chunk');

    const termsRaw = asRecord(raw['terms'], 'split index terms');
    const tagTerms = asStringArray(termsRaw['tags'], 'split index terms.tags');
    const authorTerms = asStringArray(termsRaw['authors'], 'split index terms.authors');
    const itemsRaw = raw['items'];

    if (!Array.isArray(itemsRaw)) fail('split index items');

    const termOf = (terms: readonly string[]) => (id: number) => terms[id] ?? '';

    return {
      items: itemsRaw.map((entry): PostItem => {
        if (!Array.isArray(entry) || entry.length < 5) fail('split index item tuple');

        return {
          url: `${base}${asString(entry[0], 'split index item[0]')}`,
          tags: asRankArray(entry[1], 'split index item[1]').map(termOf(tagTerms)),
          authors: asRankArray(entry[2], 'split index item[2]').map(termOf(authorTerms)),
          byDate: asRank(entry[3], 'split index item[3]'),
          byTitle: asRank(entry[4], 'split index item[4]'),
        };
      }),
      cards: {},
      chunk,
    };
  }

  fail('listing index strategy');
}

/**
 * A listing's index: its items in their natural order, and each one's card for a whole index; for a split one, no card
 * and the size of its chunks, its cards loaded by chunk (`loadListingChunk`).
 */
export interface ListingIndex {
  readonly items: readonly PostItem[];
  readonly cards: Readonly<Record<string, CardData>>;
  readonly chunk?: number | undefined;
}

/**
 * A listing's index, fetched once (`createIndexLoader`), validated before use, whole or split.
 *
 * @param url - The index's URL.
 * @returns The index; rejects when it cannot be fetched or does not match its shape.
 *
 * @example
 * const index = await loadListingIndex('/listing/maquis/corsicamon');
 */
export const loadListingIndex: (url: string) => Promise<ListingIndex> = createIndexLoader(parseIndex);

/** A chunk of a split index's cards: those of a run of its posts in the default order, keyed by URL. */
export interface ListingChunk {
  readonly cards: Readonly<Record<string, CardData>>;
}

/**
 * A chunk of a split listing's cards, fetched once, validated before use.
 *
 * @param url - The chunk's URL (`<index>/cards/<n>`).
 * @returns The chunk; rejects when it cannot be fetched or does not match its shape.
 *
 * @example
 * const chunk = await loadListingChunk('/listing/maquis/corsicamon/cards/0');
 */
export const loadListingChunk: (url: string) => Promise<ListingChunk> = createIndexLoader((json) => {
  const raw = asRecord(json, 'listing chunk');

  return { cards: parseCardMap(raw['cards'], 'listing chunk cards') };
});

/** A run of a listing's pages (`batchesOf`): their posts' keys in the default order, and each one's card. */
export interface ListingBatch {
  readonly keys: readonly string[];
  readonly cards: Readonly<Record<string, CardData>>;
}

/**
 * A listing's batch, fetched once, validated before use: the pages it holds shown without the server.
 *
 * @param url - The batch's URL (`<index>/pages/<first page>`).
 * @returns The batch; rejects when it cannot be fetched or does not match its shape.
 *
 * @example
 * const batch = await loadListingBatch('/listing/maquis/corsicamon/pages/1');
 */
export const loadListingBatch: (url: string) => Promise<ListingBatch> = createIndexLoader((json) => {
  const raw = asRecord(json, 'listing batch');

  return {
    keys: asStringArray(raw['keys'], 'listing batch keys'),
    cards: parseCardMap(raw['cards'], 'listing batch cards'),
  };
});

/** A run of a folder page's pages (`batchesOf`): their subfolders' keys in the folders' order, and each one's section. */
export interface FolderBatch {
  readonly keys: readonly string[];
  readonly sections: Readonly<Record<string, SectionData>>;
}

/**
 * A folder page's batch (the blog's, a category's), fetched once, validated before use.
 *
 * @param url - The batch's URL (`<folder.batches>/pages/<first page>`).
 * @returns The batch; rejects when it cannot be fetched or does not match its shape.
 *
 * @example
 * const batch = await loadFolderBatch('/listing/maquis/pages/1');
 */
export const loadFolderBatch: (url: string) => Promise<FolderBatch> = createIndexLoader((json) => {
  const raw = asRecord(json, 'folder batch');
  const sectionsRaw = asRecord(raw['sections'], 'folder batch sections');

  return {
    keys: asStringArray(raw['keys'], 'folder batch keys'),
    sections: Object.fromEntries(Object.entries(sectionsRaw).map(([key, section]) => [key, parseSection(section)])),
  };
});
