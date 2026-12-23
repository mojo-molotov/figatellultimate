// The generated pages of an ordered taxonomy (a series), run: written to a disposable folder and imported as an app
// would.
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
      metadata: { title: 'title', publishedTime: 'date' },
      references: { series: 'series' },
    }),
  },
  taxonomies: { series: defineTaxonomy(['saga'], { pages: { base: 'series' }, ordered: 'seriesOrder' }) },
  source,
  splitRoutes: false,
});

/**
 * The saga's parts: dates in neither reading order (middle newest, finale oldest), so that no date sort passes. Then
 * two drafts without a rank, the older one last by its name.
 */
const DOCUMENTS = [
  { sourcePath: 'news/finale.mdx', date: '2026-01-01', seriesOrder: 3 },
  { sourcePath: 'news/middle.mdx', date: '2026-03-01', seriesOrder: 2 },
  { sourcePath: 'news/opening.mdx', date: '2026-02-01', seriesOrder: 1 },
  { sourcePath: 'news/unranked-a.mdx', date: '2026-01-20' },
  { sourcePath: 'news/unranked-b.mdx', date: '2026-01-10' },
] as const;

const Found = v.optional(
  v.looseObject({ entries: v.array(v.looseObject({ item: v.looseObject({ url: v.string() }) })) }),
);

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));
let findSeriesTermByUrl: (url: string) => v.InferOutput<typeof Found>;

beforeAll(async () => {
  const sources = DOCUMENTS.map(({ sourcePath }) => ({ collection: 'blog', sourcePath }));

  const assembly = assemble({
    analysis: analyze({ locales: config.locales, collections: config.collections, sources }),
    documents: DOCUMENTS.map(({ sourcePath, ...data }) => ({
      collection: 'blog',
      sourcePath,
      data: { title: sourcePath, series: 'saga', ...data },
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

  const terms = v.parse(
    v.looseObject({ findSeriesTermByUrl: v.function() }),
    await import(pathToFileURL(join(folder.basePath, 'terms', 'index.js')).href),
  );

  findSeriesTermByUrl = (url) => v.parse(Found, terms.findSeriesTermByUrl(url));
});
afterAll(() => folder.cleanup());

describe('generated pages of an ordered taxonomy, run', () => {
  it("lists a series' parts in their reading order, never newest first, those without a rank last, by date", () => {
    expect(findSeriesTermByUrl('/series/saga')?.entries.map((entry) => entry.item.url)).toEqual([
      '/blog/news/opening',
      '/blog/news/middle',
      '/blog/news/finale',
      '/blog/news/unranked-b',
      '/blog/news/unranked-a',
    ]);
  });
});
