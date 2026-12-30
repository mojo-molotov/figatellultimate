# @figatellultimate/content-collections

Load Content Collections documents into figatellultimate for validation and site generation.

Define the frontmatter schema in `content-collections.ts`, then connect that file to the site through `createContentCollectionsSource`.

## Installation

```sh
pnpm add -D @figatellultimate/content-collections @content-collections/core
```

Node.js 24 or later, ESM only.

## Usage

Install `valibot` with `pnpm add -D valibot` for the example schema. Put each part in the file named in its comment and pass `source` to the site configuration.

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

## Footnotes and citations

With `remarkGfm` in `remarkPlugins`, pass `footnotes` to `createMdxTransform` from the `config` entry.
The callback receives page metadata and returns `label` for the heading of the notes (for screen readers: GFM gives it the class `sr-only`, which the site’s styles must define), `backLabel` for return links and an optional `bibliography` imported from JSON.
Each `[@key]` cites the plain text at that key. Keys are case-sensitive, and hold neither brackets nor Markdown. An unknown key fails the build. Write `\[@key]` to show a marker as it is. Without a bibliography, all of them stay literal.

The Markdown for LLMs is made apart: pass `[remarkCitations, bibliography]`, from the `llms` entry, in the `remarkPlugins` of `llmsMarkdownOf`.
It knows neither the language nor the collection of a page, so one bibliography serves them all: a source cited in two languages needs a key for each text.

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
