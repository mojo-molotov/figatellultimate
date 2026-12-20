# @figatellultimate/fs-node

List content files and write generated modules on the Node.js filesystem.

The CLI uses this adapter to skip unchanged files and replace changed files through a temporary file and a rename.

## Installation

```sh
pnpm add @figatellultimate/fs-node
```

Node.js 24 or later, ESM only.

## Usage

Run from a project containing `content/blog`. Use a dedicated output folder because a commit removes stale generated files.

```ts
import { join } from 'node:path';

import { createNodeFileWriter, createNodePathLister } from '@figatellultimate/fs-node';

const projectRoot = process.cwd();
const files = [{ path: 'example.txt', contents: 'Generated content' }];
const paths = await createNodePathLister(projectRoot).list('content/blog');
const written = await createNodeFileWriter(join(projectRoot, '.generated-demo')).commit(files);
```

## Entries

| Entry | Purpose |
| --- | --- |
| `@figatellultimate/fs-node` | List content files and write generated output atomically. |
| `@figatellultimate/fs-node/next-build` | Locate prerendered Next.js pages and copy assets into deployment output. |

## License

MIT
