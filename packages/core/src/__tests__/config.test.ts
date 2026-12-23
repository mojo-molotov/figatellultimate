import { describe, expect, it, vi } from 'vitest';

import {
  defineConfig,
  InvalidConfigError,
  parseConfig,
  searchScopesOf,
  type FigatellultimateConfig,
} from '../config.js';
import type { ContentSource } from '../content/ports.js';
import { defineCollection } from '../declarations/collection.js';
import { locale, segment, slug } from '../declarations/grammar.js';
import { defineTaxonomy } from '../declarations/taxonomy.js';
import { ok } from '../shared/result.js';
import { blog, blogWithContent, locales, pages, tags } from './scenarios/collections.js';

const source: ContentSource = {
  directories: () => Promise.resolve({ pages: 'content/pages', blog: 'content/blog' }),
  async *documents() {
    yield* [];
    await Promise.resolve();
  },
};

const valid: FigatellultimateConfig = {
  locales,
  collections: { pages, blog },
  taxonomies: { tags },
  source,
  splitRoutes: false,
};

describe('defineConfig', () => {
  it('returns the config frozen, with the default output folder', () => {
    const config = defineConfig(valid);

    expect(config.output).toBe('.figatellultimate');
    expect(config.publicDirectory).toBe('public');
    expect(config.collections).toEqual({ pages, blog });
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('reads `.mdx` files only by default, and the extensions a project adds', () => {
    expect(defineConfig(valid).extensions).toEqual(['.mdx']);
    const config = defineConfig({ ...valid, extensions: ['.mdx', '.md'] });

    expect(config.extensions).toEqual(['.mdx', '.md']);
    expect(Object.isFrozen(config.extensions)).toBe(true);
  });

  it('keeps the routes the app chose, one or split, as it was written', () => {
    expect(defineConfig({ ...valid, splitRoutes: true }).splitRoutes).toBe(true);
    expect(defineConfig(valid).splitRoutes).toBe(false);
  });

  it('asks for the routes to be chosen, naming both choices, when they are not', () => {
    const unchosen = Object.fromEntries(Object.entries(valid).filter(([key]) => key !== 'splitRoutes'));

    expect(() => parseConfig(unchosen)).toThrow(/`splitRoutes`.*one route.*a route per base/);
  });

  it('keeps an explicit output folder and URL options', () => {
    const config = defineConfig({
      ...valid,
      output: 'generated/figatellultimate',
      publicDirectory: 'static',
      urls: { defaultLocale: 'explicit' },
    });

    expect(config.output).toBe('generated/figatellultimate');
    expect(config.publicDirectory).toBe('static');
    expect(config.urls).toEqual({ defaultLocale: 'explicit' });
  });

  it.each([
    ['no locales', { ...valid, locales: undefined }],
    ['locales not made with defineLocales', { ...valid, locales: { list: ['fr'] } }],
    ['no collection', { ...valid, collections: {} }],
    ['a collection not made with defineCollection', { ...valid, collections: { pages: { entry: 'page' } } }],
    [
      'a frozen collection not made with defineCollection',
      { ...valid, collections: { pages: Object.freeze({ entry: 'page' }) } },
    ],
    ['a collection name that is not an identifier', { ...valid, collections: { 'my-pages': pages } }],
    ['a source without documents()', { ...valid, source: { directories: () => source.directories() } }],
    ['a source without directories()', { ...valid, source: { documents: () => source.documents() } }],
    ['no source', { ...valid, source: undefined }],
    ['an absolute output folder', { ...valid, output: '/abs' }],
    ['an output folder outside the project', { ...valid, output: '../out' }],
    ['an absolute public folder', { ...valid, publicDirectory: '/srv/public' }],
    ['a public folder outside the project', { ...valid, publicDirectory: '../public' }],
    ['a taxonomy not made with defineTaxonomy', { ...valid, taxonomies: { tags: ['a'] } }],
    ['a frozen taxonomy not made with defineTaxonomy', { ...valid, taxonomies: { tags: Object.freeze({}) } }],
    ['no extension at all', { ...valid, extensions: [] }],
    ['an extension without its dot', { ...valid, extensions: ['.mdx', 'md'] }],
    ['an extension in capitals', { ...valid, extensions: ['.mdx', '.MD'] }],
    ['the same extension twice', { ...valid, extensions: ['.md', '.md'] }],
    ['routes chosen by a string', { ...valid, splitRoutes: 'true' }],
    ['URL options that are not an object', { ...valid, urls: 'explicit' }],
    ['an unknown default locale strategy', { ...valid, urls: { defaultLocale: 'sometimes' } }],
    ['a trailing slash given as a string', { ...valid, urls: { trailingSlash: 'yes' } }],
    ['a page segment that is not a name', { ...valid, urls: { page: 'Page 2' } }],
    ['a reference to an undeclared taxonomy', { ...valid, collections: { pages, blog: blogWithContent } }],
    [
      'a reference without any taxonomy declared',
      { ...valid, taxonomies: undefined, collections: { blog: blogWithContent } },
    ],
  ])('throws InvalidConfigError on %s', (_, input) => {
    // Runtime validation of what the types already reject: configs are loaded from user files.
    expect(() => parseConfig(input)).toThrow(InvalidConfigError);
  });
});

describe('defineConfig: references and URLs', () => {
  it('names the collection, its field and the undeclared taxonomy a reference points to', () => {
    expect(() => parseConfig({ ...valid, collections: { pages, blog: blogWithContent } })).toThrow(
      'collection "blog": field "authors" references the taxonomy "authors", which `taxonomies` does not declare',
    );
  });

  it('names the two collections sharing an entry name, and the two taxonomies sharing a pages base', () => {
    const twin = defineCollection({ ...pages, base: 'twin' });
    const topics = defineTaxonomy(['bot'], { pages: { base: 'topics' } });

    expect(() => parseConfig({ ...valid, collections: { pages, twin } })).toThrow(
      /collections "pages" and "twin" share the entry name/,
    );
    expect(() => parseConfig({ ...valid, taxonomies: { topics, subjects: topics } })).toThrow(
      /taxonomies "topics" and "subjects" share the pages base "topics"/,
    );
  });

  it('refuses the pages of a taxonomy listing a collection nobody declared', () => {
    const topics = defineTaxonomy(['bot'], { pages: { base: 'topics', collections: ['blog', 'blgo'] } });

    expect(() => parseConfig({ ...valid, taxonomies: { topics } })).toThrow(
      /taxonomy "topics": `pages.collections` names "blgo", which `collections` does not declare/,
    );
  });

  it('names the URL option to fix, as the URL builder reads it', () => {
    expect(() => parseConfig({ ...valid, urls: { page: 'Page 2' } })).toThrow(/`urls`: page must be a name/);
  });
});

describe('defineConfig: messages', () => {
  it('keeps the messages folder and the declared runtime', () => {
    const config = defineConfig({ ...valid, messages: { directory: 'messages', runtime: 'use-intl' } });

    expect(config.messages).toEqual({ directory: 'messages', runtime: 'use-intl' });
  });

  it('keeps the schema module, a file of the folder', () => {
    const config = defineConfig({ ...valid, messages: { directory: 'messages', schema: 'schema.ts' } });

    expect(config.messages).toEqual({ directory: 'messages', schema: 'schema.ts' });
  });

  it.each([
    ['an absolute folder', { directory: '/messages' }],
    ['a parent folder', { directory: '../messages' }],
    ['an empty folder', { directory: '' }],
    ['an unknown runtime', { directory: 'messages', runtime: 'i18next' }],
    ['a schema outside the folder', { directory: 'messages', schema: '../schema.ts' }],
    ['a schema that is not a TypeScript module', { directory: 'messages', schema: 'schema.json' }],
    ['a schema named after a locale', { directory: 'messages', schema: 'fr.ts' }],
  ])('throws InvalidConfigError on %s', (_, messages) => {
    expect(() => parseConfig({ ...valid, messages })).toThrow(InvalidConfigError);
  });
});

describe('defineConfig: MDX components', () => {
  it('accepts named and default exports with immutable options', () => {
    const mdx = {
      runtime: 'next',
      clientComponents: {
        Questions: './components/questions',
        Chart: { from: './components/chart', export: 'default', ssr: false },
      },
    } as const;

    const config = defineConfig({ ...valid, mdx });

    expect(config.mdx).toEqual(mdx);
    expect(Object.isFrozen(config.mdx?.clientComponents)).toBe(true);
    expect(Object.isFrozen(config.mdx?.clientComponents['Chart'])).toBe(true);
  });

  it.each([
    { runtime: 'unknown', clientComponents: {} },
    { runtime: 'next', clientComponents: { 'Questions.Item': './components/questions' } },
    { runtime: 'next', clientComponents: { Questions: '../components/questions' } },
    { runtime: 'next', clientComponents: { Questions: 'https://example.com/questions.js' } },
    { runtime: 'next', clientComponents: { Questions: { export: 'Questions' } } },
    { runtime: 'next', clientComponents: { Questions: { from: './components/questions', ssr: 'false' } } },
    { runtime: 'next', clientComponents: { Questions: { from: './components/questions', export: 'the-list' } } },
    { runtime: 'next', clientComponents: { Questions: { from: './components/questions', export: 3 } } },
  ])('rejects invalid client module declarations (%j)', (mdx) => {
    expect(() => parseConfig({ ...valid, mdx })).toThrow(/`mdx/);
  });

  it('accepts isolated evaluation limits and forwards them to the content source', () => {
    // The least of each.
    const evaluation = { timeoutMs: 1, memoryLimitMb: 8 };

    const config = defineConfig({
      ...valid,
      mdx: { runtime: 'next', clientComponents: {}, evaluation },
    });

    expect(config.mdx?.evaluation).toEqual(evaluation);
    expect(config.source.evaluation).toBe(config.mdx?.evaluation);
    expect(Object.isFrozen(config.mdx?.evaluation)).toBe(true);
  });

  it.each([
    { evaluation: [] },
    { evaluation: { timeoutMs: 0 } },
    { evaluation: { timeoutMs: -1 } },
    { evaluation: { timeoutMs: 1.5 } },
    { evaluation: { timeoutMs: '100' } },
    { evaluation: { memoryLimitMb: 0 } },
    { evaluation: { memoryLimitMb: 7 } },
    { evaluation: { memoryLimitMb: -32 } },
    { evaluation: { memoryLimitMb: 32.5 } },
    { evaluation: { memoryLimitMb: '32' } },
  ])('rejects invalid isolated evaluation limits (%j)', (mdx) => {
    expect(() => parseConfig({ ...valid, mdx: { runtime: 'next', clientComponents: {}, ...mdx } })).toThrow(
      /`mdx\.evaluation/,
    );
  });

  it.each([
    [{}, 'auto'],
    [{ languages: 'auto' }, 'auto'],
    [{ languages: 'auto-optimized' }, 'auto-optimized'],
    [{ languages: ['ts', 'sh'] }, ['ts', 'sh']],
  ] as const)('keeps the languages code blocks are colored in (%j)', (highlight, languages) => {
    const config = defineConfig({ ...valid, mdx: { runtime: 'next', clientComponents: {}, highlight } });

    expect(config.mdx?.highlight).toEqual({ languages });
    expect(Object.isFrozen(config.mdx?.highlight?.languages)).toBe(true);
  });

  it.each([
    [],
    { languages: 'optimized' },
    { languages: [] },
    { languages: ['ts', ''] },
    { languages: ['ts', ' '] },
    { languages: ['ts', 1] },
    { languages: ['ts', 'sh', 'ts'] },
  ])('rejects invalid languages for code blocks (%j)', (highlight) => {
    expect(() => parseConfig({ ...valid, mdx: { runtime: 'next', clientComponents: {}, highlight } })).toThrow(
      /`mdx\.highlight/,
    );
  });

  it('reserves the generated MDX module only when configured', () => {
    const collections = { mdx: pages, blog };

    expect(defineConfig({ ...valid, collections }).collections['mdx']).toBe(pages);
    expect(() => defineConfig({ ...valid, collections, mdx: { runtime: 'next', clientComponents: {} } })).toThrow(
      /"mdx" is reserved/,
    );
  });

  it('keeps code groups as stable markers, without localized labels', () => {
    const mdx = {
      runtime: 'next',
      clientComponents: {},
      codeGroups: {
        'package-manager': { tabs: ['npm', 'pnpm'], remembered: true },
        routes: { tabs: ['one-route', 'route-per-base'] },
      },
    } as const;

    expect(defineConfig({ ...valid, mdx }).mdx?.codeGroups).toEqual(mdx.codeGroups);
  });

  it.each([
    { codeGroups: [] },
    { codeGroups: { Routes: { tabs: ['one-route'] } } },
    { codeGroups: { routes: { tabs: [] } } },
    { codeGroups: { routes: { tabs: 'one-route' } } },
    { codeGroups: { routes: { tabs: ['one-route', 'one-route'] } } },
    { codeGroups: { routes: { tabs: ['one-route', 'One route'] } } },
    { codeGroups: { routes: { tabs: ['one-route'], remembered: 'yes' } } },
    { codeGroups: { routes: { tabs: ['npm'] }, managers: { tabs: ['pnpm', 'npm'] } } },
  ])('rejects an invalid code group declaration (%j)', (codeGroups) => {
    expect(() => parseConfig({ ...valid, mdx: { runtime: 'next', clientComponents: {}, ...codeGroups } })).toThrow(
      /`mdx.codeGroups/,
    );
  });
});

describe('defineConfig: navigation', () => {
  const metadata = { title: 'title' } as const;

  const titled = {
    pages: defineCollection({ ...pages, messages: { path: ['title'] }, metadata }),
    blog: defineCollection({ ...blog, messages: { category: ['title'], subcategory: ['title'] }, metadata }),
    bios: defineCollection({ entry: 'bio', base: '', grammar: [locale(), slug()], mounted: false, metadata }),
  };

  const withNavigation = (navigation: unknown, collections: FigatellultimateConfig['collections'] = titled) =>
    parseConfig({ ...valid, collections, messages: { directory: 'messages' }, navigation });

  it('keeps a valid navigation, frozen', () => {
    const config = withNavigation([
      { collection: 'pages', depth: 1 },
      { collection: 'blog', depth: 2, label: 'nav.blog' },
    ]);

    expect(config.navigation).toEqual([
      { collection: 'pages', depth: 1 },
      { collection: 'blog', depth: 2, label: 'nav.blog' },
    ]);
    expect(Object.isFrozen(config.navigation)).toBe(true);
  });

  it("keeps `menus: false`: the collection's sections are links, not menus", () => {
    const config = withNavigation([{ collection: 'pages', depth: 1, menus: false }]);

    expect(config.navigation).toEqual([{ collection: 'pages', depth: 1, menus: false }]);
  });

  it('keeps the entries it leaves out, by key or key prefix, frozen', () => {
    const config = withNavigation([{ collection: 'pages', depth: 1, exclude: ['archive', 'legal/*'] }]);

    expect(config.navigation).toEqual([{ collection: 'pages', depth: 1, exclude: ['archive', 'legal/*'] }]);
    expect(Object.isFrozen(config.navigation?.[0]?.exclude)).toBe(true);
  });

  it('accepts depth 0 without any title: only the entries at the root', () => {
    const plain = { pages: defineCollection({ ...pages, metadata }), blog };

    expect(() => withNavigation([{ collection: 'pages', depth: 0 }], plain)).not.toThrow();
  });

  it('requires metadata.title: entries are labelled by their title', () => {
    expect(() => withNavigation([{ collection: 'pages', depth: 0 }], { pages, blog })).toThrow(/metadata.title/);
  });

  it.each([
    ['an unknown collection', [{ collection: 'docs', depth: 1 }], /unknown collection "docs"/],
    ['a collection without pages', [{ collection: 'bios', depth: 0 }], /"bios" is unmounted: its entries have no page/],
    [
      'a collection twice',
      [
        { collection: 'pages', depth: 1 },
        { collection: 'pages', depth: 0 },
      ],
      /twice/,
    ],
    ['a negative depth', [{ collection: 'pages', depth: -1 }], /depth/],
    ['a fractional depth', [{ collection: 'pages', depth: 1.5 }], /depth/],
    ['an empty label', [{ collection: 'blog', depth: 0, label: '' }], /label/],
    ['not a list', { pages: 1 }, /list/],
    ['menus that is not a boolean', [{ collection: 'pages', depth: 1, menus: 'no' }], /menus/],
    ['exclusions that are not a list', [{ collection: 'pages', depth: 1, exclude: 'archive' }], /exclude/],
    ['an invalid exclusion', [{ collection: 'pages', depth: 1, exclude: ['legal/*', '/archive'] }], /exclude/],
  ])('throws on %s', (_, navigation, message) => {
    expect(() => withNavigation(navigation)).toThrow(message);
  });

  it('requires a title for every segment the depth reaches', () => {
    const untitled = {
      pages: defineCollection({ ...pages, metadata }),
      blog: defineCollection({ ...blog, messages: { category: ['title'] }, metadata }),
    };

    // Depth 1 only reaches the category: fine.
    expect(() => withNavigation([{ collection: 'blog', depth: 1 }], untitled)).not.toThrow();
    expect(() => withNavigation([{ collection: 'blog', depth: 2 }], untitled)).toThrow(
      /blog: segment "subcategory" needs a "title" message/,
    );
    expect(() => withNavigation([{ collection: 'pages', depth: 1 }], untitled)).toThrow(/segment "path"/);
  });

  it('requires messages for labels and titles', () => {
    expect(() =>
      defineConfig({ ...valid, collections: titled, navigation: [{ collection: 'pages', depth: 1 }] }),
    ).toThrow(/needs `messages`/);
  });
});

describe('defineConfig: folder page labels', () => {
  it('requires a title message at every folder level when messages are enabled', () => {
    const untitled = defineCollection({
      ...blog,
      messages: { category: ['title'] },
      folderPages: { levels: ['category', 'subcategory'] },
    });

    expect(() =>
      parseConfig({ ...valid, collections: { blog: untitled }, messages: { directory: 'messages' } }),
    ).toThrow(/folderPages level "subcategory" needs a "title" message/);

    const titled = defineCollection({
      ...blog,
      messages: { category: ['title'], subcategory: ['title'] },
      folderPages: { levels: ['category', 'subcategory'] },
    });

    expect(() =>
      parseConfig({ ...valid, collections: { blog: titled }, messages: { directory: 'messages' } }),
    ).not.toThrow();
  });
});

describe("defineConfig: a taxonomy's content", () => {
  const authors = defineTaxonomy(['gustave'], { pages: { base: 'authors' }, content: 'authorBios' });

  const bios = (extra: Record<string, unknown> = {}) =>
    defineCollection({
      entry: 'authorBio',
      base: '',
      grammar: [locale(), slug()],
      mounted: false,
      ...extra,
    });

  it('accepts an unmounted collection keyed by term', () => {
    const config = defineConfig({
      ...valid,
      collections: { pages, blog, authorBios: bios() },
      taxonomies: { authors },
    });

    expect(config.taxonomies?.['authors']?.content).toBe('authorBios');
  });

  it.each([
    ['an undeclared collection', { pages, blog }, 'is not a declared collection'],
    ['a mounted collection', { pages, blog, authorBios: bios({ mounted: true }) }, 'must be unmounted'],
    [
      'a collection with folders',
      {
        pages,
        blog,
        authorBios: defineCollection({
          entry: 'authorBio',
          base: '',
          grammar: [segment('team'), locale(), slug()],
          mounted: false,
        }),
      },
      'must be keyed by term',
    ],
  ])('throws InvalidConfigError on %s, with what to do', (_, collections, problem) => {
    expect(() => parseConfig({ ...valid, collections, taxonomies: { authors } })).toThrow(problem);
  });

  it('rejects entry types that collide with generated folder and term page types', () => {
    expect(() =>
      parseConfig({ ...valid, collections: { blog: defineCollection({ ...blog, entry: 'blogFolder' }) } }),
    ).toThrow(/collides with generated type "BlogFolder"/);
    expect(() =>
      parseConfig({
        ...valid,
        collections: { blog: defineCollection({ ...blog, entry: 'authorsTermPage' }) },
        taxonomies: { authors: defineTaxonomy(['ada'], { pages: { base: 'authors' } }) },
      }),
    ).toThrow(/collides with generated type "AuthorsTermPage"/);
    expect(() =>
      parseConfig({
        ...valid,
        collections: { blog: defineCollection({ ...blog, entry: 'authorsTermList' }) },
        taxonomies: { authors: defineTaxonomy(['ada'], { pages: { base: 'authors', root: 'list' } }) },
      }),
    ).toThrow(/collides with generated type "AuthorsTermList"/);
  });

  it.each([
    ['another collection', { blogPosts: blog, blogposts: pages }, /"blogposts" differs from "blogPosts" by its case/],
    ['a generated module', { siTe: pages }, /"siTe" differs from "site" by its case/],
  ])('rejects a collection whose generated folder is the one of %s on macOS and Windows', (_, collections, message) => {
    expect(() => parseConfig({ ...valid, collections })).toThrow(message);
  });

  it('rejects reserved collection name "site" that collides with generated site/index', () => {
    expect(() => parseConfig({ ...valid, collections: { site: pages } })).toThrow(/reserved/i);
  });
});

describe('defineConfig: search.filters', () => {
  it('validates, freezes and matches search filter scopes by collection and key patterns', () => {
    const config = defineConfig({
      ...valid,
      search: {
        filters: {
          docs: { collection: 'pages', include: ['docs', 'docs/*'], exclude: ['docs/internal/*'] },
          blog: { collection: 'blog' },
        },
      },
    });

    expect(Object.isFrozen(config.search)).toBe(true);
    expect(Object.isFrozen(config.search?.filters)).toBe(true);
    expect(searchScopesOf(config.search?.filters, { collection: 'pages', key: 'docs' })).toEqual(['docs']);
    expect(searchScopesOf(config.search?.filters, { collection: 'pages', key: 'docs/search' })).toEqual(['docs']);
    expect(searchScopesOf(config.search?.filters, { collection: 'pages', key: 'docs/internal/draft' })).toEqual([]);
    expect(searchScopesOf(config.search?.filters, { collection: 'pages', key: 'about' })).toEqual([]);
    expect(searchScopesOf(config.search?.filters, { collection: 'blog', key: 'news/launch' })).toEqual(['blog']);
    expect(searchScopesOf(undefined, { collection: 'blog', key: 'news/launch' })).toEqual([]);
  });

  it('rejects invalid filter names, unknown/unmounted/non-searchable collections and bad patterns', () => {
    const hidden = defineCollection({ ...pages, entry: 'landing', base: 'lp', searchable: false });
    const unmounted = defineCollection({ entry: 'bio', base: '', grammar: [locale(), slug()], mounted: false });

    expect(() => parseConfig({ ...valid, search: { filters: { BadName: { collection: 'blog' } } } })).toThrow(
      InvalidConfigError,
    );
    expect(() => parseConfig({ ...valid, search: { filters: { docs: { collection: 'ghost' } } } })).toThrow(
      /unknown collection "ghost"/,
    );
    expect(() =>
      parseConfig({
        ...valid,
        collections: { ...valid.collections, hidden },
        search: { filters: { lp: { collection: 'hidden' } } },
      }),
    ).toThrow(/searchable: false/);
    expect(() =>
      parseConfig({
        ...valid,
        collections: { ...valid.collections, unmounted },
        search: { filters: { bios: { collection: 'unmounted' } } },
      }),
    ).toThrow(/unmounted/);
    expect(() =>
      parseConfig({ ...valid, search: { filters: { docs: { collection: 'pages', include: [] } } } }),
    ).toThrow(/include must list non-empty/);
  });

  it('preserves prototype methods and private fields of a class-based ContentSource when mdx.evaluation is set', async () => {
    class ClassSource implements ContentSource {
      readonly #dir: string;

      constructor(dir: string) {
        this.#dir = dir;
      }

      directories(): Promise<Readonly<Record<string, string>>> {
        return Promise.resolve({ pages: this.#dir });
      }

      async *documents(): AsyncIterable<never> {
        // empty
      }

      reads(collection: string, sourcePath: string): boolean {
        return sourcePath.startsWith(`${this.#dir}/${collection}`);
      }

      validate(_: string, sourcePath: string) {
        return Promise.resolve(ok({ dir: this.#dir, sourcePath }));
      }

      watch(onChange: () => void) {
        onChange();

        return Promise.resolve({ stop: () => Promise.resolve() });
      }

      typeSource(collection: string, fromDirectory: string) {
        return { imports: [], type: `${fromDirectory}/${this.#dir}/${collection}` };
      }
    }

    const configured = defineConfig({
      ...valid,
      source: new ClassSource('content/pages'),
      mdx: { runtime: 'next', clientComponents: {}, evaluation: { timeoutMs: 250, memoryLimitMb: 64 } },
    });

    expect(configured.source.evaluation).toEqual({ timeoutMs: 250, memoryLimitMb: 64 });
    expect(await configured.source.directories()).toEqual({ pages: 'content/pages' });
    expect(configured.source.reads?.('a', 'content/pages/a.mdx')).toBe(true);
    expect(configured.source.reads?.('b', 'content/pages/a.mdx')).toBe(false);
    expect(await configured.source.validate?.('pages', 'a.mdx', {})).toEqual(
      ok({ dir: 'content/pages', sourcePath: 'a.mdx' }),
    );
    expect(configured.source.typeSource?.('pages', '..')).toEqual({ imports: [], type: '../content/pages/pages' });
    const changed = vi.fn();

    await configured.source.watch?.(changed);
    expect(changed).toHaveBeenCalledOnce();
    expect(() => parseConfig(configured)).not.toThrow();
  });
});
