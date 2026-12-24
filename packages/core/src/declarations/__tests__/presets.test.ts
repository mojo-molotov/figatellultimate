import { describe, expect, it } from 'vitest';

import { defineConfig } from '../../config.js';
import type { MetadataFields } from '../collection.js';
import { defineLocales } from '../locales.js';
import { blogPreset, landingPagesCollection, pagesCollection } from '../presets.js';

const stubSource = {
  directories: () => Promise.resolve({}),
  async *documents() {
    // empty
  },
};

describe('presets', () => {
  it.each([
    ['pagesCollection', (strict: boolean) => pagesCollection({ strict })],
    ['landingPagesCollection', (strict: boolean) => landingPagesCollection({ strict })],
    ['blogPreset', (strict: boolean) => blogPreset({ strict }).collections['blog']],
  ])('%s passes strict to its collection, and follows the locales without it', (_, declare) => {
    expect(declare(false)?.strict).toBe(false);
    expect(declare(true)?.strict).toBe(true);
    expect(pagesCollection().strict).toBeNull();
  });

  it('landing pages take another segment and another separator', () => {
    const { grammar, route } = landingPagesCollection({ segmentName: 'campaign', separator: '--' });

    expect(grammar[0]).toMatchObject({ kind: 'segment', name: 'campaign' });
    expect(route).toEqual([{ kind: 'join', separator: '--', names: ['campaign', 'slug'] }]);
    expect(landingPagesCollection().route).toEqual([{ kind: 'join', separator: '-', names: ['category', 'slug'] }]);
  });

  const shared = ['cover'];
  const reserved = ['drafts/*'];
  const testOnly = ['tests/*'];
  const llms = { include: ['docs/*'] };

  it.each([
    [
      'pagesCollection',
      (options: object) => pagesCollection(options),
      { entry: 'sheet', shared, reserved, testOnly, llms, searchable: false, indexed: false, draft: 'hidden' },
      { entry: 'page', shared: [], reserved: [], testOnly: [], llms: null, searchable: true, indexed: true },
    ],
    [
      'landingPagesCollection',
      (options: object) => landingPagesCollection(options),
      { entry: 'offer', shared, reserved, testOnly, searchable: true, indexed: false, draft: 'hidden' },
      { entry: 'landingPage', shared: [], reserved: [], testOnly: [], searchable: false, indexed: true },
    ],
    [
      'blogPreset',
      (options: object) => blogPreset(options).collections['blog'],
      { entry: 'article', shared, indexed: false, draft: 'hidden' },
      { entry: 'blogPost', shared: [], indexed: true },
    ],
  ])('%s passes on every option it is given, and has its defaults without them', (_, declare, given, defaults) => {
    expect(declare(given)).toMatchObject(given);
    expect(declare({})).toMatchObject({ ...defaults, draft: 'draft' });
  });

  it.each([
    ['pagesCollection', (metadata?: MetadataFields) => pagesCollection({ metadata }).metadata],
    ['landingPagesCollection', (metadata?: MetadataFields) => landingPagesCollection({ metadata }).metadata],
    ['blogPreset', (metadata?: MetadataFields) => blogPreset({ metadata }).collections['blog']?.metadata],
  ])('%s reads a page’s title, description and image by default, the fields given completing them', (_, fieldsOf) => {
    expect(fieldsOf()).toMatchObject({ title: 'title', description: 'description', image: 'image' });
    expect(fieldsOf({ image: 'cover', canonical: 'original' })).toMatchObject({
      title: 'title',
      description: 'description',
      image: 'cover',
      canonical: 'original',
    });
  });

  it('builds a complete blog preset with collections, taxonomies, authorBios and navigation', () => {
    const blog = blogPreset({
      metadata: {
        title: 'title',
        description: 'metadescription',
        image: 'featuredPictureUrl',
        modifiedTime: 'updated',
        robots: 'robots',
        canonical: 'canonical',
      },
      shared: ['featuredPictureUrl', 'date', 'authors', 'tags', 'updated', 'series', 'seriesOrder'],
      pagination: { root: 4, category: 2, subcategory: 6 },
      images: { maquis: '/covers/maquis.jpeg' },
      tags: ['typescript', 'nextjs'],
      authors: {
        terms: { igor: { avatar: '/authors/igor.jpeg' } },
        perPage: 12,
        bios: true,
      },
      series: { terms: ['type-discipline'], orderField: 'seriesOrder' },
      navLabel: 'nav.blog',
    });

    const config = defineConfig({
      locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
      splitRoutes: true,
      collections: {
        pages: pagesCollection({
          metadata: { title: 'title', description: 'metadescription', order: 'order' },
          llms: { include: ['docs', 'docs/*'], exclude: 'llmExclude' },
        }),
        ...blog.collections,
        landingPages: landingPagesCollection({ metadata: { title: 'title' } }),
      },
      taxonomies: { ...blog.taxonomies },
      navigation: [{ collection: 'pages', depth: 1, menus: false }, ...blog.navigation],
      messages: { directory: 'messages', schema: 'schema.ts', runtime: 'use-intl' },
      source: stubSource,
    });

    expect(Object.keys(config.collections)).toEqual(['pages', 'blog', 'authorBios', 'landingPages']);
    expect(Object.keys(config.taxonomies ?? {})).toEqual(['tags', 'authors', 'series']);
    expect(config.collections['blog']?.folderPages).toMatchObject({
      root: true,
      levels: ['category', 'subcategory'],
      index: 'listing',
      perPage: { root: 4, category: 2, subcategory: 6 },
    });
    expect(config.collections['blog']?.related).toEqual({
      mode: 'auto',
      limit: 3,
      weights: { tags: 2, authors: 1 },
    });
    expect(config.collections['authorBios']?.mounted).toBe(false);
    expect(config.collections['landingPages']?.searchable).toBe(false);
    expect(config.taxonomies?.['authors']?.content).toBe('authorBios');
    expect(config.taxonomies?.['series']?.ordered).toBe('seriesOrder');
    expect(config.navigation).toEqual([
      { collection: 'pages', depth: 1, menus: false },
      { collection: 'blog', depth: 2, label: 'nav.blog' },
    ]);
  });

  it('supports a flat blog without levels or taxonomies', () => {
    const blog = blogPreset({ levels: [] });

    expect(blog.collections['blog']?.folderPages).toBeNull();
    expect(blog.collections['blog']?.related).toBeNull();
    expect(blog.taxonomies).toEqual({});
    expect(blog.navigation).toEqual([]);
  });

  it.each<[string, Parameters<typeof blogPreset>[0], (blog: ReturnType<typeof blogPreset>) => unknown, unknown]>([
    [
      'a pagination given as a number paginates the root and every level, with a listing index',
      { pagination: 5 },
      (blog) => blog.collections['blog']?.folderPages,
      expect.objectContaining({ perPage: { root: 5, category: 5, subcategory: 5 }, index: 'listing' }),
    ],
    [
      'the folders keep their covers, and take no index of their own',
      { images: { maquis: '/covers/maquis.jpeg' } },
      (blog) => [blog.collections['blog']?.folderPages?.images, blog.collections['blog']?.indexForbiddenUnder],
      [{ maquis: '/covers/maquis.jpeg' }, ['category', 'subcategory']],
    ],
    [
      'the list of tags alone given to LLMs names its terms, their pages staying out',
      { tags: { terms: ['nextjs'], pages: { root: { llms: true } } } },
      (blog) => {
        const pages = blog.taxonomies['tags']?.pages;

        return [pages?.metadata, pages?.llms];
      },
      [{ title: 'label' }, undefined],
    ],
    [
      'folderPages: false leaves the blog without folder pages, and without their messages',
      { folderPages: false },
      (blog) => [blog.collections['blog']?.folderPages, blog.collections['blog']?.messages],
      [null, {}],
    ],
    [
      'related: false relates nothing, even with tags and authors',
      { related: false, tags: ['nextjs'], authors: { terms: ['igor'] } },
      (blog) => blog.collections['blog']?.related,
      null,
    ],
    [
      'pages: false leaves the tags without pages',
      { tags: { terms: ['nextjs'], pages: false } },
      (blog) => blog.taxonomies['tags']?.pages,
      null,
    ],
    [
      'tags have pages by default, out of the search engines, the sitemap and the LLM artifacts',
      { tags: ['nextjs'] },
      (blog) => blog.taxonomies['tags']?.pages,
      {
        base: 'tags',
        perPage: 12,
        index: 'tag-listing',
        collections: ['blog'],
        indexed: false,
        root: { title: 'ui.facets.tags.list' },
      },
    ],
    [
      'tag pages take their own options, and their description from the messages that hold one',
      {
        name: 'news',
        tags: {
          terms: ['nextjs'],
          messages: ['label', 'description'],
          pages: { base: 'topics', perPage: 3, index: 'topic-listing', indexed: true, llms: true, root: 'own' },
        },
      },
      (blog) => blog.taxonomies['tags']?.pages,
      {
        base: 'topics',
        perPage: 3,
        index: 'topic-listing',
        collections: ['news'],
        metadata: { title: 'label', description: 'description' },
        llms: true,
        root: 'own',
      },
    ],
    [
      'tag pages asked into the sitemap stay out of it with a blog that is out, LLMs being apart',
      {
        tags: { terms: ['nextjs'], pages: { indexed: true, llms: true, root: { indexed: true, llms: true } } },
        indexed: false,
      },
      (blog) => {
        const pages = blog.taxonomies['tags']?.pages;

        return [pages?.indexed, pages?.llms, pages?.root];
      },
      [false, true, { title: 'ui.facets.tags.list', indexed: false, llms: true }],
    ],
    [
      'a renamed tags field is the reference, the related weight and the metadata field',
      { tags: { terms: ['nextjs'], field: 'topics' } },
      (blog) => [
        blog.collections['blog']?.references,
        blog.collections['blog']?.related?.weights,
        blog.collections['blog']?.metadata.tags,
      ],
      [{ topics: 'tags' }, { topics: 2 }, 'topics'],
    ],
    ['draft: null declares no draft field', { draft: null }, (blog) => blog.collections['blog']?.draft, null],
    [
      'bios named in the plural name their entry in the singular',
      { authors: { terms: ['igor'], bios: 'authorProfiles' } },
      (blog) => [blog.collections['authorProfiles']?.entry, blog.taxonomies['authors']?.content],
      ['authorProfile', 'authorProfiles'],
    ],
    [
      'bios named otherwise name their entry with an Entry suffix',
      { authors: { terms: ['igor'], bios: 'authorText' } },
      (blog) => blog.collections['authorText']?.entry,
      'authorTextEntry',
    ],
    [
      'a series without a description has no description for its pages',
      { series: { terms: ['vigils'], messages: ['title'] } },
      (blog) => blog.taxonomies['series']?.pages,
      { base: 'series', collections: ['blog'] },
    ],
  ])('%s', (_, options, select, expected) => {
    expect(select(blogPreset(options))).toEqual(expected);
  });

  it('refuses an index without a paginated leaf level, which only a paginated listing has', () => {
    expect(() => blogPreset({ pagination: { root: 4 }, index: 'by-folder' })).toThrow(
      /folderPages\.index needs the level listing entries \("subcategory"\)/,
    );
  });

  it('allows partial folder pagination without leaf level and defaults authors.perPage to 12', () => {
    const blog = blogPreset({
      pagination: { root: 4 },
      authors: { terms: ['igor'] },
    });

    expect(blog.collections['blog']?.folderPages).toMatchObject({ perPage: { root: 4 } });
    expect(blog.collections['blog']?.folderPages?.index).toBeUndefined();
    expect(blog.taxonomies['authors']?.pages).toMatchObject({ perPage: 12, index: 'author-listing' });
  });

  it('propagates indexed: false to blog, authors and series pages while keeping authorBios unmounted without SEO fields', () => {
    const blog = blogPreset({
      indexed: false,
      authors: { terms: ['igor'], bios: true },
      series: { terms: ['vigils'] },
    });

    expect(blog.collections['blog']?.indexed).toBe(false);
    expect(blog.taxonomies['authors']?.pages?.indexed).toBe(false);
    expect(blog.taxonomies['series']?.pages?.indexed).toBe(false);
    expect(blog.collections['authorBios']).toMatchObject({ mounted: false, searchable: false, metadata: {} });
  });
});
