import {
  analyze,
  assemble,
  defineCollection,
  defineLocales,
  locale,
  rest,
  segment,
  slug,
} from '@figatellultimate/core';
import { describe, expect, it } from 'vitest';

import { parameterValues } from '../model.js';

describe('parameterValues', () => {
  it('keeps index and non-index entries distinct when a fixed segment follows rest()', () => {
    const collection = defineCollection({
      entry: 'page',
      base: '',
      grammar: [locale(), rest('path'), segment('section'), slug()],
    });

    const locales = defineLocales({ list: ['fr'], default: 'fr' });

    const sources = [
      { collection: 'pages', sourcePath: 'a/b/index.mdx' },
      { collection: 'pages', sourcePath: 'b/a.mdx' },
    ];

    const analysis = analyze({ locales, collections: { pages: collection }, sources });

    expect(analysis.diagnostics).toEqual([]);

    const assembly = assemble({
      analysis,
      documents: sources.map((source) => ({ ...source, data: {}, body: '' })),
      sourceDiagnostics: [],
      collections: { pages: collection },
      taxonomies: {},
      environment: { drafts: 'include', testContent: 'include' },
    });

    const values = assembly.entries.map((entry) => parameterValues(collection, entry));

    expect(values.map((value) => value['path'])).toEqual(['a/index', 'a']);
    expect(new Set(values.map((value) => `${value['section'] ?? ''}\u0000${value['path'] ?? ''}`)).size).toBe(2);
  });
});
