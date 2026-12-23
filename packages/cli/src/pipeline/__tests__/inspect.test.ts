import { Readable } from 'node:stream';

import {
  analyze,
  createUrlBuilder,
  defineCollection,
  defineConfig,
  defineLocales,
  defineTaxonomy,
  join,
  locale,
  rest,
  segment,
  slug,
} from '@figatellultimate/core';
import { describe, expect, it } from 'vitest';

import { mapBlocks, projectMap } from '../inspect.js';

const collections = {
  pages: defineCollection({ entry: 'page', base: '', grammar: [locale(), rest('path'), slug()] }),
  blog: defineCollection({
    entry: 'post',
    base: 'blog',
    grammar: [segment('category'), locale(), slug()],
    testOnly: ['news/sample'],
    llms: { include: ['news/*'], exclude: 'llmExclude' },
  }),
  offers: defineCollection({
    entry: 'offer',
    base: 'lp',
    grammar: [segment('category'), locale(), slug()],
    route: [join('-', 'category', 'slug')],
  }),
};

/** Fills a shape as a writer would: each `<name>` by a word, the locale's folder when the text needs one. */
const fill = (shape: string, localeFolder: string): string =>
  shape
    .replace('[<locale>/]', localeFolder)
    .replace('<locale>/', localeFolder)
    .replace('<path...>', 'guides/setup')
    .replace('<category>', 'news')
    .replace('<slug>', 'launch');

describe('projectMap', () => {
  it.each([
    ['implicit', false, ''],
    ['implicit', true, ''],
    ['explicit', false, 'fr/'],
  ] as const)(
    'a path written from a shape is an entry, served at the URL its shape gives (%s notation, trailing slash: %s)',
    (notation, trailingSlash, localeFolder) => {
      const locales = defineLocales({ list: ['fr', 'en'], default: 'fr', notation });

      const config = defineConfig({
        locales,
        collections,
        taxonomies: { tags: defineTaxonomy(['cello', 'harp'], { pages: { base: 'tags' } }) },
        urls: { trailingSlash },
        splitRoutes: false,
        source: { directories: () => Promise.resolve({}), documents: () => Readable.from([]) },
      });

      const urls = createUrlBuilder(locales, config.urls);
      const map = projectMap(config, { pages: 'content/pages' });

      expect(Object.keys(map.collections)).toEqual(['pages', 'blog', 'offers']);

      // What keeps an entry out of production or of the texts for models is a rule its writer meets.
      expect(map.collections['blog']).toMatchObject({
        testOnly: ['news/sample'],
        llms: { include: ['news/*'], exclude: 'llmExclude' },
      });
      expect(map.collections['pages']).toMatchObject({ testOnly: [], llms: null });

      const lines = mapBlocks(map).find(({ title }) => title === 'Collections')?.lines ?? [];

      expect(lines).toContain(`  content/pages/${map.collections['pages']?.path ?? ''}`);
      // The source names no folder for the blog: none is made up from the collection's name.
      expect(lines).toContain(`  ${map.collections['blog']?.path ?? ''} (its folder is not declared)`);

      for (const [name, { path, url }] of Object.entries(map.collections)) {
        const sources = [{ collection: name, sourcePath: fill(path, localeFolder) }];
        const { entries, diagnostics } = analyze({ locales, collections, sources });

        expect(diagnostics).toEqual([]);
        expect(entries.map((entry) => urls.url(entry))).toEqual([fill(url ?? '', '')]);
      }

      expect(map.taxonomies['tags']).toMatchObject({
        terms: ['cello', 'harp'],
        url: trailingSlash ? '/tags/<term>/' : '/tags/<term>',
      });
    },
  );
});
