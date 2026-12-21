import {
  analyze,
  assemble,
  createUrlBuilder,
  defineCollection,
  defineConfig,
  defineLocales,
  locale,
  slug,
  type ContentSource,
} from '@figatellultimate/core';
import { describe, expect, it } from 'vitest';

import { pageSeo } from '../seo.js';

const source: ContentSource = {
  directories: () => Promise.resolve({ blog: 'content/blog' }),
  async *documents() {
    yield* [];
    await Promise.resolve();
  },
};

const config = defineConfig({
  splitRoutes: false,
  locales: defineLocales({ list: ['en'], default: 'en' }),
  collections: {
    blog: defineCollection({
      entry: 'blogPost',
      base: 'blog',
      grammar: [locale(), slug()],
      metadata: {
        title: 'title',
        publishedTime: 'date',
        modifiedTime: 'updated',
        schema: 'Article',
      },
    }),
  },
  source,
});

describe('pageSeo fallbackModified', () => {
  it('prefers frontmatter modifiedTime, then fallbackModified, then publishedTime', () => {
    const paths = [
      { collection: 'blog', sourcePath: 'en/frontmatter.mdx' },
      { collection: 'blog', sourcePath: 'en/git-only.mdx' },
      { collection: 'blog', sourcePath: 'en/published-only.mdx' },
    ];

    const analysis = analyze({ locales: config.locales, collections: config.collections, sources: paths });

    const assembly = assemble({
      collections: config.collections,
      taxonomies: {},
      analysis,
      environment: { drafts: 'exclude', testContent: 'exclude' },
      sourceDiagnostics: [],
      documents: [
        {
          collection: 'blog',
          sourcePath: 'en/frontmatter.mdx',
          data: { title: 'FM', date: '2026-01-01', updated: '2026-05-01' },
          body: '',
        },
        {
          collection: 'blog',
          sourcePath: 'en/git-only.mdx',
          data: { title: 'Git', date: '2026-01-01' },
          body: '',
        },
        {
          collection: 'blog',
          sourcePath: 'en/published-only.mdx',
          data: { title: 'Pub', date: '2026-02-01' },
          body: '',
        },
      ],
    });

    const urls = createUrlBuilder(config.locales, config.urls);

    const fallbackModified = new Map<string, string>([
      ['blog\u0000en/frontmatter.mdx', '2026-12-20T10:00:00Z'],
      ['blog\u0000en/git-only.mdx', '2026-11-15T10:00:00Z'],
    ]);

    const seo = pageSeo(config, assembly.entries, [], [], (entry) => urls.url(entry.descriptor), fallbackModified);

    expect(seo.get('/blog/frontmatter')?.modified).toBe('2026-05-01');
    expect(seo.get('/blog/git-only')?.modified).toBe('2026-11-15T10:00:00Z');
    expect(seo.get('/blog/published-only')?.modified).toBe('2026-02-01');
  });
});
