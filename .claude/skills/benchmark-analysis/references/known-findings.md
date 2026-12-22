# Known findings

Each with its evidence, so that it can be checked again. Remove a finding once its fix is in and a later report confirms it.

## Ours

None open. Weighed, and left as they are:

- **A build whose output was missing scanned the app for nothing** (caches restored in a CI, `.figatellultimate/` not generated yet). In the benchmark of 2026-12-16 this step took 7.4 s against 7.1 s in the previous run, while the other builds got faster, and 1,362 MB a run against 716. `outdatedScanOf` (`packages/cli/src/pipeline/usage-cache.ts`) found the kept scan outdated because the generated files were gone, a worker started, and the build stopped it once the output was written. Reproduced on a copy of the example, three builds out of three. Fixed by starting no worker when a folder the app imports is missing. Six builds each way on the built program: today 1.62 s, 4.2 s of user CPU and 959 MB at the peak, with a worker started then stopped unused; with the fix 1.50 s, 1.9 s and 543 MB, with no worker. The generated files were identical, and a component edited still started a worker that answered. To be confirmed by the next benchmark.
- **An edited component makes the scan of unused messages run in full** (12.9 s against 6.1 s for a warm build in the twelfth benchmark, 2,500 posts per locale). About a third of those 6.8 s came from the benchmark itself, whose 5,000 typed calls the scan read too; they are now there for the typecheck only. The rest is the TypeScript program's fixed cost: results kept file by file would save about 0.7 s locally, and could miss a key whose use changed through a type in another file. The exact cache stays. The scan now runs beside the rest of the build, on a thread (`packages/cli/src/pipeline/usage-ahead.ts`). The benchmark of 2026-12-16 shows a clear gain: 6.72 s with a component edited against 4.97 s with nothing changed, a gap of 1.75 s, against 5.04 s in the previous run (10.98 s against 5.94 s). The gap of about a second hoped for is not reached, and part of the gain is the machine's: the processor and Node changed between the two runs, and a build with nothing changed is 16 % shorter too. The scan still costs 684.3 MiB at the peak and 11.6 CPU-seconds over the no-op build. No further change without a profile of that step.
- **The watch's repeated-post path does not leak** (the local check beside the benchmark of 2026-12-16): after 60 edits of the same post, the collected heap stays between 125.9 and 127.2 MB. The slope from the twentieth to the sixtieth edit is 18 KB an edit, and no new object group's count follows the edits. This does not exercise edits of the message modules, whose changing import IDs are a documented limitation of `packages/cli/src/input/load-messages.ts`.
- **The warm build's own work** (2.8 s locally, 6,500 entries): content read and validated, then every generated file rendered and compared with the one on disk (about 0.9 s). A stamp of the inputs would skip that second half, at the price of a cache that can be wrong: not worth it while `next build` takes minutes.
- **`relatedOf`** was quadratic with few tags: 0.3 s at 2,500 posts per locale, 2.2 s at 10,000 (the load test's shape: 4 tags, 2 authors). Posts with the same language and terms are now scored as one group: 13 ms and 42 ms. With 40 or 200 tags at 10,000 posts, where few sets of terms repeat, it costs what it did or less (616 to 534 ms, 335 to 335 ms). Medians of 5 processes on an Apple M4, Node 26.13, synthetic posts, output identical. The first version was 50 % slower on varied tags: it opened every group before knowing that its score was too low.

## Measures to read with care

- **`next build` up to the thirteenth benchmark**: 8 to 17 s of it were Tailwind reading 181,000 files, the packages included, in the baseline too. The copy sat in `.tmp/`, which git ignores, and Tailwind gives up every exclusion there. A site reads its own files only (0.1 s for the example). The copy is now a repository of its own. In the benchmark of 2026-12-16, `next build` and its baseline dropped from 225.30 to 162.41 s and from 212.51 to 156.17 s respectively, and Tailwind's sampled CPU from 3.8 to 1.1 s. The runner changed too: these are confirmations of the expected direction, not isolated gains.
- **`next build` against its baseline**: in the twelfth, the baseline came out 15 s slower, though it does less. The two were measured half an hour apart on a shared machine. The baseline now runs right before, and the report says when the difference means nothing.
- **`figatellultimate search` up to the twelfth benchmark** (29 to 36 s): Pagefind received every page's scripts, three quarters of its HTML, one page at a time. Fixed in `packages/pagefind/src/index.ts`, confirmed by the thirteenth: 29.2 s down to 16.9 s on the same processor, with the same files.
- **The eleventh benchmark's cold build** (39.4 s): only its first run was cold (47.6 s, then 36 to 38 s). The step did not erase `node_modules/.cache/figatellultimate`, where the caches added since the tenth live. It does now; the cold build itself did not change between the two (48.9 s and 47.6 s for the first run).

## Not ours

- `next build`: 8.1 GB a run, 7.1 GB in the baseline. Turbopack's memory is native: no profile shows it.
- `figatellultimate search`'s highest peak (1.7 GB, against 750 MB a run): Pagefind's index, in its native process; the pages' HTML is read one at a time.
- `finalizeIssue` of Zod in a valid build (0.2 to 0.3 s): a union of Content Collections' own schemas, tried branch by branch.

## False leads

- **A larger young generation for the compiling workers** (10 to 20 % of their time is garbage collection): 13.4 s at any size from 16 to 128 MB, for up to 1 GB more memory.
- **`gray-matter` at the top of the heap profile** (two copies, 83 MB). Its module-level cache is only used when it is called without options. What is live is the posts' text: edited 80 times, a post leaves nothing behind in it.
- **`cacheFn` of Content Collections**: compiled documents the build still needs, not a cache that grows; its entries are pruned file by file.
- **A processor change between two runs**: every step moves the same way, by up to a third.
- **The generated declarations as the type checker's load**: 17 files, 0.2 MB, at 2,500 posts per locale. What the unused-messages scan and the app's typecheck read is the app (227 files) and its libraries (1,349 files, 13 MB).
