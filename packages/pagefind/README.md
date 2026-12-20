# @figatellultimate/pagefind

Build a Pagefind search index for each language of a figatellultimate site.

Run `figatellultimate search` after building the site, or call `indexSite` with the rendered HTML. Check `problems` for pages with no indexed text.

## Installation

```sh
pnpm add -D @figatellultimate/pagefind
```

Node.js 24 or later, ESM only.

## Usage

Supply each page’s URL, locale, collection and full HTML in `pages`. Mark the searchable part of the HTML with `data-pagefind-body`. The output directory will contain one bundle per locale.

```ts
import { indexSite } from '@figatellultimate/pagefind';

const pages = [{
  url: '/start',
  locale: 'en',
  collection: 'pages',
  html: '<html lang="en"><body><main data-pagefind-body>Getting started with figatellultimate</main></body></html>',
}];

const { locales, problems } = await indexSite({ pages, outputDirectory: 'public/pagefind-demo' });
```

## License

MIT
