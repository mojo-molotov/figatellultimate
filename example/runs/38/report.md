# Example app — Linux

- results: 3 passed
- Node.js: v26.13.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✓ |

## Content and rendering

| Locale | Mounted URLs | Blog entries |
| --- | ---: | ---: |
| en | 962 | 725 |
| fr | 999 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 1961 |
| Routes in the prerender manifest | 3823 |
| Fully static routes | 3823 |
| Other rendering modes | 0 |
| Static acceptance checks | 80685 |
| Static acceptance failures | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip |
| --- | ---: | ---: | ---: |
| Prerendered HTML | 1996 | 157122.5 KiB | 31117.5 KiB |
| Client JavaScript | 40 | 1052.1 KiB | 346.3 KiB |
| CSS | 1 | 126.9 KiB | 20.0 KiB |
| Search indexes | 1589 | 3959.4 KiB | 3212.4 KiB |

## Console output

<details><summary>Build the app</summary><pre>
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

Attention:
Turborepo now collects completely anonymous telemetry regarding usage.
This information is used to shape the Turborepo roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://turborepo.dev/docs/telemetry


   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects
   • Running build in 18 packages
   • Remote caching disabled

::group::@figatellultimate/dismiss:build
cache miss, executing f151f471f09a25cf
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/dismiss/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js          3.07 kB │ gzip: 1.36 kB
ℹ dist/react/index.js    2.14 kB │ gzip: 1.01 kB
ℹ dist/index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist/react/index.d.ts  1.74 kB │ gzip: 0.83 kB
ℹ 4 files, total: 10.68 kB
src/react/index.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/index.ts" may not be preserved when bundling.
   ╭─[ src/react/index.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 360ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing 14aad0a1b20bcc7f
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/toc/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    11.68 kB │ gzip: 3.91 kB
ℹ dist/index.d.ts  11.27 kB │ gzip: 3.51 kB
ℹ 2 files, total: 22.94 kB
✔ Build complete in 387ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 39bb9f4eb654e58a
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/use-intl/tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/format.js            7.04 kB │ gzip: 2.54 kB
ℹ dist/precompile.js        5.32 kB │ gzip: 1.91 kB
ℹ dist/index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist/react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist/precompile.d.ts      3.57 kB │ gzip: 1.15 kB
ℹ dist/index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist/format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist/react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist/types-DXrtR73T.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 26.55 kB
✔ Build complete in 472ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing a0076d1f743280b8
$ tsdown && node ../../tooling/css-bundle.ts src/base.css:dist/base.css src/maquis.css:dist/maquis.css src/scandola.css:dist/scandola.css src/palette-maquis.css:dist/palette-maquis.css src/palette-calanque.css:dist/palette-calanque.css src/palette-scandola.css:dist/palette-scandola.css copy:src/tailwind.css:dist/tailwind.css
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/themes/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    4.34 kB │ gzip: 1.54 kB
ℹ dist/index.d.ts  3.80 kB │ gzip: 1.42 kB
ℹ 2 files, total: 8.14 kB
✔ Build complete in 248ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 115f58534ad4f171
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/core/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    168.07 kB │ gzip: 45.81 kB
ℹ dist/index.d.ts  101.99 kB │ gzip: 26.67 kB
ℹ 2 files, total: 270.06 kB
✔ Build complete in 852ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 812407853f862265
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/visual-effects/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist/sparkles.js                 8.24 kB │ gzip: 3.04 kB
ℹ dist/confetti-engine.js          8.16 kB │ gzip: 2.74 kB
ℹ dist/reveal.js                   4.80 kB │ gzip: 2.00 kB
ℹ dist/hearts.js                   3.61 kB │ gzip: 1.60 kB
ℹ dist/cursor-glow.js              3.17 kB │ gzip: 1.24 kB
ℹ dist/confetti.js                 3.16 kB │ gzip: 1.26 kB
ℹ dist/site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist/whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist/effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist/backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist/collector.js                1.86 kB │ gzip: 0.90 kB
ℹ dist/media.js                    1.20 kB │ gzip: 0.59 kB
ℹ dist/index.d.ts                  2.63 kB │ gzip: 1.11 kB
ℹ dist/reveal.d.ts                 3.58 kB │ gzip: 1.49 kB
ℹ dist/backdrop.d.ts               2.58 kB │ gzip: 1.16 kB
ℹ dist/hearts.d.ts                 2.06 kB │ gzip: 1.01 kB
ℹ dist/whirl.d.ts                  1.68 kB │ gzip: 0.84 kB
ℹ dist/confetti.d.ts               1.42 kB │ gzip: 0.70 kB
ℹ dist/effects.d.ts                1.26 kB │ gzip: 0.65 kB
ℹ dist/cursor-glow.d.ts            1.10 kB │ gzip: 0.59 kB
ℹ dist/sparkles.d.ts               1.04 kB │ gzip: 0.58 kB
ℹ dist/site-theme-transition.d.ts  0.88 kB │ gzip: 0.34 kB
ℹ dist/collector.d.ts              0.84 kB │ gzip: 0.47 kB
ℹ 24 files, total: 65.02 kB
src/whirl.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/whirl.tsx" may not be preserved when bundling.
   ╭─[ src/whirl.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/collector.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/collector.tsx" may not be preserved when bundling.
   ╭─[ src/collector.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/confetti.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/confetti.tsx" may not be preserved when bundling.
   ╭─[ src/confetti.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/reveal.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/reveal.tsx" may not be preserved when bundling.
   ╭─[ src/reveal.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/cursor-glow.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/cursor-glow.tsx" may not be preserved when bundling.
   ╭─[ src/cursor-glow.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/effects.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/effects.tsx" may not be preserved when bundling.
   ╭─[ src/effects.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/hearts.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/hearts.tsx" may not be preserved when bundling.
   ╭─[ src/hearts.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/sparkles.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/sparkles.tsx" may not be preserved when bundling.
   ╭─[ src/sparkles.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 662ms
src/site-theme-transition.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/site-theme-transition.ts" may not be preserved when bundling.
   ╭─[ src/site-theme-transition.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

::endgroup::
::group::@figatellultimate/search:build
cache miss, executing b7353ceb8b36aa34
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/search/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                       12.62 kB │ gzip: 4.46 kB
ℹ dist/react/scripts.js                2.00 kB │ gzip: 1.01 kB
ℹ dist/react/index.js                  0.69 kB │ gzip: 0.21 kB
ℹ dist/react/search-box.js            30.30 kB │ gzip: 8.77 kB
ℹ dist/react/search-dialog.js          6.61 kB │ gzip: 2.47 kB
ℹ dist/react/search-labels.js          3.20 kB │ gzip: 1.15 kB
ℹ dist/react/use-search.js             2.95 kB │ gzip: 1.13 kB
ℹ dist/dismiss/dist/react/index.js     2.15 kB │ gzip: 1.01 kB
ℹ dist/dismiss/dist/index.js           1.29 kB │ gzip: 0.62 kB
ℹ dist/react/searchable-content.js     1.24 kB │ gzip: 0.64 kB
ℹ dist/index.d.ts                      8.08 kB │ gzip: 2.98 kB
ℹ dist/react/scripts.d.ts              1.76 kB │ gzip: 0.86 kB
ℹ dist/react/index.d.ts                1.54 kB │ gzip: 0.44 kB
ℹ dist/react/search-box.d.ts          13.56 kB │ gzip: 4.48 kB
ℹ dist/react/search-labels.d.ts        3.91 kB │ gzip: 1.18 kB
ℹ dist/react/search-dialog.d.ts        1.94 kB │ gzip: 0.85 kB
ℹ dist/react/searchable-content.d.ts   1.66 kB │ gzip: 0.75 kB
ℹ dist/react/use-search.d.ts           1.60 kB │ gzip: 0.76 kB
ℹ 18 files, total: 97.11 kB
src/react/search-dialog.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/search-dialog.tsx" may not be preserved when bundling.
   ╭─[ src/react/search-dialog.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/use-search.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-search.ts" may not be preserved when bundling.
   ╭─[ src/react/use-search.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/search-box.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/search-box.tsx" may not be preserved when bundling.
   ╭─[ src/react/search-box.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

../dismiss/dist/react/index.js (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "../dismiss/dist/react/index.js" may not be preserved when bundling.
   ╭─[ ../dismiss/dist/react/index.js:1:1 ]
   │
 1 │ "use client";
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 438ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 3bfec1ec98ab5c33
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/fs-node/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    9.92 kB │ gzip: 3.44 kB
ℹ dist/index.d.ts  2.63 kB │ gzip: 1.08 kB
ℹ 2 files, total: 12.55 kB
✔ Build complete in 273ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing e1ddb25bd37a48df
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/messages/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    19.82 kB │ gzip: 6.12 kB
ℹ dist/index.d.ts   9.14 kB │ gzip: 2.58 kB
ℹ 2 files, total: 28.96 kB
✔ Build complete in 304ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 25c619ade4fb86f9
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/facets/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                                     13.81 kB │ gzip: 4.80 kB
ℹ dist/react/index.js                                2.45 kB │ gzip: 0.60 kB
ℹ dist/react/components/pagination.js               17.77 kB │ gzip: 5.58 kB
ℹ dist/react/use-responsive-batches.js              11.68 kB │ gzip: 3.92 kB
ℹ dist/react/use-paged-collection.js                10.33 kB │ gzip: 3.56 kB
ℹ dist/react/components/facet-options-parts.js       7.04 kB │ gzip: 2.31 kB
ℹ dist/react/components/batch-status.js              6.90 kB │ gzip: 2.43 kB
ℹ dist/react/components/sort-select.js               6.16 kB │ gzip: 2.12 kB
ℹ dist/react/components/facet-options.js             5.75 kB │ gzip: 2.14 kB
ℹ dist/react/components/listing-options.js           5.61 kB │ gzip: 2.25 kB
ℹ dist/react/components/batch-pagination.js          5.10 kB │ gzip: 1.95 kB
ℹ dist/react/components/responsive-batch-list.js     4.98 kB │ gzip: 1.97 kB
ℹ dist/index-strategy.js                             4.96 kB │ gzip: 1.99 kB
ℹ dist/pagination.js                                 4.65 kB │ gzip: 1.75 kB
ℹ dist/reconcile.js                                  4.39 kB │ gzip: 1.58 kB
ℹ dist/paged.js                                      4.32 kB │ gzip: 1.61 kB
ℹ dist/batches.js                                    4.30 kB │ gzip: 1.70 kB
ℹ dist/react/use-index-chunks.js                     4.10 kB │ gzip: 1.49 kB
ℹ dist/codec.js                                      3.90 kB │ gzip: 1.60 kB
ℹ dist/react/use-faceted-collection.js               3.80 kB │ gzip: 1.51 kB
ℹ dist/react/components/page-select.js               3.74 kB │ gzip: 1.43 kB
ℹ dist/react/components/lazy-batch-pagination.js     3.12 kB │ gzip: 1.23 kB
ℹ dist/react/components/facets-reset.js              2.32 kB │ gzip: 0.99 kB
ℹ dist/react/pagination-labels.js                    2.29 kB │ gzip: 0.78 kB
ℹ dist/dismiss/dist/react/index.js                   2.15 kB │ gzip: 1.01 kB
ℹ dist/react/use-idle-preload.js                     1.94 kB │ gzip: 0.83 kB
ℹ dist/react/components/context.js                   1.58 kB │ gzip: 0.78 kB
ℹ dist/dismiss/dist/index.js                         1.29 kB │ gzip: 0.62 kB
ℹ dist/react/lazy-resilient.js                       1.21 kB │ gzip: 0.59 kB
ℹ dist/react/idle.js                                 0.73 kB │ gzip: 0.42 kB
ℹ dist/react/components/facet-options-context.js     0.62 kB │ gzip: 0.32 kB
ℹ dist/react/index.d.ts                              4.93 kB │ gzip: 1.15 kB
ℹ dist/index.d.ts                                    2.84 kB │ gzip: 1.14 kB
ℹ dist/types.d.ts                                    9.44 kB │ gzip: 3.24 kB
ℹ dist/react/use-paged-collection.d.ts               7.89 kB │ gzip: 2.75 kB
ℹ dist/react/use-responsive-batches.d.ts             6.46 kB │ gzip: 2.60 kB
ℹ dist/react/components/pagination.d.ts              5.96 kB │ gzip: 1.91 kB
ℹ dist/react/components/responsive-batch-list.d.ts   5.42 kB │ gzip: 2.07 kB
ℹ dist/react/components/batch-status.d.ts            5.25 kB │ gzip: 1.85 kB
ℹ dist/index-strategy.d.ts                           4.63 kB │ gzip: 1.75 kB
ℹ dist/react/components/facet-options-parts.d.ts     4.45 kB │ gzip: 1.60 kB
ℹ dist/react/components/listing-options.d.ts         4.43 kB │ gzip: 1.78 kB
ℹ dist/react/components/batch-pagination.d.ts        4.41 kB │ gzip: 1.68 kB
ℹ dist/pagination.d.ts                               4.37 kB │ gzip: 1.59 kB
ℹ dist/paged.d.ts                                    4.12 kB │ gzip: 1.41 kB
ℹ dist/react/pagination-labels.d.ts                  3.95 kB │ gzip: 1.17 kB
ℹ dist/react/components/facet-options.d.ts           3.81 kB │ gzip: 1.49 kB
ℹ dist/batches.d.ts                                  3.64 kB │ gzip: 1.37 kB
ℹ dist/reconcile.d.ts                                3.54 kB │ gzip: 1.25 kB
ℹ dist/react/components/sort-select.d.ts             3.21 kB │ gzip: 1.18 kB
ℹ dist/react/use-faceted-collection.d.ts             3.05 kB │ gzip: 1.33 kB
ℹ dist/react/components/page-select.d.ts             2.83 kB │ gzip: 1.20 kB
ℹ dist/react/use-idle-preload.d.ts                   1.64 kB │ gzip: 0.69 kB
ℹ dist/react/components/facets-reset.d.ts            1.63 kB │ gzip: 0.75 kB
ℹ dist/codec.d.ts                                    1.47 kB │ gzip: 0.78 kB
ℹ dist/react/components/facet-options-context.d.ts   1.37 kB │ gzip: 0.66 kB
ℹ dist/react/use-index-chunks.d.ts                   1.34 kB │ gzip: 0.61 kB
ℹ dist/react/components/lazy-batch-pagination.d.ts   1.29 kB │ gzip: 0.61 kB
ℹ dist/react/lazy-resilient.d.ts                     1.25 kB │ gzip: 0.59 kB
ℹ 59 files, total: 261.60 kB
src/react/lazy-resilient.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/lazy-resilient.ts" may not be preserved when bundling.
   ╭─[ src/react/lazy-resilient.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/batch-status.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/batch-status.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/batch-status.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/use-responsive-batches.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-responsive-batches.ts" may not be preserved when bundling.
   ╭─[ src/react/use-responsive-batches.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/use-faceted-collection.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-faceted-collection.ts" may not be preserved when bundling.
   ╭─[ src/react/use-faceted-collection.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/lazy-batch-pagination.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/lazy-batch-pagination.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/lazy-batch-pagination.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/responsive-batch-list.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/responsive-batch-list.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/responsive-batch-list.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/use-idle-preload.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-idle-preload.ts" may not be preserved when bundling.
   ╭─[ src/react/use-idle-preload.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/use-index-chunks.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-index-chunks.ts" may not be preserved when bundling.
   ╭─[ src/react/use-index-chunks.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/facet-options.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/facet-options.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/facet-options.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/facet-options-parts.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/facet-options-parts.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/facet-options-parts.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/listing-options.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/listing-options.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/listing-options.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/batch-pagination.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/batch-pagination.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/batch-pagination.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/facets-reset.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/facets-reset.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/facets-reset.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/pagination.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/pagination.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/pagination.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/use-paged-collection.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-paged-collection.ts" may not be preserved when bundling.
   ╭─[ src/react/use-paged-collection.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/sort-select.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/sort-select.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/sort-select.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/react/components/page-select.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/page-select.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/page-select.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

../dismiss/dist/react/index.js (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "../dismiss/dist/react/index.js" may not be preserved when bundling.
   ╭─[ ../dismiss/dist/react/index.js:1:1 ]
   │
 1 │ "use client";
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 745ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing e9e55ac3c674b060
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/scaffold/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    117.09 kB │ gzip: 33.29 kB
ℹ dist/index.d.ts   27.06 kB │ gzip:  7.20 kB
ℹ 2 files, total: 144.16 kB
✔ Build complete in 463ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing c178b38255d5198a
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/pagefind/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    11.24 kB │ gzip: 4.38 kB
ℹ dist/index.d.ts   3.19 kB │ gzip: 1.36 kB
ℹ 2 files, total: 14.44 kB
✔ Build complete in 277ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing 1eb83f18f08c69d3
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/codegen/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    114.41 kB │ gzip: 27.98 kB
ℹ dist/index.d.ts    5.01 kB │ gzip:  2.09 kB
ℹ 2 files, total: 119.43 kB
✔ Build complete in 236ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 918318f7305289ea
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/content-collections/tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                  24.80 kB │ gzip: 8.04 kB
ℹ dist/llms.js                    6.50 kB │ gzip: 2.56 kB
ℹ dist/images.js                  4.57 kB │ gzip: 1.97 kB
ℹ dist/config.js                  0.30 kB │ gzip: 0.22 kB
ℹ dist/config-Dp0t2maF.js        27.42 kB │ gzip: 8.83 kB
ℹ dist/mdx-literals-Drzj4sx3.js   1.60 kB │ gzip: 0.81 kB
ℹ dist/index.d.ts                 1.44 kB │ gzip: 0.65 kB
ℹ dist/llms.d.ts                  1.25 kB │ gzip: 0.59 kB
ℹ dist/config.d.ts                1.19 kB │ gzip: 0.46 kB
ℹ dist/images.d.ts                1.17 kB │ gzip: 0.66 kB
ℹ dist/config-CPWWoits.d.ts      19.50 kB │ gzip: 6.09 kB
ℹ dist/headings-DAV4aQDx.d.ts     1.22 kB │ gzip: 0.62 kB
ℹ 12 files, total: 90.96 kB
✔ Build complete in 285ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 39fc5e7b881f6352
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/site/tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/blog.js              20.54 kB │ gzip:  6.46 kB
ℹ dist/index.js              1.11 kB │ gzip:  0.52 kB
ℹ dist/src-CGZtas4P.js      75.30 kB │ gzip: 22.45 kB
ℹ dist/blog.d.ts            21.98 kB │ gzip:  5.64 kB
ℹ dist/index.d.ts            8.08 kB │ gzip:  2.86 kB
ℹ dist/index-DWw1Ml1E.d.ts  58.83 kB │ gzip: 15.46 kB
ℹ 6 files, total: 185.84 kB
✔ Build complete in 310ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing 5e9248382f1370de
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/cli/tsdown.config.ts 
ℹ entry: src/index.ts, src/next.ts, src/bin.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ Granting execute permission to dist/bin.js
ℹ dist/next.js             4.29 kB │ gzip:  1.71 kB
ℹ dist/bin.js              0.25 kB │ gzip:  0.21 kB
ℹ dist/index.js            0.06 kB │ gzip:  0.07 kB
ℹ dist/main-Czq_oFVK.js  109.31 kB │ gzip: 32.28 kB
ℹ dist/index.d.ts          2.63 kB │ gzip:  1.19 kB
ℹ dist/next.d.ts           1.59 kB │ gzip:  0.73 kB
ℹ dist/bin.d.ts            0.01 kB │ gzip:  0.03 kB
ℹ 7 files, total: 118.14 kB
✔ Build complete in 195ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 2c7166e8c85b66a8
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/ui/tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/scripts.js                    6.82 kB │ gzip: 2.54 kB
ℹ dist/index.js                      2.52 kB │ gzip: 0.77 kB
ℹ dist/navbar.js                    20.18 kB │ gzip: 5.95 kB
ℹ dist/table-of-contents.js         20.02 kB │ gzip: 6.67 kB
ℹ dist/appearance-picker.js         19.97 kB │ gzip: 6.30 kB
ℹ dist/image-zoom.js                 9.15 kB │ gzip: 3.37 kB
ℹ dist/entry-card-tags.js            7.47 kB │ gzip: 2.70 kB
ℹ dist/entry-card-author.js          6.47 kB │ gzip: 1.82 kB
ℹ dist/entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist/locale-switcher.js            5.32 kB │ gzip: 1.94 kB
ℹ dist/code-tabs.js                  5.28 kB │ gzip: 2.18 kB
ℹ dist/post.js                       4.75 kB │ gzip: 1.45 kB
ℹ dist/callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist/share-button.js               3.90 kB │ gzip: 1.66 kB
ℹ dist/theme-switch.js               3.86 kB │ gzip: 1.57 kB
ℹ dist/mdx.js                        3.78 kB │ gzip: 1.12 kB
ℹ dist/back-to-top.js                3.56 kB │ gzip: 1.44 kB
ℹ dist/browser.js                    3.42 kB │ gzip: 1.36 kB
ℹ dist/code-block.js                 3.38 kB │ gzip: 1.53 kB
ℹ dist/stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist/image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist/scroll-region.js              2.53 kB │ gzip: 1.17 kB
ℹ dist/series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist/pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist/appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist/layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist/archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist/lazy-mdx.js                   1.76 kB │ gzip: 0.75 kB
ℹ dist/labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist/breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist/link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist/lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist/print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist/provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist/structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist/skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist/code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist/index.d.ts                    6.41 kB │ gzip: 1.86 kB
ℹ dist/scripts.d.ts                  5.40 kB │ gzip: 1.80 kB
ℹ dist/navbar.d.ts                   5.83 kB │ gzip: 2.44 kB
ℹ dist/table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist/appearance-picker.d.ts        4.90 kB │ gzip: 1.75 kB
ℹ dist/mdx.d.ts                      4.85 kB │ gzip: 1.67 kB
ℹ dist/post.d.ts                     3.93 kB │ gzip: 1.20 kB
ℹ dist/entry-card.d.ts               3.88 kB │ gzip: 1.63 kB
ℹ dist/locale-switcher.d.ts          2.92 kB │ gzip: 1.23 kB
ℹ dist/series.d.ts                   2.85 kB │ gzip: 1.20 kB
ℹ dist/pager.d.ts                    2.66 kB │ gzip: 1.12 kB
ℹ dist/image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist/callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist/breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist/code-block.d.ts               2.16 kB │ gzip: 1.07 kB
ℹ dist/layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist/image-zoom.d.ts               1.94 kB │ gzip: 0.92 kB
ℹ dist/scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist/skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist/code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist/back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist/lazy-mdx.d.ts                 1.50 kB │ gzip: 0.64 kB
ℹ dist/link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist/provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist/share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist/archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist/lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist/appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist/entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist/structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist/print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist/browser.d.ts                  0.32 kB │ gzip: 0.24 kB
ℹ dist/entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist/code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist/theme-switch.d.ts             0.06 kB │ gzip: 0.08 kB
ℹ 73 files, total: 253.21 kB
src/back-to-top.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/back-to-top.tsx" may not be preserved when bundling.
   ╭─[ src/back-to-top.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/image.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/image.tsx" may not be preserved when bundling.
   ╭─[ src/image.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/appearance-picker.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/appearance-picker.tsx" may not be preserved when bundling.
   ╭─[ src/appearance-picker.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/appearance-hooks.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/appearance-hooks.ts" may not be preserved when bundling.
   ╭─[ src/appearance-hooks.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/code-tabs.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/code-tabs.tsx" may not be preserved when bundling.
   ╭─[ src/code-tabs.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/code-block.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/code-block.tsx" may not be preserved when bundling.
   ╭─[ src/code-block.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/table-of-contents.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/table-of-contents.tsx" may not be preserved when bundling.
   ╭─[ src/table-of-contents.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/lazy-mdx.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/lazy-mdx.tsx" may not be preserved when bundling.
   ╭─[ src/lazy-mdx.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/lazy-table-of-contents.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/lazy-table-of-contents.tsx" may not be preserved when bundling.
   ╭─[ src/lazy-table-of-contents.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/link.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/link.tsx" may not be preserved when bundling.
   ╭─[ src/link.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/provider.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/provider.tsx" may not be preserved when bundling.
   ╭─[ src/provider.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/locale-switcher.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/locale-switcher.tsx" may not be preserved when bundling.
   ╭─[ src/locale-switcher.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/image-zoom.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/image-zoom.tsx" may not be preserved when bundling.
   ╭─[ src/image-zoom.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/share-button.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/share-button.tsx" may not be preserved when bundling.
   ╭─[ src/share-button.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/scroll-region.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/scroll-region.tsx" may not be preserved when bundling.
   ╭─[ src/scroll-region.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/navbar.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/navbar.tsx" may not be preserved when bundling.
   ╭─[ src/navbar.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/entry-card-author.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/entry-card-author.tsx" may not be preserved when bundling.
   ╭─[ src/entry-card-author.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/browser.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/browser.ts" may not be preserved when bundling.
   ╭─[ src/browser.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/entry-card-tags.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/entry-card-tags.tsx" may not be preserved when bundling.
   ╭─[ src/entry-card-tags.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 318ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing c6f5b679d075b05b
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: /__w/figatellultimate/figatellultimate/packages/next16/tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/sections.ts, src/kit/routes.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/routes.js                      12.00 kB │ gzip: 3.21 kB
ℹ dist/kit/routes.js                  11.74 kB │ gzip: 3.32 kB
ℹ dist/facets.js                       7.34 kB │ gzip: 2.58 kB
ℹ dist/pages.js                        7.16 kB │ gzip: 2.21 kB
ℹ dist/index.js                        6.99 kB │ gzip: 2.59 kB
ℹ dist/listing-index.js                6.79 kB │ gzip: 2.47 kB
ℹ dist/build.js                        4.43 kB │ gzip: 1.88 kB
ℹ dist/images.js                       4.22 kB │ gzip: 1.76 kB
ℹ dist/config.js                       2.98 kB │ gzip: 1.31 kB
ℹ dist/themes.js                       1.34 kB │ gzip: 0.72 kB
ℹ dist/kit/blog.js                     1.14 kB │ gzip: 0.35 kB
ℹ dist/kit/index.js                    0.69 kB │ gzip: 0.24 kB
ℹ dist/kit/sections.js                 0.54 kB │ gzip: 0.21 kB
ℹ dist/kit/header.js                   0.14 kB │ gzip: 0.10 kB
ℹ dist/kit/mdx.js                      0.06 kB │ gzip: 0.08 kB
ℹ dist/kit/create-blog.js             14.89 kB │ gzip: 4.19 kB
ℹ dist/kit/blog-listing-views.js      11.41 kB │ gzip: 3.44 kB
ℹ dist/kit/create-site.js             11.01 kB │ gzip: 3.61 kB
ℹ dist/kit/archive-list.js            10.32 kB │ gzip: 3.68 kB
ℹ dist/kit/blog-loaders.js             8.86 kB │ gzip: 2.40 kB
ℹ dist/kit/create-sections.js          7.25 kB │ gzip: 2.54 kB
ℹ dist/kit/blog-pages.js               6.91 kB │ gzip: 2.22 kB
ℹ dist/kit/next-interop.js             4.53 kB │ gzip: 1.80 kB
ℹ dist/kit/blog-views.js               4.49 kB │ gzip: 1.53 kB
ℹ dist/kit/header-bar.js               4.30 kB │ gzip: 1.62 kB
ℹ dist/kit/entry-page.js               4.15 kB │ gzip: 1.62 kB
ℹ dist/kit/blog-labels.js              4.01 kB │ gzip: 1.29 kB
ℹ dist/kit/mdx-components.js           3.75 kB │ gzip: 1.52 kB
ℹ dist/kit/section-list.js             3.50 kB │ gzip: 1.24 kB
ℹ dist/kit/section-batch-loader.js     3.32 kB │ gzip: 1.16 kB
ℹ dist/kit/section-pages.js            3.30 kB │ gzip: 1.34 kB
ℹ dist/kit/error-page.js               3.26 kB │ gzip: 1.41 kB
ℹ dist/kit/blog-post.js                3.01 kB │ gzip: 1.10 kB
ℹ dist/kit/locale-document.js          2.52 kB │ gzip: 1.04 kB
ℹ dist/kit/site-footer.js              2.45 kB │ gzip: 0.97 kB
ℹ dist/kit/site-header.js              2.18 kB │ gzip: 0.89 kB
ℹ dist/kit/site-shell.js               1.91 kB │ gzip: 0.84 kB
ℹ dist/kit/ui-provider.js              1.89 kB │ gzip: 0.76 kB
ℹ dist/kit/archive-pages.js            1.56 kB │ gzip: 0.72 kB
ℹ dist/kit/post-card.js                0.86 kB │ gzip: 0.48 kB
ℹ dist/kit/routes.d.ts                24.68 kB │ gzip: 5.09 kB
ℹ dist/routes.d.ts                    15.40 kB │ gzip: 3.47 kB
ℹ dist/pages.d.ts                      7.74 kB │ gzip: 2.16 kB
ℹ dist/listing-index.d.ts              6.37 kB │ gzip: 2.04 kB
ℹ dist/index.d.ts                      5.34 kB │ gzip: 2.00 kB
ℹ dist/images.d.ts                     4.16 kB │ gzip: 1.37 kB
ℹ dist/facets.d.ts                     3.64 kB │ gzip: 1.37 kB
ℹ dist/kit/blog.d.ts                   3.13 kB │ gzip: 0.79 kB
ℹ dist/themes.d.ts                     3.00 kB │ gzip: 1.24 kB
ℹ dist/kit/index.d.ts                  2.12 kB │ gzip: 0.63 kB
ℹ dist/config.d.ts                     1.42 kB │ gzip: 0.66 kB
ℹ dist/kit/sections.d.ts               1.29 kB │ gzip: 0.43 kB
ℹ dist/build.d.ts                      1.23 kB │ gzip: 0.56 kB
ℹ dist/kit/header.d.ts                 0.38 kB │ gzip: 0.20 kB
ℹ dist/kit/mdx.d.ts                    0.33 kB │ gzip: 0.19 kB
ℹ dist/kit/create-site.d.ts            9.61 kB │ gzip: 3.06 kB
ℹ dist/kit/blog-pages.d.ts             8.53 kB │ gzip: 2.24 kB
ℹ dist/kit/blog-listing-views.d.ts     5.63 kB │ gzip: 1.87 kB
ℹ dist/kit/create-sections.d.ts        5.47 kB │ gzip: 1.98 kB
ℹ dist/kit/entry-page.d.ts             5.20 kB │ gzip: 1.84 kB
ℹ dist/kit/blog-views.d.ts             5.07 kB │ gzip: 1.38 kB
ℹ dist/kit/blog-labels.d.ts            4.95 kB │ gzip: 1.37 kB
ℹ dist/kit/archive-list.d.ts           4.94 kB │ gzip: 1.76 kB
ℹ dist/kit/create-blog.d.ts            4.30 kB │ gzip: 1.44 kB
ℹ dist/kit/blog-post.d.ts              4.26 kB │ gzip: 1.35 kB
ℹ dist/kit/header-bar.d.ts             3.97 kB │ gzip: 1.44 kB
ℹ dist/kit/site-header.d.ts            3.93 kB │ gzip: 1.45 kB
ℹ dist/kit/mdx-components.d.ts         3.35 kB │ gzip: 1.30 kB
ℹ dist/kit/error-page.d.ts             3.30 kB │ gzip: 1.40 kB
ℹ dist/kit/section-pages.d.ts          3.02 kB │ gzip: 1.06 kB
ℹ dist/kit/archive-pages.d.ts          2.96 kB │ gzip: 1.05 kB
ℹ dist/kit/site-shell.d.ts             2.87 kB │ gzip: 1.08 kB
ℹ dist/kit/blog-loaders.d.ts           2.78 kB │ gzip: 0.83 kB
ℹ dist/kit/section-list.d.ts           2.74 kB │ gzip: 0.93 kB
ℹ dist/kit/locale-document.d.ts        2.40 kB │ gzip: 1.01 kB
ℹ dist/kit/required-messages.d.ts      2.08 kB │ gzip: 0.94 kB
ℹ dist/kit/site-footer.d.ts            1.89 kB │ gzip: 0.75 kB
ℹ dist/kit/section-batch-loader.d.ts   1.16 kB │ gzip: 0.49 kB
ℹ dist/kit/post-card.d.ts              1.14 kB │ gzip: 0.57 kB
ℹ dist/kit/ui-provider.d.ts            0.91 kB │ gzip: 0.48 kB
ℹ 80 files, total: 369.88 kB
src/facets.ts (21:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/facets.ts" may not be preserved when bundling.
    ╭─[ src/facets.ts:21:1 ]
    │
 21 │ 'use client';
    │ ──────┬──────  
    │       ╰──────── module level directive may not be preserved
    │ 
    │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
────╯

src/config.ts (25:30) [UNRESOLVED_IMPORT] Could not resolve 'node:module' in src/config.ts
    ╭─[ src/config.ts:25:31 ]
    │
 25 │ import { createRequire } from 'node:module';
    │                               ──────┬──────  
    │                                     ╰──────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src/config.ts (26:31) [UNRESOLVED_IMPORT] Could not resolve 'node:path' in src/config.ts
    ╭─[ src/config.ts:26:32 ]
    │
 26 │ import { join, relative } from 'node:path';
    │                                ─────┬─────  
    │                                     ╰─────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src/build.ts (26:27) [UNRESOLVED_IMPORT] Could not resolve 'node:crypto' in src/build.ts
    ╭─[ src/build.ts:26:28 ]
    │
 26 │ import { createHash } from 'node:crypto';
    │                            ──────┬──────  
    │                                  ╰──────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src/build.ts (27:49) [UNRESOLVED_IMPORT] Could not resolve 'node:fs' in src/build.ts
    ╭─[ src/build.ts:27:50 ]
    │
 27 │ import { cpSync, existsSync, readFileSync } from 'node:fs';
    │                                                  ────┬────  
    │                                                      ╰────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src/build.ts (28:21) [UNRESOLVED_IMPORT] Could not resolve 'node:path' in src/build.ts
    ╭─[ src/build.ts:28:22 ]
    │
 28 │ import { join } from 'node:path';
    │                      ─────┬─────  
    │                           ╰─────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src/kit/section-batch-loader.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/section-batch-loader.ts" may not be preserved when bundling.
   ╭─[ src/kit/section-batch-loader.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/blog-loaders.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/blog-loaders.ts" may not be preserved when bundling.
   ╭─[ src/kit/blog-loaders.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/blog-views.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/blog-views.tsx" may not be preserved when bundling.
   ╭─[ src/kit/blog-views.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/blog-listing-views.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/blog-listing-views.tsx" may not be preserved when bundling.
   ╭─[ src/kit/blog-listing-views.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/section-list.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/section-list.tsx" may not be preserved when bundling.
   ╭─[ src/kit/section-list.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/error-page.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/error-page.tsx" may not be preserved when bundling.
   ╭─[ src/kit/error-page.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/header-bar.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/header-bar.tsx" may not be preserved when bundling.
   ╭─[ src/kit/header-bar.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/ui-provider.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/ui-provider.tsx" may not be preserved when bundling.
   ╭─[ src/kit/ui-provider.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/archive-list.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/archive-list.tsx" may not be preserved when bundling.
   ╭─[ src/kit/archive-list.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src/kit/next-interop.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/next-interop.ts" may not be preserved when bundling.
   ╭─[ src/kit/next-interop.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 320ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    4.767s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1514 entries · 2 excluded (production) · 22424 ms

0 errors, 0 warnings, 23 info in 1 file
  blog (collection)
    ℹ the folder "academy/linting" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "academy/typescript" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "court/banquets" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "court/etiquette" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/archives" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/ceremonies" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/chronicles" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/decrees" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/diplomacy" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/firewall" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/harbour" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/registry" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/tribunal" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "islands/elba" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "islands/sardinia" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/chestnut-grove" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/corsicamon" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/donkeys" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/kitchen" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/scrub" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/shepherds" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/tramontane" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/vigils" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 1544 written · 0 unchanged · 0 removed · 10766 ms
Done
✓ Running next.config.ts took 33.8s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 20.9s
  Running TypeScript ...
  Finished TypeScript in 7.5s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3823) ...
  Generating static pages using 3 workers (955/3823) 
  Generating static pages using 3 workers (1911/3823) 
  Generating static pages using 3 workers (2867/3823) 
✓ Generating static pages using 3 workers (3823/3823) in 30.2s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/archive
│ └ ● [+68 more paths]
├   /[locale]/archive-batches/[batch]
│ ├ ● /fr/archive-batches/0
│ ├ ● /fr/archive-batches/1
│ ├ ● /fr/archive-batches/2
│ └ ● [+28 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr/author-listing/igor
│ ├ ● /fr/author-listing/napoleon
│ ├ ● /en/author-listing/igor
│ └ ● [+98 more paths]
├   /[locale]/authors/[...url]
│ ├ ● /fr/authors/igor
│ ├ ● /fr/authors/igor/page/10
│ ├ ● /fr/authors/igor/page/11
│ └ ● [+151 more paths]
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /fr/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /en/blog/academy/linting/rule-written-then-checked
│ └ ● [+1768 more paths]
├   /[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ ├ ● /fr/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ └ ● /en/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
├   /[locale]/feed.xml
│ ├ ● /fr/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/academy/linting
│ ├ ● /fr/listing/academy/typescript
│ ├ ● /fr/listing/court/banquets
│ └ ● [+155 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /fr/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /fr/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs/cli
│ ├ ● /fr/llms/docs/cli
│ ├ ● /en/llms/docs/configuration
│ └ ● [+21 more paths]
├   /[locale]/lp/[...url]
│ ├ ● /en/lp/launch-v1
│ └ ● /fr/lp/launch-v1
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /fr/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /en/oembed/blog/academy/linting/rule-written-then-checked
│ └ ● [+1476 more paths]
├   /[locale]/section-batches/[...slug]
│ ├ ● /fr/section-batches/docs/0
│ ├ ● /fr/section-batches/docs/1
│ ├ ● /fr/section-batches/docs/2
│ └ ● [+17 more paths]
├   /[locale]/series/[...url]
│ ├ ● /en/series/type-discipline
│ ├ ● /en/series/vigil-tales
│ ├ ● /fr/series/type-discipline
│ └ ● /fr/series/vigil-tales
├ ○ /icon.svg
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 740 pages, 232865 words · fr: 769 pages, 284757 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

</pre></details>
<details><summary>Verify the generated site</summary><pre>
$ node scripts/verify.ts
✓ 1961 mounted URLs prerendered with canonical, alternates, x-default and Open Graph; subcategory pages with their default view and pagination links; sitemap (dated, noindex left out), structured data, feeds, robots.txt, drafts, the footer, the listings' and the folder pages' batches, one search bundle per locale (French and English queries, stemming, collection filter), an llms.txt per locale listing the documentation's Markdown, each page's Markdown without what <llm-exclude> holds, the ARD manifest listing the agent skill, images through next/image with their sizes, the cards only a desktop shows on arrival preloaded for it with their own sources, the documentation's section list with its first four cards shown on a phone and the rest marked for scroll reveal, the documentation's pages in reading order, each with its pager and its section's box (Page 2 sur 11), the series (their pages in reading order, each part's box, pager, isPartOf and badge), each post's oEmbed naming its authors, each post's reading time, its modification date when updated and its related posts, the share button on blog posts only, in their footer, the archive out of the navbar and in the footer, the documentation's callouts and figure, each locale's archive by year, a meta description on every folder and author page, with plain spaces, and the navbar from the content in each page's language as expected.

</pre></details>
<details><summary>Run the browser acceptance suite</summary><pre>
$ node scripts/browse.ts
✓ the Tailwind page's utilities following the palette and the brightness; a search result's date wrapping without its dot; every kind of page at 320px with every look, never sideways, the navbar on one line, every target 24px at least, the handle under it; the appearance's dialog passing axe with every layout and palette, light and dark, framed as the search's in every layout and centered, a blur behind it, a layout blurring and a palette fading, palettes tried in a row with the mouse, the dialog changing with the page inside its transition, never closed nor selecting the page by a burst of clicks while it plays, open until Escape; previous and next keep the button under the mouse, the page taller or shorter, and under the thumb on a phone; the next pages loaded ahead; the pages of a batch shown without the server, those of a category too, a listing reached from its category at once, the switcher following, Back restoring; Tab straight to the copy buttons, a region a stop only while it overflows; a filter in the URL, or chosen early, is applied, the cards the browser renders as the server's, a large listing's from the chunks its view needs; the heading beside the compact pagination when they fit, always for a category, its full pagination on its last line on a desktop, every see more as far below its cards, every full pagination at the end of its line; the listing controls on one line on a phone; the page select reaches its page; a right-to-left layout mirrored; the menu toggle crossed when open; the navbar on one line at any width, compact once its links do not fit, Scandola's detached one staying where it floats on a resize, its docked table of contents flush with the screen's top once it floats, sliding open and shut in every theme, a post's series box spaced alike above and below, it unfolding and folding, the related posts a compact list in the post's footer, its share button an author pill's size, every related line laid out alike, never over its table of contents' drawer, left in the page, as on a phone, where its links would not fit it; a zoom preloaded on hover; the footer's links focused as the breadcrumb's, in every look; the code at AA contrast in every look, light and dark (Scandola's dark glass aside); the search placeholder shown where the text begins, never heard; the shortcut of the search, the keys of the reader, on a desktop only; llms.txt and each page as Markdown at their public URLs, the ARD manifest and its skill; the pagination on one line on a phone; whole pages passing axe, every kind in the default theme, an article and the callouts with every layout and palette; the cards hovered with a mouse only; the search within a phone screen; the footer revealed on a desktop only; the documentation's list revealed in batches on scroll on a phone and paginated on a desktop; the home page's Corsicamons strolling, never one twice on screen, and still for a reader asking for less motion; an unknown URL is a 404 of the site in its locale.

</pre></details>
# Example app — Windows

- results: 3 passed
- Node.js: v26.15.0

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✓ |

## Content and rendering

| Locale | Mounted URLs | Blog entries |
| --- | ---: | ---: |
| en | 962 | 725 |
| fr | 999 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 1961 |
| Routes in the prerender manifest | 3823 |
| Fully static routes | 3823 |
| Other rendering modes | 0 |
| Static acceptance checks | 80685 |
| Static acceptance failures | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip |
| --- | ---: | ---: | ---: |
| Prerendered HTML | 1996 | 157056.2 KiB | 31095.5 KiB |
| Client JavaScript | 40 | 1052.2 KiB | 346.4 KiB |
| CSS | 1 | 126.9 KiB | 20.0 KiB |
| Search indexes | 1589 | 3962.8 KiB | 3212.5 KiB |

## Console output

<details><summary>Build the app</summary><pre>
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

Attention:
Turborepo now collects completely anonymous telemetry regarding usage.
This information is used to shape the Turborepo roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://turborepo.dev/docs/telemetry


   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing 14aad0a1b20bcc7f
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\toc\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    11.68 kB │ gzip: 3.91 kB
ℹ dist\index.d.ts  11.27 kB │ gzip: 3.51 kB
ℹ 2 files, total: 22.94 kB
✔ Build complete in 326ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 39bb9f4eb654e58a
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\use-intl\tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\format.js            7.04 kB │ gzip: 2.54 kB
ℹ dist\precompile.js        5.32 kB │ gzip: 1.91 kB
ℹ dist\index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist\react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist\precompile.d.ts      3.57 kB │ gzip: 1.15 kB
ℹ dist\index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist\format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist\react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist\types-DXrtR73T.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 26.55 kB
✔ Build complete in 282ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing f151f471f09a25cf
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\dismiss\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js          3.07 kB │ gzip: 1.36 kB
ℹ dist\react\index.js    2.14 kB │ gzip: 1.01 kB
ℹ dist\index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist\react\index.d.ts  1.74 kB │ gzip: 0.83 kB
ℹ 4 files, total: 10.68 kB
src\react\index.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/index.ts" may not be preserved when bundling.
   ╭─[ src/react/index.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 246ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 115f58534ad4f171
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\core\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    168.07 kB │ gzip: 45.81 kB
ℹ dist\index.d.ts  101.99 kB │ gzip: 26.67 kB
ℹ 2 files, total: 270.06 kB
✔ Build complete in 508ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 812407853f862265
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\visual-effects\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist\sparkles.js                 8.24 kB │ gzip: 3.04 kB
ℹ dist\confetti-engine.js          8.16 kB │ gzip: 2.74 kB
ℹ dist\reveal.js                   4.80 kB │ gzip: 2.00 kB
ℹ dist\hearts.js                   3.61 kB │ gzip: 1.60 kB
ℹ dist\cursor-glow.js              3.17 kB │ gzip: 1.24 kB
ℹ dist\confetti.js                 3.16 kB │ gzip: 1.26 kB
ℹ dist\site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist\whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist\effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist\backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist\collector.js                1.86 kB │ gzip: 0.90 kB
ℹ dist\media.js                    1.20 kB │ gzip: 0.59 kB
ℹ dist\index.d.ts                  2.63 kB │ gzip: 1.11 kB
ℹ dist\reveal.d.ts                 3.58 kB │ gzip: 1.49 kB
ℹ dist\backdrop.d.ts               2.58 kB │ gzip: 1.16 kB
ℹ dist\hearts.d.ts                 2.06 kB │ gzip: 1.01 kB
ℹ dist\whirl.d.ts                  1.68 kB │ gzip: 0.84 kB
ℹ dist\confetti.d.ts               1.42 kB │ gzip: 0.70 kB
ℹ dist\effects.d.ts                1.26 kB │ gzip: 0.65 kB
ℹ dist\cursor-glow.d.ts            1.10 kB │ gzip: 0.59 kB
ℹ dist\sparkles.d.ts               1.04 kB │ gzip: 0.58 kB
ℹ dist\site-theme-transition.d.ts  0.88 kB │ gzip: 0.34 kB
ℹ dist\collector.d.ts              0.84 kB │ gzip: 0.47 kB
ℹ 24 files, total: 65.02 kB
src\reveal.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/reveal.tsx" may not be preserved when bundling.
   ╭─[ src/reveal.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\collector.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/collector.tsx" may not be preserved when bundling.
   ╭─[ src/collector.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\confetti.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/confetti.tsx" may not be preserved when bundling.
   ╭─[ src/confetti.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\whirl.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/whirl.tsx" may not be preserved when bundling.
   ╭─[ src/whirl.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\cursor-glow.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/cursor-glow.tsx" may not be preserved when bundling.
   ╭─[ src/cursor-glow.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\effects.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/effects.tsx" may not be preserved when bundling.
   ╭─[ src/effects.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\hearts.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/hearts.tsx" may not be preserved when bundling.
   ╭─[ src/hearts.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\site-theme-transition.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/site-theme-transition.ts" may not be preserved when bundling.
   ╭─[ src/site-theme-transition.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\sparkles.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/sparkles.tsx" may not be preserved when bundling.
   ╭─[ src/sparkles.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 358ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing a0076d1f743280b8
$ tsdown && node ../../tooling/css-bundle.ts src/base.css:dist/base.css src/maquis.css:dist/maquis.css src/scandola.css:dist/scandola.css src/palette-maquis.css:dist/palette-maquis.css src/palette-calanque.css:dist/palette-calanque.css src/palette-scandola.css:dist/palette-scandola.css copy:src/tailwind.css:dist/tailwind.css
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\themes\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    4.34 kB │ gzip: 1.54 kB
ℹ dist\index.d.ts  3.80 kB │ gzip: 1.42 kB
ℹ 2 files, total: 8.14 kB
✔ Build complete in 240ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing e1ddb25bd37a48df
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\messages\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    19.82 kB │ gzip: 6.12 kB
ℹ dist\index.d.ts   9.14 kB │ gzip: 2.58 kB
ℹ 2 files, total: 28.96 kB
✔ Build complete in 278ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing b7353ceb8b36aa34
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\search\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                       12.62 kB │ gzip: 4.46 kB
ℹ dist\react\scripts.js                2.00 kB │ gzip: 1.01 kB
ℹ dist\react\index.js                  0.69 kB │ gzip: 0.21 kB
ℹ dist\react\search-box.js            30.30 kB │ gzip: 8.77 kB
ℹ dist\react\search-dialog.js          6.61 kB │ gzip: 2.47 kB
ℹ dist\react\search-labels.js          3.20 kB │ gzip: 1.15 kB
ℹ dist\react\use-search.js             2.95 kB │ gzip: 1.13 kB
ℹ dist\dismiss\dist\react\index.js     2.15 kB │ gzip: 1.01 kB
ℹ dist\dismiss\dist\index.js           1.29 kB │ gzip: 0.62 kB
ℹ dist\react\searchable-content.js     1.24 kB │ gzip: 0.64 kB
ℹ dist\index.d.ts                      8.08 kB │ gzip: 2.98 kB
ℹ dist\react\scripts.d.ts              1.76 kB │ gzip: 0.86 kB
ℹ dist\react\index.d.ts                1.54 kB │ gzip: 0.44 kB
ℹ dist\react\search-box.d.ts          13.56 kB │ gzip: 4.48 kB
ℹ dist\react\search-labels.d.ts        3.91 kB │ gzip: 1.18 kB
ℹ dist\react\search-dialog.d.ts        1.94 kB │ gzip: 0.85 kB
ℹ dist\react\searchable-content.d.ts   1.66 kB │ gzip: 0.75 kB
ℹ dist\react\use-search.d.ts           1.60 kB │ gzip: 0.76 kB
ℹ 18 files, total: 97.11 kB
src\react\use-search.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-search.ts" may not be preserved when bundling.
   ╭─[ src/react/use-search.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\search-dialog.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/search-dialog.tsx" may not be preserved when bundling.
   ╭─[ src/react/search-dialog.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\search-box.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/search-box.tsx" may not be preserved when bundling.
   ╭─[ src/react/search-box.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

..\dismiss\dist\react\index.js (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "../dismiss/dist/react/index.js" may not be preserved when bundling.
   ╭─[ ../dismiss/dist/react/index.js:1:1 ]
   │
 1 │ "use client";
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 326ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 3bfec1ec98ab5c33
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\fs-node\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    9.92 kB │ gzip: 3.44 kB
ℹ dist\index.d.ts  2.63 kB │ gzip: 1.08 kB
ℹ 2 files, total: 12.55 kB
✔ Build complete in 230ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 25c619ade4fb86f9
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\facets\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                                     13.81 kB │ gzip: 4.80 kB
ℹ dist\react\index.js                                2.45 kB │ gzip: 0.60 kB
ℹ dist\react\components\pagination.js               17.77 kB │ gzip: 5.58 kB
ℹ dist\react\use-responsive-batches.js              11.68 kB │ gzip: 3.92 kB
ℹ dist\react\use-paged-collection.js                10.33 kB │ gzip: 3.56 kB
ℹ dist\react\components\facet-options-parts.js       7.04 kB │ gzip: 2.31 kB
ℹ dist\react\components\batch-status.js              6.90 kB │ gzip: 2.43 kB
ℹ dist\react\components\sort-select.js               6.16 kB │ gzip: 2.12 kB
ℹ dist\react\components\facet-options.js             5.75 kB │ gzip: 2.14 kB
ℹ dist\react\components\listing-options.js           5.61 kB │ gzip: 2.25 kB
ℹ dist\react\components\batch-pagination.js          5.10 kB │ gzip: 1.95 kB
ℹ dist\react\components\responsive-batch-list.js     4.98 kB │ gzip: 1.97 kB
ℹ dist\index-strategy.js                             4.96 kB │ gzip: 1.99 kB
ℹ dist\pagination.js                                 4.65 kB │ gzip: 1.75 kB
ℹ dist\reconcile.js                                  4.39 kB │ gzip: 1.58 kB
ℹ dist\paged.js                                      4.32 kB │ gzip: 1.61 kB
ℹ dist\batches.js                                    4.30 kB │ gzip: 1.70 kB
ℹ dist\react\use-index-chunks.js                     4.10 kB │ gzip: 1.49 kB
ℹ dist\codec.js                                      3.90 kB │ gzip: 1.60 kB
ℹ dist\react\use-faceted-collection.js               3.80 kB │ gzip: 1.51 kB
ℹ dist\react\components\page-select.js               3.74 kB │ gzip: 1.43 kB
ℹ dist\react\components\lazy-batch-pagination.js     3.12 kB │ gzip: 1.23 kB
ℹ dist\react\components\facets-reset.js              2.32 kB │ gzip: 0.99 kB
ℹ dist\react\pagination-labels.js                    2.29 kB │ gzip: 0.78 kB
ℹ dist\dismiss\dist\react\index.js                   2.15 kB │ gzip: 1.01 kB
ℹ dist\react\use-idle-preload.js                     1.94 kB │ gzip: 0.83 kB
ℹ dist\react\components\context.js                   1.58 kB │ gzip: 0.78 kB
ℹ dist\dismiss\dist\index.js                         1.29 kB │ gzip: 0.62 kB
ℹ dist\react\lazy-resilient.js                       1.21 kB │ gzip: 0.59 kB
ℹ dist\react\idle.js                                 0.73 kB │ gzip: 0.42 kB
ℹ dist\react\components\facet-options-context.js     0.62 kB │ gzip: 0.32 kB
ℹ dist\react\index.d.ts                              4.93 kB │ gzip: 1.15 kB
ℹ dist\index.d.ts                                    2.84 kB │ gzip: 1.14 kB
ℹ dist\types.d.ts                                    9.44 kB │ gzip: 3.24 kB
ℹ dist\react\use-paged-collection.d.ts               7.89 kB │ gzip: 2.75 kB
ℹ dist\react\use-responsive-batches.d.ts             6.46 kB │ gzip: 2.60 kB
ℹ dist\react\components\pagination.d.ts              5.96 kB │ gzip: 1.91 kB
ℹ dist\react\components\responsive-batch-list.d.ts   5.42 kB │ gzip: 2.07 kB
ℹ dist\react\components\batch-status.d.ts            5.25 kB │ gzip: 1.85 kB
ℹ dist\index-strategy.d.ts                           4.63 kB │ gzip: 1.75 kB
ℹ dist\react\components\facet-options-parts.d.ts     4.45 kB │ gzip: 1.60 kB
ℹ dist\react\components\listing-options.d.ts         4.43 kB │ gzip: 1.78 kB
ℹ dist\react\components\batch-pagination.d.ts        4.41 kB │ gzip: 1.68 kB
ℹ dist\pagination.d.ts                               4.37 kB │ gzip: 1.59 kB
ℹ dist\paged.d.ts                                    4.12 kB │ gzip: 1.41 kB
ℹ dist\react\pagination-labels.d.ts                  3.95 kB │ gzip: 1.17 kB
ℹ dist\react\components\facet-options.d.ts           3.81 kB │ gzip: 1.49 kB
ℹ dist\batches.d.ts                                  3.64 kB │ gzip: 1.37 kB
ℹ dist\reconcile.d.ts                                3.54 kB │ gzip: 1.25 kB
ℹ dist\react\components\sort-select.d.ts             3.21 kB │ gzip: 1.18 kB
ℹ dist\react\use-faceted-collection.d.ts             3.05 kB │ gzip: 1.33 kB
ℹ dist\react\components\page-select.d.ts             2.83 kB │ gzip: 1.20 kB
ℹ dist\react\use-idle-preload.d.ts                   1.64 kB │ gzip: 0.69 kB
ℹ dist\react\components\facets-reset.d.ts            1.63 kB │ gzip: 0.75 kB
ℹ dist\codec.d.ts                                    1.47 kB │ gzip: 0.78 kB
ℹ dist\react\components\facet-options-context.d.ts   1.37 kB │ gzip: 0.66 kB
ℹ dist\react\use-index-chunks.d.ts                   1.34 kB │ gzip: 0.61 kB
ℹ dist\react\components\lazy-batch-pagination.d.ts   1.29 kB │ gzip: 0.61 kB
ℹ dist\react\lazy-resilient.d.ts                     1.25 kB │ gzip: 0.59 kB
ℹ 59 files, total: 261.60 kB
src\react\components\batch-pagination.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/batch-pagination.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/batch-pagination.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\lazy-batch-pagination.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/lazy-batch-pagination.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/lazy-batch-pagination.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\facet-options-parts.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/facet-options-parts.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/facet-options-parts.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\facets-reset.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/facets-reset.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/facets-reset.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\listing-options.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/listing-options.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/listing-options.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\responsive-batch-list.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/responsive-batch-list.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/responsive-batch-list.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\lazy-resilient.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/lazy-resilient.ts" may not be preserved when bundling.
   ╭─[ src/react/lazy-resilient.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\use-faceted-collection.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-faceted-collection.ts" may not be preserved when bundling.
   ╭─[ src/react/use-faceted-collection.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\pagination.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/pagination.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/pagination.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\use-idle-preload.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-idle-preload.ts" may not be preserved when bundling.
   ╭─[ src/react/use-idle-preload.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\use-index-chunks.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-index-chunks.ts" may not be preserved when bundling.
   ╭─[ src/react/use-index-chunks.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\use-responsive-batches.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-responsive-batches.ts" may not be preserved when bundling.
   ╭─[ src/react/use-responsive-batches.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\use-paged-collection.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/use-paged-collection.ts" may not be preserved when bundling.
   ╭─[ src/react/use-paged-collection.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\facet-options.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/facet-options.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/facet-options.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\batch-status.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/batch-status.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/batch-status.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\sort-select.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/sort-select.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/sort-select.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\react\components\page-select.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/react/components/page-select.tsx" may not be preserved when bundling.
   ╭─[ src/react/components/page-select.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

..\dismiss\dist\react\index.js (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "../dismiss/dist/react/index.js" may not be preserved when bundling.
   ╭─[ ../dismiss/dist/react/index.js:1:1 ]
   │
 1 │ "use client";
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 694ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing e9e55ac3c674b060
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\scaffold\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    117.09 kB │ gzip: 33.29 kB
ℹ dist\index.d.ts   27.06 kB │ gzip:  7.20 kB
ℹ 2 files, total: 144.16 kB
✔ Build complete in 310ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing c178b38255d5198a
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\pagefind\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    11.24 kB │ gzip: 4.38 kB
ℹ dist\index.d.ts   3.19 kB │ gzip: 1.36 kB
ℹ 2 files, total: 14.44 kB
✔ Build complete in 188ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 918318f7305289ea
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\content-collections\tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                  24.80 kB │ gzip: 8.04 kB
ℹ dist\llms.js                    6.50 kB │ gzip: 2.56 kB
ℹ dist\images.js                  4.57 kB │ gzip: 1.97 kB
ℹ dist\config.js                  0.30 kB │ gzip: 0.22 kB
ℹ dist\config-Dp0t2maF.js        27.42 kB │ gzip: 8.83 kB
ℹ dist\mdx-literals-Drzj4sx3.js   1.60 kB │ gzip: 0.81 kB
ℹ dist\index.d.ts                 1.44 kB │ gzip: 0.65 kB
ℹ dist\llms.d.ts                  1.25 kB │ gzip: 0.59 kB
ℹ dist\config.d.ts                1.19 kB │ gzip: 0.46 kB
ℹ dist\images.d.ts                1.17 kB │ gzip: 0.66 kB
ℹ dist\config-CPWWoits.d.ts      19.50 kB │ gzip: 6.09 kB
ℹ dist\headings-DAV4aQDx.d.ts     1.22 kB │ gzip: 0.62 kB
ℹ 12 files, total: 90.96 kB
✔ Build complete in 233ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing 1eb83f18f08c69d3
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\codegen\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    114.41 kB │ gzip: 27.98 kB
ℹ dist\index.d.ts    5.01 kB │ gzip:  2.09 kB
ℹ 2 files, total: 119.43 kB
✔ Build complete in 181ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 39fc5e7b881f6352
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\site\tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\blog.js              20.54 kB │ gzip:  6.46 kB
ℹ dist\index.js              1.11 kB │ gzip:  0.52 kB
ℹ dist\src-CGZtas4P.js      75.30 kB │ gzip: 22.45 kB
ℹ dist\blog.d.ts            21.98 kB │ gzip:  5.64 kB
ℹ dist\index.d.ts            8.08 kB │ gzip:  2.86 kB
ℹ dist\index-DWw1Ml1E.d.ts  58.83 kB │ gzip: 15.46 kB
ℹ 6 files, total: 185.84 kB
✔ Build complete in 174ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing 5e9248382f1370de
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\cli\tsdown.config.ts 
ℹ entry: src/index.ts, src/next.ts, src/bin.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ Granting execute permission to dist\bin.js
ℹ dist\next.js             4.29 kB │ gzip:  1.71 kB
ℹ dist\bin.js              0.25 kB │ gzip:  0.21 kB
ℹ dist\index.js            0.06 kB │ gzip:  0.07 kB
ℹ dist\main-Czq_oFVK.js  109.31 kB │ gzip: 32.28 kB
ℹ dist\index.d.ts          2.63 kB │ gzip:  1.19 kB
ℹ dist\next.d.ts           1.59 kB │ gzip:  0.73 kB
ℹ dist\bin.d.ts            0.01 kB │ gzip:  0.03 kB
ℹ 7 files, total: 118.14 kB
✔ Build complete in 138ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 2c7166e8c85b66a8
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\ui\tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\scripts.js                    6.82 kB │ gzip: 2.54 kB
ℹ dist\index.js                      2.52 kB │ gzip: 0.77 kB
ℹ dist\navbar.js                    20.18 kB │ gzip: 5.95 kB
ℹ dist\table-of-contents.js         20.02 kB │ gzip: 6.67 kB
ℹ dist\appearance-picker.js         19.97 kB │ gzip: 6.30 kB
ℹ dist\image-zoom.js                 9.15 kB │ gzip: 3.37 kB
ℹ dist\entry-card-tags.js            7.47 kB │ gzip: 2.70 kB
ℹ dist\entry-card-author.js          6.47 kB │ gzip: 1.82 kB
ℹ dist\entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist\locale-switcher.js            5.32 kB │ gzip: 1.94 kB
ℹ dist\code-tabs.js                  5.28 kB │ gzip: 2.18 kB
ℹ dist\post.js                       4.75 kB │ gzip: 1.45 kB
ℹ dist\callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist\share-button.js               3.90 kB │ gzip: 1.66 kB
ℹ dist\theme-switch.js               3.86 kB │ gzip: 1.57 kB
ℹ dist\mdx.js                        3.78 kB │ gzip: 1.12 kB
ℹ dist\back-to-top.js                3.56 kB │ gzip: 1.44 kB
ℹ dist\browser.js                    3.42 kB │ gzip: 1.36 kB
ℹ dist\code-block.js                 3.38 kB │ gzip: 1.53 kB
ℹ dist\stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist\image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist\scroll-region.js              2.53 kB │ gzip: 1.17 kB
ℹ dist\series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist\pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist\appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist\layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist\archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist\lazy-mdx.js                   1.76 kB │ gzip: 0.75 kB
ℹ dist\labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist\breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist\link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist\lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist\print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist\provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist\structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist\skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist\code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist\index.d.ts                    6.41 kB │ gzip: 1.86 kB
ℹ dist\scripts.d.ts                  5.40 kB │ gzip: 1.80 kB
ℹ dist\navbar.d.ts                   5.83 kB │ gzip: 2.44 kB
ℹ dist\table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist\appearance-picker.d.ts        4.90 kB │ gzip: 1.75 kB
ℹ dist\mdx.d.ts                      4.85 kB │ gzip: 1.67 kB
ℹ dist\post.d.ts                     3.93 kB │ gzip: 1.20 kB
ℹ dist\entry-card.d.ts               3.88 kB │ gzip: 1.63 kB
ℹ dist\locale-switcher.d.ts          2.92 kB │ gzip: 1.23 kB
ℹ dist\series.d.ts                   2.85 kB │ gzip: 1.20 kB
ℹ dist\pager.d.ts                    2.66 kB │ gzip: 1.12 kB
ℹ dist\image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist\callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist\breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist\code-block.d.ts               2.16 kB │ gzip: 1.07 kB
ℹ dist\layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist\image-zoom.d.ts               1.94 kB │ gzip: 0.92 kB
ℹ dist\scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist\skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist\code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist\back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist\lazy-mdx.d.ts                 1.50 kB │ gzip: 0.64 kB
ℹ dist\link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist\provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist\share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist\archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist\lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist\appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist\entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist\structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist\print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist\browser.d.ts                  0.32 kB │ gzip: 0.24 kB
ℹ dist\entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist\code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist\theme-switch.d.ts             0.06 kB │ gzip: 0.08 kB
ℹ 73 files, total: 253.21 kB
src\appearance-hooks.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/appearance-hooks.ts" may not be preserved when bundling.
   ╭─[ src/appearance-hooks.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\back-to-top.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/back-to-top.tsx" may not be preserved when bundling.
   ╭─[ src/back-to-top.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\entry-card-author.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/entry-card-author.tsx" may not be preserved when bundling.
   ╭─[ src/entry-card-author.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\code-block.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/code-block.tsx" may not be preserved when bundling.
   ╭─[ src/code-block.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\appearance-picker.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/appearance-picker.tsx" may not be preserved when bundling.
   ╭─[ src/appearance-picker.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\image-zoom.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/image-zoom.tsx" may not be preserved when bundling.
   ╭─[ src/image-zoom.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\code-tabs.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/code-tabs.tsx" may not be preserved when bundling.
   ╭─[ src/code-tabs.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\image.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/image.tsx" may not be preserved when bundling.
   ╭─[ src/image.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\lazy-table-of-contents.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/lazy-table-of-contents.tsx" may not be preserved when bundling.
   ╭─[ src/lazy-table-of-contents.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\link.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/link.tsx" may not be preserved when bundling.
   ╭─[ src/link.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\table-of-contents.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/table-of-contents.tsx" may not be preserved when bundling.
   ╭─[ src/table-of-contents.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\scroll-region.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/scroll-region.tsx" may not be preserved when bundling.
   ╭─[ src/scroll-region.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\provider.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/provider.tsx" may not be preserved when bundling.
   ╭─[ src/provider.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\share-button.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/share-button.tsx" may not be preserved when bundling.
   ╭─[ src/share-button.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\lazy-mdx.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/lazy-mdx.tsx" may not be preserved when bundling.
   ╭─[ src/lazy-mdx.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\locale-switcher.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/locale-switcher.tsx" may not be preserved when bundling.
   ╭─[ src/locale-switcher.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\navbar.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/navbar.tsx" may not be preserved when bundling.
   ╭─[ src/navbar.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\browser.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/browser.ts" may not be preserved when bundling.
   ╭─[ src/browser.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\entry-card-tags.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/entry-card-tags.tsx" may not be preserved when bundling.
   ╭─[ src/entry-card-tags.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 268ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing c6f5b679d075b05b
$ tsdown
ℹ tsdown v0.23.7 powered by rolldown v1.3.1
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\next16\tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/sections.ts, src/kit/routes.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\routes.js                      12.00 kB │ gzip: 3.21 kB
ℹ dist\kit\routes.js                  11.74 kB │ gzip: 3.32 kB
ℹ dist\facets.js                       7.34 kB │ gzip: 2.58 kB
ℹ dist\pages.js                        7.16 kB │ gzip: 2.21 kB
ℹ dist\index.js                        6.99 kB │ gzip: 2.59 kB
ℹ dist\listing-index.js                6.79 kB │ gzip: 2.47 kB
ℹ dist\build.js                        4.43 kB │ gzip: 1.88 kB
ℹ dist\images.js                       4.22 kB │ gzip: 1.76 kB
ℹ dist\config.js                       2.98 kB │ gzip: 1.31 kB
ℹ dist\themes.js                       1.34 kB │ gzip: 0.72 kB
ℹ dist\kit\blog.js                     1.14 kB │ gzip: 0.35 kB
ℹ dist\kit\index.js                    0.69 kB │ gzip: 0.24 kB
ℹ dist\kit\sections.js                 0.54 kB │ gzip: 0.21 kB
ℹ dist\kit\header.js                   0.14 kB │ gzip: 0.10 kB
ℹ dist\kit\mdx.js                      0.06 kB │ gzip: 0.08 kB
ℹ dist\kit\create-blog.js             14.89 kB │ gzip: 4.19 kB
ℹ dist\kit\blog-listing-views.js      11.41 kB │ gzip: 3.44 kB
ℹ dist\kit\create-site.js             11.01 kB │ gzip: 3.61 kB
ℹ dist\kit\archive-list.js            10.32 kB │ gzip: 3.68 kB
ℹ dist\kit\blog-loaders.js             8.86 kB │ gzip: 2.40 kB
ℹ dist\kit\create-sections.js          7.25 kB │ gzip: 2.54 kB
ℹ dist\kit\blog-pages.js               6.91 kB │ gzip: 2.22 kB
ℹ dist\kit\next-interop.js             4.53 kB │ gzip: 1.80 kB
ℹ dist\kit\blog-views.js               4.49 kB │ gzip: 1.53 kB
ℹ dist\kit\header-bar.js               4.30 kB │ gzip: 1.62 kB
ℹ dist\kit\entry-page.js               4.15 kB │ gzip: 1.62 kB
ℹ dist\kit\blog-labels.js              4.01 kB │ gzip: 1.29 kB
ℹ dist\kit\mdx-components.js           3.75 kB │ gzip: 1.52 kB
ℹ dist\kit\section-list.js             3.50 kB │ gzip: 1.24 kB
ℹ dist\kit\section-batch-loader.js     3.32 kB │ gzip: 1.16 kB
ℹ dist\kit\section-pages.js            3.30 kB │ gzip: 1.34 kB
ℹ dist\kit\error-page.js               3.26 kB │ gzip: 1.41 kB
ℹ dist\kit\blog-post.js                3.01 kB │ gzip: 1.10 kB
ℹ dist\kit\locale-document.js          2.52 kB │ gzip: 1.04 kB
ℹ dist\kit\site-footer.js              2.45 kB │ gzip: 0.97 kB
ℹ dist\kit\site-header.js              2.18 kB │ gzip: 0.89 kB
ℹ dist\kit\site-shell.js               1.91 kB │ gzip: 0.84 kB
ℹ dist\kit\ui-provider.js              1.89 kB │ gzip: 0.76 kB
ℹ dist\kit\archive-pages.js            1.56 kB │ gzip: 0.72 kB
ℹ dist\kit\post-card.js                0.86 kB │ gzip: 0.48 kB
ℹ dist\kit\routes.d.ts                24.68 kB │ gzip: 5.09 kB
ℹ dist\routes.d.ts                    15.40 kB │ gzip: 3.47 kB
ℹ dist\pages.d.ts                      7.74 kB │ gzip: 2.16 kB
ℹ dist\listing-index.d.ts              6.37 kB │ gzip: 2.04 kB
ℹ dist\index.d.ts                      5.34 kB │ gzip: 2.00 kB
ℹ dist\images.d.ts                     4.16 kB │ gzip: 1.37 kB
ℹ dist\facets.d.ts                     3.64 kB │ gzip: 1.37 kB
ℹ dist\kit\blog.d.ts                   3.13 kB │ gzip: 0.79 kB
ℹ dist\themes.d.ts                     3.00 kB │ gzip: 1.24 kB
ℹ dist\kit\index.d.ts                  2.12 kB │ gzip: 0.63 kB
ℹ dist\config.d.ts                     1.42 kB │ gzip: 0.66 kB
ℹ dist\kit\sections.d.ts               1.29 kB │ gzip: 0.43 kB
ℹ dist\build.d.ts                      1.23 kB │ gzip: 0.56 kB
ℹ dist\kit\header.d.ts                 0.38 kB │ gzip: 0.20 kB
ℹ dist\kit\mdx.d.ts                    0.33 kB │ gzip: 0.19 kB
ℹ dist\kit\create-site.d.ts            9.61 kB │ gzip: 3.06 kB
ℹ dist\kit\blog-pages.d.ts             8.53 kB │ gzip: 2.24 kB
ℹ dist\kit\blog-listing-views.d.ts     5.63 kB │ gzip: 1.87 kB
ℹ dist\kit\create-sections.d.ts        5.47 kB │ gzip: 1.98 kB
ℹ dist\kit\entry-page.d.ts             5.20 kB │ gzip: 1.84 kB
ℹ dist\kit\blog-views.d.ts             5.07 kB │ gzip: 1.38 kB
ℹ dist\kit\blog-labels.d.ts            4.95 kB │ gzip: 1.37 kB
ℹ dist\kit\archive-list.d.ts           4.94 kB │ gzip: 1.76 kB
ℹ dist\kit\create-blog.d.ts            4.30 kB │ gzip: 1.44 kB
ℹ dist\kit\blog-post.d.ts              4.26 kB │ gzip: 1.35 kB
ℹ dist\kit\header-bar.d.ts             3.97 kB │ gzip: 1.44 kB
ℹ dist\kit\site-header.d.ts            3.93 kB │ gzip: 1.45 kB
ℹ dist\kit\mdx-components.d.ts         3.35 kB │ gzip: 1.30 kB
ℹ dist\kit\error-page.d.ts             3.30 kB │ gzip: 1.40 kB
ℹ dist\kit\section-pages.d.ts          3.02 kB │ gzip: 1.06 kB
ℹ dist\kit\archive-pages.d.ts          2.96 kB │ gzip: 1.05 kB
ℹ dist\kit\site-shell.d.ts             2.87 kB │ gzip: 1.08 kB
ℹ dist\kit\blog-loaders.d.ts           2.78 kB │ gzip: 0.83 kB
ℹ dist\kit\section-list.d.ts           2.74 kB │ gzip: 0.93 kB
ℹ dist\kit\locale-document.d.ts        2.40 kB │ gzip: 1.01 kB
ℹ dist\kit\required-messages.d.ts      2.08 kB │ gzip: 0.94 kB
ℹ dist\kit\site-footer.d.ts            1.89 kB │ gzip: 0.75 kB
ℹ dist\kit\section-batch-loader.d.ts   1.16 kB │ gzip: 0.49 kB
ℹ dist\kit\post-card.d.ts              1.14 kB │ gzip: 0.57 kB
ℹ dist\kit\ui-provider.d.ts            0.91 kB │ gzip: 0.48 kB
ℹ 80 files, total: 369.88 kB
src\facets.ts (21:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/facets.ts" may not be preserved when bundling.
    ╭─[ src/facets.ts:21:1 ]
    │
 21 │ 'use client';
    │ ──────┬──────  
    │       ╰──────── module level directive may not be preserved
    │ 
    │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
────╯

src\config.ts (25:30) [UNRESOLVED_IMPORT] Could not resolve 'node:module' in src/config.ts
    ╭─[ src/config.ts:25:31 ]
    │
 25 │ import { createRequire } from 'node:module';
    │                               ──────┬──────  
    │                                     ╰──────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src\config.ts (26:31) [UNRESOLVED_IMPORT] Could not resolve 'node:path' in src/config.ts
    ╭─[ src/config.ts:26:32 ]
    │
 26 │ import { join, relative } from 'node:path';
    │                                ─────┬─────  
    │                                     ╰─────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src\build.ts (26:27) [UNRESOLVED_IMPORT] Could not resolve 'node:crypto' in src/build.ts
    ╭─[ src/build.ts:26:28 ]
    │
 26 │ import { createHash } from 'node:crypto';
    │                            ──────┬──────  
    │                                  ╰──────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src\build.ts (27:49) [UNRESOLVED_IMPORT] Could not resolve 'node:fs' in src/build.ts
    ╭─[ src/build.ts:27:50 ]
    │
 27 │ import { cpSync, existsSync, readFileSync } from 'node:fs';
    │                                                  ────┬────  
    │                                                      ╰────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src\build.ts (28:21) [UNRESOLVED_IMPORT] Could not resolve 'node:path' in src/build.ts
    ╭─[ src/build.ts:28:22 ]
    │
 28 │ import { join } from 'node:path';
    │                      ─────┬─────  
    │                           ╰─────── Module not found, treating it as an external dependency
    │ 
    │ Help: The "main" field here was ignored. Main fields must be configured explicitly when using the "neutral" platform.
────╯

src\kit\section-batch-loader.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/section-batch-loader.ts" may not be preserved when bundling.
   ╭─[ src/kit/section-batch-loader.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\blog-loaders.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/blog-loaders.ts" may not be preserved when bundling.
   ╭─[ src/kit/blog-loaders.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\header-bar.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/header-bar.tsx" may not be preserved when bundling.
   ╭─[ src/kit/header-bar.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\archive-list.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/archive-list.tsx" may not be preserved when bundling.
   ╭─[ src/kit/archive-list.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\ui-provider.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/ui-provider.tsx" may not be preserved when bundling.
   ╭─[ src/kit/ui-provider.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\section-list.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/section-list.tsx" may not be preserved when bundling.
   ╭─[ src/kit/section-list.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\blog-views.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/blog-views.tsx" may not be preserved when bundling.
   ╭─[ src/kit/blog-views.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\error-page.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/error-page.tsx" may not be preserved when bundling.
   ╭─[ src/kit/error-page.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\blog-listing-views.tsx (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/blog-listing-views.tsx" may not be preserved when bundling.
   ╭─[ src/kit/blog-listing-views.tsx:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

src\kit\next-interop.ts (1:0) [MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "src/kit/next-interop.ts" may not be preserved when bundling.
   ╭─[ src/kit/next-interop.ts:1:1 ]
   │
 1 │ 'use client';
   │ ──────┬──────  
   │       ╰──────── module level directive may not be preserved
   │ 
   │ Help: For more information, see https://rolldown.rs/in-depth/directives#other-directives
───╯

✔ Build complete in 353ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    5.004s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1514 entries · 2 excluded (production) · 22021 ms

0 errors, 0 warnings, 23 info in 1 file
  blog (collection)
    ℹ the folder "academy/linting" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "academy/typescript" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "court/banquets" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "court/etiquette" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/archives" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/ceremonies" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/chronicles" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/decrees" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/diplomacy" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/firewall" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/harbour" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/registry" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "empire/tribunal" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "islands/elba" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "islands/sardinia" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/chestnut-grove" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/corsicamon" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/donkeys" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/kitchen" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/scrub" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/shepherds" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/tramontane" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
    ℹ the folder "maquis/vigils" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 1544 written · 0 unchanged · 0 removed · 11942 ms
Done
✓ Running next.config.ts took 34.6s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 20.6s
  Running TypeScript ...
  Finished TypeScript in 7.0s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3823) ...
  Generating static pages using 3 workers (955/3823) 
  Generating static pages using 3 workers (1911/3823) 
  Generating static pages using 3 workers (2867/3823) 
✓ Generating static pages using 3 workers (3823/3823) in 33.8s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/archive
│ └ ● [+68 more paths]
├   /[locale]/archive-batches/[batch]
│ ├ ● /fr/archive-batches/0
│ ├ ● /fr/archive-batches/1
│ ├ ● /fr/archive-batches/2
│ └ ● [+28 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr/author-listing/igor
│ ├ ● /fr/author-listing/napoleon
│ ├ ● /en/author-listing/igor
│ └ ● [+98 more paths]
├   /[locale]/authors/[...url]
│ ├ ● /fr/authors/igor
│ ├ ● /fr/authors/igor/page/10
│ ├ ● /fr/authors/igor/page/11
│ └ ● [+151 more paths]
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /fr/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /en/blog/academy/linting/rule-written-then-checked
│ └ ● [+1768 more paths]
├   /[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ ├ ● /fr/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ └ ● /en/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
├   /[locale]/feed.xml
│ ├ ● /fr/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/academy/linting
│ ├ ● /fr/listing/academy/typescript
│ ├ ● /fr/listing/court/banquets
│ └ ● [+155 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /fr/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /fr/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs/cli
│ ├ ● /fr/llms/docs/cli
│ ├ ● /en/llms/docs/configuration
│ └ ● [+21 more paths]
├   /[locale]/lp/[...url]
│ ├ ● /en/lp/launch-v1
│ └ ● /fr/lp/launch-v1
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /fr/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /en/oembed/blog/academy/linting/rule-written-then-checked
│ └ ● [+1476 more paths]
├   /[locale]/section-batches/[...slug]
│ ├ ● /fr/section-batches/docs/0
│ ├ ● /fr/section-batches/docs/1
│ ├ ● /fr/section-batches/docs/2
│ └ ● [+17 more paths]
├   /[locale]/series/[...url]
│ ├ ● /en/series/type-discipline
│ ├ ● /en/series/vigil-tales
│ ├ ● /fr/series/type-discipline
│ └ ● /fr/series/vigil-tales
├ ○ /icon.svg
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 740 pages, 232865 words · fr: 769 pages, 284757 words · 2 not searchable
Done: public\pagefind/<locale>/pagefind.js

</pre></details>
<details><summary>Verify the generated site</summary><pre>
$ node scripts/verify.ts
✓ 1961 mounted URLs prerendered with canonical, alternates, x-default and Open Graph; subcategory pages with their default view and pagination links; sitemap (dated, noindex left out), structured data, feeds, robots.txt, drafts, the footer, the listings' and the folder pages' batches, one search bundle per locale (French and English queries, stemming, collection filter), an llms.txt per locale listing the documentation's Markdown, each page's Markdown without what <llm-exclude> holds, the ARD manifest listing the agent skill, images through next/image with their sizes, the cards only a desktop shows on arrival preloaded for it with their own sources, the documentation's section list with its first four cards shown on a phone and the rest marked for scroll reveal, the documentation's pages in reading order, each with its pager and its section's box (Page 2 sur 11), the series (their pages in reading order, each part's box, pager, isPartOf and badge), each post's oEmbed naming its authors, each post's reading time, its modification date when updated and its related posts, the share button on blog posts only, in their footer, the archive out of the navbar and in the footer, the documentation's callouts and figure, each locale's archive by year, a meta description on every folder and author page, with plain spaces, and the navbar from the content in each page's language as expected.

</pre></details>
<details><summary>Run the browser acceptance suite</summary><pre>
$ node scripts/browse.ts
(node:3276) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
✓ the Tailwind page's utilities following the palette and the brightness; a search result's date wrapping without its dot; every kind of page at 320px with every look, never sideways, the navbar on one line, every target 24px at least, the handle under it; the appearance's dialog passing axe with every layout and palette, light and dark, framed as the search's in every layout and centered, a blur behind it, a layout blurring and a palette fading, palettes tried in a row with the mouse, the dialog changing with the page inside its transition, never closed nor selecting the page by a burst of clicks while it plays, open until Escape; previous and next keep the button under the mouse, the page taller or shorter, and under the thumb on a phone; the next pages loaded ahead; the pages of a batch shown without the server, those of a category too, a listing reached from its category at once, the switcher following, Back restoring; Tab straight to the copy buttons, a region a stop only while it overflows; a filter in the URL, or chosen early, is applied, the cards the browser renders as the server's, a large listing's from the chunks its view needs; the heading beside the compact pagination when they fit, always for a category, its full pagination on its last line on a desktop, every see more as far below its cards, every full pagination at the end of its line; the listing controls on one line on a phone; the page select reaches its page; a right-to-left layout mirrored; the menu toggle crossed when open; the navbar on one line at any width, compact once its links do not fit, Scandola's detached one staying where it floats on a resize, its docked table of contents flush with the screen's top once it floats, sliding open and shut in every theme, a post's series box spaced alike above and below, it unfolding and folding, the related posts a compact list in the post's footer, its share button an author pill's size, every related line laid out alike, never over its table of contents' drawer, left in the page, as on a phone, where its links would not fit it; a zoom preloaded on hover; the footer's links focused as the breadcrumb's, in every look; the code at AA contrast in every look, light and dark (Scandola's dark glass aside); the search placeholder shown where the text begins, never heard; the shortcut of the search, the keys of the reader, on a desktop only; llms.txt and each page as Markdown at their public URLs, the ARD manifest and its skill; the pagination on one line on a phone; whole pages passing axe, every kind in the default theme, an article and the callouts with every layout and palette; the cards hovered with a mouse only; the search within a phone screen; the footer revealed on a desktop only; the documentation's list revealed in batches on scroll on a phone and paginated on a desktop; the home page's Corsicamons strolling, never one twice on screen, and still for a reader asking for less motion; an unknown URL is a 404 of the site in its locale.

</pre></details>
