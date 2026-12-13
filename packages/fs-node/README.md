# @figatellultimate/fs-node

The Node.js file system adapter of figatellultimate: lists the content's files and writes the generated ones.

The CLI uses it. A file is written only when its contents change, through a temporary file and a rename.

## Installation

```sh
pnpm add @figatellultimate/fs-node
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { join } from 'node:path';

import { createNodeFileWriter, createNodePathLister } from '@figatellultimate/fs-node';

const paths = await createNodePathLister(projectRoot).list('content/blog');
const written = await createNodeFileWriter(join(projectRoot, '.figatellultimate')).commit(files);
```

## Entries

| Entry | Purpose |
| --- | --- |
| `@figatellultimate/fs-node` | List content files and write generated output atomically. |
| `@figatellultimate/fs-node/next-build` | Locate prerendered Next.js pages and copy assets into deployment output. |

## License

MIT
