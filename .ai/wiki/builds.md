# Content builds

date: 2026-12-27

## Reusing both content caches cuts rebuild time across three site sizes

- evidence: `df6ec16be`, macOS 27.3.1 arm64, Node 26.15.1. Median seconds for `figatellultimate build` over three runs. Sizes are posts added per locale to the example. Cold clears output and both caches. Restored clears only output. Each of the last two columns removes one cache from a warm build.

| Posts | Cold | Unchanged | One post edited | Restored | No compiled pages | No CLI cache |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 7.99 | 1.48 | 1.51 | 1.74 | 5.20 | 4.04 |
| 250 | 9.21 | 1.63 | 1.70 | 1.93 | 6.12 | 4.14 |
| 1000 | 10.07 | 2.33 | 2.45 | 2.89 | 7.63 | 5.10 |

- redo: `pnpm --filter figatellultimate-example-next example:load --posts N --runs 3 --suite pipeline --warm --skip-navigation` for N = 10, 250, 1000. See the medians in each generated benchmark report.
- consequence: keeping both caches locally saved time even with output removed. The small restored sample varied (58% CV). These runs exclude transfer time between machines.
- stale when: the example workload, compiler or cache layout changes.

## The CLI checks reading times per entry and message usage across the app

- evidence: `packages/codegen/src/files/index-module.ts` keys readings by collection and source path, then compares a digest of locale and body. A changed counter stamp invalidates the entire file. Saving drops absent entries. The CLI end-to-end test in `packages/cli/src/__tests__/e2e.test.ts` substitutes recognizable counts to distinguish hits from recomputation.
- evidence: `packages/cli/src/pipeline/usage-cache.ts` and its tests cover a separate scan. Changes to the scanner, TypeScript, message keys, scan settings, markers, root files, tsconfig chain, lockfile or files read can invalidate it. The generated list of collection entries is excluded so adding a post alone can reuse the scan.
