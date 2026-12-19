// The generated `lastmod` and `noindex` of every mounted URL, run: written to a disposable folder.
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { FileSystem } from '@japa/file-system';
import {
  analyze,
  assemble,
  defineCollection,
  defineConfig,
  defineLocales,
  defineTaxonomy,
  locale,
  segment,
  slug,
  type ContentSource,
} from '@figatellultimate/core';
import * as v from 'valibot';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { emit } from '../index.js';

const source: ContentSource = {
  directories: () => Promise.resolve({ blog: 'content/blog' }),
  async *documents() {
    yield* [];
    await Promise.resolve();
  },
};

const config = defineConfig({
  locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
  collections: {
    blog: defineCollection({
      entry: 'blogPost',
      base: 'blog',
      grammar: [segment('category'), locale(), slug()],
      metadata: {
        title: 'title',
        publishedTime: 'date',
        modifiedTime: 'updated',
        robots: 'robots',
        canonical: 'canonical',
        schema: 'BlogPosting',
      },
      references: { authors: 'authors' },
      folderPages: { root: true, levels: ['category'] },
    }),
  },
  taxonomies: { authors: defineTaxonomy(['gustave'], { pages: { base: 'authors' } }) },
  source,
  splitRoutes: false,
});

/**
 * a: published then updated; b: newer, but `noindex`; c: in another category, published only; d: beside c, written
 * after it as text but earlier as a moment (01:00 in Tokyo is the day before in UTC); e: undated, the same text as a.
 */
const DOCUMENTS = [
  { sourcePath: 'news/a.mdx', data: { date: '2026-01-01', updated: '2026-02-01' } },
  { sourcePath: 'news/b.mdx', data: { date: '2026-03-01', robots: 'noindex, nofollow' } },
  { sourcePath: 'guides/c.mdx', data: { date: '2026-01-15' } },
  { sourcePath: 'guides/d.mdx', data: { date: '2026-01-15 01:00+09:00' } },
  { sourcePath: 'reprints/e.mdx', data: { canonical: '/blog/news/a' } },
] as const;

const Item = v.looseObject({
  url: v.string(),
  modified: v.optional(v.string()),
  indexed: v.boolean(),
  searchable: v.boolean(),
  canonical: v.optional(v.string()),
});

const UrlsModule = v.looseObject({ mountedUrls: v.array(Item), metadataFields: v.record(v.string(), v.unknown()) });

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));
let urls: v.InferOutput<typeof UrlsModule>;
const item = (url: string) => urls.mountedUrls.find((candidate) => candidate.url === url);

beforeAll(async () => {
  const sources = DOCUMENTS.map(({ sourcePath }) => ({ collection: 'blog', sourcePath }));

  const assembly = assemble({
    analysis: analyze({ locales: config.locales, collections: config.collections, sources }),
    documents: DOCUMENTS.map(({ sourcePath, data }) => ({
      collection: 'blog',
      sourcePath,
      data: { title: sourcePath, authors: ['gustave'], ...data },
      body: '',
    })),
    sourceDiagnostics: [],
    collections: config.collections,
    taxonomies: config.taxonomies ?? {},
    environment: { drafts: 'include', testContent: 'include' },
  });

  // Precondition: the scenario is valid, so every file is generated.
  expect(assembly.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);

  for (const file of emit({ config, assembly, outputDirectory: folder.basePath }))
    await folder.create(file.path, file.contents);

  urls = v.parse(UrlsModule, await import(pathToFileURL(join(folder.basePath, 'urls', 'index.js')).href));
});
afterAll(() => folder.cleanup());

describe('generated lastmod and noindex', () => {
  it('dates an entry by its modification date, else its publication date @allure.label.tag:seo', () => {
    expect(item('/blog/news/a')).toMatchObject({ modified: '2026-02-01', indexed: true, searchable: true });
    expect(item('/blog/guides/c')).toMatchObject({ modified: '2026-01-15', indexed: true });
  });

  it('keeps a noindex entry mounted, but neither indexed nor searchable @allure.label.severity:critical @allure.label.tag:seo', () => {
    expect(item('/blog/news/b')).toMatchObject({ modified: '2026-03-01', indexed: false, searchable: false });
  });

  it('carries a declared canonical, on its own page only @allure.label.tag:seo', () => {
    expect(item('/blog/reprints/e')).toMatchObject({ canonical: '/blog/news/a', indexed: true, searchable: true });
    expect(urls.mountedUrls.filter((mounted) => 'canonical' in mounted).map(({ url }) => url)).toEqual([
      '/blog/reprints/e',
    ]);
  });

  it('dates a folder or a term page by its newest indexed entry, newest as a moment, never as a text @allure.label.tag:seo', () => {
    // b is newer, but noindex: it does not date the pages listing it.
    expect(item('/blog/news')).toMatchObject({ modified: '2026-02-01', indexed: true });
    expect(item('/blog/guides')).toMatchObject({ modified: '2026-01-15' });
    expect(item('/blog')).toMatchObject({ modified: '2026-02-01' });
    expect(item('/authors/gustave')).toMatchObject({ modified: '2026-02-01', indexed: true });
  });

  it('carries the SEO fields in metadataFields @allure.label.tag:seo', () => {
    expect(urls.metadataFields['blog']).toMatchObject({
      modifiedTime: 'updated',
      robots: 'robots',
      schema: 'BlogPosting',
    });
  });

  it('supports collection-level and taxonomy-level indexed: false plus per-page noindex frontmatter overrides @allure.label.severity:critical @allure.label.tag:seo', async () => {
    const noindexConfig = defineConfig({
      locales: defineLocales({ list: ['fr'], default: 'fr' }),
      collections: {
        blog: defineCollection({
          entry: 'blogPost',
          base: 'blog',
          grammar: [segment('category'), locale(), slug()],
          metadata: { title: 'title', publishedTime: 'date', robots: 'robots', noindex: 'noindex' },
          references: { authors: 'authors' },
          folderPages: { root: true, levels: ['category'] },
          indexed: false,
        }),
      },
      taxonomies: { authors: defineTaxonomy(['gustave'], { pages: { base: 'authors', indexed: false } }) },
      source,
      splitRoutes: false,
    });

    const docs = [
      { sourcePath: 'news/default.mdx', data: { title: 'Default', date: '2026-01-01', authors: ['gustave'] } },
      {
        sourcePath: 'news/opted-in.mdx',
        data: { title: 'Opted in', date: '2026-01-02', authors: ['gustave'], noindex: false },
      },
      {
        sourcePath: 'news/explicit-off.mdx',
        data: { title: 'Explicit off', date: '2026-01-03', authors: ['gustave'], noindex: true },
      },
    ];

    const assembly = assemble({
      analysis: analyze({
        locales: noindexConfig.locales,
        collections: noindexConfig.collections,
        sources: docs.map(({ sourcePath }) => ({ collection: 'blog', sourcePath })),
      }),
      documents: docs.map((doc) => ({ collection: 'blog', ...doc, body: '' })),
      sourceDiagnostics: [],
      collections: noindexConfig.collections,
      taxonomies: noindexConfig.taxonomies ?? {},
      environment: { drafts: 'include', testContent: 'include' },
    });

    const dir = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

    try {
      for (const file of emit({ config: noindexConfig, assembly, outputDirectory: dir.basePath }))
        await dir.create(file.path, file.contents);

      const generated = v.parse(UrlsModule, await import(pathToFileURL(join(dir.basePath, 'urls', 'index.js')).href));
      const byUrl = (url: string) => generated.mountedUrls.find((candidate) => candidate.url === url);

      const BlogModule = v.looseObject({
        blogIndex: v.array(v.looseObject({ url: v.string(), indexed: v.boolean() })),
        getBlogPost: v.custom<
          (query: { locale: string; category: string; slug: string }) => Promise<{ indexed: boolean }>
        >((fn) => typeof fn === 'function'),
      });

      const blogModule = v.parse(BlogModule, await import(pathToFileURL(join(dir.basePath, 'blog', 'index.js')).href));

      // Collection-level indexed: false marks entries, folders and term pages non-indexed while keeping local search on.
      expect(generated.metadataFields['blog']).toMatchObject({ indexed: false, noindex: 'noindex' });
      expect(byUrl('/blog/news/default')).toMatchObject({ indexed: false, searchable: true });
      expect(byUrl('/blog/news')).toMatchObject({ indexed: false });
      expect(byUrl('/blog')).toMatchObject({ indexed: false });
      expect(byUrl('/authors/gustave')).toMatchObject({ indexed: false });
      // Per-page frontmatter `noindex: false` opts back in; `noindex: true` also removes from local search.
      expect(byUrl('/blog/news/opted-in')).toMatchObject({ indexed: true, searchable: true });
      expect(byUrl('/blog/news/explicit-off')).toMatchObject({ indexed: false, searchable: false });

      // Both the light index and the typed getter expose `indexed` directly on every entry.
      expect(blogModule.blogIndex.map((entry) => [entry.url, entry.indexed])).toEqual([
        ['/blog/news/default', false],
        ['/blog/news/explicit-off', false],
        ['/blog/news/opted-in', true],
      ]);
      expect((await blogModule.getBlogPost({ locale: 'fr', category: 'news', slug: 'default' })).indexed).toBe(false);
      expect((await blogModule.getBlogPost({ locale: 'fr', category: 'news', slug: 'opted-in' })).indexed).toBe(true);
    } finally {
      await dir.cleanup();
    }
  });
});
