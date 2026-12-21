# @figatellultimate/next16

Build Next.js 16 App Router pages and route handlers from generated figatellultimate content.

Use the kit with the generated `siteManifest` to serve pages, a sitemap, RSS feeds and Markdown. Individual adapters are available for custom routes.

## Installation

```sh
pnpm add @figatellultimate/next16 next react react-dom
```

Node.js 24 or later, ESM only.

## Usage

The examples assume a generated site with `next-intl`, `@figatellultimate/core` and `@figatellultimate/content-collections`. The `@/` alias points to the project root.

```ts
// app/sitemap.xml/route.ts
import { llmsMarkdownOf } from '@figatellultimate/content-collections/llms';
import { createNextSiteCore } from '@figatellultimate/next16/kit/routes';
import { getLocale, getTranslations } from 'next-intl/server';

import { siteManifest } from '#figatellultimate/site';
import { compiledFor as compileFor } from '@/i18n/precompiled';
import { site } from '@/site';

const siteCore = createNextSiteCore(siteManifest, {
  site,
  i18n: { getTranslations: (locale) => getTranslations({ locale }), getLocale, compileFor },
  toMarkdown: llmsMarkdownOf,
});

export const { GET, generateStaticParams } = siteCore.sitemapRoute;
```

### Interactive MDX components

Declare the client components available to MDX in `figatellultimate.config.ts`.

```ts
import type { MdxOptions } from '@figatellultimate/core';

// The `mdx` option of `defineConfig`.
export const mdx = {
  runtime: 'next',
  clientComponents: {
    Questions: './components/questions',
    Chart: { from: './components/chart', export: 'default' },
  },
} as const satisfies MdxOptions;
```

The build exposes their `lazyMdxComponents` registry from `#figatellultimate/mdx`. Pass it to `createNextSite` as
`mdx.lazyComponents`. A string specifier uses the export with the same name as the MDX tag. The components prerender by
default. Set `ssr: false` on a component that requires the browser.

With Content Collections, use `compileWithMdxMetadata` from `@figatellultimate/content-collections/config` in the
collection transform and add its result to the document. Place its component collector last in `rehypePlugins`. The kit
reads `data.mdxComponents` to select the shortcodes for each page. When calling `Body` directly, pass the same list as
`componentNames`. Older documents and MDX with embedded JavaScript use the full registry.

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/next16/kit` | The site's layout, shell and pages (`createNextSite`) |
| `@figatellultimate/next16/kit/blog` | The blog's listings and posts (`createNextBlog`) |
| `@figatellultimate/next16/kit/sections` | Paginated sections and archives (`createNextSections`) |
| `@figatellultimate/next16/kit/routes` | Route handlers without React: sitemap, robots, feeds, batches |
| `@figatellultimate/next16/kit/mdx` | The MDX components |
| `@figatellultimate/next16/kit/messages` | Composable `ui` message schema fragments (`siteUiMessageSchema`, `blogUiMessageSchema`, `sectionsUiMessageSchema`) |
| `@figatellultimate/next16/kit/header` | The header bars |
| `@figatellultimate/next16` | Metadata, sitemap, robots and redirects, one by one |
| `@figatellultimate/next16/pages` | Page factories (`contentPage`, `sectionPage`) |
| `@figatellultimate/next16/routes` | Route factories |
| `@figatellultimate/next16/listing-index` | The static indexes of paginated listings |
| `@figatellultimate/next16/facets` | The URL adapter of `@figatellultimate/facets` |
| `@figatellultimate/next16/images` | Backdrop and card image preloading |
| `@figatellultimate/next16/config` | The Next configuration plugin |
| `@figatellultimate/next16/build` | Build helpers |
| `@figatellultimate/next16/themes` | Theme stylesheets loaded on demand |

## License

MIT
