# @figatellultimate/content-collections

The Content Collections adapter of figatellultimate: frontmatter, schemas and MDX by Content Collections, structure and diagnostics by figatellultimate.

## Installation

```sh
pnpm add -D @figatellultimate/content-collections @content-collections/core
```

Node.js 24 or later, ESM only.

## Usage

```ts
// content-collections.ts
import { defineCollection, defineConfig } from '@content-collections/core';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';
import * as v from 'valibot';

const blog = withFigatellultimate(
  defineCollection({ name: 'blog', directory: 'content/blog', include: '**/*.mdx', schema: v.object({ title: v.string() }) }),
);

export default defineConfig({ content: [blog] });

// figatellultimate.config.ts
import { createContentCollectionsSource } from '@figatellultimate/content-collections';

const source = createContentCollectionsSource({ configPath: 'content-collections.ts', projectRoot: import.meta.dirname });
```

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/content-collections` | The content source for `defineConfig` |
| `@figatellultimate/content-collections/config` | `withFigatellultimate` and the MDX plugins, for `content-collections.ts` |
| `@figatellultimate/content-collections/images` | The plugin that measures an entry's local images (it reads files) |
| `@figatellultimate/content-collections/llms` | Each entry as Markdown, for `llms.txt` |
| `@figatellultimate/content-collections/shiki` | Code blocks colored by Shiki, and the languages it loads (`shiki` and `@shikijs/rehype` installed) |

## License

MIT
