# @figatellultimate/site

Generate metadata, sitemaps, feeds and structured data from figatellultimate content.

The helpers return plain data for any framework. The Next.js adapter uses them to build its routes.

## Installation

```sh
pnpm add @figatellultimate/site
```

Node.js 24 or later, ESM only.

## Usage

Run `figatellultimate build` to generate the URL helpers. This example reads the settings from `site.ts` and looks up a documentation entry.

```ts
import { metadataOf, sitemapOf } from '@figatellultimate/site';

import { findByUrl, metadataFields, mountedUrls } from '#figatellultimate/urls';
import { site } from './site';

const found = await findByUrl('/en/docs/installation');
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
