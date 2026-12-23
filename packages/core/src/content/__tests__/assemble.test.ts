import { describe, expect, it } from 'vitest';

import { analyze, type SourceInput } from '../../paths/analyze.js';
import { assemble, type AssembleInput } from '../assemble.js';
import { defineCollection, type Collection } from '../../declarations/collection.js';
import { locale, slug } from '../../declarations/grammar.js';
import { defineTaxonomy } from '../../declarations/taxonomy.js';
import type { Diagnostic } from '../../shared/diagnostics.js';
import type { Environment, SourceDocument } from '../ports.js';
import { authors, blogWithContent, locales, pages, tags } from '../../__tests__/scenarios/collections.js';

/** The withTestContent blog with test-only content. */
const withTestContent: Readonly<Record<string, Collection>> = { blog: blogWithContent };

/** Same without `testOnly`: focused tests only see the diagnostics they are about. */
const collections: Readonly<Record<string, Collection>> = {
  blog: defineCollection({ ...blogWithContent, testOnly: [] }),
};

const taxonomies = { tags, authors };
const production: Environment = { drafts: 'exclude', testContent: 'exclude' };
const development: Environment = { drafts: 'include', testContent: 'include' };

const post = (sourcePath: string, data: Record<string, unknown> = {}): SourceDocument => ({
  collection: 'blog',
  sourcePath,
  data: { title: sourcePath, ...data },
  body: `# ${sourcePath}`,
});

const invalidFrontmatter = (sourcePath: string): Diagnostic => ({
  code: 'missing-frontmatter-field',
  severity: 'error',
  collection: 'blog',
  sourcePath,
  data: { field: 'title' },
  suggestions: [],
});

function run(
  paths: readonly string[],
  documents: readonly SourceDocument[],
  options: Partial<Pick<AssembleInput, 'environment' | 'sourceDiagnostics' | 'collections'>> = {},
) {
  const sources: SourceInput[] = paths.map((sourcePath) => ({ collection: 'blog', sourcePath }));

  return assemble({
    analysis: analyze({ locales, collections: options.collections ?? collections, sources }),
    documents,
    sourceDiagnostics: options.sourceDiagnostics ?? [],
    collections: options.collections ?? collections,
    taxonomies,
    environment: options.environment ?? development,
  });
}

const codes = (assembly: ReturnType<typeof run>) => assembly.diagnostics.map((d) => [d.sourcePath, d.code]);

describe('assemble', () => {
  it('joins structure and documents by sourcePath', () => {
    const assembly = run(['cat/sub/a.mdx', 'cat/sub/en/a.mdx'], [post('cat/sub/a.mdx'), post('cat/sub/en/a.mdx')]);

    expect(assembly.diagnostics).toEqual([]);
    expect(assembly.entries.map((e) => [e.descriptor.key, e.descriptor.locale, e.data['title'], e.body])).toEqual([
      ['cat/sub/a', 'en', 'cat/sub/en/a.mdx', '# cat/sub/en/a.mdx'],
      ['cat/sub/a', 'fr', 'cat/sub/a.mdx', '# cat/sub/a.mdx'],
    ]);
  });

  it('an unknown locale folder is still reported when the frontmatter is invalid', () => {
    const path = 'cat/sub/drafts/x.mdx';
    const assembly = run([path], [], { sourceDiagnostics: [invalidFrontmatter(path)] });

    expect(codes(assembly)).toEqual([
      [path, 'missing-frontmatter-field'],
      [path, 'unknown-locale'],
    ]);
    expect(assembly.entries).toEqual([]);
  });

  it('excludes an entry whose frontmatter is invalid, without a missing-document error', () => {
    const assembly = run(['cat/sub/a.mdx'], [], { sourceDiagnostics: [invalidFrontmatter('cat/sub/a.mdx')] });

    expect(codes(assembly)).toEqual([['cat/sub/a.mdx', 'missing-frontmatter-field']]);
    expect(assembly.entries).toEqual([]);
  });

  it('reports a structurally valid path that got neither a document nor an error @allure.label.severity:critical', () => {
    expect(codes(run(['cat/sub/a.mdx'], []))).toEqual([['cat/sub/a.mdx', 'missing-document']]);
  });

  it('checks taxonomy references: unknown terms with suggestions, duplicates, invalid shapes', () => {
    const assembly = run(
      ['cat/sub/a.mdx', 'cat/sub/b.mdx', 'cat/sub/c.mdx'],
      [
        post('cat/sub/a.mdx', { tags: ['cello', 'cell'], authors: 'Gustave' }),
        post('cat/sub/b.mdx', { tags: ['react', 'react'] }),
        post('cat/sub/c.mdx', { tags: 42 }),
      ],
    );

    expect(assembly.diagnostics.map((d) => [d.sourcePath, d.code, d.suggestions])).toEqual([
      ['cat/sub/a.mdx', 'unknown-taxonomy-term', ['cello']],
      ['cat/sub/b.mdx', 'duplicate-taxonomy-term', []],
      ['cat/sub/c.mdx', 'invalid-taxonomy-reference', []],
    ]);
    expect(assembly.entries).toEqual([]);
  });

  it('resolves valid references into terms, a single string counting as one term', () => {
    const [entry] = run(['cat/sub/a.mdx'], [post('cat/sub/a.mdx', { tags: ['cello'], authors: 'Arnaud' })]).entries;

    expect(entry?.terms).toEqual({ tags: ['cello'], authors: ['Arnaud'] });
  });

  it('warns about each text of the metadata written empty, and keeps the page', () => {
    const collections = {
      blog: defineCollection({
        ...blogWithContent,
        testOnly: [],
        metadata: { title: 'title', metaTitle: 'title', description: 'summary', image: 'cover' },
      }),
    };

    const { diagnostics, entries } = run(
      ['cat/sub/a.mdx', 'cat/sub/b.mdx', 'cat/sub/c.mdx'],
      [
        post('cat/sub/a.mdx', { title: '', summary: ' \u00a0', cover: '\n', other: '' }),
        post('cat/sub/b.mdx', { title: 'B', summary: 'About b.', cover: '/b.png' }),
        // Left out, which is a choice.
        post('cat/sub/c.mdx', { title: undefined }),
      ],
      { collections },
    );

    expect(diagnostics.map((d) => [d.code, d.severity, d.sourcePath, d.data])).toEqual(
      ['cover', 'summary', 'title'].map((field) => ['empty-metadata-field', 'warning', 'cat/sub/a.mdx', { field }]),
    );
    expect(entries).toHaveLength(3);
  });

  it('warns above a single Unicode length threshold for mounted articles in every locale', () => {
    // A decomposed accent, a Windows line break and an astral character each count once after normalization.
    const at = `${'文'.repeat(34_997)}e\u0301\r\n🌍`;
    const above = `${at}ع`;

    const documents = [
      { ...post('cat/sub/below.mdx'), body: 'a'.repeat(34_999) },
      { ...post('cat/sub/at.mdx'), body: `\n${at}\n` },
      { ...post('cat/sub/above.mdx', { tags: ['cello'] }), body: above },
      { ...post('cat/sub/en/above.mdx'), body: above },
      { ...post('cat/sub/draft.mdx', { draft: true }), body: above },
      { ...post('blog-testing-category/sub/test.mdx'), body: above },
      { ...post('cat/sub/reserved.mdx'), body: above },
    ];

    const result = run(
      documents.map(({ sourcePath }) => sourcePath),
      documents,
      {
        environment: production,
        collections: { blog: defineCollection({ ...blogWithContent, reserved: ['cat/sub/reserved'] }) },
      },
    );

    expect(result.diagnostics).toEqual(
      ['cat/sub/above.mdx', 'cat/sub/en/above.mdx'].map((sourcePath) => ({
        code: 'long-article',
        severity: 'warning',
        collection: 'blog',
        sourcePath,
        data: { length: 35_001, threshold: 35_000, inSeries: false },
        suggestions: [],
      })),
    );
  });

  it('excludes drafts and test content in production, keeps them in development @allure.label.severity:critical', () => {
    const paths = ['cat/sub/draft.mdx', 'cat/sub/published.mdx', 'blog-testing-category/sub/t.mdx'];

    const documents = [
      post('cat/sub/draft.mdx', { draft: true }),
      post('cat/sub/published.mdx', { draft: false }),
      post('blog-testing-category/sub/t.mdx'),
    ];

    const prod = run(paths, documents, { environment: production, collections: withTestContent });

    expect(prod.entries.map((e) => e.descriptor.sourcePath)).toEqual(['cat/sub/published.mdx']);
    expect(prod.excluded).toEqual([
      { entry: { collection: 'blog', sourcePath: 'blog-testing-category/sub/t.mdx' }, reason: 'test-content' },
      { entry: { collection: 'blog', sourcePath: 'cat/sub/draft.mdx' }, reason: 'draft' },
    ]);
    const dev = run(paths, documents, { environment: development, collections: withTestContent });

    expect(dev.entries).toHaveLength(3);
    expect(dev.entries.find((e) => e.descriptor.slug === 'draft')?.draft).toBe(true);
    expect(dev.excluded).toEqual([]);
  });

  it('reports a non-boolean draft flag', () => {
    expect(codes(run(['cat/sub/a.mdx'], [post('cat/sub/a.mdx', { draft: 'yes' })]))).toEqual([
      ['cat/sub/a.mdx', 'invalid-draft-flag'],
    ]);
  });

  it('checks the declared metadata fields of every entry, with the other errors', () => {
    const withMetadata = {
      blog: defineCollection({
        ...blogWithContent,
        testOnly: [],
        metadata: {
          title: 'title',
          metaTitle: 'metaTitle',
          description: 'metadescription',
          tags: 'tags',
          publishedTime: 'date',
        },
      }),
    };

    const documents = [
      post('cat/sub/ok.mdx', { title: 'Ok', metadescription: 'Fine', date: '2026-11-12', tags: ['cello'] }),
      post('cat/sub/bad.mdx', { title: 3, metaTitle: false, metadescription: ['no'], draft: 'yes' }),
    ];

    const result = run(['cat/sub/ok.mdx', 'cat/sub/bad.mdx'], documents, { collections: withMetadata });

    expect(result.entries.map((e) => e.descriptor.slug)).toEqual(['ok']);
    expect(result.diagnostics.map((d) => [d.sourcePath, d.code, d.data])).toEqual([
      ['cat/sub/bad.mdx', 'invalid-draft-flag', { field: 'draft' }],
      // Sorted deterministically.
      ['cat/sub/bad.mdx', 'invalid-metadata-field', { field: 'metaTitle', expected: 'text' }],
      ['cat/sub/bad.mdx', 'invalid-metadata-field', { field: 'metadescription', expected: 'text' }],
      ['cat/sub/bad.mdx', 'invalid-metadata-field', { field: 'title', expected: 'text' }],
    ]);
  });

  it('checks the SEO fields: a real date, robots directives, a boolean noindex and a canonical @allure.label.severity:critical', () => {
    const withSeo = {
      blog: defineCollection({
        ...blogWithContent,
        testOnly: [],
        metadata: { modifiedTime: 'updated', robots: 'robots', noindex: 'hidden', canonical: 'canonical' },
      }),
    };

    const documents = [
      post('cat/sub/ok.mdx', {
        updated: '2026-11-12',
        robots: 'noindex, max-image-preview:large, max-snippet:-1',
        hidden: false,
        canonical: 'https://example.com/elsewhere',
      }),
      post('cat/sub/bad.mdx', { updated: 20261112, robots: 'noindex, hide', hidden: 'true', canonical: 'elsewhere' }),
      // A day past its month's end, which `Date` would roll over to March; a port no URL can have.
      post('cat/sub/rolled.mdx', { updated: '2026-02-31', canonical: 'https://example.com:99999/page' }),
    ];

    const result = run(['cat/sub/ok.mdx', 'cat/sub/bad.mdx', 'cat/sub/rolled.mdx'], documents, {
      collections: withSeo,
    });

    expect(result.entries.map((e) => e.descriptor.slug)).toEqual(['ok']);
    expect(result.diagnostics.map((d) => [d.sourcePath, d.severity, d.data])).toEqual([
      ['cat/sub/bad.mdx', 'error', { field: 'canonical', expected: 'canonical URL' }],
      ['cat/sub/bad.mdx', 'error', { field: 'hidden', expected: 'boolean' }],
      ['cat/sub/bad.mdx', 'error', { field: 'robots', expected: 'robots directives' }],
      ['cat/sub/bad.mdx', 'error', { field: 'updated', expected: 'date' }],
      ['cat/sub/ok.mdx', 'info', { directives: 'noindex, max-image-preview:large, max-snippet:-1' }],
      ['cat/sub/rolled.mdx', 'error', { field: 'canonical', expected: 'canonical URL' }],
      ['cat/sub/rolled.mdx', 'error', { field: 'updated', expected: 'date' }],
    ]);
  });

  it('reports info diagnostics for noindex collections, taxonomy pages and individual entries', () => {
    const blog = defineCollection({
      ...blogWithContent,
      references: {},
      testOnly: [],
      indexed: false,
      metadata: { robots: 'robots', noindex: 'noindex' },
    });

    const pages = defineCollection({
      entry: 'page',
      base: '',
      grammar: [locale(), slug()],
      metadata: { robots: 'robots', noindex: 'noindex' },
    });

    const authors = defineTaxonomy(['gustave'], { pages: { base: 'authors', indexed: false } });
    const collections = { blog, pages };
    const taxonomies = { authors };

    const sources = [
      { collection: 'blog', sourcePath: 'cat/sub/default.mdx' },
      { collection: 'blog', sourcePath: 'cat/sub/opted-in.mdx' },
      { collection: 'pages', sourcePath: 'public.mdx' },
      { collection: 'pages', sourcePath: 'archive.mdx' },
      { collection: 'pages', sourcePath: 'secret.mdx' },
    ];

    const documents = [
      { collection: 'blog', sourcePath: 'cat/sub/default.mdx', data: { title: 'Default' }, body: '' },
      { collection: 'blog', sourcePath: 'cat/sub/opted-in.mdx', data: { title: 'Opted in', noindex: false }, body: '' },
      { collection: 'pages', sourcePath: 'public.mdx', data: { title: 'Public' }, body: '' },
      { collection: 'pages', sourcePath: 'archive.mdx', data: { title: 'Archive', noindex: true }, body: '' },
      { collection: 'pages', sourcePath: 'secret.mdx', data: { title: 'Secret', robots: 'none' }, body: '' },
    ];

    const assembly = assemble({
      analysis: analyze({ locales, collections, sources }),
      documents,
      sourceDiagnostics: [],
      collections,
      taxonomies,
      environment: production,
    });

    expect(assembly.diagnostics).toEqual([
      {
        code: 'taxonomy-noindex',
        severity: 'info',
        collection: 'authors',
        sourcePath: null,
        data: { base: 'authors' },
        suggestions: [],
      },
      {
        code: 'collection-noindex',
        severity: 'info',
        collection: 'blog',
        sourcePath: null,
        data: { entries: 1, optedIn: 1 },
        suggestions: [],
      },
      {
        code: 'entry-noindex',
        severity: 'info',
        collection: 'pages',
        sourcePath: 'archive.mdx',
        data: { directives: 'noindex' },
        suggestions: [],
      },
      {
        code: 'entry-noindex',
        severity: 'info',
        collection: 'pages',
        sourcePath: 'secret.mdx',
        data: { directives: 'none' },
        suggestions: [],
      },
    ]);
  });

  it.each([
    ['opted in for one language only', false, { fr: { noindex: false }, en: {} }, { indexed: ['fr'], noindex: ['en'] }],
    ['excluded in one language only', true, { fr: {}, en: { robots: 'none' } }, { indexed: ['fr'], noindex: ['en'] }],
    ['opted in for both languages', false, { fr: { noindex: false }, en: { noindex: false } }, undefined],
    ['excluded in both languages', true, { fr: { noindex: true }, en: { robots: 'none' } }, undefined],
  ])('warns when search engines may index a page in some languages only: %s', (_, indexed, fields, expected) => {
    const pages = defineCollection({
      entry: 'page',
      base: '',
      grammar: [locale(), slug()],
      indexed,
      metadata: { robots: 'robots', noindex: 'noindex' },
    });

    const collections = { pages };

    const documents = [
      { collection: 'pages', sourcePath: 'about.mdx', data: { title: 'À propos', ...fields.fr }, body: '' },
      { collection: 'pages', sourcePath: 'en/about.mdx', data: { title: 'About', ...fields.en }, body: '' },
      { collection: 'pages', sourcePath: 'contact.mdx', data: { title: 'Contact' }, body: '' },
    ];

    const { diagnostics } = assemble({
      analysis: analyze({ locales, collections, sources: documents }),
      documents,
      sourceDiagnostics: [],
      collections,
      taxonomies: {},
      environment: production,
    });

    expect(diagnostics.filter((d) => d.code === 'indexing-mismatch')).toEqual(
      expected === undefined
        ? []
        : [
            {
              code: 'indexing-mismatch',
              severity: 'warning',
              collection: 'pages',
              sourcePath: 'en/about.mdx',
              data: expected,
              suggestions: [],
            },
          ],
    );
  });

  it('checks the order field: a number, never a text', () => {
    const ordered = { blog: defineCollection({ ...blogWithContent, testOnly: [], metadata: { order: 'order' } }) };
    const documents = [post('cat/sub/first.mdx', { order: 1 }), post('cat/sub/second.mdx', { order: 'two' })];
    const result = run(['cat/sub/first.mdx', 'cat/sub/second.mdx'], documents, { collections: ordered });

    expect(result.entries.map((e) => e.descriptor.slug)).toEqual(['first']);
    expect(result.diagnostics.map((d) => [d.sourcePath, d.data])).toEqual([
      ['cat/sub/second.mdx', { field: 'order', expected: 'number' }],
    ]);
  });

  it('warns about a test-only pattern that matches nothing', () => {
    expect(run(['cat/sub/a.mdx'], [post('cat/sub/a.mdx')], { collections: withTestContent }).diagnostics).toEqual([
      expect.objectContaining({
        code: 'unused-test-only',
        sourcePath: null,
        data: { pattern: 'blog-testing-category/*' },
      }),
    ]);
  });

  it('is deterministic: the output does not depend on the order of the files, nor of the documents', () => {
    const documents = [
      ...['a', 'b'].map((name) => post(`cat/sub/${name}.mdx`, { tags: ['cello'] })),
      ...['c', 'd'].map((name) => post(`cat/sub/${name}.mdx`, { draft: true })),
      ...['e', 'f'].map((name) => post(`cat/sub/${name}.mdx`, { tags: ['cell'] })),
    ];

    const paths = documents.map(({ sourcePath }) => sourcePath);
    const forward = run(paths, documents, { environment: production });
    const backward = run([...paths].reverse(), [...documents].reverse(), { environment: production });

    // Precondition: pages, exclusions and errors, two of each.
    expect([forward.entries, forward.excluded, forward.diagnostics].map((list) => list.length)).toEqual([2, 2, 2]);
    expect(backward).toEqual(forward);
  });

  it('returns frozen data and never an absolute path @allure.label.severity:critical', () => {
    const assembly = run(['cat/sub/a.mdx', 'cat/sub/drafts/x.mdx'], [post('cat/sub/a.mdx')]);

    expect(
      Object.isFrozen(assembly) && Object.isFrozen(assembly.entries) && Object.isFrozen(assembly.diagnostics),
    ).toBe(true);
    expect(JSON.stringify(assembly.diagnostics)).not.toMatch(/"(\/|[A-Za-z]:[\\/])/);
  });

  it('throws on a reference to an undeclared taxonomy (invalid configuration)', () => {
    expect(() =>
      assemble({
        analysis: analyze({ locales, collections, sources: [] }),
        documents: [],
        sourceDiagnostics: [],
        collections,
        taxonomies: { tags },
        environment: development,
      }),
    ).toThrow(/authors/);
  });
});

describe("assemble: a taxonomy's content", () => {
  const bios = defineCollection({
    entry: 'authorBio',
    base: '',
    grammar: [locale(), slug()],
    mounted: false,
  });

  const team = defineTaxonomy(['gustave', 'arnaud'], { pages: { base: 'authors' }, content: 'authorBios' });
  const bio = (sourcePath: string): SourceDocument => ({ collection: 'authorBios', sourcePath, data: {}, body: '' });

  it("keeps a term's content, and reports a file named after no term, with the closest terms", () => {
    const paths = ['gustave.mdx', 'en/gustave.mdx', 'gustav.mdx'];
    const sources = paths.map((sourcePath) => ({ collection: 'authorBios', sourcePath }));

    const assembly = assemble({
      analysis: analyze({ locales, collections: { authorBios: bios }, sources }),
      documents: paths.map(bio),
      sourceDiagnostics: [],
      collections: { authorBios: bios },
      taxonomies: { team },
      environment: development,
    });

    expect(assembly.entries.map((entry) => [entry.descriptor.key, entry.descriptor.locale])).toEqual([
      ['gustave', 'en'],
      ['gustave', 'fr'],
    ]);
    expect(assembly.diagnostics.map((d) => [d.sourcePath, d.code, d.data, d.suggestions])).toEqual([
      ['gustav.mdx', 'unknown-term-content', { taxonomy: 'team', term: 'gustav' }, ['gustave']],
    ]);
  });

  it("never gives its entries a URL: one may share a page's path without colliding", () => {
    const page = defineCollection({ entry: 'page', base: '', grammar: [locale(), slug()] });

    const analysis = analyze({
      locales,
      collections: { pages: page, authorBios: bios },
      sources: [
        { collection: 'pages', sourcePath: 'gustave.mdx' },
        { collection: 'authorBios', sourcePath: 'gustave.mdx' },
      ],
    });

    expect(analysis.diagnostics).toEqual([]);
    expect(analysis.entries.map((entry) => [entry.collection, entry.reserved])).toEqual([
      ['authorBios', true],
      ['pages', false],
    ]);
  });
});

describe('ordered taxonomies (series)', () => {
  const series = defineTaxonomy(['saga', 'guide'], { ordered: 'seriesOrder', pages: { base: 'series' } });

  const posts = defineCollection({
    entry: 'post',
    base: 'blog',
    grammar: [locale(), slug()],
    references: { series: 'series', sequel: 'series' },
  });

  const run = (docs: readonly { readonly sourcePath: string; readonly data: Readonly<Record<string, unknown>> }[]) =>
    assemble({
      analysis: analyze({
        locales,
        collections: { posts },
        sources: docs.map(({ sourcePath }) => ({ collection: 'posts', sourcePath })),
      }),
      documents: docs.map(({ sourcePath, data }) => ({ collection: 'posts', sourcePath, data, body: '' })),
      sourceDiagnostics: [],
      collections: { posts },
      taxonomies: { series },
      environment: development,
    });

  it('keeps valid single-term ordered references and allows the same order across different locales', () => {
    const assembly = run([
      { sourcePath: 'a.mdx', data: { series: 'saga', seriesOrder: 1 } },
      { sourcePath: 'b.mdx', data: { series: 'saga', seriesOrder: 2 } },
      { sourcePath: 'en/a.mdx', data: { series: 'saga', seriesOrder: 1 } },
      { sourcePath: 'standalone.mdx', data: {} },
      // Two fields naming the same term: one entry, at one place.
      { sourcePath: 'twice.mdx', data: { series: 'saga', sequel: 'saga', seriesOrder: 3 } },
    ]);

    expect(assembly.diagnostics).toEqual([]);
    expect(assembly.entries).toHaveLength(5);
  });

  it('reports invalid order values, orphan orders, multi-term ordered references, and duplicate orders per locale', () => {
    const assembly = run([
      { sourcePath: 'bad-order.mdx', data: { series: 'saga', seriesOrder: 0 } },
      { sourcePath: 'half-order.mdx', data: { series: 'saga', seriesOrder: 1.5 } },
      { sourcePath: 'orphan.mdx', data: { seriesOrder: 1 } },
      { sourcePath: 'multi.mdx', data: { series: ['saga', 'guide'], seriesOrder: 1 } },
      // Three claim the first place.
      { sourcePath: 'dup-1.mdx', data: { series: 'saga', seriesOrder: 1 } },
      { sourcePath: 'dup-3.mdx', data: { series: 'saga', seriesOrder: 1 } },
      { sourcePath: 'dup-2.mdx', data: { series: 'saga', seriesOrder: 1 } },
    ]);

    expect(assembly.diagnostics.map((d) => [d.sourcePath, d.code])).toEqual([
      ['bad-order.mdx', 'invalid-taxonomy-order'],
      ['dup-1.mdx', 'duplicate-taxonomy-order'],
      ['dup-2.mdx', 'duplicate-taxonomy-order'],
      ['dup-3.mdx', 'duplicate-taxonomy-order'],
      ['half-order.mdx', 'invalid-taxonomy-order'],
      ['multi.mdx', 'invalid-taxonomy-reference'],
      ['orphan.mdx', 'orphan-taxonomy-order'],
    ]);
    expect(assembly.diagnostics.find(({ sourcePath }) => sourcePath === 'dup-1.mdx')?.data).toMatchObject({
      term: 'saga',
      order: 1,
      others: ['dup-2.mdx', 'dup-3.mdx'],
    });
  });
});

describe('related entry references', () => {
  const manual = {
    blog: defineCollection({ ...blogWithContent, testOnly: [], related: { mode: 'manual' } }),
  };

  it('reports an invalid list, duplicates, self references, unknown keys and missing target translations', () => {
    const paths = ['cat/sub/a.mdx', 'cat/sub/b.mdx', 'cat/sub/c.mdx', 'cat/sub/en/a.mdx'];

    const assembly = run(
      paths,
      [
        post('cat/sub/a.mdx', { related: 'cat/sub/b' }),
        post('cat/sub/b.mdx', { related: ['cat/sub/b', 'cat/sub/b'] }),
        post('cat/sub/c.mdx', { related: ['cat/sub/missing'] }),
        post('cat/sub/en/a.mdx', { related: ['cat/sub/b'] }),
      ],
      { collections: manual },
    );

    expect(codes(assembly)).toEqual([
      ['cat/sub/a.mdx', 'invalid-related-field'],
      ['cat/sub/b.mdx', 'duplicate-related-entry'],
      ['cat/sub/b.mdx', 'self-related-entry'],
      ['cat/sub/c.mdx', 'unknown-related-entry'],
      ['cat/sub/en/a.mdx', 'unknown-related-entry'],
    ]);
    expect(assembly.diagnostics.find((d) => d.sourcePath === 'cat/sub/c.mdx')).toMatchObject({
      data: { field: 'related', key: 'cat/sub/missing', locale: 'fr', target: 'blog', reason: 'unknown-entry' },
    });
    expect(assembly.diagnostics.find((d) => d.sourcePath === 'cat/sub/en/a.mdx')).toMatchObject({
      data: { field: 'related', key: 'cat/sub/b', locale: 'en', target: 'blog', reason: 'untranslated' },
    });
  });

  it('takes an entry of another collection by its prefix, and says why it cannot', () => {
    const collections = {
      ...manual,
      pages,
      notes: defineCollection({ entry: 'note', base: 'notes', grammar: [locale(), slug()], mounted: false }),
    };

    const files = [
      { collection: 'blog', sourcePath: 'cat/sub/a.mdx', related: ['pages:docs/setup', 'blog:cat/sub/b'] },
      { collection: 'blog', sourcePath: 'cat/sub/b.mdx', related: ['pages:docs/setpu', 'docs/setup'] },
      { collection: 'blog', sourcePath: 'cat/sub/c.mdx', related: ['page:docs/setup', 'notes:n', 'blog:cat/sub/c'] },
      { collection: 'blog', sourcePath: 'cat/sub/en/a.mdx', related: ['pages:docs/setup'] },
      { collection: 'pages', sourcePath: 'docs/setup.mdx' },
      { collection: 'notes', sourcePath: 'n.mdx' },
    ];

    const assembly = assemble({
      analysis: analyze({ locales, collections, sources: files }),
      documents: files.map(({ collection, sourcePath, related }) => ({
        collection,
        sourcePath,
        data: related === undefined ? {} : { related },
        body: '',
      })),
      sourceDiagnostics: [],
      collections,
      taxonomies: { tags, authors },
      environment: { drafts: 'include', testContent: 'include' },
    });

    const found = assembly.diagnostics
      .filter(({ sourcePath }) => sourcePath !== null)
      .map((d) => [
        d.sourcePath,
        d.code === 'unknown-related-entry' ? [d.data.key, d.data.reason] : d.code,
        d.suggestions,
      ]);

    expect(found.filter(([path]) => path === 'cat/sub/a.mdx')).toEqual([]);
    expect(found).toEqual(
      expect.arrayContaining([
        ['cat/sub/b.mdx', ['pages:docs/setpu', 'unknown-entry'], ['pages:docs/setup']],
        ['cat/sub/b.mdx', ['docs/setup', 'unknown-entry'], ['pages:docs/setup']],
        ['cat/sub/c.mdx', ['page:docs/setup', 'unknown-collection'], ['pages:docs/setup']],
        ['cat/sub/c.mdx', ['notes:n', 'unmounted'], []],
        ['cat/sub/c.mdx', 'self-related-entry', []],
        ['cat/sub/en/a.mdx', ['pages:docs/setup', 'untranslated'], []],
      ]),
    );
    expect(found).toHaveLength(6);
  });

  it('leaves the field alone in auto mode and accepts an empty manual list', () => {
    const paths = ['cat/sub/a.mdx', 'cat/sub/b.mdx'];
    const documents = [post('cat/sub/a.mdx', { related: 'not a list' }), post('cat/sub/b.mdx')];

    expect(run(paths, documents).diagnostics).toEqual([]);
    expect(
      run(paths, [post('cat/sub/a.mdx', { related: [] }), post('cat/sub/b.mdx')], { collections: manual }).diagnostics,
    ).toEqual([]);
  });
});

describe('assemble: scheduled articles', () => {
  it('excludes future-dated entries in production when scheduled is exclude and keeps them in development', () => {
    const dated = {
      blog: defineCollection({
        ...blogWithContent,
        testOnly: [],
        metadata: { title: 'title', publishedTime: 'date' },
      }),
    };

    const now = Date.parse('2026-12-21T12:00:00Z');
    const paths = ['cat/sub/past.mdx', 'cat/sub/now.mdx', 'cat/sub/future.mdx', 'cat/sub/undated.mdx'];

    const docs = [
      post('cat/sub/past.mdx', { date: '2026-12-20' }),
      // Published at this very second, and one second later.
      post('cat/sub/now.mdx', { date: '2026-12-21T12:00:00Z' }),
      post('cat/sub/future.mdx', { date: '2026-12-21T12:00:01Z' }),
      post('cat/sub/undated.mdx'),
    ];

    const prod = assemble({
      analysis: analyze({
        locales,
        collections: dated,
        sources: paths.map((sourcePath) => ({ collection: 'blog', sourcePath })),
      }),
      documents: docs,
      sourceDiagnostics: [],
      collections: dated,
      taxonomies,
      environment: { drafts: 'exclude', testContent: 'exclude', scheduled: 'exclude', now },
    });

    expect(prod.entries.map((entry) => entry.descriptor.sourcePath)).toEqual([
      'cat/sub/now.mdx',
      'cat/sub/past.mdx',
      'cat/sub/undated.mdx',
    ]);
    expect(prod.excluded).toEqual([
      { entry: { collection: 'blog', sourcePath: 'cat/sub/future.mdx' }, reason: 'scheduled' },
    ]);

    const dev = assemble({
      analysis: analyze({
        locales,
        collections: dated,
        sources: paths.map((sourcePath) => ({ collection: 'blog', sourcePath })),
      }),
      documents: docs,
      sourceDiagnostics: [],
      collections: dated,
      taxonomies,
      environment: { drafts: 'include', testContent: 'include', scheduled: 'include', now },
    });

    expect(dev.entries.map((entry) => entry.descriptor.sourcePath)).toEqual([
      'cat/sub/future.mdx',
      'cat/sub/now.mdx',
      'cat/sub/past.mdx',
      'cat/sub/undated.mdx',
    ]);
    expect(dev.excluded).toEqual([]);
  });
});
