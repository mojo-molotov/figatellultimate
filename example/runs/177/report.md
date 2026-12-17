# Example app — Linux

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
| en | 970 | 725 |
| fr | 1007 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 1977 |
| Routes in the prerender manifest | 3863 |
| Fully static routes | 3863 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip |
| --- | ---: | ---: | ---: |
| Prerendered HTML | 2016 | 170826.5 KiB | 32877.3 KiB |
| Client JavaScript | 46 | 1067.7 KiB | 352.5 KiB |
| CSS | 1 | 131.1 KiB | 20.8 KiB |
| Search indexes | 1608 | 4102.1 KiB | 3355.5 KiB |

## Static acceptance

- 59 criteria, 91224 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 7727 | Passed |
| Rendering | Mounted URLs are prerendered | 1977 | Passed |
| Metadata | Canonical URLs | 1977 | Passed |
| Accessibility | Skip link and main landmark | 3954 | Passed |
| Metadata | Language alternates and x-default | 5894 | Passed |
| Metadata | Open Graph and publication dates | 3954 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 1 | Passed |
| Metadata | Mounted URLs in sitemap | 45 | Passed |
| Navigation | Navbar and locale links | 9888 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3038 | Passed |
| Accessibility | Semantic heading order | 1977 | Passed |
| Content | Author pages and pagination | 3319 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7492 | Passed |
| Images | Prerendered content images | 1528 | Passed |
| MDX | Code highlighting and copy controls | 4756 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 1980 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4015 | Passed |
| Discovery | Localized llms.txt and Markdown links | 86 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 6 | Passed |
| Effects | Desktop effects outside prerendered HTML | 1985 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 8 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 5931 | Passed |
| Images | Optimized images and responsive preloads | 1484 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1528 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 82 criteria, 605 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 8 | Passed |
| Navigation | Archive scroll during client navigation | 2 | Passed |
| Navigation | Repeated history traversal | 6 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 5 | Passed |
| Listings | Category batch navigation | 4 | Passed |
| Listings | Prefetched navigation from a category | 2 | Passed |
| Navigation | Responsive navbar fits one line | 3 | Passed |
| Accessibility | Keyboard stops in code and tables | 4 | Passed |
| Listings | Facet controls | 1 | Passed |
| Listings | Compact pagination links | 1 | Passed |
| Accessibility | Right-to-left layout | 4 | Passed |
| Images | Zoom image preloads on hover | 2 | Passed |
| Images | Zoom left open, Back and Forward | 3 | Passed |
| Appearance | Picker transitions and keyboard dismissal | 20 | Passed |
| Accessibility | Appearance picker passes axe | 1 | Passed |
| Headers | Content security policy in the browser | 1 | Passed |
| Accessibility | Mobile viewport and minimum touch targets | 1 | Passed |
| Search | Date and separator wrapping | 1 | Passed |
| Appearance | Tailwind palette and brightness | 1 | Passed |
| Effects | CTA outline animation | 8 | Passed |
| Effects | Lazy confetti and dark-mode sunburst | 10 | Passed |
| Effects | Confetti fits both layouts | 12 | Passed |
| Content | Home branding in both layouts | 11 | Passed |
| Effects | Parade and reduced motion | 3 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions accordion | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 2 | Passed |
| Listings | Responsive controls follow the effective batch mode | 2 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 24 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 6 | Passed |
| Navigation | Table-of-contents handle beside the text | 3 | Passed |
| Navigation | Docked table-of-contents position | 6 | Passed |
| Navigation | Detached navbar resizing | 3 | Passed |
| Navigation | Table-of-contents drawer stacking | 16 | Passed |
| Navigation | Detached navbar overflow | 3 | Passed |
| Accessibility | Footer keyboard focus ring | 1 | Passed |
| Footer | Inline return button visibility | 2 | Passed |
| Footer | Return button animation and focus | 22 | Passed |
| Footer | Return button with partial Reveal | 2 | Passed |
| Discovery | Markdown, llms.txt and agent manifest | 8 | Passed |
| Rendering | No error in the console | 1 | Passed |
| Accessibility | No sideways scroll at any width | 44 | Passed |
| Accessibility | Text twice as large on a phone | 22 | Passed |
| Rendering | Article as wide before its table of contents arrives | 4 | Passed |
| Accessibility | Focus ring in forced colors | 4 | Passed |
| Appearance | System brightness followed live | 1 | Passed |
| Appearance | Printed pages | 16 | Passed |
| Search | Results on a slow network | 2 | Passed |
| Navigation | Long list, link and Back in WebKit | 2 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Full pages pass axe | 70 | Passed |
| Accessibility | Code contrast across themes | 12 | Passed |
| Footer | Desktop Reveal and responsive controls | 25 | Passed |
| Listings | Documentation batches and pagination | 21 | Passed |
| Listings | Archive batches, years and pagination | 15 | Passed |
| Listings | Archive controls on arrival | 12 | Passed |
| Layout | Archive controls on a phone | 3 | Passed |
| Layout | Short listings at the top in full width | 1 | Passed |
| Accessibility | Navbar keyboard navigation | 13 | Passed |
| Navigation | Localized 404 status and links | 14 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects
   • Running build in 18 packages
   • Remote caching disabled

::group::@figatellultimate/dismiss:build
cache miss, executing 31c3ba39295bc31f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/dismiss/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/react/index.js    4.18 kB │ gzip: 1.82 kB
ℹ dist/index.js          3.07 kB │ gzip: 1.36 kB
ℹ dist/index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist/react/index.d.ts  2.76 kB │ gzip: 1.18 kB
ℹ 4 files, total: 13.74 kB
✔ Build complete in 254ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 7c1754e9343b2eff
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/use-intl/tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/format.js            7.04 kB │ gzip: 2.54 kB
ℹ dist/precompile.js        5.54 kB │ gzip: 1.97 kB
ℹ dist/index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist/react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist/precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist/index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist/format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist/react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist/types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 26.99 kB
✔ Build complete in 275ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing c8986f2fcf90861a
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/toc/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    11.68 kB │ gzip: 3.91 kB
ℹ dist/index.d.ts  11.27 kB │ gzip: 3.51 kB
ℹ 2 files, total: 22.94 kB
✔ Build complete in 249ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing c13e4f6118484c6d
$ tsdown && node ../../tooling/css-bundle.ts src/base.css:dist/base.css src/maquis.css:dist/maquis.css src/scandola.css:dist/scandola.css src/palette-maquis.css:dist/palette-maquis.css src/palette-calanque.css:dist/palette-calanque.css src/palette-scandola.css:dist/palette-scandola.css copy:src/tailwind.css:dist/tailwind.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/themes/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    4.34 kB │ gzip: 1.54 kB
ℹ dist/index.d.ts  3.80 kB │ gzip: 1.42 kB
ℹ 2 files, total: 8.14 kB
✔ Build complete in 284ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 263759c7028cc083
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/core/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    210.70 kB │ gzip: 57.28 kB
ℹ dist/index.d.ts  119.52 kB │ gzip: 31.19 kB
ℹ 2 files, total: 330.23 kB
✔ Build complete in 577ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 4d5b99646fbd0698
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/facets/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                                       13.88 kB │ gzip: 4.82 kB
ℹ dist/react/index.js                                  2.95 kB │ gzip: 0.74 kB
ℹ dist/react/components/facet-options-parts.js        12.24 kB │ gzip: 3.62 kB
ℹ dist/react/use-paged-collection.js                  11.64 kB │ gzip: 3.81 kB
ℹ dist/react/components/pagination-links.js           11.46 kB │ gzip: 3.64 kB
ℹ dist/react/use-responsive-batches.js                 8.96 kB │ gzip: 3.07 kB
ℹ dist/react/use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist/react/components/batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist/react/components/sort-select.js                 6.23 kB │ gzip: 2.14 kB
ℹ dist/react/components/listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist/react/components/facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist/react/components/responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist/index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist/codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist/react/use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist/pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist/reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist/paged.js                                        4.37 kB │ gzip: 1.64 kB
ℹ dist/batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist/dismiss/dist/react/index.js                     4.16 kB │ gzip: 1.82 kB
ℹ dist/react/components/lazy-batch-pagination.js       3.95 kB │ gzip: 1.58 kB
ℹ dist/react/components/page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist/react/use-faceted-collection.js                 3.80 kB │ gzip: 1.51 kB
ℹ dist/react/components/pagination-ellipsis.js         3.70 kB │ gzip: 1.55 kB
ℹ dist/react/use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist/react/menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist/react/pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist/react/media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist/react/use-idle-preload.js                       1.90 kB │ gzip: 0.83 kB
ℹ dist/react/components/facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist/react/components/pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist/react/components/context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist/react/components/batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist/dismiss/dist/index.js                           1.29 kB │ gzip: 0.62 kB
ℹ dist/react/lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist/react/components/batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist/react/idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist/react/components/facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist/page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist/react/batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist/react/components/pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist/react/index.d.ts                                5.74 kB │ gzip: 1.36 kB
ℹ dist/index.d.ts                                      2.90 kB │ gzip: 1.16 kB
ℹ dist/types.d.ts                                      9.44 kB │ gzip: 3.24 kB
ℹ dist/react/use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist/react/use-responsive-batches.d.ts               5.66 kB │ gzip: 2.25 kB
ℹ dist/react/components/responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist/react/components/pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist/react/components/batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist/react/components/facet-options-parts.d.ts       4.90 kB │ gzip: 1.72 kB
ℹ dist/index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist/react/components/pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist/pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist/paged.d.ts                                      4.12 kB │ gzip: 1.41 kB
ℹ dist/react/pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist/batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist/reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist/react/components/sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist/react/use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist/react/components/page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist/react/components/lazy-batch-pagination.d.ts     2.44 kB │ gzip: 1.09 kB
ℹ dist/react/components/facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist/react/use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist/react/components/listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist/react/use-idle-preload.d.ts                     1.64 kB │ gzip: 0.69 kB
ℹ dist/react/components/batch-pagination-layout.d.ts   1.57 kB │ gzip: 0.69 kB
ℹ dist/react/components/facets-reset.d.ts              1.55 kB │ gzip: 0.74 kB
ℹ dist/react/menu-navigation.d.ts                      1.45 kB │ gzip: 0.69 kB
ℹ dist/react/components/facet-options-context.d.ts     1.37 kB │ gzip: 0.66 kB
ℹ dist/react/use-index-chunks.d.ts                     1.34 kB │ gzip: 0.60 kB
ℹ dist/react/lazy-resilient.d.ts                       1.25 kB │ gzip: 0.59 kB
ℹ dist/react/media.d.ts                                1.23 kB │ gzip: 0.56 kB
ℹ dist/react/components/batch-pagination.d.ts          1.10 kB │ gzip: 0.54 kB
ℹ dist/react/batch-scroll-context.d.ts                 0.91 kB │ gzip: 0.45 kB
ℹ dist/react/components/pagination-ellipsis.d.ts       0.85 kB │ gzip: 0.44 kB
ℹ dist/codec.d.ts                                      0.53 kB │ gzip: 0.34 kB
ℹ dist/page-number.d.ts                                0.43 kB │ gzip: 0.27 kB
ℹ 77 files, total: 288.83 kB
✔ Build complete in 679ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 60f6f3d8c54e8c4f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/fs-node/tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js         9.92 kB │ gzip: 3.44 kB
ℹ dist/next-build.js    5.10 kB │ gzip: 2.09 kB
ℹ dist/index.d.ts       2.63 kB │ gzip: 1.08 kB
ℹ dist/next-build.d.ts  1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 18.93 kB
✔ Build complete in 250ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 56a5628f72016d3d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/messages/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    21.27 kB │ gzip: 6.58 kB
ℹ dist/index.d.ts   9.14 kB │ gzip: 2.58 kB
ℹ 2 files, total: 30.42 kB
✔ Build complete in 358ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6f22216510f159c4
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/search/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                       15.34 kB │ gzip:  5.35 kB
ℹ dist/react/scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist/react/index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist/react/search-box.js            36.00 kB │ gzip: 10.46 kB
ℹ dist/react/search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist/dismiss/dist/react/index.js     4.16 kB │ gzip:  1.82 kB
ℹ dist/react/use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist/react/search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist/react/media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist/dismiss/dist/index.js           1.29 kB │ gzip:  0.62 kB
ℹ dist/react/searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist/safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist/react/grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist/index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist/react/scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist/react/index.d.ts                1.58 kB │ gzip:  0.45 kB
ℹ dist/react/search-box.d.ts          12.35 kB │ gzip:  4.08 kB
ℹ dist/react/search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist/react/search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist/react/use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist/react/searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 108.18 kB
✔ Build complete in 462ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 51f9ea3e5f43c4e1
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/scaffold/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    122.61 kB │ gzip: 34.76 kB
ℹ dist/index.d.ts   27.06 kB │ gzip:  7.20 kB
ℹ 2 files, total: 149.67 kB
✔ Build complete in 498ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 33597f2fb112595c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/site/tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/blog.js              22.41 kB │ gzip:  6.83 kB
ℹ dist/index.js              1.13 kB │ gzip:  0.53 kB
ℹ dist/src-ebfa37b2.js      85.70 kB │ gzip: 25.67 kB
ℹ dist/blog.d.ts            23.26 kB │ gzip:  5.92 kB
ℹ dist/index.d.ts            3.95 kB │ gzip:  1.24 kB
ℹ dist/index-2f9a5b80.d.ts  59.01 kB │ gzip: 15.51 kB
ℹ 6 files, total: 195.46 kB
✔ Build complete in 364ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing a7cbffc54c18fa32
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/visual-effects/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist/confetti-engine.js          8.32 kB │ gzip: 2.77 kB
ℹ dist/sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist/reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist/hearts.js                   3.55 kB │ gzip: 1.58 kB
ℹ dist/cursor-glow.js              3.17 kB │ gzip: 1.24 kB
ℹ dist/site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist/whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist/confetti.js                 2.80 kB │ gzip: 1.18 kB
ℹ dist/effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist/backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist/collector.js                1.82 kB │ gzip: 0.88 kB
ℹ dist/media.js                    0.10 kB │ gzip: 0.11 kB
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
ℹ 24 files, total: 63.51 kB
✔ Build complete in 364ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 7ceba5ad7d9cdb7c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/pagefind/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    16.52 kB │ gzip: 6.18 kB
ℹ dist/index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 19.45 kB
✔ Build complete in 278ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 13959a863cd8b442
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/content-collections/tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                  34.05 kB │ gzip: 10.87 kB
ℹ dist/llms.js                    6.84 kB │ gzip:  2.67 kB
ℹ dist/shiki.js                   5.84 kB │ gzip:  2.24 kB
ℹ dist/images.js                  4.71 kB │ gzip:  2.00 kB
ℹ dist/mdx-worker.js              1.11 kB │ gzip:  0.57 kB
ℹ dist/config.js                  0.30 kB │ gzip:  0.22 kB
ℹ dist/config-1fd3f76e.js        46.51 kB │ gzip: 14.61 kB
ℹ dist/mdx-literals-9cf551b7.js   5.65 kB │ gzip:  2.18 kB
ℹ dist/image-files-268517f0.js    2.59 kB │ gzip:  1.24 kB
ℹ dist/session-96998a21.js        2.08 kB │ gzip:  0.97 kB
ℹ dist/shiki.d.ts                 4.54 kB │ gzip:  1.82 kB
ℹ dist/index.d.ts                 1.59 kB │ gzip:  0.72 kB
ℹ dist/llms.d.ts                  1.45 kB │ gzip:  0.68 kB
ℹ dist/config.d.ts                1.28 kB │ gzip:  0.47 kB
ℹ dist/images.d.ts                1.19 kB │ gzip:  0.67 kB
ℹ dist/mdx-worker.d.ts            0.01 kB │ gzip:  0.03 kB
ℹ dist/config-5ba9e209.d.ts      21.18 kB │ gzip:  6.33 kB
ℹ dist/headings-99ef189e.d.ts     1.42 kB │ gzip:  0.71 kB
ℹ 18 files, total: 142.34 kB
✔ Build complete in 483ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing fca62da1f79ad1d0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/codegen/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    119.75 kB │ gzip: 29.68 kB
ℹ dist/index.d.ts    5.92 kB │ gzip:  2.43 kB
ℹ 2 files, total: 125.67 kB
✔ Build complete in 370ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing 80658a899dc8a206
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/cli/tsdown.config.ts 
ℹ entry: src/index.ts, src/next.ts, src/bin.ts, src/pipeline/usage-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ Granting execute permission to dist/bin.js
ℹ dist/next.js                    7.63 kB │ gzip:  2.99 kB
ℹ dist/usage-worker.js            0.45 kB │ gzip:  0.30 kB
ℹ dist/bin.js                     0.25 kB │ gzip:  0.21 kB
ℹ dist/index.js                   0.06 kB │ gzip:  0.07 kB
ℹ dist/main-8beeb7e2.js         133.87 kB │ gzip: 39.83 kB
ℹ dist/usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist/index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist/next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist/bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist/usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist/next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 177.20 kB
✔ Build complete in 224ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 9c7f0147e3f95d71
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/ui/tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/scripts.js                    8.43 kB │ gzip: 2.90 kB
ℹ dist/index.js                      2.69 kB │ gzip: 0.82 kB
ℹ dist/navbar.js                    20.63 kB │ gzip: 6.11 kB
ℹ dist/appearance-picker.js         20.17 kB │ gzip: 6.35 kB
ℹ dist/table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist/image-zoom.js                 9.32 kB │ gzip: 3.41 kB
ℹ dist/entry-card-tags.js            7.50 kB │ gzip: 2.71 kB
ℹ dist/entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist/entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist/mdx.js                        5.29 kB │ gzip: 1.78 kB
ℹ dist/code-tabs.js                  5.28 kB │ gzip: 2.18 kB
ℹ dist/post.js                       4.96 kB │ gzip: 1.48 kB
ℹ dist/accordion.js                  4.53 kB │ gzip: 1.64 kB
ℹ dist/lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist/brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist/callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist/share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist/locale-switcher.js            3.55 kB │ gzip: 1.37 kB
ℹ dist/back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist/code-block.js                 3.38 kB │ gzip: 1.53 kB
ℹ dist/stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist/image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist/scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist/series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist/pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist/dismiss/dist/react/index.js   1.99 kB │ gzip: 0.99 kB
ℹ dist/appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist/layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist/archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist/labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist/breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist/link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist/lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist/print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist/browser.js                    1.17 kB │ gzip: 0.53 kB
ℹ dist/provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist/use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist/structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist/skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist/code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist/index.d.ts                    6.73 kB │ gzip: 1.93 kB
ℹ dist/scripts.d.ts                  6.68 kB │ gzip: 2.07 kB
ℹ dist/navbar.d.ts                   6.02 kB │ gzip: 2.50 kB
ℹ dist/mdx.d.ts                      5.03 kB │ gzip: 1.74 kB
ℹ dist/table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist/appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist/post.d.ts                     3.93 kB │ gzip: 1.20 kB
ℹ dist/entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist/accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist/series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist/pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist/callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist/breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist/locale-switcher.d.ts          2.25 kB │ gzip: 0.93 kB
ℹ dist/code-block.d.ts               2.16 kB │ gzip: 1.07 kB
ℹ dist/layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist/image-zoom.d.ts               1.94 kB │ gzip: 0.92 kB
ℹ dist/scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist/lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist/skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist/code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist/back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist/link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist/provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist/share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist/archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist/browser.d.ts                  1.16 kB │ gzip: 0.59 kB
ℹ dist/lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist/appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist/entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist/structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist/print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist/use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist/entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist/code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist/brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 78 files, total: 270.14 kB
✔ Build complete in 333ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing da7046da1f48276e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/next16/tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/routes.js                    14.43 kB │ gzip: 4.05 kB
ℹ dist/kit/routes.js                13.12 kB │ gzip: 3.69 kB
ℹ dist/pages.js                      8.20 kB │ gzip: 2.59 kB
ℹ dist/config.js                     7.57 kB │ gzip: 2.99 kB
ℹ dist/facets.js                     7.35 kB │ gzip: 2.59 kB
ℹ dist/listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist/index.js                      6.50 kB │ gzip: 2.44 kB
ℹ dist/kit/messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist/images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist/kit/lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist/themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist/kit/blog.js                   1.14 kB │ gzip: 0.35 kB
ℹ dist/kit/index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist/kit/sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist/kit/lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist/kit/header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist/build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist/kit/mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist/kit/create-blog.js           17.47 kB │ gzip: 4.86 kB
ℹ dist/kit/create-site.js           12.22 kB │ gzip: 3.98 kB
ℹ dist/kit/blog-listing-views.js    11.57 kB │ gzip: 3.50 kB
ℹ dist/kit/archive-list.js           9.05 kB │ gzip: 3.16 kB
ℹ dist/kit/blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist/kit/next-interop.js           7.71 kB │ gzip: 2.65 kB
ℹ dist/kit/create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist/kit/blog-pages.js             6.91 kB │ gzip: 2.22 kB
ℹ dist/kit/header-bar.js             4.71 kB │ gzip: 1.76 kB
ℹ dist/kit/blog-views.js             4.49 kB │ gzip: 1.53 kB
ℹ dist/kit/entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist/kit/blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist/kit/mdx-components.js         3.75 kB │ gzip: 1.52 kB
ℹ dist/kit/section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist/kit/section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist/kit/error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist/kit/section-list.js           3.08 kB │ gzip: 1.09 kB
ℹ dist/kit/blog-post.js              3.01 kB │ gzip: 1.10 kB
ℹ dist/kit/site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist/kit/locale-document.js        2.78 kB │ gzip: 1.08 kB
ℹ dist/kit/site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist/kit/ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist/kit/site-header.js            2.08 kB │ gzip: 0.86 kB
ℹ dist/kit/pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist/kit/archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist/kit/global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist/kit/loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist/kit/post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist/kit/routes.d.ts              25.00 kB │ gzip: 5.24 kB
ℹ dist/routes.d.ts                  17.51 kB │ gzip: 4.20 kB
ℹ dist/pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist/kit/messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist/listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist/index.d.ts                    5.04 kB │ gzip: 1.93 kB
ℹ dist/config.d.ts                   4.64 kB │ gzip: 1.73 kB
ℹ dist/images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist/facets.d.ts                   3.64 kB │ gzip: 1.37 kB
ℹ dist/kit/blog.d.ts                 3.13 kB │ gzip: 0.79 kB
ℹ dist/themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist/kit/index.d.ts                2.33 kB │ gzip: 0.68 kB
ℹ dist/kit/sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist/kit/lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist/kit/lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist/kit/header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist/build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist/kit/mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist/kit/create-site.d.ts         12.78 kB │ gzip: 4.09 kB
ℹ dist/kit/blog-pages.d.ts           8.53 kB │ gzip: 2.24 kB
ℹ dist/kit/blog-listing-views.d.ts   5.63 kB │ gzip: 1.87 kB
ℹ dist/kit/create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist/kit/entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist/kit/blog-views.d.ts           5.07 kB │ gzip: 1.37 kB
ℹ dist/kit/blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist/kit/site-header.d.ts          4.34 kB │ gzip: 1.59 kB
ℹ dist/kit/create-blog.d.ts          4.28 kB │ gzip: 1.44 kB
ℹ dist/kit/blog-post.d.ts            4.26 kB │ gzip: 1.35 kB
ℹ dist/kit/header-bar.d.ts           4.22 kB │ gzip: 1.52 kB
ℹ dist/kit/archive-list.d.ts         3.44 kB │ gzip: 1.20 kB
ℹ dist/kit/mdx-components.d.ts       3.35 kB │ gzip: 1.30 kB
ℹ dist/kit/site-shell.d.ts           3.32 kB │ gzip: 1.29 kB
ℹ dist/kit/error-page.d.ts           3.30 kB │ gzip: 1.40 kB
ℹ dist/kit/section-pages.d.ts        3.02 kB │ gzip: 1.06 kB
ℹ dist/kit/archive-pages.d.ts        2.96 kB │ gzip: 1.05 kB
ℹ dist/kit/blog-loaders.d.ts         2.78 kB │ gzip: 0.83 kB
ℹ dist/kit/section-list.d.ts         2.74 kB │ gzip: 0.93 kB
ℹ dist/kit/locale-document.d.ts      2.40 kB │ gzip: 1.01 kB
ℹ dist/kit/global-error.d.ts         2.19 kB │ gzip: 0.95 kB
ℹ dist/kit/required-messages.d.ts    2.08 kB │ gzip: 0.94 kB
ℹ dist/kit/site-footer.d.ts          2.05 kB │ gzip: 0.81 kB
ℹ dist/kit/section-loaders.d.ts      1.16 kB │ gzip: 0.49 kB
ℹ dist/kit/post-card.d.ts            1.14 kB │ gzip: 0.57 kB
ℹ dist/kit/ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 90 files, total: 412.00 kB
✔ Build complete in 256ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    4.241s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1530 entries · 2 excluded (production) · 12755 ms

0 errors, 0 warnings, 30 info in 7 files
  ℹ 4 files: marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
      · content/landing-pages/launch/en/v1.mdx
      · content/landing-pages/launch/v1.mdx
      · content/pages/archive.mdx
      · content/pages/en/archive.mdx
  authors (taxonomy)
    ℹ taxonomy pages under /authors have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  blog (collection)
    ℹ "blog" has indexed: false: search engines are asked not to index 1479 of its entries, left out of the sitemap and llms.txt  [collection-noindex]
      → to have an entry indexed, write noindex: false in its frontmatter (the field the collection declares in metadata.noindex)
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
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1560 written · 0 unchanged · 0 removed · 7021 ms
Done
✓ Running next.config.ts took 20.3s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 19.3s
  Running TypeScript ...
  Finished TypeScript in 7.1s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3863) ...
  Generating static pages using 3 workers (965/3863) 
  Generating static pages using 3 workers (1931/3863) 
  Generating static pages using 3 workers (2897/3863) 
✓ Generating static pages using 3 workers (3863/3863) in 28.9s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/archive
│ └ ● [+88 more paths]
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
│ ├ ● /en/llms/docs/blog
│ ├ ● /fr/llms/docs/blog
│ ├ ● /en/llms/docs/cli
│ └ ● [+37 more paths]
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
│ └ ● [+21 more paths]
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
✓ en: 747 pages, 243046 words · fr: 776 pages, 295469 words · 4 not searchable
Done: public/pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 7727   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 1977   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 1977   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 3954   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 5894   │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 3954   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 14      │ 'Metadata'      │ 'Site icon'                                             │ 1      │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 45     │ 'Passed' │
│ 16      │ 'Navigation'    │ 'Navbar and locale links'                               │ 9888   │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 20      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 22      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 23      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3038   │ 'Passed' │
│ 24      │ 'Accessibility' │ 'Semantic heading order'                                │ 1977   │ 'Passed' │
│ 25      │ 'Content'       │ 'Author pages and pagination'                           │ 3319   │ 'Passed' │
│ 26      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 27      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7492   │ 'Passed' │
│ 28      │ 'Images'        │ 'Prerendered content images'                            │ 1528   │ 'Passed' │
│ 29      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4756   │ 'Passed' │
│ 30      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 31      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 32      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 33      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 34      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 35      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 1980   │ 'Passed' │
│ 36      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 37      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4015   │ 'Passed' │
│ 38      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 86     │ 'Passed' │
│ 39      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 6      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 1985   │ 'Passed' │
│ 42      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 43      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 44      │ 'Content'       │ 'Home and section headings'                             │ 8      │ 'Passed' │
│ 45      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 47      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 5931   │ 'Passed' │
│ 48      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 1484   │ 'Passed' │
│ 49      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 50      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 51      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 52      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 53      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 54      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 55      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 56      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1528   │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 58      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
91224 assertions across 59 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                              │ Checks │ Result   │
├─────────┼─────────────────┼────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                  │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                    │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'               │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'           │ 8      │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'              │ 2      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                           │ 6      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                      │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                            │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Series disclosure state per page'                     │ 4      │ 'Passed' │
│ 9       │ 'Effects'       │ 'Corsicamon stacking'                                  │ 2      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Filters applied before the index loads'               │ 3      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Server and browser card parity'                       │ 1      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Lazy chunks for large listings'                       │ 5      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Page prefetch'                                        │ 1      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Listing batch navigation and Back'                    │ 5      │ 'Passed' │
│ 15      │ 'Listings'      │ 'Category batch navigation'                            │ 4      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Prefetched navigation from a category'                │ 2      │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Responsive navbar fits one line'                      │ 3      │ 'Passed' │
│ 18      │ 'Accessibility' │ 'Keyboard stops in code and tables'                    │ 4      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Facet controls'                                       │ 1      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Compact pagination links'                             │ 1      │ 'Passed' │
│ 21      │ 'Accessibility' │ 'Right-to-left layout'                                 │ 4      │ 'Passed' │
│ 22      │ 'Images'        │ 'Zoom image preloads on hover'                         │ 2      │ 'Passed' │
│ 23      │ 'Images'        │ 'Zoom left open, Back and Forward'                     │ 3      │ 'Passed' │
│ 24      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'            │ 20     │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Appearance picker passes axe'                         │ 1      │ 'Passed' │
│ 26      │ 'Headers'       │ 'Content security policy in the browser'               │ 1      │ 'Passed' │
│ 27      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'            │ 1      │ 'Passed' │
│ 28      │ 'Search'        │ 'Date and separator wrapping'                          │ 1      │ 'Passed' │
│ 29      │ 'Appearance'    │ 'Tailwind palette and brightness'                      │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                 │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                           │ 12     │ 'Passed' │
│ 33      │ 'Content'       │ 'Home branding in both layouts'                        │ 11     │ 'Passed' │
│ 34      │ 'Effects'       │ 'Parade and reduced motion'                            │ 3      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Walkers stay in view while the window changes size'   │ 8      │ 'Passed' │
│ 36      │ 'Effects'       │ 'Castagna follows the motion preference'               │ 1      │ 'Passed' │
│ 37      │ 'Content'       │ 'Corsicamon layout and questions accordion'            │ 5      │ 'Passed' │
│ 38      │ 'Navigation'    │ 'Appearance changes preserve reading position'         │ 1      │ 'Passed' │
│ 39      │ 'Search'        │ 'Closing search preserves reading position'            │ 1      │ 'Passed' │
│ 40      │ 'Listings'      │ 'Desktop-only pagination code'                         │ 2      │ 'Passed' │
│ 41      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'  │ 2      │ 'Passed' │
│ 42      │ 'Accessibility' │ 'Dialogs fit landscape phones'                         │ 2      │ 'Passed' │
│ 43      │ 'Navigation'    │ 'Back restores mobile batches and scroll'              │ 9      │ 'Passed' │
│ 44      │ 'Listings'      │ 'Listing filter trigger size'                          │ 1      │ 'Passed' │
│ 45      │ 'Listings'      │ 'Pagination menu size and keyboard access'             │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Locale navigation preserves appearance'               │ 1      │ 'Passed' │
│ 47      │ 'Appearance'    │ 'Appearance prefetch and first paint'                  │ 2      │ 'Passed' │
│ 48      │ 'Content'       │ 'Animated series disclosure and related posts'         │ 24     │ 'Passed' │
│ 49      │ 'Content'       │ 'Title link hit area'                                  │ 4      │ 'Passed' │
│ 50      │ 'Navigation'    │ 'Table-of-contents transitions'                        │ 6      │ 'Passed' │
│ 51      │ 'Navigation'    │ 'Table-of-contents handle beside the text'             │ 3      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Docked table-of-contents position'                    │ 6      │ 'Passed' │
│ 53      │ 'Navigation'    │ 'Detached navbar resizing'                             │ 3      │ 'Passed' │
│ 54      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                    │ 16     │ 'Passed' │
│ 55      │ 'Navigation'    │ 'Detached navbar overflow'                             │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Footer keyboard focus ring'                           │ 1      │ 'Passed' │
│ 57      │ 'Footer'        │ 'Inline return button visibility'                      │ 2      │ 'Passed' │
│ 58      │ 'Footer'        │ 'Return button animation and focus'                    │ 22     │ 'Passed' │
│ 59      │ 'Footer'        │ 'Return button with partial Reveal'                    │ 2      │ 'Passed' │
│ 60      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                │ 8      │ 'Passed' │
│ 61      │ 'Rendering'     │ 'No error in the console'                              │ 1      │ 'Passed' │
│ 62      │ 'Accessibility' │ 'No sideways scroll at any width'                      │ 44     │ 'Passed' │
│ 63      │ 'Accessibility' │ 'Text twice as large on a phone'                       │ 22     │ 'Passed' │
│ 64      │ 'Rendering'     │ 'Article as wide before its table of contents arrives' │ 4      │ 'Passed' │
│ 65      │ 'Accessibility' │ 'Focus ring in forced colors'                          │ 4      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'System brightness followed live'                      │ 1      │ 'Passed' │
│ 67      │ 'Appearance'    │ 'Printed pages'                                        │ 16     │ 'Passed' │
│ 68      │ 'Search'        │ 'Results on a slow network'                            │ 2      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                   │ 2      │ 'Passed' │
│ 70      │ 'Search'        │ 'Desktop search shortcut'                              │ 2      │ 'Passed' │
│ 71      │ 'Search'        │ 'Search accessible label and input'                    │ 9      │ 'Passed' │
│ 72      │ 'Accessibility' │ 'Full pages pass axe'                                  │ 70     │ 'Passed' │
│ 73      │ 'Accessibility' │ 'Code contrast across themes'                          │ 12     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Desktop Reveal and responsive controls'               │ 25     │ 'Passed' │
│ 75      │ 'Listings'      │ 'Documentation batches and pagination'                 │ 21     │ 'Passed' │
│ 76      │ 'Listings'      │ 'Archive batches, years and pagination'                │ 15     │ 'Passed' │
│ 77      │ 'Listings'      │ 'Archive controls on arrival'                          │ 12     │ 'Passed' │
│ 78      │ 'Layout'        │ 'Archive controls on a phone'                          │ 3      │ 'Passed' │
│ 79      │ 'Layout'        │ 'Short listings at the top in full width'              │ 1      │ 'Passed' │
│ 80      │ 'Accessibility' │ 'Navbar keyboard navigation'                           │ 13     │ 'Passed' │
│ 81      │ 'Navigation'    │ 'Localized 404 status and links'                       │ 14     │ 'Passed' │
└─────────┴─────────────────┴────────────────────────────────────────────────────────┴────────┴──────────┘
605 assertions across 82 criteria.

```

</details>
# Example app — Linux, Cache Components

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
| en | 970 | 725 |
| fr | 1007 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 1977 |
| Routes in the prerender manifest | 3863 |
| Fully static routes | 3863 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip |
| --- | ---: | ---: | ---: |
| Prerendered HTML | 2032 | 175191.1 KiB | 33638.1 KiB |
| Client JavaScript | 46 | 1069.7 KiB | 353.0 KiB |
| CSS | 1 | 131.1 KiB | 20.8 KiB |
| Search indexes | 1608 | 4102.2 KiB | 3355.5 KiB |

## Static acceptance

- 59 criteria, 91224 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 7727 | Passed |
| Rendering | Mounted URLs are prerendered | 1977 | Passed |
| Metadata | Canonical URLs | 1977 | Passed |
| Accessibility | Skip link and main landmark | 3954 | Passed |
| Metadata | Language alternates and x-default | 5894 | Passed |
| Metadata | Open Graph and publication dates | 3954 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 1 | Passed |
| Metadata | Mounted URLs in sitemap | 45 | Passed |
| Navigation | Navbar and locale links | 9888 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3038 | Passed |
| Accessibility | Semantic heading order | 1977 | Passed |
| Content | Author pages and pagination | 3319 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7492 | Passed |
| Images | Prerendered content images | 1528 | Passed |
| MDX | Code highlighting and copy controls | 4756 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 1980 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4015 | Passed |
| Discovery | Localized llms.txt and Markdown links | 86 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 6 | Passed |
| Effects | Desktop effects outside prerendered HTML | 1985 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 8 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 5931 | Passed |
| Images | Optimized images and responsive preloads | 1484 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1528 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 82 criteria, 605 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 8 | Passed |
| Navigation | Archive scroll during client navigation | 2 | Passed |
| Navigation | Repeated history traversal | 6 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 5 | Passed |
| Listings | Category batch navigation | 4 | Passed |
| Listings | Prefetched navigation from a category | 2 | Passed |
| Navigation | Responsive navbar fits one line | 3 | Passed |
| Accessibility | Keyboard stops in code and tables | 4 | Passed |
| Listings | Facet controls | 1 | Passed |
| Listings | Compact pagination links | 1 | Passed |
| Accessibility | Right-to-left layout | 4 | Passed |
| Images | Zoom image preloads on hover | 2 | Passed |
| Images | Zoom left open, Back and Forward | 3 | Passed |
| Appearance | Picker transitions and keyboard dismissal | 20 | Passed |
| Accessibility | Appearance picker passes axe | 1 | Passed |
| Headers | Content security policy in the browser | 1 | Passed |
| Accessibility | Mobile viewport and minimum touch targets | 1 | Passed |
| Search | Date and separator wrapping | 1 | Passed |
| Appearance | Tailwind palette and brightness | 1 | Passed |
| Effects | CTA outline animation | 8 | Passed |
| Effects | Lazy confetti and dark-mode sunburst | 10 | Passed |
| Effects | Confetti fits both layouts | 12 | Passed |
| Content | Home branding in both layouts | 11 | Passed |
| Effects | Parade and reduced motion | 3 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions accordion | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 2 | Passed |
| Listings | Responsive controls follow the effective batch mode | 2 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 24 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 6 | Passed |
| Navigation | Table-of-contents handle beside the text | 3 | Passed |
| Navigation | Docked table-of-contents position | 6 | Passed |
| Navigation | Detached navbar resizing | 3 | Passed |
| Navigation | Table-of-contents drawer stacking | 16 | Passed |
| Navigation | Detached navbar overflow | 3 | Passed |
| Accessibility | Footer keyboard focus ring | 1 | Passed |
| Footer | Inline return button visibility | 2 | Passed |
| Footer | Return button animation and focus | 22 | Passed |
| Footer | Return button with partial Reveal | 2 | Passed |
| Discovery | Markdown, llms.txt and agent manifest | 8 | Passed |
| Rendering | No error in the console | 1 | Passed |
| Accessibility | No sideways scroll at any width | 44 | Passed |
| Accessibility | Text twice as large on a phone | 22 | Passed |
| Rendering | Article as wide before its table of contents arrives | 4 | Passed |
| Accessibility | Focus ring in forced colors | 4 | Passed |
| Appearance | System brightness followed live | 1 | Passed |
| Appearance | Printed pages | 16 | Passed |
| Search | Results on a slow network | 2 | Passed |
| Navigation | Long list, link and Back in WebKit | 2 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Full pages pass axe | 70 | Passed |
| Accessibility | Code contrast across themes | 12 | Passed |
| Footer | Desktop Reveal and responsive controls | 25 | Passed |
| Listings | Documentation batches and pagination | 21 | Passed |
| Listings | Archive batches, years and pagination | 15 | Passed |
| Listings | Archive controls on arrival | 12 | Passed |
| Layout | Archive controls on a phone | 3 | Passed |
| Layout | Short listings at the top in full width | 1 | Passed |
| Accessibility | Navbar keyboard navigation | 13 | Passed |
| Navigation | Localized 404 status and links | 14 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects
   • Running build in 18 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing c8986f2fcf90861a
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/toc/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    11.68 kB │ gzip: 3.91 kB
ℹ dist/index.d.ts  11.27 kB │ gzip: 3.51 kB
ℹ 2 files, total: 22.94 kB
✔ Build complete in 167ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 31c3ba39295bc31f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/dismiss/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/react/index.js    4.18 kB │ gzip: 1.82 kB
ℹ dist/index.js          3.07 kB │ gzip: 1.36 kB
ℹ dist/index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist/react/index.d.ts  2.76 kB │ gzip: 1.18 kB
ℹ 4 files, total: 13.74 kB
✔ Build complete in 195ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 7c1754e9343b2eff
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/use-intl/tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/format.js            7.04 kB │ gzip: 2.54 kB
ℹ dist/precompile.js        5.54 kB │ gzip: 1.97 kB
ℹ dist/index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist/react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist/precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist/index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist/format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist/react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist/types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 26.99 kB
✔ Build complete in 249ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing c13e4f6118484c6d
$ tsdown && node ../../tooling/css-bundle.ts src/base.css:dist/base.css src/maquis.css:dist/maquis.css src/scandola.css:dist/scandola.css src/palette-maquis.css:dist/palette-maquis.css src/palette-calanque.css:dist/palette-calanque.css src/palette-scandola.css:dist/palette-scandola.css copy:src/tailwind.css:dist/tailwind.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/themes/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    4.34 kB │ gzip: 1.54 kB
ℹ dist/index.d.ts  3.80 kB │ gzip: 1.42 kB
ℹ 2 files, total: 8.14 kB
✔ Build complete in 178ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 263759c7028cc083
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/core/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    210.70 kB │ gzip: 57.28 kB
ℹ dist/index.d.ts  119.52 kB │ gzip: 31.19 kB
ℹ 2 files, total: 330.23 kB
✔ Build complete in 466ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 56a5628f72016d3d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/messages/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    21.27 kB │ gzip: 6.58 kB
ℹ dist/index.d.ts   9.14 kB │ gzip: 2.58 kB
ℹ 2 files, total: 30.42 kB
✔ Build complete in 195ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 60f6f3d8c54e8c4f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/fs-node/tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js         9.92 kB │ gzip: 3.44 kB
ℹ dist/next-build.js    5.10 kB │ gzip: 2.09 kB
ℹ dist/index.d.ts       2.63 kB │ gzip: 1.08 kB
ℹ dist/next-build.d.ts  1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 18.93 kB
✔ Build complete in 201ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 4d5b99646fbd0698
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/facets/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                                       13.88 kB │ gzip: 4.82 kB
ℹ dist/react/index.js                                  2.95 kB │ gzip: 0.74 kB
ℹ dist/react/components/facet-options-parts.js        12.24 kB │ gzip: 3.62 kB
ℹ dist/react/use-paged-collection.js                  11.64 kB │ gzip: 3.81 kB
ℹ dist/react/components/pagination-links.js           11.46 kB │ gzip: 3.64 kB
ℹ dist/react/use-responsive-batches.js                 8.96 kB │ gzip: 3.07 kB
ℹ dist/react/use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist/react/components/batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist/react/components/sort-select.js                 6.23 kB │ gzip: 2.14 kB
ℹ dist/react/components/listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist/react/components/facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist/react/components/responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist/index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist/codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist/react/use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist/pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist/reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist/paged.js                                        4.37 kB │ gzip: 1.64 kB
ℹ dist/batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist/dismiss/dist/react/index.js                     4.16 kB │ gzip: 1.82 kB
ℹ dist/react/components/lazy-batch-pagination.js       3.95 kB │ gzip: 1.58 kB
ℹ dist/react/components/page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist/react/use-faceted-collection.js                 3.80 kB │ gzip: 1.51 kB
ℹ dist/react/components/pagination-ellipsis.js         3.70 kB │ gzip: 1.55 kB
ℹ dist/react/use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist/react/menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist/react/pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist/react/media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist/react/use-idle-preload.js                       1.90 kB │ gzip: 0.83 kB
ℹ dist/react/components/facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist/react/components/pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist/react/components/context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist/react/components/batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist/dismiss/dist/index.js                           1.29 kB │ gzip: 0.62 kB
ℹ dist/react/lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist/react/components/batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist/react/idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist/react/components/facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist/page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist/react/batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist/react/components/pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist/react/index.d.ts                                5.74 kB │ gzip: 1.36 kB
ℹ dist/index.d.ts                                      2.90 kB │ gzip: 1.16 kB
ℹ dist/types.d.ts                                      9.44 kB │ gzip: 3.24 kB
ℹ dist/react/use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist/react/use-responsive-batches.d.ts               5.66 kB │ gzip: 2.25 kB
ℹ dist/react/components/responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist/react/components/pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist/react/components/batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist/react/components/facet-options-parts.d.ts       4.90 kB │ gzip: 1.72 kB
ℹ dist/index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist/react/components/pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist/pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist/paged.d.ts                                      4.12 kB │ gzip: 1.41 kB
ℹ dist/react/pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist/batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist/reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist/react/components/sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist/react/use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist/react/components/page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist/react/components/lazy-batch-pagination.d.ts     2.44 kB │ gzip: 1.09 kB
ℹ dist/react/components/facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist/react/use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist/react/components/listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist/react/use-idle-preload.d.ts                     1.64 kB │ gzip: 0.69 kB
ℹ dist/react/components/batch-pagination-layout.d.ts   1.57 kB │ gzip: 0.69 kB
ℹ dist/react/components/facets-reset.d.ts              1.55 kB │ gzip: 0.74 kB
ℹ dist/react/menu-navigation.d.ts                      1.45 kB │ gzip: 0.69 kB
ℹ dist/react/components/facet-options-context.d.ts     1.37 kB │ gzip: 0.66 kB
ℹ dist/react/use-index-chunks.d.ts                     1.34 kB │ gzip: 0.60 kB
ℹ dist/react/lazy-resilient.d.ts                       1.25 kB │ gzip: 0.59 kB
ℹ dist/react/media.d.ts                                1.23 kB │ gzip: 0.56 kB
ℹ dist/react/components/batch-pagination.d.ts          1.10 kB │ gzip: 0.54 kB
ℹ dist/react/batch-scroll-context.d.ts                 0.91 kB │ gzip: 0.45 kB
ℹ dist/react/components/pagination-ellipsis.d.ts       0.85 kB │ gzip: 0.44 kB
ℹ dist/codec.d.ts                                      0.53 kB │ gzip: 0.34 kB
ℹ dist/page-number.d.ts                                0.43 kB │ gzip: 0.27 kB
ℹ 77 files, total: 288.83 kB
✔ Build complete in 589ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6f22216510f159c4
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/search/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                       15.34 kB │ gzip:  5.35 kB
ℹ dist/react/scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist/react/index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist/react/search-box.js            36.00 kB │ gzip: 10.46 kB
ℹ dist/react/search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist/dismiss/dist/react/index.js     4.16 kB │ gzip:  1.82 kB
ℹ dist/react/use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist/react/search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist/react/media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist/dismiss/dist/index.js           1.29 kB │ gzip:  0.62 kB
ℹ dist/react/searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist/safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist/react/grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist/index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist/react/scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist/react/index.d.ts                1.58 kB │ gzip:  0.45 kB
ℹ dist/react/search-box.d.ts          12.35 kB │ gzip:  4.08 kB
ℹ dist/react/search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist/react/search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist/react/use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist/react/searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 108.18 kB
✔ Build complete in 323ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 51f9ea3e5f43c4e1
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/scaffold/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    122.61 kB │ gzip: 34.76 kB
ℹ dist/index.d.ts   27.06 kB │ gzip:  7.20 kB
ℹ 2 files, total: 149.67 kB
✔ Build complete in 223ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing fca62da1f79ad1d0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/codegen/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    119.75 kB │ gzip: 29.68 kB
ℹ dist/index.d.ts    5.92 kB │ gzip:  2.43 kB
ℹ 2 files, total: 125.67 kB
✔ Build complete in 249ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 7ceba5ad7d9cdb7c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/pagefind/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    16.52 kB │ gzip: 6.18 kB
ℹ dist/index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 19.45 kB
✔ Build complete in 115ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 33597f2fb112595c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/site/tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/blog.js              22.41 kB │ gzip:  6.83 kB
ℹ dist/index.js              1.13 kB │ gzip:  0.53 kB
ℹ dist/src-ebfa37b2.js      85.70 kB │ gzip: 25.67 kB
ℹ dist/blog.d.ts            23.26 kB │ gzip:  5.92 kB
ℹ dist/index.d.ts            3.95 kB │ gzip:  1.24 kB
ℹ dist/index-2f9a5b80.d.ts  59.01 kB │ gzip: 15.51 kB
ℹ 6 files, total: 195.46 kB
✔ Build complete in 295ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 13959a863cd8b442
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/content-collections/tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                  34.05 kB │ gzip: 10.87 kB
ℹ dist/llms.js                    6.84 kB │ gzip:  2.67 kB
ℹ dist/shiki.js                   5.84 kB │ gzip:  2.24 kB
ℹ dist/images.js                  4.71 kB │ gzip:  2.00 kB
ℹ dist/mdx-worker.js              1.11 kB │ gzip:  0.57 kB
ℹ dist/config.js                  0.30 kB │ gzip:  0.22 kB
ℹ dist/config-1fd3f76e.js        46.51 kB │ gzip: 14.61 kB
ℹ dist/mdx-literals-9cf551b7.js   5.65 kB │ gzip:  2.18 kB
ℹ dist/image-files-268517f0.js    2.59 kB │ gzip:  1.24 kB
ℹ dist/session-96998a21.js        2.08 kB │ gzip:  0.97 kB
ℹ dist/shiki.d.ts                 4.54 kB │ gzip:  1.82 kB
ℹ dist/index.d.ts                 1.59 kB │ gzip:  0.72 kB
ℹ dist/llms.d.ts                  1.45 kB │ gzip:  0.68 kB
ℹ dist/config.d.ts                1.28 kB │ gzip:  0.47 kB
ℹ dist/images.d.ts                1.19 kB │ gzip:  0.67 kB
ℹ dist/mdx-worker.d.ts            0.01 kB │ gzip:  0.03 kB
ℹ dist/config-5ba9e209.d.ts      21.18 kB │ gzip:  6.33 kB
ℹ dist/headings-99ef189e.d.ts     1.42 kB │ gzip:  0.71 kB
ℹ 18 files, total: 142.34 kB
✔ Build complete in 330ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing a7cbffc54c18fa32
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/visual-effects/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist/confetti-engine.js          8.32 kB │ gzip: 2.77 kB
ℹ dist/sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist/reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist/hearts.js                   3.55 kB │ gzip: 1.58 kB
ℹ dist/cursor-glow.js              3.17 kB │ gzip: 1.24 kB
ℹ dist/site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist/whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist/confetti.js                 2.80 kB │ gzip: 1.18 kB
ℹ dist/effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist/backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist/collector.js                1.82 kB │ gzip: 0.88 kB
ℹ dist/media.js                    0.10 kB │ gzip: 0.11 kB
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
ℹ 24 files, total: 63.51 kB
✔ Build complete in 258ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing 80658a899dc8a206
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/cli/tsdown.config.ts 
ℹ entry: src/index.ts, src/next.ts, src/bin.ts, src/pipeline/usage-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ Granting execute permission to dist/bin.js
ℹ dist/next.js                    7.63 kB │ gzip:  2.99 kB
ℹ dist/usage-worker.js            0.45 kB │ gzip:  0.30 kB
ℹ dist/bin.js                     0.25 kB │ gzip:  0.21 kB
ℹ dist/index.js                   0.06 kB │ gzip:  0.07 kB
ℹ dist/main-8beeb7e2.js         133.87 kB │ gzip: 39.83 kB
ℹ dist/usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist/index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist/next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist/bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist/usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist/next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 177.20 kB
✔ Build complete in 177ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 9c7f0147e3f95d71
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/ui/tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/scripts.js                    8.43 kB │ gzip: 2.90 kB
ℹ dist/index.js                      2.69 kB │ gzip: 0.82 kB
ℹ dist/navbar.js                    20.63 kB │ gzip: 6.11 kB
ℹ dist/appearance-picker.js         20.17 kB │ gzip: 6.35 kB
ℹ dist/table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist/image-zoom.js                 9.32 kB │ gzip: 3.41 kB
ℹ dist/entry-card-tags.js            7.50 kB │ gzip: 2.71 kB
ℹ dist/entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist/entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist/mdx.js                        5.29 kB │ gzip: 1.78 kB
ℹ dist/code-tabs.js                  5.28 kB │ gzip: 2.18 kB
ℹ dist/post.js                       4.96 kB │ gzip: 1.48 kB
ℹ dist/accordion.js                  4.53 kB │ gzip: 1.64 kB
ℹ dist/lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist/brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist/callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist/share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist/locale-switcher.js            3.55 kB │ gzip: 1.37 kB
ℹ dist/back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist/code-block.js                 3.38 kB │ gzip: 1.53 kB
ℹ dist/stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist/image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist/scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist/series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist/pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist/dismiss/dist/react/index.js   1.99 kB │ gzip: 0.99 kB
ℹ dist/appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist/layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist/archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist/labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist/breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist/link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist/lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist/print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist/browser.js                    1.17 kB │ gzip: 0.53 kB
ℹ dist/provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist/use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist/structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist/skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist/code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist/index.d.ts                    6.73 kB │ gzip: 1.93 kB
ℹ dist/scripts.d.ts                  6.68 kB │ gzip: 2.07 kB
ℹ dist/navbar.d.ts                   6.02 kB │ gzip: 2.50 kB
ℹ dist/mdx.d.ts                      5.03 kB │ gzip: 1.74 kB
ℹ dist/table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist/appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist/post.d.ts                     3.93 kB │ gzip: 1.20 kB
ℹ dist/entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist/accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist/series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist/pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist/callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist/breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist/locale-switcher.d.ts          2.25 kB │ gzip: 0.93 kB
ℹ dist/code-block.d.ts               2.16 kB │ gzip: 1.07 kB
ℹ dist/layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist/image-zoom.d.ts               1.94 kB │ gzip: 0.92 kB
ℹ dist/scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist/lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist/skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist/code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist/back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist/link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist/provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist/share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist/archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist/browser.d.ts                  1.16 kB │ gzip: 0.59 kB
ℹ dist/lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist/appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist/entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist/structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist/print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist/use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist/entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist/code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist/brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 78 files, total: 270.14 kB
✔ Build complete in 271ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing da7046da1f48276e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/next16/tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/routes.js                    14.43 kB │ gzip: 4.05 kB
ℹ dist/kit/routes.js                13.12 kB │ gzip: 3.69 kB
ℹ dist/pages.js                      8.20 kB │ gzip: 2.59 kB
ℹ dist/config.js                     7.57 kB │ gzip: 2.99 kB
ℹ dist/facets.js                     7.35 kB │ gzip: 2.59 kB
ℹ dist/listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist/index.js                      6.50 kB │ gzip: 2.44 kB
ℹ dist/kit/messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist/images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist/kit/lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist/themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist/kit/blog.js                   1.14 kB │ gzip: 0.35 kB
ℹ dist/kit/index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist/kit/sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist/kit/lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist/kit/header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist/build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist/kit/mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist/kit/create-blog.js           17.47 kB │ gzip: 4.86 kB
ℹ dist/kit/create-site.js           12.22 kB │ gzip: 3.98 kB
ℹ dist/kit/blog-listing-views.js    11.57 kB │ gzip: 3.50 kB
ℹ dist/kit/archive-list.js           9.05 kB │ gzip: 3.16 kB
ℹ dist/kit/blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist/kit/next-interop.js           7.71 kB │ gzip: 2.65 kB
ℹ dist/kit/create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist/kit/blog-pages.js             6.91 kB │ gzip: 2.22 kB
ℹ dist/kit/header-bar.js             4.71 kB │ gzip: 1.76 kB
ℹ dist/kit/blog-views.js             4.49 kB │ gzip: 1.53 kB
ℹ dist/kit/entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist/kit/blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist/kit/mdx-components.js         3.75 kB │ gzip: 1.52 kB
ℹ dist/kit/section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist/kit/section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist/kit/error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist/kit/section-list.js           3.08 kB │ gzip: 1.09 kB
ℹ dist/kit/blog-post.js              3.01 kB │ gzip: 1.10 kB
ℹ dist/kit/site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist/kit/locale-document.js        2.78 kB │ gzip: 1.08 kB
ℹ dist/kit/site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist/kit/ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist/kit/site-header.js            2.08 kB │ gzip: 0.86 kB
ℹ dist/kit/pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist/kit/archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist/kit/global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist/kit/loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist/kit/post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist/kit/routes.d.ts              25.00 kB │ gzip: 5.24 kB
ℹ dist/routes.d.ts                  17.51 kB │ gzip: 4.20 kB
ℹ dist/pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist/kit/messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist/listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist/index.d.ts                    5.04 kB │ gzip: 1.93 kB
ℹ dist/config.d.ts                   4.64 kB │ gzip: 1.73 kB
ℹ dist/images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist/facets.d.ts                   3.64 kB │ gzip: 1.37 kB
ℹ dist/kit/blog.d.ts                 3.13 kB │ gzip: 0.79 kB
ℹ dist/themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist/kit/index.d.ts                2.33 kB │ gzip: 0.68 kB
ℹ dist/kit/sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist/kit/lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist/kit/lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist/kit/header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist/build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist/kit/mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist/kit/create-site.d.ts         12.78 kB │ gzip: 4.09 kB
ℹ dist/kit/blog-pages.d.ts           8.53 kB │ gzip: 2.24 kB
ℹ dist/kit/blog-listing-views.d.ts   5.63 kB │ gzip: 1.87 kB
ℹ dist/kit/create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist/kit/entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist/kit/blog-views.d.ts           5.07 kB │ gzip: 1.37 kB
ℹ dist/kit/blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist/kit/site-header.d.ts          4.34 kB │ gzip: 1.59 kB
ℹ dist/kit/create-blog.d.ts          4.28 kB │ gzip: 1.44 kB
ℹ dist/kit/blog-post.d.ts            4.26 kB │ gzip: 1.35 kB
ℹ dist/kit/header-bar.d.ts           4.22 kB │ gzip: 1.52 kB
ℹ dist/kit/archive-list.d.ts         3.44 kB │ gzip: 1.20 kB
ℹ dist/kit/mdx-components.d.ts       3.35 kB │ gzip: 1.30 kB
ℹ dist/kit/site-shell.d.ts           3.32 kB │ gzip: 1.29 kB
ℹ dist/kit/error-page.d.ts           3.30 kB │ gzip: 1.40 kB
ℹ dist/kit/section-pages.d.ts        3.02 kB │ gzip: 1.06 kB
ℹ dist/kit/archive-pages.d.ts        2.96 kB │ gzip: 1.05 kB
ℹ dist/kit/blog-loaders.d.ts         2.78 kB │ gzip: 0.83 kB
ℹ dist/kit/section-list.d.ts         2.74 kB │ gzip: 0.93 kB
ℹ dist/kit/locale-document.d.ts      2.40 kB │ gzip: 1.01 kB
ℹ dist/kit/global-error.d.ts         2.19 kB │ gzip: 0.95 kB
ℹ dist/kit/required-messages.d.ts    2.08 kB │ gzip: 0.94 kB
ℹ dist/kit/site-footer.d.ts          2.05 kB │ gzip: 0.81 kB
ℹ dist/kit/section-loaders.d.ts      1.16 kB │ gzip: 0.49 kB
ℹ dist/kit/post-card.d.ts            1.14 kB │ gzip: 0.57 kB
ℹ dist/kit/ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 90 files, total: 412.00 kB
✔ Build complete in 187ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    3.267s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1530 entries · 2 excluded (production) · 8886 ms

0 errors, 0 warnings, 30 info in 7 files
  ℹ 4 files: marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
      · content/landing-pages/launch/en/v1.mdx
      · content/landing-pages/launch/v1.mdx
      · content/pages/archive.mdx
      · content/pages/en/archive.mdx
  authors (taxonomy)
    ℹ taxonomy pages under /authors have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  blog (collection)
    ℹ "blog" has indexed: false: search engines are asked not to index 1479 of its entries, left out of the sitemap and llms.txt  [collection-noindex]
      → to have an entry indexed, write noindex: false in its frontmatter (the field the collection declares in metadata.noindex)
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
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1560 written · 0 unchanged · 0 removed · 5613 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 14.9s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 14.4s
  Running TypeScript ...
  Finished TypeScript in 5.5s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3879) ...
  Generating static pages using 3 workers (969/3879) 
  Generating static pages using 3 workers (1939/3879) 
  Generating static pages using 3 workers (2909/3879) 
✓ Generating static pages using 3 workers (3879/3879) in 34.2s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ◐ /[locale]/[[...url]]
│ ├ ◐ /en/[[...url]]
│ ├ ○ /en
│ └ ◐ [+91 more paths]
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
│ ├ ◐ /[locale]/authors/[...url]
│ ├ ◐ /fr/authors/[...url]
│ ├ ○ /fr/authors/igor
│ └ ◐ [+154 more paths]
├   /[locale]/blog/[[...url]]
│ ├ ◐ /[locale]/blog/[[...url]]
│ ├ ◐ /en/blog/[[...url]]
│ ├ ○ /en/blog/academy/linting/lesson-of-sorted-imports
│ └ ◐ [+1771 more paths]
├   /[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ ├ ◐ /[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ ├ ○ /fr/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ └ ○ /en/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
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
│ ├ ● /en/llms/docs/blog
│ ├ ● /fr/llms/docs/blog
│ ├ ● /en/llms/docs/cli
│ └ ● [+37 more paths]
├   /[locale]/lp/[...url]
│ ├ ◐ /[locale]/lp/[...url]
│ ├ ◐ /en/lp/[...url]
│ ├ ○ /en/lp/launch-v1
│ └ ◐ [+2 more paths]
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /fr/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /en/oembed/blog/academy/linting/rule-written-then-checked
│ └ ● [+1476 more paths]
├   /[locale]/section-batches/[...slug]
│ ├ ● /fr/section-batches/docs/0
│ ├ ● /fr/section-batches/docs/1
│ ├ ● /fr/section-batches/docs/2
│ └ ● [+21 more paths]
├   /[locale]/series/[...url]
│ ├ ◐ /[locale]/series/[...url]
│ ├ ◐ /en/series/[...url]
│ ├ ○ /en/series/type-discipline
│ └ ◐ [+4 more paths]
├ ○ /icon.svg
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)             prerendered as static content
●  (SSG)                prerendered as static HTML (uses generateStaticParams)
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content

figatellultimate search
✓ en: 747 pages, 243046 words · fr: 776 pages, 295469 words · 4 not searchable
Done: public/pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 7727   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 1977   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 1977   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 3954   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 5894   │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 3954   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 14      │ 'Metadata'      │ 'Site icon'                                             │ 1      │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 45     │ 'Passed' │
│ 16      │ 'Navigation'    │ 'Navbar and locale links'                               │ 9888   │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 20      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 22      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 23      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3038   │ 'Passed' │
│ 24      │ 'Accessibility' │ 'Semantic heading order'                                │ 1977   │ 'Passed' │
│ 25      │ 'Content'       │ 'Author pages and pagination'                           │ 3319   │ 'Passed' │
│ 26      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 27      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7492   │ 'Passed' │
│ 28      │ 'Images'        │ 'Prerendered content images'                            │ 1528   │ 'Passed' │
│ 29      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4756   │ 'Passed' │
│ 30      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 31      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 32      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 33      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 34      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 35      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 1980   │ 'Passed' │
│ 36      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 37      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4015   │ 'Passed' │
│ 38      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 86     │ 'Passed' │
│ 39      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 6      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 1985   │ 'Passed' │
│ 42      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 43      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 44      │ 'Content'       │ 'Home and section headings'                             │ 8      │ 'Passed' │
│ 45      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 47      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 5931   │ 'Passed' │
│ 48      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 1484   │ 'Passed' │
│ 49      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 50      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 51      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 52      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 53      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 54      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 55      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 56      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1528   │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 58      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
91224 assertions across 59 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                              │ Checks │ Result   │
├─────────┼─────────────────┼────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                  │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                    │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'               │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'           │ 8      │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'              │ 2      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                           │ 6      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                      │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                            │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Series disclosure state per page'                     │ 4      │ 'Passed' │
│ 9       │ 'Effects'       │ 'Corsicamon stacking'                                  │ 2      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Filters applied before the index loads'               │ 3      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Server and browser card parity'                       │ 1      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Lazy chunks for large listings'                       │ 5      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Page prefetch'                                        │ 1      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Listing batch navigation and Back'                    │ 5      │ 'Passed' │
│ 15      │ 'Listings'      │ 'Category batch navigation'                            │ 4      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Prefetched navigation from a category'                │ 2      │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Responsive navbar fits one line'                      │ 3      │ 'Passed' │
│ 18      │ 'Accessibility' │ 'Keyboard stops in code and tables'                    │ 4      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Facet controls'                                       │ 1      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Compact pagination links'                             │ 1      │ 'Passed' │
│ 21      │ 'Accessibility' │ 'Right-to-left layout'                                 │ 4      │ 'Passed' │
│ 22      │ 'Images'        │ 'Zoom image preloads on hover'                         │ 2      │ 'Passed' │
│ 23      │ 'Images'        │ 'Zoom left open, Back and Forward'                     │ 3      │ 'Passed' │
│ 24      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'            │ 20     │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Appearance picker passes axe'                         │ 1      │ 'Passed' │
│ 26      │ 'Headers'       │ 'Content security policy in the browser'               │ 1      │ 'Passed' │
│ 27      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'            │ 1      │ 'Passed' │
│ 28      │ 'Search'        │ 'Date and separator wrapping'                          │ 1      │ 'Passed' │
│ 29      │ 'Appearance'    │ 'Tailwind palette and brightness'                      │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                 │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                           │ 12     │ 'Passed' │
│ 33      │ 'Content'       │ 'Home branding in both layouts'                        │ 11     │ 'Passed' │
│ 34      │ 'Effects'       │ 'Parade and reduced motion'                            │ 3      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Walkers stay in view while the window changes size'   │ 8      │ 'Passed' │
│ 36      │ 'Effects'       │ 'Castagna follows the motion preference'               │ 1      │ 'Passed' │
│ 37      │ 'Content'       │ 'Corsicamon layout and questions accordion'            │ 5      │ 'Passed' │
│ 38      │ 'Navigation'    │ 'Appearance changes preserve reading position'         │ 1      │ 'Passed' │
│ 39      │ 'Search'        │ 'Closing search preserves reading position'            │ 1      │ 'Passed' │
│ 40      │ 'Listings'      │ 'Desktop-only pagination code'                         │ 2      │ 'Passed' │
│ 41      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'  │ 2      │ 'Passed' │
│ 42      │ 'Accessibility' │ 'Dialogs fit landscape phones'                         │ 2      │ 'Passed' │
│ 43      │ 'Navigation'    │ 'Back restores mobile batches and scroll'              │ 9      │ 'Passed' │
│ 44      │ 'Listings'      │ 'Listing filter trigger size'                          │ 1      │ 'Passed' │
│ 45      │ 'Listings'      │ 'Pagination menu size and keyboard access'             │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Locale navigation preserves appearance'               │ 1      │ 'Passed' │
│ 47      │ 'Appearance'    │ 'Appearance prefetch and first paint'                  │ 2      │ 'Passed' │
│ 48      │ 'Content'       │ 'Animated series disclosure and related posts'         │ 24     │ 'Passed' │
│ 49      │ 'Content'       │ 'Title link hit area'                                  │ 4      │ 'Passed' │
│ 50      │ 'Navigation'    │ 'Table-of-contents transitions'                        │ 6      │ 'Passed' │
│ 51      │ 'Navigation'    │ 'Table-of-contents handle beside the text'             │ 3      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Docked table-of-contents position'                    │ 6      │ 'Passed' │
│ 53      │ 'Navigation'    │ 'Detached navbar resizing'                             │ 3      │ 'Passed' │
│ 54      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                    │ 16     │ 'Passed' │
│ 55      │ 'Navigation'    │ 'Detached navbar overflow'                             │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Footer keyboard focus ring'                           │ 1      │ 'Passed' │
│ 57      │ 'Footer'        │ 'Inline return button visibility'                      │ 2      │ 'Passed' │
│ 58      │ 'Footer'        │ 'Return button animation and focus'                    │ 22     │ 'Passed' │
│ 59      │ 'Footer'        │ 'Return button with partial Reveal'                    │ 2      │ 'Passed' │
│ 60      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                │ 8      │ 'Passed' │
│ 61      │ 'Rendering'     │ 'No error in the console'                              │ 1      │ 'Passed' │
│ 62      │ 'Accessibility' │ 'No sideways scroll at any width'                      │ 44     │ 'Passed' │
│ 63      │ 'Accessibility' │ 'Text twice as large on a phone'                       │ 22     │ 'Passed' │
│ 64      │ 'Rendering'     │ 'Article as wide before its table of contents arrives' │ 4      │ 'Passed' │
│ 65      │ 'Accessibility' │ 'Focus ring in forced colors'                          │ 4      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'System brightness followed live'                      │ 1      │ 'Passed' │
│ 67      │ 'Appearance'    │ 'Printed pages'                                        │ 16     │ 'Passed' │
│ 68      │ 'Search'        │ 'Results on a slow network'                            │ 2      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                   │ 2      │ 'Passed' │
│ 70      │ 'Search'        │ 'Desktop search shortcut'                              │ 2      │ 'Passed' │
│ 71      │ 'Search'        │ 'Search accessible label and input'                    │ 9      │ 'Passed' │
│ 72      │ 'Accessibility' │ 'Full pages pass axe'                                  │ 70     │ 'Passed' │
│ 73      │ 'Accessibility' │ 'Code contrast across themes'                          │ 12     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Desktop Reveal and responsive controls'               │ 25     │ 'Passed' │
│ 75      │ 'Listings'      │ 'Documentation batches and pagination'                 │ 21     │ 'Passed' │
│ 76      │ 'Listings'      │ 'Archive batches, years and pagination'                │ 15     │ 'Passed' │
│ 77      │ 'Listings'      │ 'Archive controls on arrival'                          │ 12     │ 'Passed' │
│ 78      │ 'Layout'        │ 'Archive controls on a phone'                          │ 3      │ 'Passed' │
│ 79      │ 'Layout'        │ 'Short listings at the top in full width'              │ 1      │ 'Passed' │
│ 80      │ 'Accessibility' │ 'Navbar keyboard navigation'                           │ 13     │ 'Passed' │
│ 81      │ 'Navigation'    │ 'Localized 404 status and links'                       │ 14     │ 'Passed' │
└─────────┴─────────────────┴────────────────────────────────────────────────────────┴────────┴──────────┘
605 assertions across 82 criteria.

```

</details>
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
| en | 970 | 725 |
| fr | 1007 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 1977 |
| Routes in the prerender manifest | 3863 |
| Fully static routes | 3863 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip |
| --- | ---: | ---: | ---: |
| Prerendered HTML | 2016 | 170814.9 KiB | 32866.4 KiB |
| Client JavaScript | 46 | 1067.4 KiB | 352.5 KiB |
| CSS | 1 | 131.1 KiB | 20.8 KiB |
| Search indexes | 1608 | 4105.5 KiB | 3355.5 KiB |

## Static acceptance

- 59 criteria, 91224 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 7727 | Passed |
| Rendering | Mounted URLs are prerendered | 1977 | Passed |
| Metadata | Canonical URLs | 1977 | Passed |
| Accessibility | Skip link and main landmark | 3954 | Passed |
| Metadata | Language alternates and x-default | 5894 | Passed |
| Metadata | Open Graph and publication dates | 3954 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 1 | Passed |
| Metadata | Mounted URLs in sitemap | 45 | Passed |
| Navigation | Navbar and locale links | 9888 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3038 | Passed |
| Accessibility | Semantic heading order | 1977 | Passed |
| Content | Author pages and pagination | 3319 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7492 | Passed |
| Images | Prerendered content images | 1528 | Passed |
| MDX | Code highlighting and copy controls | 4756 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 1980 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4015 | Passed |
| Discovery | Localized llms.txt and Markdown links | 86 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 6 | Passed |
| Effects | Desktop effects outside prerendered HTML | 1985 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 8 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 5931 | Passed |
| Images | Optimized images and responsive preloads | 1484 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1528 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 82 criteria, 605 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 8 | Passed |
| Navigation | Archive scroll during client navigation | 2 | Passed |
| Navigation | Repeated history traversal | 6 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 5 | Passed |
| Listings | Category batch navigation | 4 | Passed |
| Listings | Prefetched navigation from a category | 2 | Passed |
| Navigation | Responsive navbar fits one line | 3 | Passed |
| Accessibility | Keyboard stops in code and tables | 4 | Passed |
| Listings | Facet controls | 1 | Passed |
| Listings | Compact pagination links | 1 | Passed |
| Accessibility | Right-to-left layout | 4 | Passed |
| Images | Zoom image preloads on hover | 2 | Passed |
| Images | Zoom left open, Back and Forward | 3 | Passed |
| Appearance | Picker transitions and keyboard dismissal | 20 | Passed |
| Accessibility | Appearance picker passes axe | 1 | Passed |
| Headers | Content security policy in the browser | 1 | Passed |
| Accessibility | Mobile viewport and minimum touch targets | 1 | Passed |
| Search | Date and separator wrapping | 1 | Passed |
| Appearance | Tailwind palette and brightness | 1 | Passed |
| Effects | CTA outline animation | 8 | Passed |
| Effects | Lazy confetti and dark-mode sunburst | 10 | Passed |
| Effects | Confetti fits both layouts | 12 | Passed |
| Content | Home branding in both layouts | 11 | Passed |
| Effects | Parade and reduced motion | 3 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions accordion | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 2 | Passed |
| Listings | Responsive controls follow the effective batch mode | 2 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 24 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 6 | Passed |
| Navigation | Table-of-contents handle beside the text | 3 | Passed |
| Navigation | Docked table-of-contents position | 6 | Passed |
| Navigation | Detached navbar resizing | 3 | Passed |
| Navigation | Table-of-contents drawer stacking | 16 | Passed |
| Navigation | Detached navbar overflow | 3 | Passed |
| Accessibility | Footer keyboard focus ring | 1 | Passed |
| Footer | Inline return button visibility | 2 | Passed |
| Footer | Return button animation and focus | 22 | Passed |
| Footer | Return button with partial Reveal | 2 | Passed |
| Discovery | Markdown, llms.txt and agent manifest | 8 | Passed |
| Rendering | No error in the console | 1 | Passed |
| Accessibility | No sideways scroll at any width | 44 | Passed |
| Accessibility | Text twice as large on a phone | 22 | Passed |
| Rendering | Article as wide before its table of contents arrives | 4 | Passed |
| Accessibility | Focus ring in forced colors | 4 | Passed |
| Appearance | System brightness followed live | 1 | Passed |
| Appearance | Printed pages | 16 | Passed |
| Search | Results on a slow network | 2 | Passed |
| Navigation | Long list, link and Back in WebKit | 2 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Full pages pass axe | 70 | Passed |
| Accessibility | Code contrast across themes | 12 | Passed |
| Footer | Desktop Reveal and responsive controls | 25 | Passed |
| Listings | Documentation batches and pagination | 21 | Passed |
| Listings | Archive batches, years and pagination | 15 | Passed |
| Listings | Archive controls on arrival | 12 | Passed |
| Layout | Archive controls on a phone | 3 | Passed |
| Layout | Short listings at the top in full width | 1 | Passed |
| Accessibility | Navbar keyboard navigation | 13 | Passed |
| Navigation | Localized 404 status and links | 14 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing c8986f2fcf90861a
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\toc\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    11.68 kB │ gzip: 3.91 kB
ℹ dist\index.d.ts  11.27 kB │ gzip: 3.51 kB
ℹ 2 files, total: 22.94 kB
✔ Build complete in 319ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing c13e4f6118484c6d
$ tsdown && node ../../tooling/css-bundle.ts src/base.css:dist/base.css src/maquis.css:dist/maquis.css src/scandola.css:dist/scandola.css src/palette-maquis.css:dist/palette-maquis.css src/palette-calanque.css:dist/palette-calanque.css src/palette-scandola.css:dist/palette-scandola.css copy:src/tailwind.css:dist/tailwind.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\themes\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    4.34 kB │ gzip: 1.54 kB
ℹ dist\index.d.ts  3.80 kB │ gzip: 1.42 kB
ℹ 2 files, total: 8.14 kB
✔ Build complete in 306ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 31c3ba39295bc31f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\dismiss\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\react\index.js    4.18 kB │ gzip: 1.82 kB
ℹ dist\index.js          3.07 kB │ gzip: 1.36 kB
ℹ dist\index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist\react\index.d.ts  2.76 kB │ gzip: 1.18 kB
ℹ 4 files, total: 13.74 kB
✔ Build complete in 270ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 7c1754e9343b2eff
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\use-intl\tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\format.js            7.04 kB │ gzip: 2.54 kB
ℹ dist\precompile.js        5.54 kB │ gzip: 1.97 kB
ℹ dist\index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist\react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist\precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist\index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist\format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist\react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist\types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 26.99 kB
✔ Build complete in 332ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 263759c7028cc083
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\core\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    210.70 kB │ gzip: 57.28 kB
ℹ dist\index.d.ts  119.52 kB │ gzip: 31.19 kB
ℹ 2 files, total: 330.23 kB
✔ Build complete in 530ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 60f6f3d8c54e8c4f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\fs-node\tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js         9.92 kB │ gzip: 3.44 kB
ℹ dist\next-build.js    5.10 kB │ gzip: 2.09 kB
ℹ dist\index.d.ts       2.63 kB │ gzip: 1.08 kB
ℹ dist\next-build.d.ts  1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 18.93 kB
✔ Build complete in 315ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 56a5628f72016d3d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\messages\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    21.27 kB │ gzip: 6.58 kB
ℹ dist\index.d.ts   9.14 kB │ gzip: 2.58 kB
ℹ 2 files, total: 30.42 kB
✔ Build complete in 289ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6f22216510f159c4
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\search\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                       15.34 kB │ gzip:  5.35 kB
ℹ dist\react\scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist\react\index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist\react\search-box.js            36.00 kB │ gzip: 10.46 kB
ℹ dist\react\search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist\dismiss\dist\react\index.js     4.16 kB │ gzip:  1.82 kB
ℹ dist\react\use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist\react\search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist\react\media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist\dismiss\dist\index.js           1.29 kB │ gzip:  0.62 kB
ℹ dist\react\searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist\safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist\react\grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist\index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist\react\scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist\react\index.d.ts                1.58 kB │ gzip:  0.45 kB
ℹ dist\react\search-box.d.ts          12.35 kB │ gzip:  4.08 kB
ℹ dist\react\search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist\react\search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist\react\use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist\react\searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 108.18 kB
✔ Build complete in 356ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 51f9ea3e5f43c4e1
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\scaffold\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    122.61 kB │ gzip: 34.76 kB
ℹ dist\index.d.ts   27.06 kB │ gzip:  7.20 kB
ℹ 2 files, total: 149.67 kB
✔ Build complete in 346ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 4d5b99646fbd0698
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\facets\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                                       13.88 kB │ gzip: 4.82 kB
ℹ dist\react\index.js                                  2.95 kB │ gzip: 0.74 kB
ℹ dist\react\components\facet-options-parts.js        12.24 kB │ gzip: 3.62 kB
ℹ dist\react\use-paged-collection.js                  11.64 kB │ gzip: 3.81 kB
ℹ dist\react\components\pagination-links.js           11.46 kB │ gzip: 3.64 kB
ℹ dist\react\use-responsive-batches.js                 8.96 kB │ gzip: 3.07 kB
ℹ dist\react\use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist\react\components\batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist\react\components\sort-select.js                 6.23 kB │ gzip: 2.14 kB
ℹ dist\react\components\listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist\react\components\facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist\react\components\responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist\index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist\codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist\react\use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist\pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist\reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist\paged.js                                        4.37 kB │ gzip: 1.64 kB
ℹ dist\batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist\dismiss\dist\react\index.js                     4.16 kB │ gzip: 1.82 kB
ℹ dist\react\components\lazy-batch-pagination.js       3.95 kB │ gzip: 1.58 kB
ℹ dist\react\components\page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist\react\use-faceted-collection.js                 3.80 kB │ gzip: 1.51 kB
ℹ dist\react\components\pagination-ellipsis.js         3.70 kB │ gzip: 1.55 kB
ℹ dist\react\use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist\react\menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist\react\pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist\react\media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist\react\use-idle-preload.js                       1.90 kB │ gzip: 0.83 kB
ℹ dist\react\components\facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist\react\components\pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist\react\components\context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist\react\components\batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist\dismiss\dist\index.js                           1.29 kB │ gzip: 0.62 kB
ℹ dist\react\lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist\react\components\batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist\react\idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist\react\components\facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist\page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist\react\batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist\react\components\pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist\react\index.d.ts                                5.74 kB │ gzip: 1.36 kB
ℹ dist\index.d.ts                                      2.90 kB │ gzip: 1.16 kB
ℹ dist\types.d.ts                                      9.44 kB │ gzip: 3.24 kB
ℹ dist\react\use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist\react\use-responsive-batches.d.ts               5.66 kB │ gzip: 2.25 kB
ℹ dist\react\components\responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist\react\components\pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist\react\components\batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist\react\components\facet-options-parts.d.ts       4.90 kB │ gzip: 1.72 kB
ℹ dist\index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist\react\components\pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist\pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist\paged.d.ts                                      4.12 kB │ gzip: 1.41 kB
ℹ dist\react\pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist\batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist\reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist\react\components\sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist\react\use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist\react\components\page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist\react\components\lazy-batch-pagination.d.ts     2.44 kB │ gzip: 1.09 kB
ℹ dist\react\components\facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist\react\use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist\react\components\listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist\react\use-idle-preload.d.ts                     1.64 kB │ gzip: 0.69 kB
ℹ dist\react\components\batch-pagination-layout.d.ts   1.57 kB │ gzip: 0.69 kB
ℹ dist\react\components\facets-reset.d.ts              1.55 kB │ gzip: 0.74 kB
ℹ dist\react\menu-navigation.d.ts                      1.45 kB │ gzip: 0.69 kB
ℹ dist\react\components\facet-options-context.d.ts     1.37 kB │ gzip: 0.66 kB
ℹ dist\react\use-index-chunks.d.ts                     1.34 kB │ gzip: 0.60 kB
ℹ dist\react\lazy-resilient.d.ts                       1.25 kB │ gzip: 0.59 kB
ℹ dist\react\media.d.ts                                1.23 kB │ gzip: 0.56 kB
ℹ dist\react\components\batch-pagination.d.ts          1.10 kB │ gzip: 0.54 kB
ℹ dist\react\batch-scroll-context.d.ts                 0.91 kB │ gzip: 0.45 kB
ℹ dist\react\components\pagination-ellipsis.d.ts       0.85 kB │ gzip: 0.44 kB
ℹ dist\codec.d.ts                                      0.53 kB │ gzip: 0.34 kB
ℹ dist\page-number.d.ts                                0.43 kB │ gzip: 0.27 kB
ℹ 77 files, total: 288.83 kB
✔ Build complete in 710ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 13959a863cd8b442
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\content-collections\tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                  34.05 kB │ gzip: 10.87 kB
ℹ dist\llms.js                    6.84 kB │ gzip:  2.67 kB
ℹ dist\shiki.js                   5.84 kB │ gzip:  2.24 kB
ℹ dist\images.js                  4.71 kB │ gzip:  2.00 kB
ℹ dist\mdx-worker.js              1.11 kB │ gzip:  0.57 kB
ℹ dist\config.js                  0.30 kB │ gzip:  0.22 kB
ℹ dist\config-1fd3f76e.js        46.51 kB │ gzip: 14.61 kB
ℹ dist\mdx-literals-9cf551b7.js   5.65 kB │ gzip:  2.18 kB
ℹ dist\image-files-268517f0.js    2.59 kB │ gzip:  1.24 kB
ℹ dist\session-96998a21.js        2.08 kB │ gzip:  0.97 kB
ℹ dist\shiki.d.ts                 4.54 kB │ gzip:  1.82 kB
ℹ dist\index.d.ts                 1.59 kB │ gzip:  0.72 kB
ℹ dist\llms.d.ts                  1.45 kB │ gzip:  0.68 kB
ℹ dist\config.d.ts                1.28 kB │ gzip:  0.47 kB
ℹ dist\images.d.ts                1.19 kB │ gzip:  0.67 kB
ℹ dist\mdx-worker.d.ts            0.01 kB │ gzip:  0.03 kB
ℹ dist\config-5ba9e209.d.ts      21.18 kB │ gzip:  6.33 kB
ℹ dist\headings-99ef189e.d.ts     1.42 kB │ gzip:  0.71 kB
ℹ 18 files, total: 142.34 kB
✔ Build complete in 321ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing fca62da1f79ad1d0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\codegen\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    119.75 kB │ gzip: 29.68 kB
ℹ dist\index.d.ts    5.92 kB │ gzip:  2.43 kB
ℹ 2 files, total: 125.67 kB
✔ Build complete in 259ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 7ceba5ad7d9cdb7c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\pagefind\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    16.52 kB │ gzip: 6.18 kB
ℹ dist\index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 19.45 kB
✔ Build complete in 270ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 33597f2fb112595c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\site\tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\blog.js              22.41 kB │ gzip:  6.83 kB
ℹ dist\index.js              1.13 kB │ gzip:  0.53 kB
ℹ dist\src-ebfa37b2.js      85.70 kB │ gzip: 25.67 kB
ℹ dist\blog.d.ts            23.26 kB │ gzip:  5.92 kB
ℹ dist\index.d.ts            3.95 kB │ gzip:  1.24 kB
ℹ dist\index-2f9a5b80.d.ts  59.01 kB │ gzip: 15.51 kB
ℹ 6 files, total: 195.46 kB
✔ Build complete in 347ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing a7cbffc54c18fa32
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\visual-effects\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist\confetti-engine.js          8.32 kB │ gzip: 2.77 kB
ℹ dist\sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist\reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist\hearts.js                   3.55 kB │ gzip: 1.58 kB
ℹ dist\cursor-glow.js              3.17 kB │ gzip: 1.24 kB
ℹ dist\site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist\whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist\confetti.js                 2.80 kB │ gzip: 1.18 kB
ℹ dist\effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist\backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist\collector.js                1.82 kB │ gzip: 0.88 kB
ℹ dist\media.js                    0.10 kB │ gzip: 0.11 kB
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
ℹ 24 files, total: 63.51 kB
✔ Build complete in 252ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing 80658a899dc8a206
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\cli\tsdown.config.ts 
ℹ entry: src/index.ts, src/next.ts, src/bin.ts, src/pipeline/usage-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ Granting execute permission to dist\bin.js
ℹ dist\next.js                    7.63 kB │ gzip:  2.99 kB
ℹ dist\usage-worker.js            0.45 kB │ gzip:  0.30 kB
ℹ dist\bin.js                     0.25 kB │ gzip:  0.21 kB
ℹ dist\index.js                   0.06 kB │ gzip:  0.07 kB
ℹ dist\main-8beeb7e2.js         133.87 kB │ gzip: 39.83 kB
ℹ dist\usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist\index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist\next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist\bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist\usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist\next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 177.20 kB
✔ Build complete in 168ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 9c7f0147e3f95d71
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\ui\tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\scripts.js                    8.43 kB │ gzip: 2.90 kB
ℹ dist\index.js                      2.69 kB │ gzip: 0.82 kB
ℹ dist\navbar.js                    20.63 kB │ gzip: 6.11 kB
ℹ dist\appearance-picker.js         20.17 kB │ gzip: 6.35 kB
ℹ dist\table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist\image-zoom.js                 9.32 kB │ gzip: 3.41 kB
ℹ dist\entry-card-tags.js            7.50 kB │ gzip: 2.71 kB
ℹ dist\entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist\entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist\mdx.js                        5.29 kB │ gzip: 1.78 kB
ℹ dist\code-tabs.js                  5.28 kB │ gzip: 2.18 kB
ℹ dist\post.js                       4.96 kB │ gzip: 1.48 kB
ℹ dist\accordion.js                  4.53 kB │ gzip: 1.64 kB
ℹ dist\lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist\brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist\callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist\share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist\locale-switcher.js            3.55 kB │ gzip: 1.37 kB
ℹ dist\back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist\code-block.js                 3.38 kB │ gzip: 1.53 kB
ℹ dist\stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist\image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist\scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist\series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist\pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist\dismiss\dist\react\index.js   1.99 kB │ gzip: 0.99 kB
ℹ dist\appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist\layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist\archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist\labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist\breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist\link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist\lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist\print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist\browser.js                    1.17 kB │ gzip: 0.53 kB
ℹ dist\provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist\use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist\structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist\skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist\code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist\index.d.ts                    6.73 kB │ gzip: 1.93 kB
ℹ dist\scripts.d.ts                  6.68 kB │ gzip: 2.07 kB
ℹ dist\navbar.d.ts                   6.02 kB │ gzip: 2.50 kB
ℹ dist\mdx.d.ts                      5.03 kB │ gzip: 1.74 kB
ℹ dist\table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist\appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist\post.d.ts                     3.93 kB │ gzip: 1.20 kB
ℹ dist\entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist\accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist\series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist\pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist\callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist\breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist\locale-switcher.d.ts          2.25 kB │ gzip: 0.93 kB
ℹ dist\code-block.d.ts               2.16 kB │ gzip: 1.07 kB
ℹ dist\layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist\image-zoom.d.ts               1.94 kB │ gzip: 0.92 kB
ℹ dist\scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist\lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist\skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist\code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist\back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist\link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist\provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist\share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist\archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist\browser.d.ts                  1.16 kB │ gzip: 0.59 kB
ℹ dist\lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist\appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist\entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist\structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist\print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist\use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist\entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist\code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist\brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 78 files, total: 270.14 kB
✔ Build complete in 236ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing da7046da1f48276e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\next16\tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\routes.js                    14.43 kB │ gzip: 4.05 kB
ℹ dist\kit\routes.js                13.12 kB │ gzip: 3.69 kB
ℹ dist\pages.js                      8.20 kB │ gzip: 2.59 kB
ℹ dist\config.js                     7.57 kB │ gzip: 2.99 kB
ℹ dist\facets.js                     7.35 kB │ gzip: 2.59 kB
ℹ dist\listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist\index.js                      6.50 kB │ gzip: 2.44 kB
ℹ dist\kit\messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist\images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist\kit\lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist\themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist\kit\blog.js                   1.14 kB │ gzip: 0.35 kB
ℹ dist\kit\index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist\kit\sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist\kit\lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist\kit\header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist\build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist\kit\mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist\kit\create-blog.js           17.47 kB │ gzip: 4.86 kB
ℹ dist\kit\create-site.js           12.22 kB │ gzip: 3.98 kB
ℹ dist\kit\blog-listing-views.js    11.57 kB │ gzip: 3.50 kB
ℹ dist\kit\archive-list.js           9.05 kB │ gzip: 3.16 kB
ℹ dist\kit\blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist\kit\next-interop.js           7.71 kB │ gzip: 2.65 kB
ℹ dist\kit\create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist\kit\blog-pages.js             6.91 kB │ gzip: 2.22 kB
ℹ dist\kit\header-bar.js             4.71 kB │ gzip: 1.76 kB
ℹ dist\kit\blog-views.js             4.49 kB │ gzip: 1.53 kB
ℹ dist\kit\entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist\kit\blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist\kit\mdx-components.js         3.75 kB │ gzip: 1.52 kB
ℹ dist\kit\section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist\kit\section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist\kit\error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist\kit\section-list.js           3.08 kB │ gzip: 1.09 kB
ℹ dist\kit\blog-post.js              3.01 kB │ gzip: 1.10 kB
ℹ dist\kit\site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist\kit\locale-document.js        2.78 kB │ gzip: 1.08 kB
ℹ dist\kit\site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist\kit\ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist\kit\site-header.js            2.08 kB │ gzip: 0.86 kB
ℹ dist\kit\pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist\kit\archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist\kit\global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist\kit\loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist\kit\post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist\kit\routes.d.ts              25.00 kB │ gzip: 5.24 kB
ℹ dist\routes.d.ts                  17.51 kB │ gzip: 4.20 kB
ℹ dist\pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist\kit\messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist\listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist\index.d.ts                    5.04 kB │ gzip: 1.93 kB
ℹ dist\config.d.ts                   4.64 kB │ gzip: 1.73 kB
ℹ dist\images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist\facets.d.ts                   3.64 kB │ gzip: 1.37 kB
ℹ dist\kit\blog.d.ts                 3.13 kB │ gzip: 0.79 kB
ℹ dist\themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist\kit\index.d.ts                2.33 kB │ gzip: 0.68 kB
ℹ dist\kit\sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist\kit\lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist\kit\lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist\kit\header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist\build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist\kit\mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist\kit\create-site.d.ts         12.78 kB │ gzip: 4.09 kB
ℹ dist\kit\blog-pages.d.ts           8.53 kB │ gzip: 2.24 kB
ℹ dist\kit\blog-listing-views.d.ts   5.63 kB │ gzip: 1.87 kB
ℹ dist\kit\create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist\kit\entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist\kit\blog-views.d.ts           5.07 kB │ gzip: 1.37 kB
ℹ dist\kit\blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist\kit\site-header.d.ts          4.34 kB │ gzip: 1.59 kB
ℹ dist\kit\create-blog.d.ts          4.28 kB │ gzip: 1.44 kB
ℹ dist\kit\blog-post.d.ts            4.26 kB │ gzip: 1.35 kB
ℹ dist\kit\header-bar.d.ts           4.22 kB │ gzip: 1.52 kB
ℹ dist\kit\archive-list.d.ts         3.44 kB │ gzip: 1.20 kB
ℹ dist\kit\mdx-components.d.ts       3.35 kB │ gzip: 1.30 kB
ℹ dist\kit\site-shell.d.ts           3.32 kB │ gzip: 1.29 kB
ℹ dist\kit\error-page.d.ts           3.30 kB │ gzip: 1.40 kB
ℹ dist\kit\section-pages.d.ts        3.02 kB │ gzip: 1.06 kB
ℹ dist\kit\archive-pages.d.ts        2.96 kB │ gzip: 1.05 kB
ℹ dist\kit\blog-loaders.d.ts         2.78 kB │ gzip: 0.83 kB
ℹ dist\kit\section-list.d.ts         2.74 kB │ gzip: 0.93 kB
ℹ dist\kit\locale-document.d.ts      2.40 kB │ gzip: 1.01 kB
ℹ dist\kit\global-error.d.ts         2.19 kB │ gzip: 0.95 kB
ℹ dist\kit\required-messages.d.ts    2.08 kB │ gzip: 0.94 kB
ℹ dist\kit\site-footer.d.ts          2.05 kB │ gzip: 0.81 kB
ℹ dist\kit\section-loaders.d.ts      1.16 kB │ gzip: 0.49 kB
ℹ dist\kit\post-card.d.ts            1.14 kB │ gzip: 0.57 kB
ℹ dist\kit\ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 90 files, total: 412.00 kB
✔ Build complete in 306ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    5.681s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1530 entries · 2 excluded (production) · 15177 ms

0 errors, 0 warnings, 30 info in 7 files
  ℹ 4 files: marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
      · content/landing-pages/launch/en/v1.mdx
      · content/landing-pages/launch/v1.mdx
      · content/pages/archive.mdx
      · content/pages/en/archive.mdx
  authors (taxonomy)
    ℹ taxonomy pages under /authors have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  blog (collection)
    ℹ "blog" has indexed: false: search engines are asked not to index 1479 of its entries, left out of the sitemap and llms.txt  [collection-noindex]
      → to have an entry indexed, write noindex: false in its frontmatter (the field the collection declares in metadata.noindex)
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
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1560 written · 0 unchanged · 0 removed · 9014 ms
Done
✓ Running next.config.ts took 24.8s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 20.3s
  Running TypeScript ...
  Finished TypeScript in 7.3s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3863) ...
  Generating static pages using 3 workers (965/3863) 
  Generating static pages using 3 workers (1931/3863) 
  Generating static pages using 3 workers (2897/3863) 
✓ Generating static pages using 3 workers (3863/3863) in 35.0s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/archive
│ └ ● [+88 more paths]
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
│ ├ ● /en/llms/docs/blog
│ ├ ● /fr/llms/docs/blog
│ ├ ● /en/llms/docs/cli
│ └ ● [+37 more paths]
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
│ └ ● [+21 more paths]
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
✓ en: 747 pages, 243046 words · fr: 776 pages, 295469 words · 4 not searchable
Done: public\pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 7727   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 1977   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 1977   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 3954   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 5894   │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 3954   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 14      │ 'Metadata'      │ 'Site icon'                                             │ 1      │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 45     │ 'Passed' │
│ 16      │ 'Navigation'    │ 'Navbar and locale links'                               │ 9888   │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 20      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 22      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 23      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3038   │ 'Passed' │
│ 24      │ 'Accessibility' │ 'Semantic heading order'                                │ 1977   │ 'Passed' │
│ 25      │ 'Content'       │ 'Author pages and pagination'                           │ 3319   │ 'Passed' │
│ 26      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 27      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7492   │ 'Passed' │
│ 28      │ 'Images'        │ 'Prerendered content images'                            │ 1528   │ 'Passed' │
│ 29      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4756   │ 'Passed' │
│ 30      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 31      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 32      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 33      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 34      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 35      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 1980   │ 'Passed' │
│ 36      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 37      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4015   │ 'Passed' │
│ 38      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 86     │ 'Passed' │
│ 39      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 6      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 1985   │ 'Passed' │
│ 42      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 43      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 44      │ 'Content'       │ 'Home and section headings'                             │ 8      │ 'Passed' │
│ 45      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 47      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 5931   │ 'Passed' │
│ 48      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 1484   │ 'Passed' │
│ 49      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 50      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 51      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 52      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 53      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 54      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 55      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 56      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1528   │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 58      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
91224 assertions across 59 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                              │ Checks │ Result   │
├─────────┼─────────────────┼────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                  │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                    │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'               │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'           │ 8      │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'              │ 2      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                           │ 6      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                      │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                            │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Series disclosure state per page'                     │ 4      │ 'Passed' │
│ 9       │ 'Effects'       │ 'Corsicamon stacking'                                  │ 2      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Filters applied before the index loads'               │ 3      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Server and browser card parity'                       │ 1      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Lazy chunks for large listings'                       │ 5      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Page prefetch'                                        │ 1      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Listing batch navigation and Back'                    │ 5      │ 'Passed' │
│ 15      │ 'Listings'      │ 'Category batch navigation'                            │ 4      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Prefetched navigation from a category'                │ 2      │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Responsive navbar fits one line'                      │ 3      │ 'Passed' │
│ 18      │ 'Accessibility' │ 'Keyboard stops in code and tables'                    │ 4      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Facet controls'                                       │ 1      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Compact pagination links'                             │ 1      │ 'Passed' │
│ 21      │ 'Accessibility' │ 'Right-to-left layout'                                 │ 4      │ 'Passed' │
│ 22      │ 'Images'        │ 'Zoom image preloads on hover'                         │ 2      │ 'Passed' │
│ 23      │ 'Images'        │ 'Zoom left open, Back and Forward'                     │ 3      │ 'Passed' │
│ 24      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'            │ 20     │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Appearance picker passes axe'                         │ 1      │ 'Passed' │
│ 26      │ 'Headers'       │ 'Content security policy in the browser'               │ 1      │ 'Passed' │
│ 27      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'            │ 1      │ 'Passed' │
│ 28      │ 'Search'        │ 'Date and separator wrapping'                          │ 1      │ 'Passed' │
│ 29      │ 'Appearance'    │ 'Tailwind palette and brightness'                      │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                 │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                           │ 12     │ 'Passed' │
│ 33      │ 'Content'       │ 'Home branding in both layouts'                        │ 11     │ 'Passed' │
│ 34      │ 'Effects'       │ 'Parade and reduced motion'                            │ 3      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Walkers stay in view while the window changes size'   │ 8      │ 'Passed' │
│ 36      │ 'Effects'       │ 'Castagna follows the motion preference'               │ 1      │ 'Passed' │
│ 37      │ 'Content'       │ 'Corsicamon layout and questions accordion'            │ 5      │ 'Passed' │
│ 38      │ 'Navigation'    │ 'Appearance changes preserve reading position'         │ 1      │ 'Passed' │
│ 39      │ 'Search'        │ 'Closing search preserves reading position'            │ 1      │ 'Passed' │
│ 40      │ 'Listings'      │ 'Desktop-only pagination code'                         │ 2      │ 'Passed' │
│ 41      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'  │ 2      │ 'Passed' │
│ 42      │ 'Accessibility' │ 'Dialogs fit landscape phones'                         │ 2      │ 'Passed' │
│ 43      │ 'Navigation'    │ 'Back restores mobile batches and scroll'              │ 9      │ 'Passed' │
│ 44      │ 'Listings'      │ 'Listing filter trigger size'                          │ 1      │ 'Passed' │
│ 45      │ 'Listings'      │ 'Pagination menu size and keyboard access'             │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Locale navigation preserves appearance'               │ 1      │ 'Passed' │
│ 47      │ 'Appearance'    │ 'Appearance prefetch and first paint'                  │ 2      │ 'Passed' │
│ 48      │ 'Content'       │ 'Animated series disclosure and related posts'         │ 24     │ 'Passed' │
│ 49      │ 'Content'       │ 'Title link hit area'                                  │ 4      │ 'Passed' │
│ 50      │ 'Navigation'    │ 'Table-of-contents transitions'                        │ 6      │ 'Passed' │
│ 51      │ 'Navigation'    │ 'Table-of-contents handle beside the text'             │ 3      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Docked table-of-contents position'                    │ 6      │ 'Passed' │
│ 53      │ 'Navigation'    │ 'Detached navbar resizing'                             │ 3      │ 'Passed' │
│ 54      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                    │ 16     │ 'Passed' │
│ 55      │ 'Navigation'    │ 'Detached navbar overflow'                             │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Footer keyboard focus ring'                           │ 1      │ 'Passed' │
│ 57      │ 'Footer'        │ 'Inline return button visibility'                      │ 2      │ 'Passed' │
│ 58      │ 'Footer'        │ 'Return button animation and focus'                    │ 22     │ 'Passed' │
│ 59      │ 'Footer'        │ 'Return button with partial Reveal'                    │ 2      │ 'Passed' │
│ 60      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                │ 8      │ 'Passed' │
│ 61      │ 'Rendering'     │ 'No error in the console'                              │ 1      │ 'Passed' │
│ 62      │ 'Accessibility' │ 'No sideways scroll at any width'                      │ 44     │ 'Passed' │
│ 63      │ 'Accessibility' │ 'Text twice as large on a phone'                       │ 22     │ 'Passed' │
│ 64      │ 'Rendering'     │ 'Article as wide before its table of contents arrives' │ 4      │ 'Passed' │
│ 65      │ 'Accessibility' │ 'Focus ring in forced colors'                          │ 4      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'System brightness followed live'                      │ 1      │ 'Passed' │
│ 67      │ 'Appearance'    │ 'Printed pages'                                        │ 16     │ 'Passed' │
│ 68      │ 'Search'        │ 'Results on a slow network'                            │ 2      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                   │ 2      │ 'Passed' │
│ 70      │ 'Search'        │ 'Desktop search shortcut'                              │ 2      │ 'Passed' │
│ 71      │ 'Search'        │ 'Search accessible label and input'                    │ 9      │ 'Passed' │
│ 72      │ 'Accessibility' │ 'Full pages pass axe'                                  │ 70     │ 'Passed' │
│ 73      │ 'Accessibility' │ 'Code contrast across themes'                          │ 12     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Desktop Reveal and responsive controls'               │ 25     │ 'Passed' │
│ 75      │ 'Listings'      │ 'Documentation batches and pagination'                 │ 21     │ 'Passed' │
│ 76      │ 'Listings'      │ 'Archive batches, years and pagination'                │ 15     │ 'Passed' │
│ 77      │ 'Listings'      │ 'Archive controls on arrival'                          │ 12     │ 'Passed' │
│ 78      │ 'Layout'        │ 'Archive controls on a phone'                          │ 3      │ 'Passed' │
│ 79      │ 'Layout'        │ 'Short listings at the top in full width'              │ 1      │ 'Passed' │
│ 80      │ 'Accessibility' │ 'Navbar keyboard navigation'                           │ 13     │ 'Passed' │
│ 81      │ 'Navigation'    │ 'Localized 404 status and links'                       │ 14     │ 'Passed' │
└─────────┴─────────────────┴────────────────────────────────────────────────────────┴────────┴──────────┘
605 assertions across 82 criteria.

```

</details>
# Example app — Windows, Cache Components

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
| en | 970 | 725 |
| fr | 1007 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 1977 |
| Routes in the prerender manifest | 3863 |
| Fully static routes | 3863 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip |
| --- | ---: | ---: | ---: |
| Prerendered HTML | 2032 | 175197.0 KiB | 33647.1 KiB |
| Client JavaScript | 46 | 1069.5 KiB | 353.0 KiB |
| CSS | 1 | 131.1 KiB | 20.8 KiB |
| Search indexes | 1608 | 4105.6 KiB | 3355.6 KiB |

## Static acceptance

- 59 criteria, 91224 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 7727 | Passed |
| Rendering | Mounted URLs are prerendered | 1977 | Passed |
| Metadata | Canonical URLs | 1977 | Passed |
| Accessibility | Skip link and main landmark | 3954 | Passed |
| Metadata | Language alternates and x-default | 5894 | Passed |
| Metadata | Open Graph and publication dates | 3954 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 1 | Passed |
| Metadata | Mounted URLs in sitemap | 45 | Passed |
| Navigation | Navbar and locale links | 9888 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3038 | Passed |
| Accessibility | Semantic heading order | 1977 | Passed |
| Content | Author pages and pagination | 3319 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7492 | Passed |
| Images | Prerendered content images | 1528 | Passed |
| MDX | Code highlighting and copy controls | 4756 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 1980 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4015 | Passed |
| Discovery | Localized llms.txt and Markdown links | 86 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 6 | Passed |
| Effects | Desktop effects outside prerendered HTML | 1985 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 8 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 5931 | Passed |
| Images | Optimized images and responsive preloads | 1484 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1528 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 82 criteria, 605 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 8 | Passed |
| Navigation | Archive scroll during client navigation | 2 | Passed |
| Navigation | Repeated history traversal | 6 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 5 | Passed |
| Listings | Category batch navigation | 4 | Passed |
| Listings | Prefetched navigation from a category | 2 | Passed |
| Navigation | Responsive navbar fits one line | 3 | Passed |
| Accessibility | Keyboard stops in code and tables | 4 | Passed |
| Listings | Facet controls | 1 | Passed |
| Listings | Compact pagination links | 1 | Passed |
| Accessibility | Right-to-left layout | 4 | Passed |
| Images | Zoom image preloads on hover | 2 | Passed |
| Images | Zoom left open, Back and Forward | 3 | Passed |
| Appearance | Picker transitions and keyboard dismissal | 20 | Passed |
| Accessibility | Appearance picker passes axe | 1 | Passed |
| Headers | Content security policy in the browser | 1 | Passed |
| Accessibility | Mobile viewport and minimum touch targets | 1 | Passed |
| Search | Date and separator wrapping | 1 | Passed |
| Appearance | Tailwind palette and brightness | 1 | Passed |
| Effects | CTA outline animation | 8 | Passed |
| Effects | Lazy confetti and dark-mode sunburst | 10 | Passed |
| Effects | Confetti fits both layouts | 12 | Passed |
| Content | Home branding in both layouts | 11 | Passed |
| Effects | Parade and reduced motion | 3 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions accordion | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 2 | Passed |
| Listings | Responsive controls follow the effective batch mode | 2 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 24 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 6 | Passed |
| Navigation | Table-of-contents handle beside the text | 3 | Passed |
| Navigation | Docked table-of-contents position | 6 | Passed |
| Navigation | Detached navbar resizing | 3 | Passed |
| Navigation | Table-of-contents drawer stacking | 16 | Passed |
| Navigation | Detached navbar overflow | 3 | Passed |
| Accessibility | Footer keyboard focus ring | 1 | Passed |
| Footer | Inline return button visibility | 2 | Passed |
| Footer | Return button animation and focus | 22 | Passed |
| Footer | Return button with partial Reveal | 2 | Passed |
| Discovery | Markdown, llms.txt and agent manifest | 8 | Passed |
| Rendering | No error in the console | 1 | Passed |
| Accessibility | No sideways scroll at any width | 44 | Passed |
| Accessibility | Text twice as large on a phone | 22 | Passed |
| Rendering | Article as wide before its table of contents arrives | 4 | Passed |
| Accessibility | Focus ring in forced colors | 4 | Passed |
| Appearance | System brightness followed live | 1 | Passed |
| Appearance | Printed pages | 16 | Passed |
| Search | Results on a slow network | 2 | Passed |
| Navigation | Long list, link and Back in WebKit | 2 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Full pages pass axe | 70 | Passed |
| Accessibility | Code contrast across themes | 12 | Passed |
| Footer | Desktop Reveal and responsive controls | 25 | Passed |
| Listings | Documentation batches and pagination | 21 | Passed |
| Listings | Archive batches, years and pagination | 15 | Passed |
| Listings | Archive controls on arrival | 12 | Passed |
| Layout | Archive controls on a phone | 3 | Passed |
| Layout | Short listings at the top in full width | 1 | Passed |
| Accessibility | Navbar keyboard navigation | 13 | Passed |
| Navigation | Localized 404 status and links | 14 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/use-intl:build
cache miss, executing 7c1754e9343b2eff
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\use-intl\tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\format.js            7.04 kB │ gzip: 2.54 kB
ℹ dist\precompile.js        5.54 kB │ gzip: 1.97 kB
ℹ dist\index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist\react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist\precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist\index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist\format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist\react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist\types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 26.99 kB
✔ Build complete in 183ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 31c3ba39295bc31f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\dismiss\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\react\index.js    4.18 kB │ gzip: 1.82 kB
ℹ dist\index.js          3.07 kB │ gzip: 1.36 kB
ℹ dist\index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist\react\index.d.ts  2.76 kB │ gzip: 1.18 kB
ℹ 4 files, total: 13.74 kB
✔ Build complete in 199ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing c8986f2fcf90861a
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\toc\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    11.68 kB │ gzip: 3.91 kB
ℹ dist\index.d.ts  11.27 kB │ gzip: 3.51 kB
ℹ 2 files, total: 22.94 kB
✔ Build complete in 118ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 263759c7028cc083
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\core\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    210.70 kB │ gzip: 57.28 kB
ℹ dist\index.d.ts  119.52 kB │ gzip: 31.19 kB
ℹ 2 files, total: 330.23 kB
✔ Build complete in 360ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing c13e4f6118484c6d
$ tsdown && node ../../tooling/css-bundle.ts src/base.css:dist/base.css src/maquis.css:dist/maquis.css src/scandola.css:dist/scandola.css src/palette-maquis.css:dist/palette-maquis.css src/palette-calanque.css:dist/palette-calanque.css src/palette-scandola.css:dist/palette-scandola.css copy:src/tailwind.css:dist/tailwind.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\themes\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    4.34 kB │ gzip: 1.54 kB
ℹ dist\index.d.ts  3.80 kB │ gzip: 1.42 kB
ℹ 2 files, total: 8.14 kB
✔ Build complete in 186ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 60f6f3d8c54e8c4f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\fs-node\tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js         9.92 kB │ gzip: 3.44 kB
ℹ dist\next-build.js    5.10 kB │ gzip: 2.09 kB
ℹ dist\index.d.ts       2.63 kB │ gzip: 1.08 kB
ℹ dist\next-build.d.ts  1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 18.93 kB
✔ Build complete in 283ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 56a5628f72016d3d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\messages\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    21.27 kB │ gzip: 6.58 kB
ℹ dist\index.d.ts   9.14 kB │ gzip: 2.58 kB
ℹ 2 files, total: 30.42 kB
✔ Build complete in 193ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6f22216510f159c4
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\search\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                       15.34 kB │ gzip:  5.35 kB
ℹ dist\react\scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist\react\index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist\react\search-box.js            36.00 kB │ gzip: 10.46 kB
ℹ dist\react\search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist\dismiss\dist\react\index.js     4.16 kB │ gzip:  1.82 kB
ℹ dist\react\use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist\react\search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist\react\media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist\dismiss\dist\index.js           1.29 kB │ gzip:  0.62 kB
ℹ dist\react\searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist\safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist\react\grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist\index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist\react\scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist\react\index.d.ts                1.58 kB │ gzip:  0.45 kB
ℹ dist\react\search-box.d.ts          12.35 kB │ gzip:  4.08 kB
ℹ dist\react\search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist\react\search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist\react\use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist\react\searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 108.18 kB
✔ Build complete in 383ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 51f9ea3e5f43c4e1
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\scaffold\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    122.61 kB │ gzip: 34.76 kB
ℹ dist\index.d.ts   27.06 kB │ gzip:  7.20 kB
ℹ 2 files, total: 149.67 kB
✔ Build complete in 346ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 4d5b99646fbd0698
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\facets\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                                       13.88 kB │ gzip: 4.82 kB
ℹ dist\react\index.js                                  2.95 kB │ gzip: 0.74 kB
ℹ dist\react\components\facet-options-parts.js        12.24 kB │ gzip: 3.62 kB
ℹ dist\react\use-paged-collection.js                  11.64 kB │ gzip: 3.81 kB
ℹ dist\react\components\pagination-links.js           11.46 kB │ gzip: 3.64 kB
ℹ dist\react\use-responsive-batches.js                 8.96 kB │ gzip: 3.07 kB
ℹ dist\react\use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist\react\components\batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist\react\components\sort-select.js                 6.23 kB │ gzip: 2.14 kB
ℹ dist\react\components\listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist\react\components\facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist\react\components\responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist\index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist\codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist\react\use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist\pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist\reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist\paged.js                                        4.37 kB │ gzip: 1.64 kB
ℹ dist\batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist\dismiss\dist\react\index.js                     4.16 kB │ gzip: 1.82 kB
ℹ dist\react\components\lazy-batch-pagination.js       3.95 kB │ gzip: 1.58 kB
ℹ dist\react\components\page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist\react\use-faceted-collection.js                 3.80 kB │ gzip: 1.51 kB
ℹ dist\react\components\pagination-ellipsis.js         3.70 kB │ gzip: 1.55 kB
ℹ dist\react\use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist\react\menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist\react\pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist\react\media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist\react\use-idle-preload.js                       1.90 kB │ gzip: 0.83 kB
ℹ dist\react\components\facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist\react\components\pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist\react\components\context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist\react\components\batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist\dismiss\dist\index.js                           1.29 kB │ gzip: 0.62 kB
ℹ dist\react\lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist\react\components\batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist\react\idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist\react\components\facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist\page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist\react\batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist\react\components\pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist\react\index.d.ts                                5.74 kB │ gzip: 1.36 kB
ℹ dist\index.d.ts                                      2.90 kB │ gzip: 1.16 kB
ℹ dist\types.d.ts                                      9.44 kB │ gzip: 3.24 kB
ℹ dist\react\use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist\react\use-responsive-batches.d.ts               5.66 kB │ gzip: 2.25 kB
ℹ dist\react\components\responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist\react\components\pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist\react\components\batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist\react\components\facet-options-parts.d.ts       4.90 kB │ gzip: 1.72 kB
ℹ dist\index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist\react\components\pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist\pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist\paged.d.ts                                      4.12 kB │ gzip: 1.41 kB
ℹ dist\react\pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist\batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist\reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist\react\components\sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist\react\use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist\react\components\page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist\react\components\lazy-batch-pagination.d.ts     2.44 kB │ gzip: 1.09 kB
ℹ dist\react\components\facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist\react\use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist\react\components\listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist\react\use-idle-preload.d.ts                     1.64 kB │ gzip: 0.69 kB
ℹ dist\react\components\batch-pagination-layout.d.ts   1.57 kB │ gzip: 0.69 kB
ℹ dist\react\components\facets-reset.d.ts              1.55 kB │ gzip: 0.74 kB
ℹ dist\react\menu-navigation.d.ts                      1.45 kB │ gzip: 0.69 kB
ℹ dist\react\components\facet-options-context.d.ts     1.37 kB │ gzip: 0.66 kB
ℹ dist\react\use-index-chunks.d.ts                     1.34 kB │ gzip: 0.60 kB
ℹ dist\react\lazy-resilient.d.ts                       1.25 kB │ gzip: 0.59 kB
ℹ dist\react\media.d.ts                                1.23 kB │ gzip: 0.56 kB
ℹ dist\react\components\batch-pagination.d.ts          1.10 kB │ gzip: 0.54 kB
ℹ dist\react\batch-scroll-context.d.ts                 0.91 kB │ gzip: 0.45 kB
ℹ dist\react\components\pagination-ellipsis.d.ts       0.85 kB │ gzip: 0.44 kB
ℹ dist\codec.d.ts                                      0.53 kB │ gzip: 0.34 kB
ℹ dist\page-number.d.ts                                0.43 kB │ gzip: 0.27 kB
ℹ 77 files, total: 288.83 kB
✔ Build complete in 585ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing fca62da1f79ad1d0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\codegen\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    119.75 kB │ gzip: 29.68 kB
ℹ dist\index.d.ts    5.92 kB │ gzip:  2.43 kB
ℹ 2 files, total: 125.67 kB
✔ Build complete in 233ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 13959a863cd8b442
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\content-collections\tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                  34.05 kB │ gzip: 10.87 kB
ℹ dist\llms.js                    6.84 kB │ gzip:  2.67 kB
ℹ dist\shiki.js                   5.84 kB │ gzip:  2.24 kB
ℹ dist\images.js                  4.71 kB │ gzip:  2.00 kB
ℹ dist\mdx-worker.js              1.11 kB │ gzip:  0.57 kB
ℹ dist\config.js                  0.30 kB │ gzip:  0.22 kB
ℹ dist\config-1fd3f76e.js        46.51 kB │ gzip: 14.61 kB
ℹ dist\mdx-literals-9cf551b7.js   5.65 kB │ gzip:  2.18 kB
ℹ dist\image-files-268517f0.js    2.59 kB │ gzip:  1.24 kB
ℹ dist\session-96998a21.js        2.08 kB │ gzip:  0.97 kB
ℹ dist\shiki.d.ts                 4.54 kB │ gzip:  1.82 kB
ℹ dist\index.d.ts                 1.59 kB │ gzip:  0.72 kB
ℹ dist\llms.d.ts                  1.45 kB │ gzip:  0.68 kB
ℹ dist\config.d.ts                1.28 kB │ gzip:  0.47 kB
ℹ dist\images.d.ts                1.19 kB │ gzip:  0.67 kB
ℹ dist\mdx-worker.d.ts            0.01 kB │ gzip:  0.03 kB
ℹ dist\config-5ba9e209.d.ts      21.18 kB │ gzip:  6.33 kB
ℹ dist\headings-99ef189e.d.ts     1.42 kB │ gzip:  0.71 kB
ℹ 18 files, total: 142.34 kB
✔ Build complete in 281ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 7ceba5ad7d9cdb7c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\pagefind\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    16.52 kB │ gzip: 6.18 kB
ℹ dist\index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 19.45 kB
✔ Build complete in 182ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing a7cbffc54c18fa32
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\visual-effects\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist\confetti-engine.js          8.32 kB │ gzip: 2.77 kB
ℹ dist\sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist\reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist\hearts.js                   3.55 kB │ gzip: 1.58 kB
ℹ dist\cursor-glow.js              3.17 kB │ gzip: 1.24 kB
ℹ dist\site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist\whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist\confetti.js                 2.80 kB │ gzip: 1.18 kB
ℹ dist\effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist\backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist\collector.js                1.82 kB │ gzip: 0.88 kB
ℹ dist\media.js                    0.10 kB │ gzip: 0.11 kB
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
ℹ 24 files, total: 63.51 kB
✔ Build complete in 144ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 33597f2fb112595c
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\site\tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\blog.js              22.41 kB │ gzip:  6.83 kB
ℹ dist\index.js              1.13 kB │ gzip:  0.53 kB
ℹ dist\src-ebfa37b2.js      85.70 kB │ gzip: 25.67 kB
ℹ dist\blog.d.ts            23.26 kB │ gzip:  5.92 kB
ℹ dist\index.d.ts            3.95 kB │ gzip:  1.24 kB
ℹ dist\index-2f9a5b80.d.ts  59.01 kB │ gzip: 15.51 kB
ℹ 6 files, total: 195.46 kB
✔ Build complete in 278ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing 80658a899dc8a206
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\cli\tsdown.config.ts 
ℹ entry: src/index.ts, src/next.ts, src/bin.ts, src/pipeline/usage-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ Granting execute permission to dist\bin.js
ℹ dist\next.js                    7.63 kB │ gzip:  2.99 kB
ℹ dist\usage-worker.js            0.45 kB │ gzip:  0.30 kB
ℹ dist\bin.js                     0.25 kB │ gzip:  0.21 kB
ℹ dist\index.js                   0.06 kB │ gzip:  0.07 kB
ℹ dist\main-8beeb7e2.js         133.87 kB │ gzip: 39.83 kB
ℹ dist\usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist\index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist\next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist\bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist\usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist\next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 177.20 kB
✔ Build complete in 145ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 9c7f0147e3f95d71
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\ui\tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\scripts.js                    8.43 kB │ gzip: 2.90 kB
ℹ dist\index.js                      2.69 kB │ gzip: 0.82 kB
ℹ dist\navbar.js                    20.63 kB │ gzip: 6.11 kB
ℹ dist\appearance-picker.js         20.17 kB │ gzip: 6.35 kB
ℹ dist\table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist\image-zoom.js                 9.32 kB │ gzip: 3.41 kB
ℹ dist\entry-card-tags.js            7.50 kB │ gzip: 2.71 kB
ℹ dist\entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist\entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist\mdx.js                        5.29 kB │ gzip: 1.78 kB
ℹ dist\code-tabs.js                  5.28 kB │ gzip: 2.18 kB
ℹ dist\post.js                       4.96 kB │ gzip: 1.48 kB
ℹ dist\accordion.js                  4.53 kB │ gzip: 1.64 kB
ℹ dist\lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist\brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist\callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist\share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist\locale-switcher.js            3.55 kB │ gzip: 1.37 kB
ℹ dist\back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist\code-block.js                 3.38 kB │ gzip: 1.53 kB
ℹ dist\stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist\image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist\scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist\series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist\pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist\dismiss\dist\react\index.js   1.99 kB │ gzip: 0.99 kB
ℹ dist\appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist\layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist\archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist\labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist\breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist\link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist\lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist\print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist\browser.js                    1.17 kB │ gzip: 0.53 kB
ℹ dist\provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist\use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist\structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist\skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist\code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist\index.d.ts                    6.73 kB │ gzip: 1.93 kB
ℹ dist\scripts.d.ts                  6.68 kB │ gzip: 2.07 kB
ℹ dist\navbar.d.ts                   6.02 kB │ gzip: 2.50 kB
ℹ dist\mdx.d.ts                      5.03 kB │ gzip: 1.74 kB
ℹ dist\table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist\appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist\post.d.ts                     3.93 kB │ gzip: 1.20 kB
ℹ dist\entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist\accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist\series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist\pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist\callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist\breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist\locale-switcher.d.ts          2.25 kB │ gzip: 0.93 kB
ℹ dist\code-block.d.ts               2.16 kB │ gzip: 1.07 kB
ℹ dist\layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist\image-zoom.d.ts               1.94 kB │ gzip: 0.92 kB
ℹ dist\scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist\lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist\skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist\code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist\back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist\link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist\provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist\share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist\archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist\browser.d.ts                  1.16 kB │ gzip: 0.59 kB
ℹ dist\lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist\appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist\entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist\structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist\print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist\use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist\entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist\code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist\brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 78 files, total: 270.14 kB
✔ Build complete in 209ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing da7046da1f48276e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\next16\tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\routes.js                    14.43 kB │ gzip: 4.05 kB
ℹ dist\kit\routes.js                13.12 kB │ gzip: 3.69 kB
ℹ dist\pages.js                      8.20 kB │ gzip: 2.59 kB
ℹ dist\config.js                     7.57 kB │ gzip: 2.99 kB
ℹ dist\facets.js                     7.35 kB │ gzip: 2.59 kB
ℹ dist\listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist\index.js                      6.50 kB │ gzip: 2.44 kB
ℹ dist\kit\messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist\images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist\kit\lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist\themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist\kit\blog.js                   1.14 kB │ gzip: 0.35 kB
ℹ dist\kit\index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist\kit\sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist\kit\lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist\kit\header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist\build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist\kit\mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist\kit\create-blog.js           17.47 kB │ gzip: 4.86 kB
ℹ dist\kit\create-site.js           12.22 kB │ gzip: 3.98 kB
ℹ dist\kit\blog-listing-views.js    11.57 kB │ gzip: 3.50 kB
ℹ dist\kit\archive-list.js           9.05 kB │ gzip: 3.16 kB
ℹ dist\kit\blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist\kit\next-interop.js           7.71 kB │ gzip: 2.65 kB
ℹ dist\kit\create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist\kit\blog-pages.js             6.91 kB │ gzip: 2.22 kB
ℹ dist\kit\header-bar.js             4.71 kB │ gzip: 1.76 kB
ℹ dist\kit\blog-views.js             4.49 kB │ gzip: 1.53 kB
ℹ dist\kit\entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist\kit\blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist\kit\mdx-components.js         3.75 kB │ gzip: 1.52 kB
ℹ dist\kit\section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist\kit\section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist\kit\error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist\kit\section-list.js           3.08 kB │ gzip: 1.09 kB
ℹ dist\kit\blog-post.js              3.01 kB │ gzip: 1.10 kB
ℹ dist\kit\site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist\kit\locale-document.js        2.78 kB │ gzip: 1.08 kB
ℹ dist\kit\site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist\kit\ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist\kit\site-header.js            2.08 kB │ gzip: 0.86 kB
ℹ dist\kit\pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist\kit\archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist\kit\global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist\kit\loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist\kit\post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist\kit\routes.d.ts              25.00 kB │ gzip: 5.24 kB
ℹ dist\routes.d.ts                  17.51 kB │ gzip: 4.20 kB
ℹ dist\pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist\kit\messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist\listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist\index.d.ts                    5.04 kB │ gzip: 1.93 kB
ℹ dist\config.d.ts                   4.64 kB │ gzip: 1.73 kB
ℹ dist\images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist\facets.d.ts                   3.64 kB │ gzip: 1.37 kB
ℹ dist\kit\blog.d.ts                 3.13 kB │ gzip: 0.79 kB
ℹ dist\themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist\kit\index.d.ts                2.33 kB │ gzip: 0.68 kB
ℹ dist\kit\sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist\kit\lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist\kit\lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist\kit\header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist\build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist\kit\mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist\kit\create-site.d.ts         12.78 kB │ gzip: 4.09 kB
ℹ dist\kit\blog-pages.d.ts           8.53 kB │ gzip: 2.24 kB
ℹ dist\kit\blog-listing-views.d.ts   5.63 kB │ gzip: 1.87 kB
ℹ dist\kit\create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist\kit\entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist\kit\blog-views.d.ts           5.07 kB │ gzip: 1.37 kB
ℹ dist\kit\blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist\kit\site-header.d.ts          4.34 kB │ gzip: 1.59 kB
ℹ dist\kit\create-blog.d.ts          4.28 kB │ gzip: 1.44 kB
ℹ dist\kit\blog-post.d.ts            4.26 kB │ gzip: 1.35 kB
ℹ dist\kit\header-bar.d.ts           4.22 kB │ gzip: 1.52 kB
ℹ dist\kit\archive-list.d.ts         3.44 kB │ gzip: 1.20 kB
ℹ dist\kit\mdx-components.d.ts       3.35 kB │ gzip: 1.30 kB
ℹ dist\kit\site-shell.d.ts           3.32 kB │ gzip: 1.29 kB
ℹ dist\kit\error-page.d.ts           3.30 kB │ gzip: 1.40 kB
ℹ dist\kit\section-pages.d.ts        3.02 kB │ gzip: 1.06 kB
ℹ dist\kit\archive-pages.d.ts        2.96 kB │ gzip: 1.05 kB
ℹ dist\kit\blog-loaders.d.ts         2.78 kB │ gzip: 0.83 kB
ℹ dist\kit\section-list.d.ts         2.74 kB │ gzip: 0.93 kB
ℹ dist\kit\locale-document.d.ts      2.40 kB │ gzip: 1.01 kB
ℹ dist\kit\global-error.d.ts         2.19 kB │ gzip: 0.95 kB
ℹ dist\kit\required-messages.d.ts    2.08 kB │ gzip: 0.94 kB
ℹ dist\kit\site-footer.d.ts          2.05 kB │ gzip: 0.81 kB
ℹ dist\kit\section-loaders.d.ts      1.16 kB │ gzip: 0.49 kB
ℹ dist\kit\post-card.d.ts            1.14 kB │ gzip: 0.57 kB
ℹ dist\kit\ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 90 files, total: 412.00 kB
✔ Build complete in 262ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    4.581s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1530 entries · 2 excluded (production) · 11214 ms

0 errors, 0 warnings, 30 info in 7 files
  ℹ 4 files: marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
      · content/landing-pages/launch/en/v1.mdx
      · content/landing-pages/launch/v1.mdx
      · content/pages/archive.mdx
      · content/pages/en/archive.mdx
  authors (taxonomy)
    ℹ taxonomy pages under /authors have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  blog (collection)
    ℹ "blog" has indexed: false: search engines are asked not to index 1479 of its entries, left out of the sitemap and llms.txt  [collection-noindex]
      → to have an entry indexed, write noindex: false in its frontmatter (the field the collection declares in metadata.noindex)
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
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1560 written · 0 unchanged · 0 removed · 7296 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 19.1s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 16.9s
  Running TypeScript ...
  Finished TypeScript in 6.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3879) ...
  Generating static pages using 3 workers (969/3879) 
  Generating static pages using 3 workers (1939/3879) 
  Generating static pages using 3 workers (2909/3879) 
✓ Generating static pages using 3 workers (3879/3879) in 52s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ◐ /[locale]/[[...url]]
│ ├ ◐ /en/[[...url]]
│ ├ ○ /en
│ └ ◐ [+91 more paths]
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
│ ├ ◐ /[locale]/authors/[...url]
│ ├ ◐ /fr/authors/[...url]
│ ├ ○ /fr/authors/igor
│ └ ◐ [+154 more paths]
├   /[locale]/blog/[[...url]]
│ ├ ◐ /[locale]/blog/[[...url]]
│ ├ ◐ /en/blog/[[...url]]
│ ├ ○ /en/blog/academy/linting/lesson-of-sorted-imports
│ └ ◐ [+1771 more paths]
├   /[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ ├ ◐ /[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ ├ ○ /fr/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
│ └ ○ /en/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass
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
│ ├ ● /en/llms/docs/blog
│ ├ ● /fr/llms/docs/blog
│ ├ ● /en/llms/docs/cli
│ └ ● [+37 more paths]
├   /[locale]/lp/[...url]
│ ├ ◐ /[locale]/lp/[...url]
│ ├ ◐ /en/lp/[...url]
│ ├ ○ /en/lp/launch-v1
│ └ ◐ [+2 more paths]
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /fr/oembed/blog/academy/linting/lesson-of-sorted-imports
│ ├ ● /en/oembed/blog/academy/linting/rule-written-then-checked
│ └ ● [+1476 more paths]
├   /[locale]/section-batches/[...slug]
│ ├ ● /fr/section-batches/docs/0
│ ├ ● /fr/section-batches/docs/1
│ ├ ● /fr/section-batches/docs/2
│ └ ● [+21 more paths]
├   /[locale]/series/[...url]
│ ├ ◐ /[locale]/series/[...url]
│ ├ ◐ /en/series/[...url]
│ ├ ○ /en/series/type-discipline
│ └ ◐ [+4 more paths]
├ ○ /icon.svg
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)             prerendered as static content
●  (SSG)                prerendered as static HTML (uses generateStaticParams)
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content

figatellultimate search
✓ en: 747 pages, 243046 words · fr: 776 pages, 295469 words · 4 not searchable
Done: public\pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 7727   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 1977   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 1977   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 3954   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 5894   │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 3954   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 14      │ 'Metadata'      │ 'Site icon'                                             │ 1      │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 45     │ 'Passed' │
│ 16      │ 'Navigation'    │ 'Navbar and locale links'                               │ 9888   │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 20      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 22      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 23      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3038   │ 'Passed' │
│ 24      │ 'Accessibility' │ 'Semantic heading order'                                │ 1977   │ 'Passed' │
│ 25      │ 'Content'       │ 'Author pages and pagination'                           │ 3319   │ 'Passed' │
│ 26      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 27      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7492   │ 'Passed' │
│ 28      │ 'Images'        │ 'Prerendered content images'                            │ 1528   │ 'Passed' │
│ 29      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4756   │ 'Passed' │
│ 30      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 31      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 32      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 33      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 34      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 35      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 1980   │ 'Passed' │
│ 36      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 37      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4015   │ 'Passed' │
│ 38      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 86     │ 'Passed' │
│ 39      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 6      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 1985   │ 'Passed' │
│ 42      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 43      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 44      │ 'Content'       │ 'Home and section headings'                             │ 8      │ 'Passed' │
│ 45      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 47      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 5931   │ 'Passed' │
│ 48      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 1484   │ 'Passed' │
│ 49      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 50      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 51      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 52      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 53      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 54      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 55      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 56      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1528   │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 58      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
91224 assertions across 59 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                              │ Checks │ Result   │
├─────────┼─────────────────┼────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                  │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                    │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'               │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'           │ 8      │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'              │ 2      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                           │ 6      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                      │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                            │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Series disclosure state per page'                     │ 4      │ 'Passed' │
│ 9       │ 'Effects'       │ 'Corsicamon stacking'                                  │ 2      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Filters applied before the index loads'               │ 3      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Server and browser card parity'                       │ 1      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Lazy chunks for large listings'                       │ 5      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Page prefetch'                                        │ 1      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Listing batch navigation and Back'                    │ 5      │ 'Passed' │
│ 15      │ 'Listings'      │ 'Category batch navigation'                            │ 4      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Prefetched navigation from a category'                │ 2      │ 'Passed' │
│ 17      │ 'Navigation'    │ 'Responsive navbar fits one line'                      │ 3      │ 'Passed' │
│ 18      │ 'Accessibility' │ 'Keyboard stops in code and tables'                    │ 4      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Facet controls'                                       │ 1      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Compact pagination links'                             │ 1      │ 'Passed' │
│ 21      │ 'Accessibility' │ 'Right-to-left layout'                                 │ 4      │ 'Passed' │
│ 22      │ 'Images'        │ 'Zoom image preloads on hover'                         │ 2      │ 'Passed' │
│ 23      │ 'Images'        │ 'Zoom left open, Back and Forward'                     │ 3      │ 'Passed' │
│ 24      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'            │ 20     │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Appearance picker passes axe'                         │ 1      │ 'Passed' │
│ 26      │ 'Headers'       │ 'Content security policy in the browser'               │ 1      │ 'Passed' │
│ 27      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'            │ 1      │ 'Passed' │
│ 28      │ 'Search'        │ 'Date and separator wrapping'                          │ 1      │ 'Passed' │
│ 29      │ 'Appearance'    │ 'Tailwind palette and brightness'                      │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                 │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                           │ 12     │ 'Passed' │
│ 33      │ 'Content'       │ 'Home branding in both layouts'                        │ 11     │ 'Passed' │
│ 34      │ 'Effects'       │ 'Parade and reduced motion'                            │ 3      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Walkers stay in view while the window changes size'   │ 8      │ 'Passed' │
│ 36      │ 'Effects'       │ 'Castagna follows the motion preference'               │ 1      │ 'Passed' │
│ 37      │ 'Content'       │ 'Corsicamon layout and questions accordion'            │ 5      │ 'Passed' │
│ 38      │ 'Navigation'    │ 'Appearance changes preserve reading position'         │ 1      │ 'Passed' │
│ 39      │ 'Search'        │ 'Closing search preserves reading position'            │ 1      │ 'Passed' │
│ 40      │ 'Listings'      │ 'Desktop-only pagination code'                         │ 2      │ 'Passed' │
│ 41      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'  │ 2      │ 'Passed' │
│ 42      │ 'Accessibility' │ 'Dialogs fit landscape phones'                         │ 2      │ 'Passed' │
│ 43      │ 'Navigation'    │ 'Back restores mobile batches and scroll'              │ 9      │ 'Passed' │
│ 44      │ 'Listings'      │ 'Listing filter trigger size'                          │ 1      │ 'Passed' │
│ 45      │ 'Listings'      │ 'Pagination menu size and keyboard access'             │ 6      │ 'Passed' │
│ 46      │ 'Appearance'    │ 'Locale navigation preserves appearance'               │ 1      │ 'Passed' │
│ 47      │ 'Appearance'    │ 'Appearance prefetch and first paint'                  │ 2      │ 'Passed' │
│ 48      │ 'Content'       │ 'Animated series disclosure and related posts'         │ 24     │ 'Passed' │
│ 49      │ 'Content'       │ 'Title link hit area'                                  │ 4      │ 'Passed' │
│ 50      │ 'Navigation'    │ 'Table-of-contents transitions'                        │ 6      │ 'Passed' │
│ 51      │ 'Navigation'    │ 'Table-of-contents handle beside the text'             │ 3      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Docked table-of-contents position'                    │ 6      │ 'Passed' │
│ 53      │ 'Navigation'    │ 'Detached navbar resizing'                             │ 3      │ 'Passed' │
│ 54      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                    │ 16     │ 'Passed' │
│ 55      │ 'Navigation'    │ 'Detached navbar overflow'                             │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Footer keyboard focus ring'                           │ 1      │ 'Passed' │
│ 57      │ 'Footer'        │ 'Inline return button visibility'                      │ 2      │ 'Passed' │
│ 58      │ 'Footer'        │ 'Return button animation and focus'                    │ 22     │ 'Passed' │
│ 59      │ 'Footer'        │ 'Return button with partial Reveal'                    │ 2      │ 'Passed' │
│ 60      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                │ 8      │ 'Passed' │
│ 61      │ 'Rendering'     │ 'No error in the console'                              │ 1      │ 'Passed' │
│ 62      │ 'Accessibility' │ 'No sideways scroll at any width'                      │ 44     │ 'Passed' │
│ 63      │ 'Accessibility' │ 'Text twice as large on a phone'                       │ 22     │ 'Passed' │
│ 64      │ 'Rendering'     │ 'Article as wide before its table of contents arrives' │ 4      │ 'Passed' │
│ 65      │ 'Accessibility' │ 'Focus ring in forced colors'                          │ 4      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'System brightness followed live'                      │ 1      │ 'Passed' │
│ 67      │ 'Appearance'    │ 'Printed pages'                                        │ 16     │ 'Passed' │
│ 68      │ 'Search'        │ 'Results on a slow network'                            │ 2      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                   │ 2      │ 'Passed' │
│ 70      │ 'Search'        │ 'Desktop search shortcut'                              │ 2      │ 'Passed' │
│ 71      │ 'Search'        │ 'Search accessible label and input'                    │ 9      │ 'Passed' │
│ 72      │ 'Accessibility' │ 'Full pages pass axe'                                  │ 70     │ 'Passed' │
│ 73      │ 'Accessibility' │ 'Code contrast across themes'                          │ 12     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Desktop Reveal and responsive controls'               │ 25     │ 'Passed' │
│ 75      │ 'Listings'      │ 'Documentation batches and pagination'                 │ 21     │ 'Passed' │
│ 76      │ 'Listings'      │ 'Archive batches, years and pagination'                │ 15     │ 'Passed' │
│ 77      │ 'Listings'      │ 'Archive controls on arrival'                          │ 12     │ 'Passed' │
│ 78      │ 'Layout'        │ 'Archive controls on a phone'                          │ 3      │ 'Passed' │
│ 79      │ 'Layout'        │ 'Short listings at the top in full width'              │ 1      │ 'Passed' │
│ 80      │ 'Accessibility' │ 'Navbar keyboard navigation'                           │ 13     │ 'Passed' │
│ 81      │ 'Navigation'    │ 'Localized 404 status and links'                       │ 14     │ 'Passed' │
└─────────┴─────────────────┴────────────────────────────────────────────────────────┴────────┴──────────┘
605 assertions across 82 criteria.

```

</details>
