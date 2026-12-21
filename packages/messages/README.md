# @figatellultimate/messages

Check translation keys, ICU syntax, plurals and message arguments across locales.

Both `figatellultimate build` and `figatellultimate check` report missing translations for content such as folder titles and tag names.

## Installation

```sh
pnpm add -D @figatellultimate/messages
```

Node.js 24 or later, ESM only.

## Usage

The example imports `contentMessageTree` from `@figatellultimate/core`. Install it with `pnpm add @figatellultimate/core` and supply the content model and configured locales.

```ts
import { contentMessageTree } from '@figatellultimate/core';
import { analyzeMessages } from '@figatellultimate/messages';

// `modules`: the default export of each message file, by file name (`fr.ts`).
const { model, diagnostics } = analyzeMessages({ locales, tree: contentMessageTree(input), modules });
```

## License

MIT
