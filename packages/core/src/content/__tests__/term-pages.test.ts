import { describe, expect, it } from 'vitest';

import { blog, locales, pages } from '../../__tests__/scenarios/collections.js';
import { defineConfig, InvalidConfigError } from '../../config.js';
import { defineCollection } from '../../declarations/collection.js';
import { defineTaxonomy, InvalidTaxonomyError, type TermPages } from '../../declarations/taxonomy.js';
import { createUrlBuilder } from '../../paths/url.js';
import { analyze, type SourceInput } from '../../paths/analyze.js';
import { folderPagesOf } from '../../paths/folders.js';
import type { ContentSource } from '../ports.js';
import { termListsOf, termPageCollisions, termPagesOf, type TermsOf } from '../term-pages.js';

const authors = defineTaxonomy(['gustave', 'arnaud', 'nadia'], { pages: { base: 'authors' } });
const tags = defineTaxonomy(['bot', 'release']);
const taxonomies = { authors, tags };

const collections = {
  blog: defineCollection({ ...blog, references: { authors: 'authors', tags: 'tags' } }),
  pages: defineCollection({ ...pages, references: { authors: 'authors' } }),
};

const src = (collection: string, ...paths: string[]): SourceInput[] =>
  paths.map((sourcePath) => ({ collection, sourcePath }));

/** Every entry's authors and tags, by path. */
const TERMS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  'news/bot/post-01.mdx': { authors: ['gustave'], tags: ['bot'] },
  'news/bot/en/post-01.mdx': { authors: ['gustave'], tags: ['bot'] },
  'news/bot/post-02.mdx': { authors: ['arnaud', 'gustave'], tags: [] },
  'docs/setup.mdx': { authors: ['arnaud'] },
  // Reserved (`lp/sign-up`): never counts, so nadia has no page.
  'lp/sign-up.mdx': { authors: ['nadia'] },
};

const kept = (): TermsOf[] => {
  const sources = [
    ...src('blog', 'news/bot/post-01.mdx', 'news/bot/en/post-01.mdx', 'news/bot/post-02.mdx'),
    ...src('pages', 'docs/setup.mdx', 'lp/sign-up.mdx'),
  ];

  const analysis = analyze({ locales, collections, sources });

  // Precondition: the scenario is valid.
  expect(analysis.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);

  return analysis.entries.map((descriptor) => ({ descriptor, terms: TERMS[descriptor.sourcePath] ?? {} }));
};

describe('termPagesOf', () => {
  it('mounts a page per referenced term, in each locale where an entry references it, from every collection', () => {
    const found = termPagesOf({ locales, collections, taxonomies, entries: kept() });

    expect(found.map((page) => `${page.locale} ${page.term} ${page.url}`)).toEqual([
      'fr arnaud /authors/arnaud',
      'fr gustave /authors/gustave',
      'en gustave /en/authors/gustave',
    ]);
    expect(found[0]).toEqual({
      taxonomy: 'authors',
      term: 'arnaud',
      locale: 'fr',
      route: '/authors/arnaud',
      url: '/authors/arnaud',
      page: 1,
      pages: 1,
      first: '/authors/arnaud',
      entries: 2,
    });
    expect(Object.isFrozen(found)).toBe(true);
  });

  it('gives every page of a paginated term its index, the same one, in its locale', () => {
    const indexed = {
      authors: defineTaxonomy(['gustave', 'arnaud', 'nadia'], {
        pages: { base: 'authors', perPage: 1, index: 'author-listing' },
      }),
      tags,
    };

    const found = termPagesOf({ locales, collections, taxonomies: indexed, entries: kept() });

    expect(found.filter((page) => page.term === 'gustave').map((page) => `${page.url} ${page.index ?? '-'}`)).toEqual([
      '/authors/gustave /author-listing/gustave',
      '/authors/gustave/page/2 /author-listing/gustave',
      '/en/authors/gustave /en/author-listing/gustave',
    ]);
    // Without `index`, none.
    expect(termPagesOf({ locales, collections, taxonomies: { authors, tags }, entries: kept() })[0]).not.toHaveProperty(
      'index',
    );
  });

  it('mounts a term page once per slice of its entries, by its page size, its first page at its own URL', () => {
    const paged = {
      authors: defineTaxonomy(['gustave', 'arnaud', 'nadia'], { pages: { base: 'authors', perPage: 1 } }),
      tags,
    };

    const found = termPagesOf({ locales, collections, taxonomies: paged, entries: kept() });

    // Two entries for each author in French (an entry naming both counts once for each), one for gustave in English.
    expect(found.map((page) => `${page.url} ${String(page.page)}/${String(page.pages)} ${page.first}`)).toEqual([
      '/authors/arnaud 1/2 /authors/arnaud',
      '/authors/arnaud/page/2 2/2 /authors/arnaud',
      '/authors/gustave 1/2 /authors/gustave',
      '/authors/gustave/page/2 2/2 /authors/gustave',
      '/en/authors/gustave 1/1 /en/authors/gustave',
    ]);
    expect(found[1]?.route).toBe('/authors/arnaud/page/2');
    // The segment the project chose (`urls.page`).
    expect(
      termPagesOf({
        locales,
        collections,
        taxonomies: paged,
        urls: createUrlBuilder(locales, { page: 'p' }),
        entries: kept(),
      })
        .filter((page) => page.term === 'arnaud')
        .map((page) => page.url),
    ).toEqual(['/authors/arnaud', '/authors/arnaud/p/2']);
  });

  it('never mounts a term without an entry, nor through a reserved one, nor a taxonomy without pages', () => {
    const found = termPagesOf({ locales, collections, taxonomies, entries: kept() });

    expect(found.some((page) => page.term === 'nadia')).toBe(false);
    expect(found.some((page) => page.taxonomy === 'tags')).toBe(false);
  });

  it('follows the URL strategy: every locale prefixed when explicit', () => {
    const urls = createUrlBuilder(locales, { defaultLocale: 'explicit' });
    const found = termPagesOf({ locales, collections, taxonomies, urls, entries: kept() });

    expect(found.map((page) => page.url)).toContain('/fr/authors/gustave');
  });

  it('scopes term pages and pagination to pages.collections when declared', () => {
    const urls = createUrlBuilder(locales);
    const withAuthors = { ...collections, pages: defineCollection({ ...pages, references: { authors: 'authors' } }) };

    const scopedAuthors = defineTaxonomy(['gustave'], {
      pages: { base: 'authors', perPage: 1, collections: ['blog'] },
    });

    const sources = [...src('blog', 'news/bot/post-01.mdx'), ...src('pages', 'guides/intro.mdx')];

    const entries = analyze({ locales, collections: withAuthors, sources }).entries.map((descriptor) => ({
      descriptor,
      terms: { authors: ['gustave'] },
    }));

    const found = termPagesOf({
      locales,
      collections: withAuthors,
      taxonomies: { authors: scopedAuthors },
      urls,
      entries,
    });

    expect(found.map((page) => [page.url, page.pages])).toEqual([['/authors/gustave', 1]]);
  });
});

describe('termListsOf', () => {
  const listsOf = (root: TermPages['root'], entries = kept()) => {
    const pages = { base: 'authors', perPage: 1, ...(root === undefined ? {} : { root }) };
    const listed = { authors: defineTaxonomy(['gustave', 'arnaud', 'nadia'], { pages }), tags };
    const input = { locales, collections, taxonomies: listed, entries };

    return termListsOf(input, termPagesOf(input), []);
  };

  it.each<TermPages['root']>(['list', { counts: false }])(
    'lists the terms that have a page, in each locale that has one: %j',
    (root) => {
      expect(listsOf(root)).toEqual([
        {
          taxonomy: 'authors',
          locale: 'fr',
          route: '/authors',
          url: '/authors',
          // Two entries each, whatever the pages they fill.
          terms: [
            { term: 'arnaud', url: '/authors/arnaud', entries: 2 },
            { term: 'gustave', url: '/authors/gustave', entries: 2 },
          ],
        },
        {
          taxonomy: 'authors',
          locale: 'en',
          route: '/authors',
          url: '/en/authors',
          terms: [{ term: 'gustave', url: '/en/authors/gustave', entries: 1 }],
        },
      ]);
    },
  );

  it.each<TermPages['root']>([undefined, 'own', 'none'])('lists nothing when the root is not asked for: %j', (root) => {
    expect(listsOf(root)).toEqual([]);
  });

  it('leaves its address to a page the site wrote there, in that locale alone', () => {
    const { entries } = analyze({ locales, collections, sources: src('pages', 'authors.mdx') });
    const own = entries.map((descriptor): TermsOf => ({ descriptor, terms: {} }));

    // Precondition: the page is where the list would be.
    expect(own.map(({ descriptor }) => descriptor.route)).toEqual(['/authors']);
    expect(listsOf('list', [...kept(), ...own]).map(({ url }) => url)).toEqual(['/en/authors']);
  });
});

describe('termPageCollisions', () => {
  it('reports a term page at an entry’s URL, and at a folder page’s', () => {
    const urls = createUrlBuilder(locales);
    const withAuthors = { ...collections, pages: defineCollection({ ...pages, references: { authors: 'authors' } }) };
    const sources = [...src('blog', 'news/bot/post-01.mdx'), ...src('pages', 'authors/gustave.mdx')];
    const analysis = analyze({ locales, collections: withAuthors, sources });
    const entries = analysis.entries.map((descriptor) => ({ descriptor, terms: { authors: ['gustave'] } }));
    const found = termPagesOf({ locales, collections: withAuthors, taxonomies, urls, entries });
    const collisions = termPageCollisions(found, entries, [], urls);

    expect(collisions.map((d) => [d.code, d.collection, d.sourcePath, d.data.url])).toEqual([
      ['term-page-collision', 'pages', 'authors/gustave.mdx', '/authors/gustave'],
    ]);
    const blogAtAuthors = defineCollection({ ...blog, base: 'authors', folderPages: { levels: ['category'] } });

    const folders = folderPagesOf({
      locales,
      collections: { blog: blogAtAuthors },
      urls,
      entries: analyze({ locales, collections: { blog: blogAtAuthors }, sources: src('blog', 'gustave/x/a.mdx') })
        .entries,
    });

    expect(termPageCollisions(found, [], folders, urls).map((d) => [d.collection, d.sourcePath])).toEqual([
      ['blog', null],
    ]);
  });

  it('reports two taxonomies giving a term page the same URL', () => {
    const urls = createUrlBuilder(locales);
    const entries = kept();
    const found = termPagesOf({ locales, collections, taxonomies, urls, entries });
    const twins = found.map((page) => ({ ...page, taxonomy: 'editors' }));

    // Precondition: alone, the pages clash with nothing.
    expect(termPageCollisions(found, entries, [], urls)).toEqual([]);

    expect(termPageCollisions([...found, ...twins], entries, [], urls).map((d) => [d.collection, d.data.url])).toEqual(
      found.map((page) => ['editors', page.url]),
    );
  });
});

describe('defineTaxonomy: pages', () => {
  it('keeps the base, and none by default', () => {
    expect(authors.pages).toEqual({ base: 'authors' });
    expect(tags.pages).toBeNull();
  });

  it('keeps the page size, when declared', () => {
    expect(defineTaxonomy(['gustave'], { pages: { base: 'authors', perPage: 10 } }).pages).toEqual({
      base: 'authors',
      perPage: 10,
    });
  });

  it.each<[string, unknown, readonly string[]]>([
    ['an invalid base', { base: 'Authors' }, ['gustave']],
    ['an empty base', { base: '' }, ['gustave']],
    ['a term that is not a URL segment', { base: 'authors' }, ['Gustave Eiffel']],
    ['a page size of 0', { base: 'authors', perPage: 0 }, ['gustave']],
    ['a fractional page size', { base: 'authors', perPage: 1.5 }, ['gustave']],
    ['a page size that is not a number', { base: 'authors', perPage: '3' }, ['gustave']],
    ['an indexing choice that is not a boolean', { base: 'authors', indexed: 'no' }, ['gustave']],
    ['a root that is none of the choices', { base: 'authors', root: 'yes' }, ['gustave']],
    ['a list with an option it does not have', { base: 'authors', root: { count: false } }, ['gustave']],
    ['a list exposed to LLMs without a title', { base: 'authors', root: { llms: true } }, ['gustave']],
    [
      'a list exposed to LLMs whose terms have none',
      { base: 'authors', root: { llms: true, title: 'x' } },
      ['gustave'],
    ],
    ['a list with an empty title', { base: 'authors', root: { title: ' ' } }, ['gustave']],
    ['a list with an option that is not a boolean', { base: 'authors', root: { counts: 'no' } }, ['gustave']],
    ['an empty list of collections', { base: 'authors', collections: [] }, ['gustave']],
    ['a collection without a name', { base: 'authors', collections: ['blog', ' '] }, ['gustave']],
    ['a collection that is not a name', { base: 'authors', collections: ['blog', 3] }, ['gustave']],
    ['a root that is a list', { base: 'authors', root: [] }, ['gustave']],
    ['a root that is null', { base: 'authors', root: null }, ['gustave']],
  ])('throws InvalidTaxonomyError on %s', (_, pagesOption, terms) => {
    expect(() =>
      // @ts-expect-error -- an untyped (JS or JSON) caller: validated at runtime.
      defineTaxonomy(terms, { pages: pagesOption }),
    ).toThrow(InvalidTaxonomyError);
  });

  it('suggests the URL segment a term could be', () => {
    expect(() => defineTaxonomy(['Gustave Eiffel'], { pages: { base: 'authors' } })).toThrow(/gustave-eiffel/);
  });
});

describe('defineConfig: a taxonomy with pages', () => {
  const source: ContentSource = {
    directories: () => Promise.resolve({}),
    async *documents() {
      yield* [];
      await Promise.resolve();
    },
  };

  it('cannot share its name with a collection: a mounted URL names one or the other', () => {
    expect(() =>
      defineConfig({ locales, collections: { authors: pages }, taxonomies: { authors }, source, splitRoutes: false }),
    ).toThrow(InvalidConfigError);
    expect(() =>
      defineConfig({
        locales,
        collections: { authors: pages },
        taxonomies: { authors: tags },
        source,
        splitRoutes: false,
      }),
    ).not.toThrow();
  });
});
