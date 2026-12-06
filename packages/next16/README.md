# @figatellultimate/next16

The Next.js 16 adapter and turnkey kit of figatellultimate:

- **Low-level App Router adapter**: metadata (`toNextMetadata`, `toNextPageMetadata`), sitemap, robots and redirects (`.`), App Router page factories (`./pages`: `contentPage`, `sectionPage`), faceted-collection URL adapter (`./facets`), static listing and section batch routes (`./listing-index`: `listingIndexRoute`, `blogListingRoute`, `sectionBatchesRoute`), App Router route factories (`./routes`), server backdrop and desktop-only LCP image preloading (`./images`), build helpers (`./build`), config plugin (`./config`), and lazy theme stylesheet routes (`./themes`).
- **Turnkey kit (`./kit*`)**: pure route-handler factories (`./kit/routes`: `createNextSiteCore`, `createNextSectionBatches`, `createNextArchiveBatches`, `createNextBlogRoutes`), UI composition roots (`./kit`: `createNextSite`, `NextLocaleDocument`, `NextUiProvider`, `NextSiteShell`, `NextEntryPage`, `NextErrorPage`; `./kit/sections`: `createNextSections`, `NextSectionPages`, `NextArchivePages`, `loadSectionBatch`, `loadArchiveBatch`; `./kit/blog`: `createNextBlog`, `BlogListingView`, `BlogFolderSectionsView`, `NextBlogPosts`, `NextBlogFolderSections`, `blogListingLabelsFrom`, `loadListingIndex`), MDX components (`./kit/mdx`), and header bars (`./kit/header`).

```sh
pnpm add @figatellultimate/next16
```

```ts
import { toNextMetadata, toNextSitemap } from '@figatellultimate/next16';
import { createNextSite } from '@figatellultimate/next16/kit';
import { createNextBlog } from '@figatellultimate/next16/kit/blog';
import { createNextSiteCore } from '@figatellultimate/next16/kit/routes';
import { createNextSections } from '@figatellultimate/next16/kit/sections';
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
