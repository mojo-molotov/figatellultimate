import { describe, expect, it } from 'vitest';

import { defineCollection } from '../../declarations/collection.js';
import { locale, segment, slug } from '../../declarations/grammar.js';
import { defineTaxonomy } from '../../declarations/taxonomy.js';
import type { Entry } from '../assemble.js';
import { relatedOf } from '../related.js';

const taxonomies = {
  tags: defineTaxonomy(['bot', 'release', 'rust', 'types']),
  authors: defineTaxonomy(['igor', 'nadia']),
  series: defineTaxonomy(['saga'], { ordered: 'seriesOrder' }),
};
const collection = defineCollection({
  entry: 'post',
  base: 'blog',
  grammar: [locale({ optional: true }), segment('category'), slug()],
  references: { tags: 'tags', authors: 'authors', series: 'series' },
  metadata: { publishedTime: 'date' },
  related: { weights: { tags: 2, authors: 1 } },
});

/** A kept entry of the blog, by its key, its locale, its date and its terms. */
const entry = (
  key: string,
  terms: Readonly<Record<string, readonly string[]>>,
  options: { readonly locale?: string; readonly date?: string; readonly reserved?: boolean } = {},
): Entry => ({
  descriptor: {
    collection: 'blog',
    sourcePath: `${key}.mdx`,
    locale: options.locale ?? 'fr',
    localeSource: 'implicit',
    segments: { category: 'news' },
    slug: key,
    isIndex: false,
    key,
    route: `/blog/news/${key}`,
    reserved: options.reserved ?? false,
  },
  data: { date: options.date ?? '2026-01-01' },
  body: '',
  terms: { tags: [], authors: [], series: [], ...terms },
  draft: false,
});

/** The keys related to each entry. */
const keysOf = (entries: readonly Entry[], forCollection = collection): Record<string, readonly string[]> => {
  const related = relatedOf({ entries, collection: forCollection, taxonomies });

  return Object.fromEntries(
    entries.map((one) => [
      `${one.descriptor.locale}:${one.descriptor.key}`,
      (related.get(one) ?? []).map((other) => other.descriptor.key),
    ]),
  );
};

describe('relatedOf', () => {
  it('ranks by the weight of the terms shared, a shared tag over a shared author', () => {
    const entries = [
      entry('a', { tags: ['bot', 'release'], authors: ['igor'] }),
      entry('two-tags', { tags: ['bot', 'release'] }),
      entry('one-tag', { tags: ['bot'] }),
      entry('author', { authors: ['igor'] }),
    ];

    expect(keysOf(entries)['fr:a']).toEqual(['two-tags', 'one-tag', 'author']);
  });

  it('keeps the limit, the most recent first among equal scores, then by key: always the same order', () => {
    const entries = [
      entry('a', { tags: ['bot'] }),
      entry('old', { tags: ['bot'] }, { date: '2025-01-01' }),
      entry('new-b', { tags: ['bot'] }, { date: '2026-06-01' }),
      entry('new-a', { tags: ['bot'] }, { date: '2026-06-01' }),
      entry('mid', { tags: ['bot'] }, { date: '2026-03-01' }),
    ];

    expect(keysOf(entries)['fr:a']).toEqual(['new-a', 'new-b', 'mid']);
  });

  it('never relates itself, an entry sharing nothing, another language, a reserved page, nor a part of its series', () => {
    const entries = [
      entry('a', { tags: ['bot'], series: ['saga'] }),
      entry('nothing', { tags: ['rust'] }),
      entry('a', { tags: ['bot'] }, { locale: 'en' }),
      entry('reserved', { tags: ['bot'] }, { reserved: true }),
      // Its series' pager links it already.
      entry('next-part', { tags: ['bot'], series: ['saga'] }),
      entry('kept', { tags: ['bot'] }),
    ];

    expect(keysOf(entries)['fr:a']).toEqual(['kept']);
  });

  it('relates nothing in a collection that declares nothing', () => {
    const plain = defineCollection({ ...collection, related: null });
    const entries = [entry('a', { tags: ['bot'] }), entry('b', { tags: ['bot'] })];

    // Precondition: the same entries are related where the collection declares it.
    expect(keysOf(entries)['fr:a']).toEqual(['b']);
    expect(keysOf(entries, plain)).toEqual({ 'fr:a': [], 'fr:b': [] });
  });
});
