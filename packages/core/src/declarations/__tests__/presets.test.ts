import { describe, expect, it } from 'vitest';

import { defineConfig } from '../../config.js';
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
    expect(config.collections['blog']?.related).toEqual({ limit: 3, weights: { tags: 2, authors: 1 } });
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

  it('allows partial folder pagination without leaf level and defaults authors.perPage to 12', () => {
    const blog = blogPreset({
      pagination: { root: 4 },
      authors: { terms: ['igor'] },
    });

    expect(blog.collections['blog']?.folderPages).toMatchObject({ perPage: { root: 4 } });
    expect(blog.collections['blog']?.folderPages?.index).toBeUndefined();
    expect(blog.taxonomies['authors']?.pages).toMatchObject({ perPage: 12, index: 'author-listing' });
  });
});
