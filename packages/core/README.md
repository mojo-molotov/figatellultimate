# @figatellultimate/core

The content model of figatellultimate: locales, collections, taxonomies, presets, URLs and diagnostics, declared as data and checked.

`figatellultimate.config.ts` is written with it. It does no I/O: the content comes from a source passed in the configuration.

## Installation

```sh
pnpm add @figatellultimate/core
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { createContentCollectionsSource } from '@figatellultimate/content-collections';
import { blogPreset, defineConfig, defineLocales, pagesCollection } from '@figatellultimate/core';

const blog = blogPreset({ tags: ['release', 'guide'], pagination: { root: 4, category: 2, subcategory: 6 } });

export default defineConfig({
  locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
  splitRoutes: true, // one App Router route per collection base
  collections: { pages: pagesCollection(), ...blog.collections },
  taxonomies: { ...blog.taxonomies },
  navigation: [{ collection: 'pages', depth: 1 }, ...blog.navigation],
  source: createContentCollectionsSource({ configPath: 'content-collections.ts', projectRoot: import.meta.dirname }),
});
```

## License

MIT
