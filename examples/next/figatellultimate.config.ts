/** The figatellultimate configuration: locales, business presets, navigation and the content source. */
import { join } from 'node:path';

import { createContentCollectionsSource } from '@figatellultimate/content-collections';
import {
  blogPreset,
  defineConfig,
  defineLocales,
  landingPagesCollection,
  pagesCollection,
} from '@figatellultimate/core';

// The SEO fields: a modification date, robots directives and a canonical override, per entry.
const metadata = {
  title: 'title',
  // A title for the metadata alone (the tab's, the link previews'): a page's `title` stays its navigation label.
  metaTitle: 'metaTitle',
  description: 'metadescription',
  image: 'featuredPictureUrl',
  modifiedTime: 'updated',
  robots: 'robots',
  canonical: 'canonical',
} as const;

// Complete blog bundle: categories & subcategories, folder pages with pagination, tags, authors (+ long bios) and series.
const blog = blogPreset({
  metadata,
  shared: ['featuredPictureUrl', 'date', 'authors', 'tags', 'updated', 'series', 'seriesOrder'],
  pagination: { root: 4, category: 2, subcategory: 6 },
  images: {
    academy: '/covers/placeholder-132.jpeg',
    court: '/covers/placeholder-81.jpeg',
    empire: '/covers/placeholder-14.jpeg',
    islands: '/covers/placeholder-108.jpeg',
    maquis: '/covers/placeholder-194.jpeg',
  },
  tags: [
    'accordion',
    'bagpipes',
    'balalaika',
    'banjo',
    'bassoon',
    'cajon',
    'cello',
    'clarinet',
    'didgeridoo',
    'drums',
    'flute',
    'guitar',
    'harmonica',
    'harp',
    'harpsichord',
    'horn',
    'kalimba',
    'lute',
    'mandolin',
    'marimba',
    'oboe',
    'organ',
    'piano',
    'saxophone',
    'sitar',
    'theremin',
    'trombone',
    'trumpet',
    'tuba',
    'ukulele',
    'violin',
    'xylophone',
  ],
  authors: {
    terms: { igor: { avatar: '/authors/igor.jpeg' }, napoleon: { avatar: '/authors/napoleon.jpeg' } },
    perPage: 12,
    bios: true,
  },
  series: { terms: ['type-discipline', 'vigil-tales'], orderField: 'seriesOrder' },
  navLabel: 'nav.blog',
});

export default defineConfig({
  locales: defineLocales({ list: { fr: { label: 'Français' }, en: { label: 'English' } }, default: 'fr' }),
  // A route per base (`app/[locale]/blog`, `lp`, `authors`, the root for the pages): each page ships only its own
  // kind's client code; every page is checked to be served by its route.
  splitRoutes: true,
  collections: {
    pages: pagesCollection({
      metadata: { ...metadata, order: 'order' },
      shared: ['featuredPictureUrl', 'order'],
      llms: { include: ['docs', 'docs/*'], exclude: 'llmExclude' },
    }),
    ...blog.collections,
    landingPages: landingPagesCollection({ metadata }),
  },
  taxonomies: { ...blog.taxonomies },
  navigation: [{ collection: 'pages', depth: 1, menus: false, exclude: ['archive'] }, ...blog.navigation],
  messages: { directory: 'messages', schema: 'schema.ts', runtime: 'use-intl' },
  mdx: {
    runtime: 'next',
    codeGroups: {
      'package-manager': { tabs: ['npm', 'pnpm', 'yarn', 'bun'], remembered: true },
      routes: { tabs: ['one-route', 'route-per-base'] },
      dev: { tabs: ['next-plugin', 'dev-command'] },
      build: { tabs: ['single-build', 'with-prebuild'] },
      verdict: { tabs: ['valid', 'invalid'] },
      formats: { tabs: ['mdx-only', 'mdx-and-md', 'md-only'] },
    },
    clientComponents: {
      CorsicamonParade: { from: './components/corsicamon-parade', export: 'default', ssr: false },
      Questions: './components/content/questions',
      Question: './components/content/questions',
    },
  },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
