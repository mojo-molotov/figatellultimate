# @figatellultimate/toc

The table of contents of figatellultimate: the tree of an entry's headings and the heading being read, without the DOM.

`TableOfContents` of `@figatellultimate/ui` renders it; the model is separate so that any component can.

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
