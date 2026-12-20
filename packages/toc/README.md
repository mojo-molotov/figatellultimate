# @figatellultimate/toc

Build a table of contents and identify the current heading without accessing the DOM.

Render the tree with a custom component or use `TableOfContents` from `@figatellultimate/ui`.

## Installation

```sh
pnpm add @figatellultimate/toc
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { tocTree } from '@figatellultimate/toc';

tocTree([{ id: 'a', text: 'A', depth: 2 }, { id: 'b', text: 'B', depth: 3 }]);
// [{ id: 'a', index: 0, children: [{ id: 'b', index: 1, children: [] }] }]
```

## License

MIT
