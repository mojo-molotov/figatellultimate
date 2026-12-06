# @figatellultimate/site

Pure, framework-free site helpers: metadata, sitemap, static params, locale links, section batching (`sectionBatchItemsOf`, `splitSectionBatches`, `pagedSectionsOf`), breadcrumbs (`breadcrumbOf`, `translatedBreadcrumbListOf`), search trails, structured data, oEmbed, RSS feeds, llms.txt, ARD agent catalogs and field-agnostic blog data projections (`@figatellultimate/site/blog`, including `blogSectionsOf`, `blogSeriesOf`, `blogSeriesBadgeOf`, and `blogRssOf`).

```sh
pnpm add @figatellultimate/site
```

```ts
import { metadataOf, sitemapOf } from '@figatellultimate/site';
import { blogArchiveOf, blogCardsOf, blogRssOf, defineBlogListing } from '@figatellultimate/site/blog';
import { findByUrl, metadataFields, mountedUrls } from '#figatellultimate/urls';

const found = await findByUrl('/en/docs');
const metadata = metadataOf(found.entry, metadataFields[found.collection], site);
const sitemap = sitemapOf(mountedUrls, site);
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
