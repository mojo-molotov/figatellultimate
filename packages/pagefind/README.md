# @figatellultimate/pagefind

The Pagefind adapter of figatellultimate: indexes the built pages, one bundle per locale with its stemming.

`figatellultimate search` runs it after the framework's build. A page without indexed text is reported, not skipped.

## Installation

```sh
pnpm add -D @figatellultimate/pagefind
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { indexSite } from '@figatellultimate/pagefind';

const { locales, problems } = await indexSite({ pages, outputDirectory: 'public/pagefind' });
```

## License

MIT
