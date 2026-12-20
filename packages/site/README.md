# @figatellultimate/site

Framework-free site helpers for figatellultimate: metadata, sitemap, breadcrumbs, structured data, feeds, llms.txt and the blog's listings.

They read the generated modules and return plain data, for any framework to render; `@figatellultimate/next16` is built on them.

## Installation

```sh
pnpm add @figatellultimate/site
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { metadataOf, sitemapOf } from '@figatellultimate/site';

import { findByUrl, metadataFields, mountedUrls } from '#figatellultimate/urls';

const found = await findByUrl('/en/docs');
if (found?.kind !== 'entry') throw new Error('Expected a documentation entry');

const metadata = metadataOf(found.entry, metadataFields[found.collection], site);
const sitemap = sitemapOf(mountedUrls, site);
```

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/site` | Metadata, sitemap, breadcrumbs, structured data, oEmbed, `llms.txt` |
| `@figatellultimate/site/blog` | The blog's cards, listings, archive, series and RSS feed |

## License

MIT
