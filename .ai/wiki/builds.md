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

## The full load test exercises a large sitemap only with blog indexing enabled in the copy

- date: 2026-12-27
- evidence: on macOS 27.3.1 arm64, Node 26.15.1, the example’s default blog policy put zero of 2,000 generated posts in the sitemap. With indexing enabled only in the full load copy, all 2,000 had primary locations. Chromium showed 300 French decrees and 136 with the harp tag, matching the source files.
- redo: `pnpm --filter figatellultimate-example-next example:load --posts 1000`. Preserve the copy’s `benchmark.json` outside the generated folder and pass its path to `--previous` on the next run.
- consequence: two indexed Next builds without concurrent tooling tests took 37.10 and 41.19 seconds with peak footprints of 7,932.9 and 8,092.9 MiB. The intervening build overlapped the tooling suite and took 70.37 seconds at 8,026.3 MiB. The comparison flagged both repeats as slower. Three single observations under different machine loads cannot establish a regression.

## Content Collections accepts compiled MDX metadata as an object type alias

- date: 2026-12-30
- evidence: with an interface for `MdxMetadata` in `packages/content-collections/src/mdx.ts`, all four example collections failed the serializable return type check. An object type alias with the same fields passed `pnpm example:typecheck` (19 tasks). The package tests alone passed both forms.
- redo: `pnpm --filter figatellultimate-example-next example:load --suite pipeline --posts 1000 --runs 3`. On macOS arm64 with Node 26, the cold build took 9.9 s at `1f6d396bb` and 10.0 s collecting anchor ids in the component pass. Without workers the same comparison was 12.7 and 12.9 s. Three runs per configuration give only a local comparison.

## Shiki line annotations and the first token on dark glass

- date: 2026-12-30
- evidence: in Chromium at 1280 × 900 on the English configuration page, the inset highlight stripe left the first `const` below AA on dark Scandola. With the stripe in the gutter, axe checked one text and `contrastsOf` measured the other 14, with none unseen or below the threshold. Maquis and Calanque in both modes and light Scandola passed 15 axe checks each.
- redo: `pnpm --filter figatellultimate-example-next example:load --suite pipeline --posts 1000 --runs 3`. On macOS arm64 with Node 26, the cold build averaged 9.9 s at `c39acd291` and 9.6 s with fence annotations. Without workers it went from 12.7 to 12.9 s. The local samples do not establish a speedup.
