# Known findings

Each with its evidence, so that it can be checked again. Remove a finding once its fix is in and a later report confirms it.

## Ours

| Finding | Evidence | Where |
|---|---|---|
| The scan of unused messages builds the app's whole TypeScript program at every `build`, the Next plugin's included, even when nothing changed | a warm no-op build of 2,500 posts per locale: 6.0 s with it, 3.3 s with `--no-unused`, and 250 to 550 MB more at its peak; 2.0 s on the example alone, so a fixed cost of every project | `packages/cli/src/pipeline/usage.ts` (`scanKeyUsage`); kept between builds by `usage-cache.ts` since, locally 6.0 s down to 2.8 s: to confirm on the next report |
| Every entry's reading time is computed again at each `build`: its memo only lives in a watch's process | `readingOf`: 0.5 s of a warm build of 2,500 posts per locale, its bodies unchanged | `packages/codegen/src/files/index-module.ts` (`readingThrough`); kept between builds by `build-cache.ts` since: to confirm on the next report |

## Measures to read with care

- **The eleventh benchmark's cold build** (39.4 s): only its first run was cold (47.6 s, then 36 to 38 s). The step did not erase `node_modules/.cache/figatellultimate`, where the caches added since the tenth live. It does now; the cold build itself did not change between the two (48.9 s and 47.6 s for the first run).

## Not ours

- `next build`: 8.1 GB a run, 7.1 GB in the baseline. Turbopack's memory is native: no profile shows it.
- `@tailwindcss/postcss`: nearly all of the CPU of Next's CSS worker.
- `figatellultimate search`'s highest peak (1.7 GB, against 750 MB a run): Pagefind's index, in its native process; the pages' HTML is read one at a time.
- `finalizeIssue` of Zod in a valid build (0.2 to 0.3 s): a union of Content Collections' own schemas, tried branch by branch.

## False leads

- **`gray-matter` at the top of the heap profile** (two copies, 83 MB). Its module-level cache is only used when it is called without options. What is live is the posts' text: edited 80 times, a post leaves nothing behind in it.
- **`cacheFn` of Content Collections**: compiled documents the build still needs, not a cache that grows; its entries are pruned file by file.
- **A processor change between two runs**: every step moves the same way, by up to a third.
- **The generated declarations as the type checker's load**: 17 files, 0.2 MB, at 2,500 posts per locale. What the unused-messages scan and the app's typecheck read is the app (227 files) and its libraries (1,349 files, 13 MB).
