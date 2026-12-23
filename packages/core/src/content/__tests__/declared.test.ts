import { describe, expect, it } from 'vitest';

import { defineCollection } from '../../declarations/collection.js';
import { locale, segment, slug } from '../../declarations/grammar.js';
import { defineLocales } from '../../declarations/locales.js';
import { defineTaxonomy } from '../../declarations/taxonomy.js';
import { ok } from '../../shared/result.js';
import { loadContent } from '../load.js';
import type { SourceDocument } from '../ports.js';

const grammar = [segment('category'), locale(), slug()] as const;
const plain = defineCollection({ entry: 'post', base: 'blog', grammar });

interface Site {
  readonly files: readonly string[];
  /** What the content source's own selection takes; every file when left out. */
  readonly reads?: (sourcePath: string) => boolean;
  /** What its configuration leaves out on purpose; nothing when left out. */
  readonly excludes?: (sourcePath: string) => boolean;
  readonly extensions?: readonly string[];
  readonly collection?: Parameters<typeof loadContent>[0]['collections'][string];
  readonly taxonomies?: Parameters<typeof loadContent>[0]['taxonomies'];
  readonly data?: Readonly<Record<string, unknown>>;
  readonly written?: Readonly<Record<string, unknown>>;
}

/** Loads a one-collection site through fake ports: the diagnostics about what it declares. */
async function declared({ files, reads = () => true, excludes, data = {}, written, ...site }: Site) {
  const documents = files.filter(reads).map((sourcePath): SourceDocument => {
    const document = { collection: 'blog', sourcePath, data, body: '' };

    return written === undefined ? document : { ...document, written: { frontmatter: written, valid: true } };
  });

  const { diagnostics } = await loadContent({
    locales: defineLocales({ list: ['fr'], default: 'fr' }),
    collections: { blog: site.collection ?? plain },
    taxonomies: site.taxonomies ?? {},
    environment: { drafts: 'include', testContent: 'include' },
    extensions: site.extensions,
    paths: { list: () => Promise.resolve(ok(files)) },
    source: {
      directories: () => Promise.resolve({ blog: 'content/blog' }),
      reads: (_collection, sourcePath) => reads(sourcePath),
      ...(excludes === undefined
        ? {}
        : { excludes: (_collection: string, sourcePath: string) => excludes(sourcePath) }),
      async *documents() {
        await Promise.resolve();

        for (const document of documents) yield { kind: 'document', document } as const;
      },
    },
  });

  return diagnostics.map(({ code, severity, sourcePath, data: found, suggestions }) => ({
    code,
    severity,
    sourcePath,
    data: found,
    suggestions,
  }));
}

const mdxOnly = (path: string): boolean => path.endsWith('.mdx');

describe('the extensions of the config and of the content source', () => {
  it('reports once the files the source reads and the config ignores', async () => {
    expect(await declared({ files: ['news/a.mdx', 'news/b.md', 'news/c.md'] })).toEqual([
      {
        code: 'extension-mismatch',
        severity: 'error',
        sourcePath: null,
        data: { extension: '.md', files: 2, missingFrom: 'config', extensions: ['.mdx'] },
        suggestions: [],
      },
    ]);
  });

  it('reports once the files the config lists and the source never reads, not each as a broken file', async () => {
    const extensions = ['.mdx', '.md'];

    expect(await declared({ files: ['news/a.mdx', 'news/b.md', 'news/c.md'], reads: mdxOnly, extensions })).toEqual([
      {
        code: 'extension-mismatch',
        severity: 'error',
        sourcePath: null,
        data: { extension: '.md', files: 2, missingFrom: 'source', extensions },
        suggestions: [],
      },
    ]);
  });

  it('names the file alone when the source reads others with its extension', async () => {
    const found = await declared({ files: ['news/a.mdx', 'news/b.mdx'], reads: (path) => path !== 'news/b.mdx' });

    expect(found.map(({ code, sourcePath, data }) => [code, sourcePath, data])).toEqual([
      ['missing-document', 'news/b.mdx', { selected: false }],
    ]);
  });

  it.each([
    { title: 'both list the same', files: ['news/a.mdx', 'news/b.md'], extensions: ['.mdx', '.md'] },
    {
      title: 'files left out on purpose, a name the grammar refuses among them',
      files: ['news/a.mdx', 'drafts/b.mdx', 'drafts/Not a name.mdx'],
      reads: (path: string) => !path.startsWith('drafts/'),
      excludes: (path: string) => path.startsWith('drafts/'),
    },
    { title: 'a file neither reads', files: ['news/a.mdx', 'news/cover.png'], reads: mdxOnly },
  ])('says nothing: $title', async (site) => {
    expect(await declared(site)).toEqual([]);
  });
});

describe('a declared field no file writes', () => {
  const files = ['news/a.mdx'];

  it('warns that drafts are published when `draft` misses the field’s name @allure.label.severity:critical', async () => {
    const collection = defineCollection({ entry: 'post', base: 'blog', grammar, draft: 'draft' });

    // A schema that strips unknown fields: the field is only in what the file writes.
    expect(await declared({ files, collection, written: { isDraft: true, Draft: true } })).toEqual([
      {
        code: 'unwritten-field',
        severity: 'warning',
        sourcePath: null,
        data: { option: 'draft', field: 'draft' },
        suggestions: ['Draft', 'isDraft'],
      },
    ]);
  });

  it.each([
    ['shared', { shared: ['covers'] }, { cover: 'a.png' }, 'cover'],
    [
      'metadata.publishedTime',
      { metadata: { publishedTime: 'publishedAt' } },
      { publishedat: '2026-01-01' },
      'publishedat',
    ],
    // A name of five letters takes one slip, a name of eight takes two, whatever its case.
    ['draft', { draft: 'draft' }, { DRATF: true }, 'DRATF'],
    ['draft', { draft: 'unlisted' }, { unlsitde: true }, 'unlsitde'],
    ['llms.exclude', { llms: { include: ['news/*'], exclude: 'llmsExclude' } }, { llmExclude: true }, 'llmExclude'],
    ['references', { references: { tag: 'tags' } }, { tags: ['cello'] }, 'tags'],
    ['ordered', { references: { series: 'series' } }, { series: 'intro', serieOrder: 1 }, 'serieOrder'],
  ])('names the option and the closest field: %s', async (option, options, data, suggestion) => {
    const found = await declared({
      files,
      collection: defineCollection({ entry: 'post', base: 'blog', grammar, ...options }),
      taxonomies: { tags: defineTaxonomy(['cello']), series: defineTaxonomy(['intro'], { ordered: 'seriesOrder' }) },
      data,
    });

    const unwritten = found.filter(({ code }) => code === 'unwritten-field');

    expect(unwritten.map(({ data: of, suggestions }) => ['option' in of && of.option, suggestions])).toEqual([
      [option, [suggestion]],
    ]);
  });

  it.each([
    { title: 'no field has a close name', draft: 'draft', data: { title: 'A', date: '2026-01-01' } },
    { title: 'the close name is a value’s', draft: 'draft', data: { articles: 3, blogPostings: 1 } },
    { title: 'a name of four letters is another word', draft: 'mood', data: { moody: true } },
    { title: 'a name of seven letters is two slips away', draft: 'private', data: { priavet: true } },
    { title: 'a file writes it', draft: 'draft', data: { draft: false, isDraft: true } },
    { title: 'the close field is declared too', draft: 'tag', data: { tags: 'cello' } },
  ])('says nothing: $title', async ({ draft, data }) => {
    // `type` and `schema` are values, not fields.
    const metadata = { image: 'tags', type: 'article', schema: 'BlogPosting' } as const;
    const collection = defineCollection({ entry: 'post', base: 'blog', grammar, draft, metadata });

    expect((await declared({ files, collection, data })).filter(({ code }) => code === 'unwritten-field')).toEqual([]);
  });
});

describe('a declared field the schema leaves out', () => {
  const series = defineTaxonomy(['intro'], { ordered: 'seriesOrder' });

  const strippedOf = async (site: Omit<Site, 'files'>) => {
    const found = await declared({
      files: ['news/a.mdx', 'news/b.mdx'],
      collection: defineCollection({
        entry: 'post',
        base: 'blog',
        grammar,
        draft: 'draft',
        references: { series: 'series' },
      }),
      taxonomies: { series },
      ...site,
    });

    return found.filter(({ code }) => code === 'stripped-field');
  };

  it('warns once per option that what the files write is lost @allure.label.severity:critical', async () => {
    const written = { title: 'A', series: 'intro', seriesOrder: 1, mood: 'calm' };

    // `mood`, which no option names, is the schema's own business.
    expect(await strippedOf({ data: { title: 'A' }, written })).toEqual(
      [
        { option: 'ordered', field: 'seriesOrder' },
        { option: 'references', field: 'series' },
      ].map((data) => ({ code: 'stripped-field', severity: 'warning', sourcePath: null, data, suggestions: [] })),
    );
  });

  it.each([
    { title: 'the schema keeps it', data: { series: 'intro' }, written: { series: 'intro' } },
    { title: 'no file writes it', data: {}, written: { title: 'A' } },
    { title: 'the source delivers no frontmatter as written', data: {} },
  ])('says nothing: $title', async (site) => {
    expect(await strippedOf(site)).toEqual([]);
  });
});
