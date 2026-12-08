# @figatellultimate/messages

The message checks of figatellultimate: required keys, ICU syntax, plurals and arguments of every locale, as diagnostics.

The content requires keys (a folder's title, a tag's name); each locale's messages must hold them. `figatellultimate build` and `check` run it.

## Installation

```sh
pnpm add -D @figatellultimate/messages
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { contentMessageTree } from '@figatellultimate/core';
import { analyzeMessages } from '@figatellultimate/messages';

// `modules`: the default export of each message file, by file name (`fr.ts`).
const { model, diagnostics } = analyzeMessages({ locales, tree: contentMessageTree(input), modules });
```

## License

MIT
