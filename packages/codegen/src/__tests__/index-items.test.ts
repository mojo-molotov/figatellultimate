// The generated index of a collection, run: what each light item carries beyond its URL, read as an app reads it.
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
  WORDS_PER_MINUTE,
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
      entry: 'post',
      base: 'blog',
      grammar: [segment('category'), locale({ optional: true }), slug()],
      references: { tags: 'tags', authors: 'authors' },
      metadata: { publishedTime: 'date' },
      related: { weights: { tags: 2, authors: 1 }, limit: 2 },
    }),
  },
  taxonomies: { tags: defineTaxonomy(['bot', 'release']), authors: defineTaxonomy(['igor', 'nadia']) },
  source,
  splitRoutes: false,
});

/** Each post's terms and length in words. */
const POSTS: Readonly<Record<string, { tags: string[]; authors: string[]; words: number }>> = {
  'news/a.mdx': { tags: ['bot', 'release'], authors: ['igor'], words: WORDS_PER_MINUTE * 2 + 1 },
  'news/b.mdx': { tags: ['bot'], authors: [], words: 10 },
  'news/c.mdx': { tags: [], authors: ['igor'], words: 10 },
  'news/d.mdx': { tags: ['bot', 'release'], authors: [], words: 10 },
  'news/en/a.mdx': { tags: ['bot'], authors: [], words: 10 },
};

const Index = v.looseObject({
  blogIndex: v.array(
    v.looseObject({
      url: v.string(),
      sourceFile: v.optional(v.string()),
      reading: v.object({ words: v.number(), minutes: v.number() }),
      related: v.array(v.string()),
    }),
  ),
});

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));
let items: v.InferOutput<typeof Index>['blogIndex'] = [];

beforeAll(async () => {
  const sources = Object.keys(POSTS).map((sourcePath) => ({ collection: 'blog', sourcePath }));
  const assembly = assemble({
    analysis: analyze({ locales: config.locales, collections: config.collections, sources }),
    documents: sources.map((s) => {
      const post = POSTS[s.sourcePath] ?? { tags: [], authors: [], words: 0 };

      return {
        ...s,
        data: { title: s.sourcePath, date: '2026-01-01', tags: post.tags, authors: post.authors },
        body: `${Array.from({ length: post.words }, () => 'mot').join(' ')}\n\n\`\`\`ts\nconst skipped = true;\n\`\`\``,
      };
    }),
    sourceDiagnostics: [],
    collections: config.collections,
    taxonomies: config.taxonomies ?? {},
    environment: { drafts: 'include', testContent: 'include' },
  });

  // Precondition: the scenario is valid, so every file is generated.
  expect(assembly.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);

  for (const file of emit({
    config,
    assembly,
    outputDirectory: folder.basePath,
    directories: { blog: 'content/blog' },
  }))
    await folder.create(file.path, file.contents);

  items = v.parse(Index, await import(pathToFileURL(join(folder.basePath, 'blog', 'index.js')).href)).blogIndex;
});
afterAll(() => folder.cleanup());

const item = (url: string) => items.find((one) => one.url === url);

describe('generated index items, run', () => {
  it('carry each entry’s reading: its words of prose, code left out, and the minutes they take', () => {
    expect(item('/blog/news/a')?.reading).toEqual({ words: WORDS_PER_MINUTE * 2 + 1, minutes: 3 });
    expect(item('/blog/news/b')?.reading).toEqual({ words: 10, minutes: 1 });
  });

  it('carry each entry’s related URLs, best first, in its own language, at most the declared limit', () => {
    expect(item('/blog/news/a')?.related).toEqual(['/blog/news/d', '/blog/news/b']);
    expect(item('/en/blog/news/a')?.related).toEqual([]);
  });

  it('carry each entry’s source file, from the project’s root through its collection’s folder, for a link to edit it', () => {
    expect(item('/en/blog/news/a')?.sourceFile).toBe('content/blog/news/en/a.mdx');
  });
});
