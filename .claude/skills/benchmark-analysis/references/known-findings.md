# Known findings

Each with its evidence, so that it can be checked again. Remove a finding once its fix is in and a later report confirms it.

## Ours

| Finding | Evidence | Where |
|---|---|---|
| The watch keeps a copy of every message module at each run | about 110 KB of heap per edit over 80 edits, 70 % of it modules held by Node's loader: each run imports `messages/<locale>.ts` with a new query, unchanged files included | `packages/cli/src/input/load-messages.ts` |
| `figatellultimate search` holds every page's HTML before indexing the first | 2.0 GB a run for 2,500 posts per locale; 310 MB of HTML on the example alone | `packages/cli/src/pipeline/search.ts` |
| The last build's documents stay in memory twice | the queue of builds keeps the promise of the last one, with its result | `packages/content-collections/src/config.ts` |
| Every MDX body is parsed once more before its compilation | `prepareStaticMdx`: 10.9 s of the 77 s of a cold build, repeated by a build that changes nothing | `packages/content-collections/src/static-mdx.ts` |

## Not ours

- `next build`: 8.1 GB a run, 7.1 GB in the baseline. Turbopack's memory is native: no profile shows it.
- `@tailwindcss/postcss`: nearly all of the CPU of Next's CSS worker.

## False leads

- **`gray-matter` at the top of the heap profile** (two copies, 83 MB). Its module-level cache is only used when it is called without options. What is live is the posts' text: edited 80 times, a post leaves nothing behind in it.
- **`cacheFn` of Content Collections**: compiled documents the build still needs, not a cache that grows; its entries are pruned file by file.
- **A processor change between two runs**: every step moves the same way, by up to a third.
