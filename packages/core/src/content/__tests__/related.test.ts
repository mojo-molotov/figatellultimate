import { array, assert, constantFrom, property, record, stringMatching, uniqueArray } from 'fast-check';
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
  grammar: [locale(), segment('category'), slug()],
  references: { tags: 'tags', authors: 'authors', series: 'series' },
  metadata: { publishedTime: 'date' },
  related: { weights: { tags: 2, authors: 1 } },
});

/** A kept entry of the blog, by its key, its locale, its date and its terms. */
const entry = (
  key: string,
  terms: Readonly<Record<string, readonly string[]>>,
  options: {
    readonly locale?: string;
    readonly date?: string;
    readonly reserved?: boolean;
    readonly related?: readonly string[];
  } = {},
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
  data: {
    date: options.date ?? '2026-01-01',
    ...(options.related === undefined ? {} : { related: options.related }),
  },
  body: '',
  terms: { tags: [], authors: [], series: [], ...terms },
  draft: false,
});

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

  it('keeps only the explicit keys in their written order in manual mode, capped by the limit', () => {
    const manual = defineCollection({ ...collection, related: { mode: 'manual', limit: 2 } });

    const entries = [
      entry('a', { tags: ['bot'] }, { related: ['rust', 'author', 'two-tags'] }),
      entry('two-tags', { tags: ['bot', 'release'] }),
      entry('author', { authors: ['igor'] }),
      entry('rust', { tags: ['rust'] }),
      entry('unlisted', { tags: ['bot'] }),
    ];

    expect(keysOf(entries, manual)['fr:a']).toEqual(['rust', 'author']);
    expect(keysOf(entries, manual)['fr:unlisted']).toEqual([]);
  });

  it('uses an explicit list as the override, including an empty one, and computes only without it', () => {
    const override = defineCollection({
      ...collection,
      related: { mode: 'override', weights: { tags: 2, authors: 1 } },
    });

    const entries = [
      entry('a', { tags: ['bot'] }, { related: ['author'] }),
      entry('empty', { tags: ['bot'] }, { related: [] }),
      entry('automatic', { tags: ['bot'] }),
      entry('two-tags', { tags: ['bot', 'release'] }),
      entry('author', { authors: ['igor'] }),
    ];

    expect(keysOf(entries, override)).toMatchObject({
      'fr:a': ['author'],
      'fr:empty': [],
      'fr:automatic': ['a', 'empty', 'two-tags'],
    });
  });

  it('resolves explicit keys in the entry locale and ignores the list in auto mode', () => {
    const manual = defineCollection({ ...collection, related: { mode: 'manual' } });

    const entries = [
      entry('a', { tags: ['bot'] }, { related: ['kept'] }),
      entry('kept', { tags: ['rust'] }),
      entry('kept', { tags: ['bot'] }, { locale: 'en' }),
    ];

    expect(keysOf(entries, manual)['fr:a']).toEqual(['kept']);
    expect(keysOf(entries)['fr:a']).toEqual([]);
  });

  it('keeps the listed entries of other collections, in the written order and the entry’s language', () => {
    const manual = defineCollection({ ...collection, related: { mode: 'manual' } });
    const own = [entry('a', {}, { related: ['pages:setup', 'setup'] }), entry('setup', {})];

    const pages = ['fr', 'en'].map((lang): Entry => {
      const page = entry('setup', {}, { locale: lang });

      return { ...page, descriptor: { ...page.descriptor, collection: 'pages' } };
    });

    const related = relatedOf({ entries: own, all: [...pages, ...own], collection: manual, taxonomies });
    const found = own.flatMap((one) => related.get(one) ?? []).map(({ descriptor }) => descriptor);

    expect(found.map((one) => [one.collection, one.locale, one.key])).toEqual([
      ['pages', 'fr', 'setup'],
      ['blog', 'fr', 'setup'],
    ]);
  });

  it('relates nothing in a collection that declares nothing', () => {
    const plain = defineCollection({ ...collection, related: null });
    const entries = [entry('a', { tags: ['bot'] }), entry('b', { tags: ['bot'] })];

    // Precondition: the same entries are related where the collection declares it.
    expect(keysOf(entries)['fr:a']).toEqual(['b']);
    expect(keysOf(entries, plain)).toEqual({ 'fr:a': [], 'fr:b': [] });
  });

  const entrySpecArb = record({
    key: stringMatching(/^[a-z0-9-]{1,10}$/),
    tags: array(constantFrom('bot', 'release', 'rust', 'types'), { maxLength: 3 }),
    authors: array(constantFrom('igor', 'nadia'), { maxLength: 2 }),
    date: constantFrom('2025-01-01', '2026-01-01', '2026-06-01'),
  });

  it('produces identical results for any permutation of entries (stability property)', () => {
    assert(
      property(uniqueArray(entrySpecArb, { selector: (s) => s.key, maxLength: 8 }), (specs) => {
        const built = specs.map((s) => entry(s.key, { tags: s.tags, authors: s.authors }, { date: s.date }));
        const forward = keysOf(built);
        const reversed = keysOf([...built].reverse());

        expect(reversed).toEqual(forward);

        for (const one of built) {
          expect(forward[`fr:${one.descriptor.key}`]).not.toContain(one.descriptor.key);
        }
      }),
    );
  });

  it('gives what the definition gives: every other entry scored, series and reserved ones out (equivalence property)', () => {
    const terms = (names: readonly string[]) => array(constantFrom(...names), { maxLength: 2 });

    const spec = record({
      key: stringMatching(/^[a-z]{1,6}$/),
      locale: constantFrom('fr', 'en'),
      tags: terms(['bot', 'rust']),
      authors: terms(['igor', 'nadia']),
      series: terms(['saga']),
      date: constantFrom('2025-01-01', '2026-01-01'),
      reserved: constantFrom(false, false, false, true),
    });

    const limited = defineCollection({ ...collection, related: { weights: { tags: 2, authors: 1 }, limit: 2 } });
    let repeated = 0;

    assert(
      property(uniqueArray(spec, { selector: (one) => one.key, maxLength: 14 }), (specs) => {
        const built = specs.map(({ key, tags, authors, series, ...options }) =>
          entry(key, { tags, authors, series }, options),
        );

        const shared = (a: readonly string[], b: readonly string[]): number =>
          a.filter((term) => b.includes(term)).length;

        const expected = specs.map((one) => [
          `${one.locale}:${one.key}`,
          specs
            .filter((other) => other !== one && other.locale === one.locale && !other.reserved)
            .filter((other) => shared(one.series, other.series) === 0)
            .map((other) => ({
              ...other,
              score: 2 * shared(one.tags, other.tags) + shared(one.authors, other.authors),
            }))
            .filter(({ score }) => score > 0)
            .sort(
              (a, b) => b.score - a.score || (a.date === b.date ? (a.key < b.key ? -1 : 1) : a.date < b.date ? 1 : -1),
            )
            .slice(0, 2)
            .map(({ key }) => key),
        ]);

        repeated +=
          specs.length -
          new Set(specs.map(({ locale, tags, authors, series }) => JSON.stringify([locale, tags, authors, series])))
            .size;

        expect(keysOf(built, limited)).toEqual(Object.fromEntries(expected));
      }),
    );

    // Precondition: entries with the same terms came up, those a group holds together.
    expect(repeated).toBeGreaterThan(0);
  });

  it('relates pairs symmetrically when limit covers the collection (symmetry property)', () => {
    const unlimited = defineCollection({ ...collection, related: { weights: { tags: 2, authors: 1 }, limit: 20 } });

    assert(
      property(uniqueArray(entrySpecArb, { selector: (s) => s.key, maxLength: 6 }), (specs) => {
        const built = specs.map((s) => entry(s.key, { tags: s.tags, authors: s.authors }, { date: s.date }));
        const map = keysOf(built, unlimited);

        for (const a of built) {
          for (const b of built) {
            if (a.descriptor.key === b.descriptor.key) continue;

            const aHasB = (map[`fr:${a.descriptor.key}`] ?? []).includes(b.descriptor.key);
            const bHasA = (map[`fr:${b.descriptor.key}`] ?? []).includes(a.descriptor.key);

            expect(aHasB).toBe(bHasA);
          }
        }
      }),
    );
  });
});
