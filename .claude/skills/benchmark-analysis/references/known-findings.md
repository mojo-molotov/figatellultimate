# Known findings

Each with its evidence, so that it can be checked again. Remove a finding once its fix is in and a later report confirms it.

## Ours

None open. Weighed, and left as it is:

- **An edited component makes the scan of unused messages run in full** (about 1.3 s of a 3.3 s warm build, 200 posts per locale, locally). Most of it is the TypeScript program's fixed cost: results kept file by file would save about 0.7 s, and could miss a key whose use changed through a type in another file. The exact cache stays. To open again if the report's « One component of the app edited » exceeds « Nothing changed » by more than 5 s.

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
