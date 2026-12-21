# @figatellultimate/core

Define locales, collections, taxonomies and navigation for a figatellultimate site.

Use these helpers in `figatellultimate.config.ts`. A content source supplies the documents that the core checks.

## Installation

```sh
pnpm add @figatellultimate/core
```

Node.js 24 or later, ESM only.

## Usage

The example uses Content Collections. Install its adapter with `pnpm add -D @figatellultimate/content-collections @content-collections/core` and provide a `content-collections.ts` file.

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
