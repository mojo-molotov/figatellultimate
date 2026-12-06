# @figatellultimate/next16

The Next.js 16 adapter of figatellultimate: metadata (`toNextMetadata`, `toNextPageMetadata`), sitemap, robots and redirects mapped onto the App Router, App Router page factories (`@figatellultimate/next16/pages`: `contentPage`, `sectionPage`), faceted-collection URL adapter (`@figatellultimate/next16/facets`), static listing and section batch routes (`@figatellultimate/next16/listing-index`: `listingIndexRoute`, `blogListingRoute`, `sectionBatchesRoute`), App Router route factories (`@figatellultimate/next16/routes`: `localeTextRoute`, `llmsTxtRoute`, `llmsFullRoute`, `llmsMarkdownRoute`, `blogFeedRoute`, `oembedRoute`, `oembedUrlOf`, `ardRoute`, `aiCatalogRoute`, `createMarkdownProxy`, `createPageResolver`), server backdrop and desktop-only LCP image preloading (`@figatellultimate/next16/images`: `SiteBackdrop`, `cardImagePriority`, `preloadDesktopCards`) and lazy theme stylesheet routes (`@figatellultimate/next16/themes`).

```sh
pnpm add @figatellultimate/next16
```

```ts
import { toNextMetadata, toNextPageMetadata, toNextSitemap } from '@figatellultimate/next16';
import { useNextUrl } from '@figatellultimate/next16/facets'; // client
import { SiteBackdrop } from '@figatellultimate/next16/images';
import { blogListingRoute, sectionBatchesRoute } from '@figatellultimate/next16/listing-index';
import { contentPage, sectionPage } from '@figatellultimate/next16/pages';
import { blogFeedRoute, llmsFullRoute, llmsTxtRoute, oembedRoute } from '@figatellultimate/next16/routes';

export const generateMetadata = async () => toNextMetadata(metadataOf(entry, metadataFields.blog, site));
export default function sitemap() { return toNextSitemap(sitemapOf(mountedUrls, site)); }
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
