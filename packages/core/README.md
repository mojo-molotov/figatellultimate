# @figatellultimate/core

The pure core of figatellultimate: locales, collection grammars, business presets (`blogPreset`, `pagesCollection`, `landingPagesCollection`), path parsing, URLs, diagnostics and the content's required message keys, without any I/O.

```sh
pnpm add @figatellultimate/core
```

```ts
import { blogPreset, defineConfig, defineLocales, landingPagesCollection, pagesCollection } from '@figatellultimate/core';

const locales = defineLocales({ list: ['fr', 'en'], default: 'fr' });
const blog = blogPreset({ tags: ['release', 'guide'], pagination: { root: 4, category: 2, subcategory: 6 } });
const config = defineConfig({
  locales,
  splitRoutes: true,
  collections: { pages: pagesCollection(), ...blog.collections, landingPages: landingPagesCollection() },
  taxonomies: { ...blog.taxonomies },
  navigation: [{ collection: 'pages', depth: 1, menus: false }, ...blog.navigation],
  source,
});
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
