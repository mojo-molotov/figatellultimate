import { describe, expect, it } from 'vitest';

import { locales } from '../../__tests__/scenarios/collections.js';
import { defineCollection } from '../../declarations/collection.js';
import { defineTaxonomy } from '../../declarations/taxonomy.js';
import { locale, segment, slug } from '../../declarations/grammar.js';
import { loadContent } from '../load.js';
import type { ContentSource, PathLister } from '../ports.js';
import { ok } from '../../shared/result.js';

const problemsOf = async (data: Readonly<Record<string, unknown>>) =>
  (await diagnosticsOf(data)).filter((d) => d.severity !== 'info');

const metadata = { title: 'title', canonical: 'canonical', noindex: 'noindex' } as const;

const collections = {
  blog: defineCollection({
    entry: 'blogPost',
    base: 'blog',
    grammar: [segment('category'), locale(), slug()],
    metadata,
    references: { authors: 'authors' },
    folderPages: { root: true, levels: ['category'], perPage: { category: 1 } },
    reserved: ['news/launch'],
  }),
  notes: defineCollection({ entry: 'note', base: 'notes', grammar: [locale(), slug()], mounted: false }),
};

const taxonomies = { authors: defineTaxonomy(['gustave'], { pages: { base: 'authors' } }) };

/** The build's diagnostics for a small blog where one post, `guides/copy`, has this frontmatter. */
async function diagnosticsOf(data: Readonly<Record<string, unknown>>, indexed = true) {
  const documents = [
    { collection: 'blog', sourcePath: 'guides/copy.mdx', data },
    { collection: 'blog', sourcePath: 'guides/setup.mdx', data: { authors: ['gustave'] } },
    { collection: 'blog', sourcePath: 'guides/en/setup.mdx', data: {} },
    { collection: 'blog', sourcePath: 'news/launch.mdx', data: {} },
    { collection: 'notes', sourcePath: 'todo.mdx', data: {} },
  ];

  const paths: PathLister = {
    list: (directory) =>
      Promise.resolve(ok(documents.filter((d) => d.collection === directory).map((d) => d.sourcePath))),
  };

  const source: ContentSource = {
    directories: () => Promise.resolve({ blog: 'blog', notes: 'notes' }),
    async *documents() {
      await Promise.resolve();

      for (const document of documents) yield { kind: 'document', document: { ...document, body: '' } } as const;
    },
  };

  const assembly = await loadContent({
    locales,
    collections: { ...collections, blog: defineCollection({ ...collections.blog, indexed }) },
    taxonomies,
    environment: { drafts: 'include', testContent: 'include' },
    paths,
    source,
  });

  return assembly.diagnostics;
}

describe('canonical', () => {
  it.each([
    ['another entry', '/blog/guides/setup'],
    ['a translation', '/en/blog/guides/setup'],
    ['a reserved entry, served by its own route', '/blog/news/launch'],
    ['a folder page', '/blog/guides'],
    ['a further folder page', '/blog/guides/page/2'],
    ['a term page', '/authors/gustave'],
    ['another site', 'https://other.example.org/original'],
  ])('accepts %s (%s) @allure.label.tag:seo', async (_kind, canonical) => {
    expect(await problemsOf({ canonical })).toEqual([]);
  });

  it.each([
    ['/blog/guides/setpu', ['/blog/guides/setup']],
    ['/blog/guides/setup?page=2', []],
    ['/notes/todo', []],
  ])(
    'refuses %s, a path no page of the site has @allure.label.severity:critical @allure.label.tag:seo',
    async (canonical, suggestions) => {
      expect(await problemsOf({ canonical })).toEqual([
        {
          code: 'unknown-canonical',
          severity: 'error',
          collection: 'blog',
          sourcePath: 'guides/copy.mdx',
          data: { field: 'canonical', url: canonical },
          suggestions,
        },
      ]);
    },
  );

  it.each(['https://example.com/page#part', '/blog/guides/setup#part', '//example.com/page', 'blog/guides/setup'])(
    'refuses %s: neither an address nor a path, or one with a fragment @allure.label.tag:seo',
    async (canonical) => {
      expect((await problemsOf({ canonical })).map((d) => [d.code, d.data])).toEqual([
        ['invalid-metadata-field', { field: 'canonical', expected: 'canonical URL' }],
      ]);
    },
  );

  it('lists the pages whose original is elsewhere, and what search engines are told @allure.label.severity:critical @allure.label.tag:seo', async () => {
    const scanned = (treatment: 'canonical' | 'noindex') => [
      {
        code: 'canonical-elsewhere',
        severity: 'info',
        collection: 'blog',
        sourcePath: 'guides/copy.mdx',
        data: { treatment },
        suggestions: [],
      },
    ];

    const canonicalScan = async (data: Readonly<Record<string, unknown>>, indexed = true) =>
      (await diagnosticsOf(data, indexed)).filter((d) => d.code === 'canonical-elsewhere');

    for (const canonical of ['https://other.example.org/original', '/blog/guides/setup']) {
      expect(await canonicalScan({ canonical })).toEqual(scanned('canonical'));
      expect(await canonicalScan({ canonical, noindex: true })).toEqual(scanned('noindex'));
      // A whole collection of reprints hidden at once: each keeps the address of its original.
      expect(await canonicalScan({ canonical }, false)).toEqual(scanned('noindex'));
    }

    expect(await canonicalScan({ canonical: '/blog/guides/copy' })).toEqual([]);
    expect(await canonicalScan({})).toEqual([]);
  });
});
