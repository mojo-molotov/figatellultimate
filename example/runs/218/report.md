# Example app: Linux

- results: 2 passed, 1 failed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✖ |

## Content and rendering

| Locale | Mounted URLs | Blog entries |
| --- | ---: | ---: |
| en | 1114 | 725 |
| fr | 1156 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 2270 |
| Routes in the prerender manifest | 4357 |
| Fully static routes | 4357 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip | Brotli (quality 3) |
| --- | ---: | ---: | ---: | ---: |
| Prerendered HTML | 2313 | 202846.4 KiB | 38432.6 KiB | 36580.8 KiB |
| Client JavaScript | 56 | 1250.5 KiB | 417.6 KiB | 432.2 KiB |
| CSS | 1 | 213.0 KiB | 36.3 KiB | 39.5 KiB |
| Search indexes | 1610 | 4117.8 KiB | 3371.2 KiB | 3354.8 KiB |

## Static acceptance

- 61 criteria, 108367 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 8715 | Passed |
| Rendering | Mounted URLs are prerendered | 2270 | Passed |
| Metadata | Canonical URLs | 2270 | Passed |
| Accessibility | Skip link and main landmark | 4540 | Passed |
| Metadata | Language alternates and x-default | 11266 | Passed |
| Metadata | Open Graph and publication dates | 4540 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Index of the blog root | 2 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 7 | Passed |
| Metadata | Mounted URLs in sitemap | 47 | Passed |
| Navigation | List of the tags | 73 | Passed |
| Navigation | Navbar and locale links | 11353 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3042 | Passed |
| Accessibility | Semantic heading order | 2270 | Passed |
| Content | Author and tag pages, and pagination | 7368 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7496 | Passed |
| Images | Prerendered content images | 1530 | Passed |
| MDX | Code highlighting and copy controls | 4938 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 2273 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4614 | Passed |
| Discovery | Localized llms.txt and Markdown links | 90 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 12 | Passed |
| Effects | Desktop effects outside prerendered HTML | 2278 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 10 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 6810 | Passed |
| Images | Optimized images and responsive preloads | 2349 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1530 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 103 criteria, 1152 assertions executed
- Results available for the checks the script completed.

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 20 | Passed |
| Navigation | Archive scroll during client navigation | 3 | Passed |
| Navigation | Repeated history traversal | 9 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Overview tables share a column boundary | 2 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Navigation | A post, its tag and the list of the tags | 9 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Blog root filtered by its address | 9 | Passed |
| Listings | Posts loaded on scroll on a phone | 45 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 7 | Passed |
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
| Navigation | One navbar height on every page | 2 | Passed |
| Content | Home branding in both layouts | 197 | Passed |
| Effects | Parade and reduced motion | 28 | Passed |
| Content | The closing band fills the end of the page | 4 | Passed |
| Effects | Scrolling past the call to action starts no confetti | 1 | Passed |
| Effects | The pretend chat leaves the page where it is | 1 | Passed |
| Effects | The TV clip dies away over the next page | 1 | Passed |
| Effects | A card preview interrupted by swipe | 2 | Passed |
| Effects | A card preview interrupted by arrow | 3 | Passed |
| Effects | Card labels and a reveal interrupted by the reader | 8 | Passed |
| Effects | A Corsicamon gives its card | 26 | Passed |
| Effects | The music fades out over the next page | 5 | Passed |
| Effects | The TV clip cut when it is scrolled away or muted | 4 | Passed |
| Effects | A walker caught and dropped elsewhere | 9 | Passed |
| Effects | Walkers follow their band when a question opens | 5 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Content | Folded text without scripts and on paper | 6 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions that turn over | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 4 | Passed |
| Listings | Responsive controls follow the effective batch mode | 3 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Listings | Filtered registry initial load CLS | 4 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 27 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 10 | Passed |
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
| Navigation | Mobile scroll after links, history and anchors | 62 | Failed |
| Navigation | Long list, link and Back in WebKit | 4 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Field contrast follows the visible text and skips empty rectangles | 2 | Passed |
| Accessibility | Full pages pass axe | 152 | Passed |
| Accessibility | Code contrast across themes | 26 | Passed |
| Footer | Desktop Reveal and responsive controls | 25 | Passed |
| Listings | Documentation batches and pagination | 21 | Passed |
| Listings | Archive batches, years and pagination | 15 | Passed |
| Listings | Archive controls on arrival | 12 | Passed |
| Layout | Archive controls on a phone | 3 | Passed |
| Layout | Short listings at the top in full width | 1 | Passed |
| Accessibility | Navbar keyboard navigation | 13 | Passed |
| Navigation | Localized 404 status and links | 14 | Passed |

### Details

| Criterion | Problem or reason |
| --- | --- |
| Mobile scroll after links, history and anchors | WebKit Back after button: expected scrollY 5561 ±2, observed 5242 at http://localhost:3198/ |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects
   • Running build in 18 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing 1a4de1ddadca6aa0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/toc/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    11.82 kB │ gzip: 3.93 kB
ℹ dist/index.d.ts  11.31 kB │ gzip: 3.52 kB
ℹ 2 files, total: 23.13 kB
✔ Build complete in 260ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing cd10fd1f6dde7c20
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/use-intl/tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/format.js            7.31 kB │ gzip: 2.65 kB
ℹ dist/precompile.js        5.58 kB │ gzip: 1.99 kB
ℹ dist/index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist/react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist/precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist/index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist/format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist/react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist/types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 27.29 kB
✔ Build complete in 327ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing ea9070910d9bfb39
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/dismiss/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/react/index.js    6.19 kB │ gzip: 2.49 kB
ℹ dist/index.js          3.08 kB │ gzip: 1.37 kB
ℹ dist/index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist/react/index.d.ts  3.35 kB │ gzip: 1.39 kB
ℹ 4 files, total: 16.36 kB
✔ Build complete in 177ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing 16e6edca311b46a3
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
✔ Build complete in 244ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing b0133d9d20c096e6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/core/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    253.42 kB │ gzip: 70.32 kB
ℹ dist/index.d.ts  138.91 kB │ gzip: 36.67 kB
ℹ 2 files, total: 392.33 kB
✔ Build complete in 491ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing e9ee85ad4331614f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/fs-node/tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js         23.63 kB │ gzip: 8.01 kB
ℹ dist/next-build.js     5.10 kB │ gzip: 2.09 kB
ℹ dist/index.d.ts        6.20 kB │ gzip: 2.20 kB
ℹ dist/next-build.d.ts   1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 36.21 kB
✔ Build complete in 241ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 2191130c2034b1ee
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/messages/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    27.16 kB │ gzip: 8.21 kB
ℹ dist/index.d.ts  10.74 kB │ gzip: 2.96 kB
ℹ 2 files, total: 37.90 kB
✔ Build complete in 300ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing a685b32499f52ee6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/search/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                       15.42 kB │ gzip:  5.42 kB
ℹ dist/react/scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist/react/index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist/react/search-box.js            37.07 kB │ gzip: 10.65 kB
ℹ dist/react/search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist/dismiss/dist/react/index.js     6.14 kB │ gzip:  2.48 kB
ℹ dist/react/use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist/react/search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist/react/media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist/dismiss/dist/index.js           1.30 kB │ gzip:  0.63 kB
ℹ dist/react/searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist/safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist/react/grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist/index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist/react/scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist/react/index.d.ts                1.62 kB │ gzip:  0.45 kB
ℹ dist/react/search-box.d.ts          13.13 kB │ gzip:  4.30 kB
ℹ dist/react/search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist/react/search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist/react/use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist/react/searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 112.14 kB
✔ Build complete in 355ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing b47ecc7c828e1d9d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/facets/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                                       14.02 kB │ gzip: 4.85 kB
ℹ dist/react/index.js                                  3.01 kB │ gzip: 0.75 kB
ℹ dist/react/components/facet-options-parts.js        13.95 kB │ gzip: 4.28 kB
ℹ dist/react/use-paged-collection.js                  11.93 kB │ gzip: 3.88 kB
ℹ dist/react/components/pagination-links.js           11.49 kB │ gzip: 3.65 kB
ℹ dist/react/use-responsive-batches.js                 9.19 kB │ gzip: 3.14 kB
ℹ dist/react/use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist/react/components/batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist/dismiss/dist/react/index.js                     6.14 kB │ gzip: 2.48 kB
ℹ dist/react/components/sort-select.js                 6.13 kB │ gzip: 2.11 kB
ℹ dist/react/components/listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist/react/components/facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist/react/components/responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist/index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist/paged.js                                        4.92 kB │ gzip: 1.82 kB
ℹ dist/codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist/react/use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist/pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist/reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist/batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist/react/use-faceted-collection.js                 3.85 kB │ gzip: 1.54 kB
ℹ dist/react/components/page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist/react/components/pagination-ellipsis.js         3.58 kB │ gzip: 1.50 kB
ℹ dist/react/components/lazy-batch-pagination.js       3.34 kB │ gzip: 1.16 kB
ℹ dist/react/use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist/react/lazy-module.js                            2.48 kB │ gzip: 1.17 kB
ℹ dist/react/menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist/react/pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist/react/media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist/react/use-idle-preload.js                       1.92 kB │ gzip: 0.85 kB
ℹ dist/react/components/facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist/react/components/pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist/react/components/context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist/react/components/batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist/dismiss/dist/index.js                           1.30 kB │ gzip: 0.63 kB
ℹ dist/react/lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist/react/components/batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist/react/idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist/react/components/facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist/page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist/react/batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist/react/components/pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist/react/index.d.ts                                5.80 kB │ gzip: 1.36 kB
ℹ dist/index.d.ts                                      2.92 kB │ gzip: 1.16 kB
ℹ dist/types.d.ts                                      9.60 kB │ gzip: 3.28 kB
ℹ dist/react/use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist/react/use-responsive-batches.d.ts               5.75 kB │ gzip: 2.28 kB
ℹ dist/react/components/responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist/react/components/pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist/react/components/batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist/paged.d.ts                                      4.98 kB │ gzip: 1.73 kB
ℹ dist/index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist/react/components/pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist/pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist/react/pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist/react/components/lazy-batch-pagination.d.ts     3.98 kB │ gzip: 1.50 kB
ℹ dist/react/components/facet-options-parts.d.ts       3.75 kB │ gzip: 1.29 kB
ℹ dist/batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist/reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist/react/components/sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist/react/use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist/react/components/page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist/react/components/facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist/react/use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist/react/components/listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist/react/use-idle-preload.d.ts                     1.77 kB │ gzip: 0.73 kB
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
ℹ 78 files, total: 297.26 kB
✔ Build complete in 610ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing b6db870eeab13d89
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/scaffold/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    126.76 kB │ gzip: 35.96 kB
ℹ dist/index.d.ts   27.13 kB │ gzip:  7.28 kB
ℹ 2 files, total: 153.89 kB
✔ Build complete in 314ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bcdd1d31336027f8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/codegen/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    128.33 kB │ gzip: 31.96 kB
ℹ dist/index.d.ts    6.10 kB │ gzip:  2.51 kB
ℹ 2 files, total: 134.43 kB
✔ Build complete in 290ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 81496dbfe01ec343
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/pagefind/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    17.40 kB │ gzip: 6.51 kB
ℹ dist/index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 20.33 kB
✔ Build complete in 155ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 2a16a7b0d694ee9e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/content-collections/tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                 35.83 kB │ gzip: 11.32 kB
ℹ dist/llms.js                   9.58 kB │ gzip:  3.56 kB
ℹ dist/shiki.js                  6.87 kB │ gzip:  2.62 kB
ℹ dist/images.js                 4.20 kB │ gzip:  1.82 kB
ℹ dist/mdx-worker.js             1.11 kB │ gzip:  0.57 kB
ℹ dist/config.js                 0.30 kB │ gzip:  0.22 kB
ℹ dist/config-a7273273.js       51.66 kB │ gzip: 16.22 kB
ℹ dist/footnotes-72843efc.js    12.04 kB │ gzip:  4.59 kB
ℹ dist/image-files-268517f0.js   3.66 kB │ gzip:  1.63 kB
ℹ dist/session-96998a21.js       2.08 kB │ gzip:  0.97 kB
ℹ dist/shiki.d.ts                4.64 kB │ gzip:  1.87 kB
ℹ dist/llms.d.ts                 1.77 kB │ gzip:  0.82 kB
ℹ dist/index.d.ts                1.59 kB │ gzip:  0.72 kB
ℹ dist/config.d.ts               1.36 kB │ gzip:  0.48 kB
ℹ dist/images.d.ts               1.19 kB │ gzip:  0.67 kB
ℹ dist/mdx-worker.d.ts           0.01 kB │ gzip:  0.03 kB
ℹ dist/mdx-42826cf7.d.ts        16.29 kB │ gzip:  5.08 kB
ℹ dist/config-21a921e2.d.ts      8.35 kB │ gzip:  2.94 kB
ℹ dist/headings-99ef189e.d.ts    1.42 kB │ gzip:  0.71 kB
ℹ 19 files, total: 163.94 kB
✔ Build complete in 385ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 0cb7b3addd04b035
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/visual-effects/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist/confetti-engine.js          8.38 kB │ gzip: 2.78 kB
ℹ dist/sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist/reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist/hearts.js                   3.75 kB │ gzip: 1.64 kB
ℹ dist/cursor-glow.js              3.25 kB │ gzip: 1.27 kB
ℹ dist/site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist/whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist/confetti.js                 2.94 kB │ gzip: 1.20 kB
ℹ dist/effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist/backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist/collector.js                1.95 kB │ gzip: 0.93 kB
ℹ dist/media.js                    0.10 kB │ gzip: 0.11 kB
ℹ dist/index.d.ts                  2.63 kB │ gzip: 1.11 kB
ℹ dist/reveal.d.ts                 3.58 kB │ gzip: 1.49 kB
ℹ dist/backdrop.d.ts               2.58 kB │ gzip: 1.16 kB
ℹ dist/hearts.d.ts                 2.06 kB │ gzip: 1.01 kB
ℹ dist/whirl.d.ts                  1.68 kB │ gzip: 0.84 kB
ℹ dist/confetti.d.ts               1.42 kB │ gzip: 0.70 kB
ℹ dist/effects.d.ts                1.26 kB │ gzip: 0.65 kB
ℹ dist/cursor-glow.d.ts            1.11 kB │ gzip: 0.60 kB
ℹ dist/sparkles.d.ts               1.04 kB │ gzip: 0.58 kB
ℹ dist/site-theme-transition.d.ts  0.88 kB │ gzip: 0.34 kB
ℹ dist/collector.d.ts              0.84 kB │ gzip: 0.47 kB
ℹ 24 files, total: 64.15 kB
✔ Build complete in 352ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 28b348dfe6519ee8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/site/tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/blog.js               24.55 kB │ gzip:  7.47 kB
ℹ dist/index.js               1.39 kB │ gzip:  0.64 kB
ℹ dist/src-d3155247.js      105.71 kB │ gzip: 31.27 kB
ℹ dist/blog.d.ts             24.87 kB │ gzip:  6.37 kB
ℹ dist/index.d.ts             5.01 kB │ gzip:  1.54 kB
ℹ dist/index-5fcfc4a8.d.ts   74.79 kB │ gzip: 19.85 kB
ℹ 6 files, total: 236.32 kB
✔ Build complete in 316ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing fbf541587c014405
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
ℹ dist/main-1d947499.js         179.31 kB │ gzip: 52.52 kB
ℹ dist/usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist/index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist/next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist/bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist/usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist/next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 222.65 kB
✔ Build complete in 201ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 6813c88d1ca39c12
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/ui/tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/scripts.js                    9.13 kB │ gzip: 3.20 kB
ℹ dist/index.js                      2.74 kB │ gzip: 0.83 kB
ℹ dist/navbar.js                    21.15 kB │ gzip: 6.25 kB
ℹ dist/appearance-picker.js         20.69 kB │ gzip: 6.56 kB
ℹ dist/table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist/image-zoom.js                 9.39 kB │ gzip: 3.44 kB
ℹ dist/entry-card-tags.js            7.58 kB │ gzip: 2.74 kB
ℹ dist/locale-switcher.js            6.75 kB │ gzip: 2.52 kB
ℹ dist/entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist/mdx.js                        6.57 kB │ gzip: 2.18 kB
ℹ dist/post.js                       5.78 kB │ gzip: 1.76 kB
ℹ dist/entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist/accordion.js                  4.83 kB │ gzip: 1.77 kB
ℹ dist/code-tabs.js                  4.79 kB │ gzip: 2.02 kB
ℹ dist/lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist/brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist/callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist/dismiss/dist/react/index.js   3.88 kB │ gzip: 1.66 kB
ℹ dist/share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist/code-block.js                 3.79 kB │ gzip: 1.65 kB
ℹ dist/back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist/stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist/image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist/locale-switcher-menu.js       2.61 kB │ gzip: 1.10 kB
ℹ dist/scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist/series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist/browser.js                    2.06 kB │ gzip: 0.85 kB
ℹ dist/pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist/appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist/layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist/term-list.js                  1.85 kB │ gzip: 0.88 kB
ℹ dist/archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist/labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist/breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist/link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist/lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist/print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist/provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist/use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist/structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist/skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist/code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist/scripts.d.ts                  7.16 kB │ gzip: 2.26 kB
ℹ dist/index.d.ts                    6.93 kB │ gzip: 1.97 kB
ℹ dist/navbar.d.ts                   6.63 kB │ gzip: 2.69 kB
ℹ dist/mdx.d.ts                      5.25 kB │ gzip: 1.85 kB
ℹ dist/table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist/appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist/post.d.ts                     4.32 kB │ gzip: 1.33 kB
ℹ dist/entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist/accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist/series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist/pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist/callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist/breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist/layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist/image-zoom.d.ts               2.11 kB │ gzip: 0.99 kB
ℹ dist/scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist/lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist/skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist/code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist/locale-switcher-props.d.ts    1.55 kB │ gzip: 0.69 kB
ℹ dist/back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist/code-block.d.ts               1.49 kB │ gzip: 0.73 kB
ℹ dist/link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist/browser.d.ts                  1.38 kB │ gzip: 0.66 kB
ℹ dist/provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist/share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist/archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist/lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist/appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist/locale-switcher.d.ts          1.05 kB │ gzip: 0.52 kB
ℹ dist/term-list.d.ts                0.99 kB │ gzip: 0.48 kB
ℹ dist/entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist/structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist/print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist/use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist/entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist/code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist/brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 82 files, total: 287.78 kB
✔ Build complete in 267ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing d2f396b9e5f04be7
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/next16/tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/routes.js                    20.68 kB │ gzip: 6.07 kB
ℹ dist/kit/routes.js                17.10 kB │ gzip: 4.90 kB
ℹ dist/config.js                     9.64 kB │ gzip: 3.66 kB
ℹ dist/pages.js                      8.31 kB │ gzip: 2.62 kB
ℹ dist/facets.js                     8.19 kB │ gzip: 2.89 kB
ℹ dist/listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist/index.js                      6.65 kB │ gzip: 2.50 kB
ℹ dist/kit/messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist/images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist/kit/lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist/themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist/kit/blog.js                   1.20 kB │ gzip: 0.35 kB
ℹ dist/kit/index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist/kit/sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist/kit/lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist/kit/header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist/build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist/kit/mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist/kit/create-blog.js           23.66 kB │ gzip: 6.13 kB
ℹ dist/kit/blog-listing-views.js    18.01 kB │ gzip: 5.32 kB
ℹ dist/kit/create-site.js           13.83 kB │ gzip: 4.58 kB
ℹ dist/kit/next-interop.js          10.16 kB │ gzip: 3.47 kB
ℹ dist/kit/blog-pages.js             9.30 kB │ gzip: 2.57 kB
ℹ dist/kit/archive-list.js           9.25 kB │ gzip: 3.24 kB
ℹ dist/kit/blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist/kit/create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist/kit/blog-views.js             6.65 kB │ gzip: 2.32 kB
ℹ dist/kit/header-bar.js             4.85 kB │ gzip: 1.80 kB
ℹ dist/kit/entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist/kit/blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist/kit/mdx-components.js         3.94 kB │ gzip: 1.64 kB
ℹ dist/kit/section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist/kit/section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist/kit/error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist/kit/section-list.js           3.21 kB │ gzip: 1.16 kB
ℹ dist/kit/blog-post.js              3.03 kB │ gzip: 1.11 kB
ℹ dist/kit/site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist/kit/locale-document.js        2.86 kB │ gzip: 1.11 kB
ℹ dist/kit/site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist/kit/site-header.js            2.17 kB │ gzip: 0.89 kB
ℹ dist/kit/ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist/kit/pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist/kit/archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist/kit/global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist/kit/loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist/kit/post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist/feed-posts.js                 0.69 kB │ gzip: 0.43 kB
ℹ dist/kit/routes.d.ts              29.25 kB │ gzip: 6.27 kB
ℹ dist/routes.d.ts                  17.75 kB │ gzip: 4.01 kB
ℹ dist/pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist/kit/messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist/listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist/config.d.ts                   5.86 kB │ gzip: 2.06 kB
ℹ dist/images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist/index.d.ts                    4.11 kB │ gzip: 1.55 kB
ℹ dist/facets.d.ts                   3.75 kB │ gzip: 1.42 kB
ℹ dist/kit/blog.d.ts                 3.32 kB │ gzip: 0.83 kB
ℹ dist/themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist/kit/index.d.ts                2.42 kB │ gzip: 0.71 kB
ℹ dist/kit/sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist/kit/lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist/kit/lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist/kit/header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist/build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist/kit/mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist/kit/create-site.d.ts         15.31 kB │ gzip: 4.92 kB
ℹ dist/kit/blog-pages.d.ts          11.52 kB │ gzip: 2.72 kB
ℹ dist/kit/blog-listing-views.d.ts   7.47 kB │ gzip: 2.57 kB
ℹ dist/kit/blog-views.d.ts           6.01 kB │ gzip: 1.61 kB
ℹ dist/kit/create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist/kit/entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist/kit/site-header.d.ts          4.95 kB │ gzip: 1.79 kB
ℹ dist/kit/blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist/kit/create-blog.d.ts          4.78 kB │ gzip: 1.56 kB
ℹ dist/kit/header-bar.d.ts           4.57 kB │ gzip: 1.64 kB
ℹ dist/kit/blog-post.d.ts            4.49 kB │ gzip: 1.42 kB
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
ℹ dist/feed-posts.d.ts               1.05 kB │ gzip: 0.61 kB
ℹ dist/kit/ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 92 files, total: 464.46 kB
✔ Build complete in 275ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    3.871s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 11821 ms

0 errors, 27 warnings, 31 info in 34 files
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
    ▲ 1457 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/blog/empire/chronicles/en/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 42142 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 42112 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 42168 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 46379 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 46345 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 46397 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 46337 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 46343 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 42095 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/imperial-firewall-ordinance-corsican-citizenship-granted-to-typescript.mdx
    ▲ this article has 46398 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/how-to-catch-coppa.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 42083 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/raising-castagna-in-the-maquis.mdx
    ▲ this article has 42000 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/how-to-catch-coppa.mdx
    ▲ this article has 46335 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 46334 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/raising-castagna-in-the-maquis.mdx
    ▲ this article has 46236 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/brocciu-fritters-dish-of-state.mdx
    ▲ this article has 46400 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/fiadone-dish-of-state.mdx
    ▲ this article has 42080 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 42086 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/fiadone-dish-of-state.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  landingPages (collection)
    ▲ 2 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  pages (collection)
    ▲ 48 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/pages/docs/configuration.mdx
    ▲ this article has 53515 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/pages/en/docs/configuration.mdx
    ▲ this article has 50368 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  tags (taxonomy)
    ℹ taxonomy pages under /tags have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1562 written · 0 unchanged · 0 removed · 9260 ms
Done
✓ Running next.config.ts took 21.6s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 19.0s
  Running TypeScript ...
  Finished TypeScript in 9.1s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4361) ...
  Generating static pages using 3 workers (1090/4361) 
  Generating static pages using 3 workers (2180/4361) 
  Generating static pages using 3 workers (3270/4361) 
✓ Generating static pages using 3 workers (4361/4361) in 32.7s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/archive
│ └ ● [+92 more paths]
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
├ ƒ /[locale]/feed.json
├ ƒ /[locale]/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/academy/linting
│ ├ ● /fr/listing/academy/typescript
│ ├ ● /fr/listing/court/banquets
│ └ ● [+220 more paths]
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
│ └ ● [+39 more paths]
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
│ └ ● [+23 more paths]
├   /[locale]/series/[...url]
│ ├ ● /en/series/type-discipline
│ ├ ● /en/series/vigil-tales
│ ├ ● /fr/series/type-discipline
│ └ ● /fr/series/vigil-tales
├   /[locale]/tag-listing/[...term]
│ ├ ● /en/tag-listing/accordion
│ ├ ● /en/tag-listing/bagpipes
│ ├ ● /en/tag-listing/balalaika
│ └ ● [+125 more paths]
├   /[locale]/tags
│ ├ ● /fr/tags
│ └ ● /en/tags
├   /[locale]/tags/[...url]
│ ├ ● /en/tags/accordion
│ ├ ● /en/tags/accordion/page/2
│ ├ ● /en/tags/accordion/page/3
│ └ ● [+288 more paths]
├ ○ /apple-icon.png
├ ○ /icon.svg
├ ○ /manifest.webmanifest
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand

figatellultimate search
✓ en: 748 pages, 244653 words · fr: 777 pages, 297203 words · 4 not searchable
Done: public/pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 8715   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 2270   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 2270   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 4540   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 11266  │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 4540   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Index of the blog root'                                │ 2      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Site icon'                                             │ 7      │ 'Passed' │
│ 16      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 47     │ 'Passed' │
│ 17      │ 'Navigation'    │ 'List of the tags'                                      │ 73     │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Navbar and locale links'                               │ 11353  │ 'Passed' │
│ 19      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 20      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 21      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 22      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 23      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 25      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3042   │ 'Passed' │
│ 26      │ 'Accessibility' │ 'Semantic heading order'                                │ 2270   │ 'Passed' │
│ 27      │ 'Content'       │ 'Author and tag pages, and pagination'                  │ 7368   │ 'Passed' │
│ 28      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 29      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7496   │ 'Passed' │
│ 30      │ 'Images'        │ 'Prerendered content images'                            │ 1530   │ 'Passed' │
│ 31      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4938   │ 'Passed' │
│ 32      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 33      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 34      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 35      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 36      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 37      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 2273   │ 'Passed' │
│ 38      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 39      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4614   │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 90     │ 'Passed' │
│ 41      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 42      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 12     │ 'Passed' │
│ 43      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 2278   │ 'Passed' │
│ 44      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 45      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 46      │ 'Content'       │ 'Home and section headings'                             │ 10     │ 'Passed' │
│ 47      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 48      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 49      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 6810   │ 'Passed' │
│ 50      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 2349   │ 'Passed' │
│ 51      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 52      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 53      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 54      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 55      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 56      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 57      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 58      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1530   │ 'Passed' │
│ 59      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 60      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
108367 assertions across 61 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬──────────────────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                                            │ Checks │ Result   │
├─────────┼─────────────────┼──────────────────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                                │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                                  │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'                             │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'                         │ 20     │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'                            │ 3      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                                         │ 9      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                                    │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                                          │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Overview tables share a column boundary'                            │ 2      │ 'Passed' │
│ 9       │ 'Content'       │ 'Series disclosure state per page'                                   │ 4      │ 'Passed' │
│ 10      │ 'Effects'       │ 'Corsicamon stacking'                                                │ 2      │ 'Passed' │
│ 11      │ 'Navigation'    │ 'A post, its tag and the list of the tags'                           │ 9      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Filters applied before the index loads'                             │ 3      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Blog root filtered by its address'                                  │ 9      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Posts loaded on scroll on a phone'                                  │ 45     │ 'Passed' │
│ 15      │ 'Listings'      │ 'Server and browser card parity'                                     │ 1      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Lazy chunks for large listings'                                     │ 5      │ 'Passed' │
│ 17      │ 'Listings'      │ 'Page prefetch'                                                      │ 1      │ 'Passed' │
│ 18      │ 'Listings'      │ 'Listing batch navigation and Back'                                  │ 7      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category batch navigation'                                          │ 4      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Prefetched navigation from a category'                              │ 2      │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Responsive navbar fits one line'                                    │ 3      │ 'Passed' │
│ 22      │ 'Accessibility' │ 'Keyboard stops in code and tables'                                  │ 4      │ 'Passed' │
│ 23      │ 'Listings'      │ 'Facet controls'                                                     │ 1      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Compact pagination links'                                           │ 1      │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Right-to-left layout'                                               │ 4      │ 'Passed' │
│ 26      │ 'Images'        │ 'Zoom image preloads on hover'                                       │ 2      │ 'Passed' │
│ 27      │ 'Images'        │ 'Zoom left open, Back and Forward'                                   │ 3      │ 'Passed' │
│ 28      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'                          │ 20     │ 'Passed' │
│ 29      │ 'Accessibility' │ 'Appearance picker passes axe'                                       │ 1      │ 'Passed' │
│ 30      │ 'Headers'       │ 'Content security policy in the browser'                             │ 1      │ 'Passed' │
│ 31      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'                          │ 1      │ 'Passed' │
│ 32      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 33      │ 'Appearance'    │ 'Tailwind palette and brightness'                                    │ 1      │ 'Passed' │
│ 34      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 36      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 37      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 38      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Passed' │
│ 39      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 40      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 42      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 43      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Passed' │
│ 44      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 45      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 46      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 47      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 48      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 49      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 50      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 51      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 52      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 53      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 54      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 55      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 56      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 57      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 60      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 61      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 62      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 63      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 64      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 65      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 67      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 68      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 71      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 72      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 73      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 74      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 75      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 76      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 77      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 78      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 79      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 80      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 81      │ 'Accessibility' │ 'No sideways scroll at any width'                                    │ 44     │ 'Passed' │
│ 82      │ 'Accessibility' │ 'Text twice as large on a phone'                                     │ 22     │ 'Passed' │
│ 83      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 84      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 85      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 86      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 87      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 88      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Failed' │
│ 89      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 90      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 91      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 92      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 93      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 94      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 95      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 96      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 97      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 98      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 99      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 100     │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 101     │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 102     │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1152 assertions across 103 criteria.
✖ 1 problem(s):
  - Mobile scroll after links, history and anchors: WebKit Back after button: expected scrollY 5561 ±2, observed 5242 at http://localhost:3198/
[ELIFECYCLE] Command failed with exit code 1.
Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL

  × "pnpm recursive run" failed in /__w/figatellultimate/figatellultimate/
  │ examples/next


```

</details>
# Example app: Linux, Cache Components

- results: 2 passed, 1 failed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✖ |

## Content and rendering

| Locale | Mounted URLs | Blog entries |
| --- | ---: | ---: |
| en | 1114 | 725 |
| fr | 1156 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 2270 |
| Routes in the prerender manifest | 4357 |
| Fully static routes | 4357 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip | Brotli (quality 3) |
| --- | ---: | ---: | ---: | ---: |
| Prerendered HTML | 2333 | 207821.1 KiB | 39698.6 KiB | 37151.2 KiB |
| Client JavaScript | 56 | 1252.6 KiB | 418.1 KiB | 432.7 KiB |
| CSS | 1 | 213.0 KiB | 36.3 KiB | 39.5 KiB |
| Search indexes | 1610 | 4117.8 KiB | 3371.2 KiB | 3354.8 KiB |

## Static acceptance

- 61 criteria, 108367 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 8715 | Passed |
| Rendering | Mounted URLs are prerendered | 2270 | Passed |
| Metadata | Canonical URLs | 2270 | Passed |
| Accessibility | Skip link and main landmark | 4540 | Passed |
| Metadata | Language alternates and x-default | 11266 | Passed |
| Metadata | Open Graph and publication dates | 4540 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Index of the blog root | 2 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 7 | Passed |
| Metadata | Mounted URLs in sitemap | 47 | Passed |
| Navigation | List of the tags | 73 | Passed |
| Navigation | Navbar and locale links | 11353 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3042 | Passed |
| Accessibility | Semantic heading order | 2270 | Passed |
| Content | Author and tag pages, and pagination | 7368 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7496 | Passed |
| Images | Prerendered content images | 1530 | Passed |
| MDX | Code highlighting and copy controls | 4938 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 2273 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4614 | Passed |
| Discovery | Localized llms.txt and Markdown links | 90 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 12 | Passed |
| Effects | Desktop effects outside prerendered HTML | 2278 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 10 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 6810 | Passed |
| Images | Optimized images and responsive preloads | 2349 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1530 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 103 criteria, 1152 assertions executed
- Results available for the checks the script completed.

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 20 | Passed |
| Navigation | Archive scroll during client navigation | 3 | Passed |
| Navigation | Repeated history traversal | 9 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Overview tables share a column boundary | 2 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Navigation | A post, its tag and the list of the tags | 9 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Blog root filtered by its address | 9 | Passed |
| Listings | Posts loaded on scroll on a phone | 45 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 7 | Passed |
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
| Navigation | One navbar height on every page | 2 | Passed |
| Content | Home branding in both layouts | 197 | Failed |
| Effects | Parade and reduced motion | 28 | Passed |
| Content | The closing band fills the end of the page | 4 | Passed |
| Effects | Scrolling past the call to action starts no confetti | 1 | Passed |
| Effects | The pretend chat leaves the page where it is | 1 | Passed |
| Effects | The TV clip dies away over the next page | 1 | Failed |
| Effects | A card preview interrupted by swipe | 2 | Passed |
| Effects | A card preview interrupted by arrow | 3 | Passed |
| Effects | Card labels and a reveal interrupted by the reader | 8 | Passed |
| Effects | A Corsicamon gives its card | 26 | Passed |
| Effects | The music fades out over the next page | 5 | Passed |
| Effects | The TV clip cut when it is scrolled away or muted | 4 | Passed |
| Effects | A walker caught and dropped elsewhere | 9 | Passed |
| Effects | Walkers follow their band when a question opens | 5 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Content | Folded text without scripts and on paper | 6 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions that turn over | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 4 | Passed |
| Listings | Responsive controls follow the effective batch mode | 3 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Listings | Filtered registry initial load CLS | 4 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 27 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 10 | Passed |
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
| Navigation | Mobile scroll after links, history and anchors | 62 | Passed |
| Navigation | Long list, link and Back in WebKit | 4 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Field contrast follows the visible text and skips empty rectangles | 2 | Passed |
| Accessibility | Full pages pass axe | 152 | Passed |
| Accessibility | Code contrast across themes | 26 | Passed |
| Footer | Desktop Reveal and responsive controls | 25 | Passed |
| Listings | Documentation batches and pagination | 21 | Passed |
| Listings | Archive batches, years and pagination | 15 | Passed |
| Listings | Archive controls on arrival | 12 | Passed |
| Layout | Archive controls on a phone | 3 | Passed |
| Layout | Short listings at the top in full width | 1 | Passed |
| Accessibility | Navbar keyboard navigation | 13 | Passed |
| Navigation | Localized 404 status and links | 14 | Passed |

### Details

| Criterion | Problem or reason |
| --- | --- |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1440 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1280 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1024 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 390 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 320 |
| The TV clip dies away over the next page | /: the TV clip is cut by a change of page, or outlives it ({"heardUntil":0,"slowest":1,"paused":true,"path":"/docs/installation"}) |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects
   • Running build in 18 packages
   • Remote caching disabled

::group::@figatellultimate/use-intl:build
cache miss, executing cd10fd1f6dde7c20
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/use-intl/tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/format.js            7.31 kB │ gzip: 2.65 kB
ℹ dist/precompile.js        5.58 kB │ gzip: 1.99 kB
ℹ dist/index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist/react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist/precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist/index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist/format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist/react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist/types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 27.29 kB
✔ Build complete in 445ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing ea9070910d9bfb39
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/dismiss/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/react/index.js    6.19 kB │ gzip: 2.49 kB
ℹ dist/index.js          3.08 kB │ gzip: 1.37 kB
ℹ dist/index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist/react/index.d.ts  3.35 kB │ gzip: 1.39 kB
ℹ 4 files, total: 16.36 kB
✔ Build complete in 346ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing 1a4de1ddadca6aa0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/toc/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    11.82 kB │ gzip: 3.93 kB
ℹ dist/index.d.ts  11.31 kB │ gzip: 3.52 kB
ℹ 2 files, total: 23.13 kB
✔ Build complete in 446ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing 16e6edca311b46a3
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
✔ Build complete in 318ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing b0133d9d20c096e6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/core/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    253.42 kB │ gzip: 70.32 kB
ℹ dist/index.d.ts  138.91 kB │ gzip: 36.67 kB
ℹ 2 files, total: 392.33 kB
✔ Build complete in 856ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 2191130c2034b1ee
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/messages/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    27.16 kB │ gzip: 8.21 kB
ℹ dist/index.d.ts  10.74 kB │ gzip: 2.96 kB
ℹ 2 files, total: 37.90 kB
✔ Build complete in 415ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing e9ee85ad4331614f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/fs-node/tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js         23.63 kB │ gzip: 8.01 kB
ℹ dist/next-build.js     5.10 kB │ gzip: 2.09 kB
ℹ dist/index.d.ts        6.20 kB │ gzip: 2.20 kB
ℹ dist/next-build.d.ts   1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 36.21 kB
✔ Build complete in 395ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing b47ecc7c828e1d9d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/facets/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                                       14.02 kB │ gzip: 4.85 kB
ℹ dist/react/index.js                                  3.01 kB │ gzip: 0.75 kB
ℹ dist/react/components/facet-options-parts.js        13.95 kB │ gzip: 4.28 kB
ℹ dist/react/use-paged-collection.js                  11.93 kB │ gzip: 3.88 kB
ℹ dist/react/components/pagination-links.js           11.49 kB │ gzip: 3.65 kB
ℹ dist/react/use-responsive-batches.js                 9.19 kB │ gzip: 3.14 kB
ℹ dist/react/use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist/react/components/batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist/dismiss/dist/react/index.js                     6.14 kB │ gzip: 2.48 kB
ℹ dist/react/components/sort-select.js                 6.13 kB │ gzip: 2.11 kB
ℹ dist/react/components/listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist/react/components/facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist/react/components/responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist/index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist/paged.js                                        4.92 kB │ gzip: 1.82 kB
ℹ dist/codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist/react/use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist/pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist/reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist/batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist/react/use-faceted-collection.js                 3.85 kB │ gzip: 1.54 kB
ℹ dist/react/components/page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist/react/components/pagination-ellipsis.js         3.58 kB │ gzip: 1.50 kB
ℹ dist/react/components/lazy-batch-pagination.js       3.34 kB │ gzip: 1.16 kB
ℹ dist/react/use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist/react/lazy-module.js                            2.48 kB │ gzip: 1.17 kB
ℹ dist/react/menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist/react/pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist/react/media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist/react/use-idle-preload.js                       1.92 kB │ gzip: 0.85 kB
ℹ dist/react/components/facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist/react/components/pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist/react/components/context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist/react/components/batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist/dismiss/dist/index.js                           1.30 kB │ gzip: 0.63 kB
ℹ dist/react/lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist/react/components/batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist/react/idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist/react/components/facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist/page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist/react/batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist/react/components/pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist/react/index.d.ts                                5.80 kB │ gzip: 1.36 kB
ℹ dist/index.d.ts                                      2.92 kB │ gzip: 1.16 kB
ℹ dist/types.d.ts                                      9.60 kB │ gzip: 3.28 kB
ℹ dist/react/use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist/react/use-responsive-batches.d.ts               5.75 kB │ gzip: 2.28 kB
ℹ dist/react/components/responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist/react/components/pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist/react/components/batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist/paged.d.ts                                      4.98 kB │ gzip: 1.73 kB
ℹ dist/index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist/react/components/pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist/pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist/react/pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist/react/components/lazy-batch-pagination.d.ts     3.98 kB │ gzip: 1.50 kB
ℹ dist/react/components/facet-options-parts.d.ts       3.75 kB │ gzip: 1.29 kB
ℹ dist/batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist/reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist/react/components/sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist/react/use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist/react/components/page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist/react/components/facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist/react/use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist/react/components/listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist/react/use-idle-preload.d.ts                     1.77 kB │ gzip: 0.73 kB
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
ℹ 78 files, total: 297.26 kB
✔ Build complete in 1018ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing a685b32499f52ee6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/search/tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                       15.42 kB │ gzip:  5.42 kB
ℹ dist/react/scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist/react/index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist/react/search-box.js            37.07 kB │ gzip: 10.65 kB
ℹ dist/react/search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist/dismiss/dist/react/index.js     6.14 kB │ gzip:  2.48 kB
ℹ dist/react/use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist/react/search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist/react/media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist/dismiss/dist/index.js           1.30 kB │ gzip:  0.63 kB
ℹ dist/react/searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist/safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist/react/grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist/index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist/react/scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist/react/index.d.ts                1.62 kB │ gzip:  0.45 kB
ℹ dist/react/search-box.d.ts          13.13 kB │ gzip:  4.30 kB
ℹ dist/react/search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist/react/search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist/react/use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist/react/searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 112.14 kB
✔ Build complete in 502ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing b6db870eeab13d89
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/scaffold/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    126.76 kB │ gzip: 35.96 kB
ℹ dist/index.d.ts   27.13 kB │ gzip:  7.28 kB
ℹ 2 files, total: 153.89 kB
✔ Build complete in 512ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bcdd1d31336027f8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/codegen/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    128.33 kB │ gzip: 31.96 kB
ℹ dist/index.d.ts    6.10 kB │ gzip:  2.51 kB
ℹ 2 files, total: 134.43 kB
✔ Build complete in 356ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 81496dbfe01ec343
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/pagefind/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js    17.40 kB │ gzip: 6.51 kB
ℹ dist/index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 20.33 kB
✔ Build complete in 188ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 2a16a7b0d694ee9e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/content-collections/tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                 35.83 kB │ gzip: 11.32 kB
ℹ dist/llms.js                   9.58 kB │ gzip:  3.56 kB
ℹ dist/shiki.js                  6.87 kB │ gzip:  2.62 kB
ℹ dist/images.js                 4.20 kB │ gzip:  1.82 kB
ℹ dist/mdx-worker.js             1.11 kB │ gzip:  0.57 kB
ℹ dist/config.js                 0.30 kB │ gzip:  0.22 kB
ℹ dist/config-a7273273.js       51.66 kB │ gzip: 16.22 kB
ℹ dist/footnotes-72843efc.js    12.04 kB │ gzip:  4.59 kB
ℹ dist/image-files-268517f0.js   3.66 kB │ gzip:  1.63 kB
ℹ dist/session-96998a21.js       2.08 kB │ gzip:  0.97 kB
ℹ dist/shiki.d.ts                4.64 kB │ gzip:  1.87 kB
ℹ dist/llms.d.ts                 1.77 kB │ gzip:  0.82 kB
ℹ dist/index.d.ts                1.59 kB │ gzip:  0.72 kB
ℹ dist/config.d.ts               1.36 kB │ gzip:  0.48 kB
ℹ dist/images.d.ts               1.19 kB │ gzip:  0.67 kB
ℹ dist/mdx-worker.d.ts           0.01 kB │ gzip:  0.03 kB
ℹ dist/mdx-42826cf7.d.ts        16.29 kB │ gzip:  5.08 kB
ℹ dist/config-21a921e2.d.ts      8.35 kB │ gzip:  2.94 kB
ℹ dist/headings-99ef189e.d.ts    1.42 kB │ gzip:  0.71 kB
ℹ 19 files, total: 163.94 kB
✔ Build complete in 426ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 28b348dfe6519ee8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/site/tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/blog.js               24.55 kB │ gzip:  7.47 kB
ℹ dist/index.js               1.39 kB │ gzip:  0.64 kB
ℹ dist/src-d3155247.js      105.71 kB │ gzip: 31.27 kB
ℹ dist/blog.d.ts             24.87 kB │ gzip:  6.37 kB
ℹ dist/index.d.ts             5.01 kB │ gzip:  1.54 kB
ℹ dist/index-5fcfc4a8.d.ts   74.79 kB │ gzip: 19.85 kB
ℹ 6 files, total: 236.32 kB
✔ Build complete in 408ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 0cb7b3addd04b035
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/visual-effects/tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist/confetti-engine.js          8.38 kB │ gzip: 2.78 kB
ℹ dist/sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist/reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist/hearts.js                   3.75 kB │ gzip: 1.64 kB
ℹ dist/cursor-glow.js              3.25 kB │ gzip: 1.27 kB
ℹ dist/site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist/whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist/confetti.js                 2.94 kB │ gzip: 1.20 kB
ℹ dist/effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist/backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist/collector.js                1.95 kB │ gzip: 0.93 kB
ℹ dist/media.js                    0.10 kB │ gzip: 0.11 kB
ℹ dist/index.d.ts                  2.63 kB │ gzip: 1.11 kB
ℹ dist/reveal.d.ts                 3.58 kB │ gzip: 1.49 kB
ℹ dist/backdrop.d.ts               2.58 kB │ gzip: 1.16 kB
ℹ dist/hearts.d.ts                 2.06 kB │ gzip: 1.01 kB
ℹ dist/whirl.d.ts                  1.68 kB │ gzip: 0.84 kB
ℹ dist/confetti.d.ts               1.42 kB │ gzip: 0.70 kB
ℹ dist/effects.d.ts                1.26 kB │ gzip: 0.65 kB
ℹ dist/cursor-glow.d.ts            1.11 kB │ gzip: 0.60 kB
ℹ dist/sparkles.d.ts               1.04 kB │ gzip: 0.58 kB
ℹ dist/site-theme-transition.d.ts  0.88 kB │ gzip: 0.34 kB
ℹ dist/collector.d.ts              0.84 kB │ gzip: 0.47 kB
ℹ 24 files, total: 64.15 kB
✔ Build complete in 296ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing fbf541587c014405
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
ℹ dist/main-1d947499.js         179.31 kB │ gzip: 52.52 kB
ℹ dist/usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist/index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist/next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist/bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist/usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist/next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 222.65 kB
✔ Build complete in 235ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 6813c88d1ca39c12
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/ui/tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/scripts.js                    9.13 kB │ gzip: 3.20 kB
ℹ dist/index.js                      2.74 kB │ gzip: 0.83 kB
ℹ dist/navbar.js                    21.15 kB │ gzip: 6.25 kB
ℹ dist/appearance-picker.js         20.69 kB │ gzip: 6.56 kB
ℹ dist/table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist/image-zoom.js                 9.39 kB │ gzip: 3.44 kB
ℹ dist/entry-card-tags.js            7.58 kB │ gzip: 2.74 kB
ℹ dist/locale-switcher.js            6.75 kB │ gzip: 2.52 kB
ℹ dist/entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist/mdx.js                        6.57 kB │ gzip: 2.18 kB
ℹ dist/post.js                       5.78 kB │ gzip: 1.76 kB
ℹ dist/entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist/accordion.js                  4.83 kB │ gzip: 1.77 kB
ℹ dist/code-tabs.js                  4.79 kB │ gzip: 2.02 kB
ℹ dist/lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist/brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist/callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist/dismiss/dist/react/index.js   3.88 kB │ gzip: 1.66 kB
ℹ dist/share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist/code-block.js                 3.79 kB │ gzip: 1.65 kB
ℹ dist/back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist/stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist/image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist/locale-switcher-menu.js       2.61 kB │ gzip: 1.10 kB
ℹ dist/scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist/series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist/browser.js                    2.06 kB │ gzip: 0.85 kB
ℹ dist/pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist/appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist/layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist/term-list.js                  1.85 kB │ gzip: 0.88 kB
ℹ dist/archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist/labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist/breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist/link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist/lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist/print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist/provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist/use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist/structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist/skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist/code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist/scripts.d.ts                  7.16 kB │ gzip: 2.26 kB
ℹ dist/index.d.ts                    6.93 kB │ gzip: 1.97 kB
ℹ dist/navbar.d.ts                   6.63 kB │ gzip: 2.69 kB
ℹ dist/mdx.d.ts                      5.25 kB │ gzip: 1.85 kB
ℹ dist/table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist/appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist/post.d.ts                     4.32 kB │ gzip: 1.33 kB
ℹ dist/entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist/accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist/series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist/pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist/labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist/callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist/breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist/layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist/image-zoom.d.ts               2.11 kB │ gzip: 0.99 kB
ℹ dist/scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist/lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist/skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist/code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist/locale-switcher-props.d.ts    1.55 kB │ gzip: 0.69 kB
ℹ dist/back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist/code-block.d.ts               1.49 kB │ gzip: 0.73 kB
ℹ dist/link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist/browser.d.ts                  1.38 kB │ gzip: 0.66 kB
ℹ dist/provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist/share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist/archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist/lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist/appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist/locale-switcher.d.ts          1.05 kB │ gzip: 0.52 kB
ℹ dist/term-list.d.ts                0.99 kB │ gzip: 0.48 kB
ℹ dist/entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist/structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist/print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist/use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist/entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist/code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist/brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 82 files, total: 287.78 kB
✔ Build complete in 356ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing d2f396b9e5f04be7
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: /__w/figatellultimate/figatellultimate/packages/next16/tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist/routes.js                    20.68 kB │ gzip: 6.07 kB
ℹ dist/kit/routes.js                17.10 kB │ gzip: 4.90 kB
ℹ dist/config.js                     9.64 kB │ gzip: 3.66 kB
ℹ dist/pages.js                      8.31 kB │ gzip: 2.62 kB
ℹ dist/facets.js                     8.19 kB │ gzip: 2.89 kB
ℹ dist/listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist/index.js                      6.65 kB │ gzip: 2.50 kB
ℹ dist/kit/messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist/images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist/kit/lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist/themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist/kit/blog.js                   1.20 kB │ gzip: 0.35 kB
ℹ dist/kit/index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist/kit/sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist/kit/lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist/kit/header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist/build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist/kit/mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist/kit/create-blog.js           23.66 kB │ gzip: 6.13 kB
ℹ dist/kit/blog-listing-views.js    18.01 kB │ gzip: 5.32 kB
ℹ dist/kit/create-site.js           13.83 kB │ gzip: 4.58 kB
ℹ dist/kit/next-interop.js          10.16 kB │ gzip: 3.47 kB
ℹ dist/kit/blog-pages.js             9.30 kB │ gzip: 2.57 kB
ℹ dist/kit/archive-list.js           9.25 kB │ gzip: 3.24 kB
ℹ dist/kit/blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist/kit/create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist/kit/blog-views.js             6.65 kB │ gzip: 2.32 kB
ℹ dist/kit/header-bar.js             4.85 kB │ gzip: 1.80 kB
ℹ dist/kit/entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist/kit/blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist/kit/mdx-components.js         3.94 kB │ gzip: 1.64 kB
ℹ dist/kit/section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist/kit/section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist/kit/error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist/kit/section-list.js           3.21 kB │ gzip: 1.16 kB
ℹ dist/kit/blog-post.js              3.03 kB │ gzip: 1.11 kB
ℹ dist/kit/site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist/kit/locale-document.js        2.86 kB │ gzip: 1.11 kB
ℹ dist/kit/site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist/kit/site-header.js            2.17 kB │ gzip: 0.89 kB
ℹ dist/kit/ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist/kit/pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist/kit/archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist/kit/global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist/kit/loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist/kit/post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist/feed-posts.js                 0.69 kB │ gzip: 0.43 kB
ℹ dist/kit/routes.d.ts              29.25 kB │ gzip: 6.27 kB
ℹ dist/routes.d.ts                  17.75 kB │ gzip: 4.01 kB
ℹ dist/pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist/kit/messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist/listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist/config.d.ts                   5.86 kB │ gzip: 2.06 kB
ℹ dist/images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist/index.d.ts                    4.11 kB │ gzip: 1.55 kB
ℹ dist/facets.d.ts                   3.75 kB │ gzip: 1.42 kB
ℹ dist/kit/blog.d.ts                 3.32 kB │ gzip: 0.83 kB
ℹ dist/themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist/kit/index.d.ts                2.42 kB │ gzip: 0.71 kB
ℹ dist/kit/sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist/kit/lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist/kit/lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist/kit/header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist/build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist/kit/mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist/kit/create-site.d.ts         15.31 kB │ gzip: 4.92 kB
ℹ dist/kit/blog-pages.d.ts          11.52 kB │ gzip: 2.72 kB
ℹ dist/kit/blog-listing-views.d.ts   7.47 kB │ gzip: 2.57 kB
ℹ dist/kit/blog-views.d.ts           6.01 kB │ gzip: 1.61 kB
ℹ dist/kit/create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist/kit/entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist/kit/site-header.d.ts          4.95 kB │ gzip: 1.79 kB
ℹ dist/kit/blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist/kit/create-blog.d.ts          4.78 kB │ gzip: 1.56 kB
ℹ dist/kit/header-bar.d.ts           4.57 kB │ gzip: 1.64 kB
ℹ dist/kit/blog-post.d.ts            4.49 kB │ gzip: 1.42 kB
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
ℹ dist/feed-posts.d.ts               1.05 kB │ gzip: 0.61 kB
ℹ dist/kit/ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 92 files, total: 464.46 kB
✔ Build complete in 319ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    5.115s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 13642 ms

0 errors, 27 warnings, 31 info in 34 files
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
    ▲ 1457 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/blog/empire/chronicles/en/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 42142 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 42112 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 42168 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 46379 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 46345 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 46397 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 46337 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 46343 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 42095 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/imperial-firewall-ordinance-corsican-citizenship-granted-to-typescript.mdx
    ▲ this article has 46398 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/how-to-catch-coppa.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 42083 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/raising-castagna-in-the-maquis.mdx
    ▲ this article has 42000 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/how-to-catch-coppa.mdx
    ▲ this article has 46335 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 46334 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/raising-castagna-in-the-maquis.mdx
    ▲ this article has 46236 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/brocciu-fritters-dish-of-state.mdx
    ▲ this article has 46400 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/fiadone-dish-of-state.mdx
    ▲ this article has 42080 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 42086 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/fiadone-dish-of-state.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  landingPages (collection)
    ▲ 2 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  pages (collection)
    ▲ 48 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/pages/docs/configuration.mdx
    ▲ this article has 53515 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/pages/en/docs/configuration.mdx
    ▲ this article has 50368 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  tags (taxonomy)
    ℹ taxonomy pages under /tags have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1562 written · 0 unchanged · 0 removed · 10189 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 24.4s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 21.1s
  Running TypeScript ...
  Finished TypeScript in 10.7s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4381) ...
  Generating static pages using 3 workers (1095/4381) 
  Generating static pages using 3 workers (2190/4381) 
  Generating static pages using 3 workers (3285/4381) 
✓ Generating static pages using 3 workers (4381/4381) in 62s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ◐ /[locale]/[[...url]]
│ ├ ◐ /en/[[...url]]
│ ├ ○ /en
│ └ ◐ [+95 more paths]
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
├ ƒ /[locale]/feed.json
├ ƒ /[locale]/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/academy/linting
│ ├ ● /fr/listing/academy/typescript
│ ├ ● /fr/listing/court/banquets
│ └ ● [+220 more paths]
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
│ └ ● [+39 more paths]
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
│ └ ● [+23 more paths]
├   /[locale]/series/[...url]
│ ├ ◐ /[locale]/series/[...url]
│ ├ ◐ /en/series/[...url]
│ ├ ○ /en/series/type-discipline
│ └ ◐ [+4 more paths]
├   /[locale]/tag-listing/[...term]
│ ├ ● /en/tag-listing/accordion
│ ├ ● /en/tag-listing/bagpipes
│ ├ ● /en/tag-listing/balalaika
│ └ ● [+125 more paths]
├   /[locale]/tags
│ ├ ◐ /[locale]/tags
│ ├ ○ /fr/tags
│ └ ○ /en/tags
├   /[locale]/tags/[...url]
│ ├ ◐ /[locale]/tags/[...url]
│ ├ ◐ /en/tags/[...url]
│ ├ ○ /en/tags/accordion
│ └ ◐ [+291 more paths]
├ ○ /apple-icon.png
├ ○ /icon.svg
├ ○ /manifest.webmanifest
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
ƒ  (Dynamic)            server-rendered on demand

figatellultimate search
✓ en: 748 pages, 244653 words · fr: 777 pages, 297203 words · 4 not searchable
Done: public/pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 8715   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 2270   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 2270   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 4540   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 11266  │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 4540   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Index of the blog root'                                │ 2      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Site icon'                                             │ 7      │ 'Passed' │
│ 16      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 47     │ 'Passed' │
│ 17      │ 'Navigation'    │ 'List of the tags'                                      │ 73     │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Navbar and locale links'                               │ 11353  │ 'Passed' │
│ 19      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 20      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 21      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 22      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 23      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 25      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3042   │ 'Passed' │
│ 26      │ 'Accessibility' │ 'Semantic heading order'                                │ 2270   │ 'Passed' │
│ 27      │ 'Content'       │ 'Author and tag pages, and pagination'                  │ 7368   │ 'Passed' │
│ 28      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 29      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7496   │ 'Passed' │
│ 30      │ 'Images'        │ 'Prerendered content images'                            │ 1530   │ 'Passed' │
│ 31      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4938   │ 'Passed' │
│ 32      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 33      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 34      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 35      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 36      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 37      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 2273   │ 'Passed' │
│ 38      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 39      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4614   │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 90     │ 'Passed' │
│ 41      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 42      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 12     │ 'Passed' │
│ 43      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 2278   │ 'Passed' │
│ 44      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 45      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 46      │ 'Content'       │ 'Home and section headings'                             │ 10     │ 'Passed' │
│ 47      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 48      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 49      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 6810   │ 'Passed' │
│ 50      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 2349   │ 'Passed' │
│ 51      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 52      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 53      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 54      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 55      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 56      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 57      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 58      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1530   │ 'Passed' │
│ 59      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 60      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
108367 assertions across 61 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬──────────────────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                                            │ Checks │ Result   │
├─────────┼─────────────────┼──────────────────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                                │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                                  │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'                             │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'                         │ 20     │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'                            │ 3      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                                         │ 9      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                                    │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                                          │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Overview tables share a column boundary'                            │ 2      │ 'Passed' │
│ 9       │ 'Content'       │ 'Series disclosure state per page'                                   │ 4      │ 'Passed' │
│ 10      │ 'Effects'       │ 'Corsicamon stacking'                                                │ 2      │ 'Passed' │
│ 11      │ 'Navigation'    │ 'A post, its tag and the list of the tags'                           │ 9      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Filters applied before the index loads'                             │ 3      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Blog root filtered by its address'                                  │ 9      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Posts loaded on scroll on a phone'                                  │ 45     │ 'Passed' │
│ 15      │ 'Listings'      │ 'Server and browser card parity'                                     │ 1      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Lazy chunks for large listings'                                     │ 5      │ 'Passed' │
│ 17      │ 'Listings'      │ 'Page prefetch'                                                      │ 1      │ 'Passed' │
│ 18      │ 'Listings'      │ 'Listing batch navigation and Back'                                  │ 7      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category batch navigation'                                          │ 4      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Prefetched navigation from a category'                              │ 2      │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Responsive navbar fits one line'                                    │ 3      │ 'Passed' │
│ 22      │ 'Accessibility' │ 'Keyboard stops in code and tables'                                  │ 4      │ 'Passed' │
│ 23      │ 'Listings'      │ 'Facet controls'                                                     │ 1      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Compact pagination links'                                           │ 1      │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Right-to-left layout'                                               │ 4      │ 'Passed' │
│ 26      │ 'Images'        │ 'Zoom image preloads on hover'                                       │ 2      │ 'Passed' │
│ 27      │ 'Images'        │ 'Zoom left open, Back and Forward'                                   │ 3      │ 'Passed' │
│ 28      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'                          │ 20     │ 'Passed' │
│ 29      │ 'Accessibility' │ 'Appearance picker passes axe'                                       │ 1      │ 'Passed' │
│ 30      │ 'Headers'       │ 'Content security policy in the browser'                             │ 1      │ 'Passed' │
│ 31      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'                          │ 1      │ 'Passed' │
│ 32      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 33      │ 'Appearance'    │ 'Tailwind palette and brightness'                                    │ 1      │ 'Passed' │
│ 34      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 36      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 37      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 38      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Failed' │
│ 39      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 40      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 42      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 43      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Failed' │
│ 44      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 45      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 46      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 47      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 48      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 49      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 50      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 51      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 52      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 53      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 54      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 55      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 56      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 57      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 60      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 61      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 62      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 63      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 64      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 65      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 67      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 68      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 71      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 72      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 73      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 74      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 75      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 76      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 77      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 78      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 79      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 80      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 81      │ 'Accessibility' │ 'No sideways scroll at any width'                                    │ 44     │ 'Passed' │
│ 82      │ 'Accessibility' │ 'Text twice as large on a phone'                                     │ 22     │ 'Passed' │
│ 83      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 84      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 85      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 86      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 87      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 88      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Passed' │
│ 89      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 90      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 91      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 92      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 93      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 94      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 95      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 96      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 97      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 98      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 99      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 100     │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 101     │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 102     │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1152 assertions across 103 criteria.
✖ 6 problem(s):
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1440
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1280
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1024
  - Home branding in both layouts: scandola: unexpected license section or link destination at 390
  - Home branding in both layouts: scandola: unexpected license section or link destination at 320
  - The TV clip dies away over the next page: /: the TV clip is cut by a change of page, or outlives it ({"heardUntil":0,"slowest":1,"paused":true,"path":"/docs/installation"})
[ELIFECYCLE] Command failed with exit code 1.
Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL

  × "pnpm recursive run" failed in /__w/figatellultimate/figatellultimate/
  │ examples/next


```

</details>
# Example app: Windows

- results: 3 passed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✓ |

## Content and rendering

| Locale | Mounted URLs | Blog entries |
| --- | ---: | ---: |
| en | 1114 | 725 |
| fr | 1156 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 2270 |
| Routes in the prerender manifest | 4357 |
| Fully static routes | 4357 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip | Brotli (quality 3) |
| --- | ---: | ---: | ---: | ---: |
| Prerendered HTML | 2313 | 202822.4 KiB | 38451.6 KiB | 36602.4 KiB |
| Client JavaScript | 56 | 1250.1 KiB | 417.5 KiB | 432.1 KiB |
| CSS | 1 | 213.0 KiB | 36.3 KiB | 39.5 KiB |
| Search indexes | 1610 | 4121.1 KiB | 3371.3 KiB | 3355.0 KiB |

## Static acceptance

- 61 criteria, 108367 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 8715 | Passed |
| Rendering | Mounted URLs are prerendered | 2270 | Passed |
| Metadata | Canonical URLs | 2270 | Passed |
| Accessibility | Skip link and main landmark | 4540 | Passed |
| Metadata | Language alternates and x-default | 11266 | Passed |
| Metadata | Open Graph and publication dates | 4540 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Index of the blog root | 2 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 7 | Passed |
| Metadata | Mounted URLs in sitemap | 47 | Passed |
| Navigation | List of the tags | 73 | Passed |
| Navigation | Navbar and locale links | 11353 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3042 | Passed |
| Accessibility | Semantic heading order | 2270 | Passed |
| Content | Author and tag pages, and pagination | 7368 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7496 | Passed |
| Images | Prerendered content images | 1530 | Passed |
| MDX | Code highlighting and copy controls | 4938 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 2273 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4614 | Passed |
| Discovery | Localized llms.txt and Markdown links | 90 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 12 | Passed |
| Effects | Desktop effects outside prerendered HTML | 2278 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 10 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 6810 | Passed |
| Images | Optimized images and responsive preloads | 2349 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1530 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 103 criteria, 1152 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 20 | Passed |
| Navigation | Archive scroll during client navigation | 3 | Passed |
| Navigation | Repeated history traversal | 9 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Overview tables share a column boundary | 2 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Navigation | A post, its tag and the list of the tags | 9 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Blog root filtered by its address | 9 | Passed |
| Listings | Posts loaded on scroll on a phone | 45 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 7 | Passed |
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
| Navigation | One navbar height on every page | 2 | Passed |
| Content | Home branding in both layouts | 197 | Passed |
| Effects | Parade and reduced motion | 28 | Passed |
| Content | The closing band fills the end of the page | 4 | Passed |
| Effects | Scrolling past the call to action starts no confetti | 1 | Passed |
| Effects | The pretend chat leaves the page where it is | 1 | Passed |
| Effects | The TV clip dies away over the next page | 1 | Passed |
| Effects | A card preview interrupted by swipe | 2 | Passed |
| Effects | A card preview interrupted by arrow | 3 | Passed |
| Effects | Card labels and a reveal interrupted by the reader | 8 | Passed |
| Effects | A Corsicamon gives its card | 26 | Passed |
| Effects | The music fades out over the next page | 5 | Passed |
| Effects | The TV clip cut when it is scrolled away or muted | 4 | Passed |
| Effects | A walker caught and dropped elsewhere | 9 | Passed |
| Effects | Walkers follow their band when a question opens | 5 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Content | Folded text without scripts and on paper | 6 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions that turn over | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 4 | Passed |
| Listings | Responsive controls follow the effective batch mode | 3 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Listings | Filtered registry initial load CLS | 4 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 27 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 10 | Passed |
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
| Navigation | Mobile scroll after links, history and anchors | 62 | Passed |
| Navigation | Long list, link and Back in WebKit | 4 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Field contrast follows the visible text and skips empty rectangles | 2 | Passed |
| Accessibility | Full pages pass axe | 152 | Passed |
| Accessibility | Code contrast across themes | 26 | Passed |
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
cache miss, executing cd10fd1f6dde7c20
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\use-intl\tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\format.js            7.31 kB │ gzip: 2.65 kB
ℹ dist\precompile.js        5.58 kB │ gzip: 1.99 kB
ℹ dist\index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist\react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist\precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist\index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist\format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist\react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist\types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 27.29 kB
✔ Build complete in 377ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing 1a4de1ddadca6aa0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\toc\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    11.82 kB │ gzip: 3.93 kB
ℹ dist\index.d.ts  11.31 kB │ gzip: 3.52 kB
ℹ 2 files, total: 23.13 kB
✔ Build complete in 290ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing ea9070910d9bfb39
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\dismiss\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\react\index.js    6.19 kB │ gzip: 2.49 kB
ℹ dist\index.js          3.08 kB │ gzip: 1.37 kB
ℹ dist\index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist\react\index.d.ts  3.35 kB │ gzip: 1.39 kB
ℹ 4 files, total: 16.36 kB
✔ Build complete in 306ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing b0133d9d20c096e6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\core\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    253.42 kB │ gzip: 70.32 kB
ℹ dist\index.d.ts  138.91 kB │ gzip: 36.67 kB
ℹ 2 files, total: 392.33 kB
✔ Build complete in 571ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing 16e6edca311b46a3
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
✔ Build complete in 342ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing e9ee85ad4331614f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\fs-node\tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js         23.63 kB │ gzip: 8.01 kB
ℹ dist\next-build.js     5.10 kB │ gzip: 2.09 kB
ℹ dist\index.d.ts        6.20 kB │ gzip: 2.20 kB
ℹ dist\next-build.d.ts   1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 36.21 kB
✔ Build complete in 333ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 2191130c2034b1ee
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\messages\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    27.16 kB │ gzip: 8.21 kB
ℹ dist\index.d.ts  10.74 kB │ gzip: 2.96 kB
ℹ 2 files, total: 37.90 kB
✔ Build complete in 400ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing a685b32499f52ee6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\search\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                       15.42 kB │ gzip:  5.42 kB
ℹ dist\react\scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist\react\index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist\react\search-box.js            37.07 kB │ gzip: 10.65 kB
ℹ dist\react\search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist\dismiss\dist\react\index.js     6.14 kB │ gzip:  2.48 kB
ℹ dist\react\use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist\react\search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist\react\media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist\dismiss\dist\index.js           1.30 kB │ gzip:  0.63 kB
ℹ dist\react\searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist\safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist\react\grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist\index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist\react\scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist\react\index.d.ts                1.62 kB │ gzip:  0.45 kB
ℹ dist\react\search-box.d.ts          13.13 kB │ gzip:  4.30 kB
ℹ dist\react\search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist\react\search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist\react\use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist\react\searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 112.14 kB
✔ Build complete in 442ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing b6db870eeab13d89
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\scaffold\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    126.76 kB │ gzip: 35.96 kB
ℹ dist\index.d.ts   27.13 kB │ gzip:  7.28 kB
ℹ 2 files, total: 153.89 kB
✔ Build complete in 356ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing b47ecc7c828e1d9d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\facets\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                                       14.02 kB │ gzip: 4.85 kB
ℹ dist\react\index.js                                  3.01 kB │ gzip: 0.75 kB
ℹ dist\react\components\facet-options-parts.js        13.95 kB │ gzip: 4.28 kB
ℹ dist\react\use-paged-collection.js                  11.93 kB │ gzip: 3.88 kB
ℹ dist\react\components\pagination-links.js           11.49 kB │ gzip: 3.65 kB
ℹ dist\react\use-responsive-batches.js                 9.19 kB │ gzip: 3.14 kB
ℹ dist\react\use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist\react\components\batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist\dismiss\dist\react\index.js                     6.14 kB │ gzip: 2.48 kB
ℹ dist\react\components\sort-select.js                 6.13 kB │ gzip: 2.11 kB
ℹ dist\react\components\listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist\react\components\facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist\react\components\responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist\index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist\paged.js                                        4.92 kB │ gzip: 1.82 kB
ℹ dist\codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist\react\use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist\pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist\reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist\batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist\react\use-faceted-collection.js                 3.85 kB │ gzip: 1.54 kB
ℹ dist\react\components\page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist\react\components\pagination-ellipsis.js         3.58 kB │ gzip: 1.50 kB
ℹ dist\react\components\lazy-batch-pagination.js       3.34 kB │ gzip: 1.16 kB
ℹ dist\react\use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist\react\lazy-module.js                            2.48 kB │ gzip: 1.17 kB
ℹ dist\react\menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist\react\pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist\react\media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist\react\use-idle-preload.js                       1.92 kB │ gzip: 0.85 kB
ℹ dist\react\components\facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist\react\components\pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist\react\components\context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist\react\components\batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist\dismiss\dist\index.js                           1.30 kB │ gzip: 0.63 kB
ℹ dist\react\lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist\react\components\batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist\react\idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist\react\components\facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist\page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist\react\batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist\react\components\pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist\react\index.d.ts                                5.80 kB │ gzip: 1.36 kB
ℹ dist\index.d.ts                                      2.92 kB │ gzip: 1.16 kB
ℹ dist\types.d.ts                                      9.60 kB │ gzip: 3.28 kB
ℹ dist\react\use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist\react\use-responsive-batches.d.ts               5.75 kB │ gzip: 2.28 kB
ℹ dist\react\components\responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist\react\components\pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist\react\components\batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist\paged.d.ts                                      4.98 kB │ gzip: 1.73 kB
ℹ dist\index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist\react\components\pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist\pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist\react\pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist\react\components\lazy-batch-pagination.d.ts     3.98 kB │ gzip: 1.50 kB
ℹ dist\react\components\facet-options-parts.d.ts       3.75 kB │ gzip: 1.29 kB
ℹ dist\batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist\reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist\react\components\sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist\react\use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist\react\components\page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist\react\components\facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist\react\use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist\react\components\listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist\react\use-idle-preload.d.ts                     1.77 kB │ gzip: 0.73 kB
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
ℹ 78 files, total: 297.26 kB
✔ Build complete in 1010ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bcdd1d31336027f8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\codegen\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    128.33 kB │ gzip: 31.96 kB
ℹ dist\index.d.ts    6.10 kB │ gzip:  2.51 kB
ℹ 2 files, total: 134.43 kB
✔ Build complete in 274ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 2a16a7b0d694ee9e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\content-collections\tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                 35.83 kB │ gzip: 11.32 kB
ℹ dist\llms.js                   9.58 kB │ gzip:  3.56 kB
ℹ dist\shiki.js                  6.87 kB │ gzip:  2.62 kB
ℹ dist\images.js                 4.20 kB │ gzip:  1.82 kB
ℹ dist\mdx-worker.js             1.11 kB │ gzip:  0.57 kB
ℹ dist\config.js                 0.30 kB │ gzip:  0.22 kB
ℹ dist\config-a7273273.js       51.66 kB │ gzip: 16.22 kB
ℹ dist\footnotes-72843efc.js    12.04 kB │ gzip:  4.59 kB
ℹ dist\image-files-268517f0.js   3.66 kB │ gzip:  1.63 kB
ℹ dist\session-96998a21.js       2.08 kB │ gzip:  0.97 kB
ℹ dist\shiki.d.ts                4.64 kB │ gzip:  1.87 kB
ℹ dist\llms.d.ts                 1.77 kB │ gzip:  0.82 kB
ℹ dist\index.d.ts                1.59 kB │ gzip:  0.72 kB
ℹ dist\config.d.ts               1.36 kB │ gzip:  0.48 kB
ℹ dist\images.d.ts               1.19 kB │ gzip:  0.67 kB
ℹ dist\mdx-worker.d.ts           0.01 kB │ gzip:  0.03 kB
ℹ dist\mdx-42826cf7.d.ts        16.29 kB │ gzip:  5.08 kB
ℹ dist\config-21a921e2.d.ts      8.35 kB │ gzip:  2.94 kB
ℹ dist\headings-99ef189e.d.ts    1.42 kB │ gzip:  0.71 kB
ℹ 19 files, total: 163.94 kB
✔ Build complete in 394ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 81496dbfe01ec343
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\pagefind\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    17.40 kB │ gzip: 6.51 kB
ℹ dist\index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 20.33 kB
✔ Build complete in 295ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 28b348dfe6519ee8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\site\tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\blog.js               24.55 kB │ gzip:  7.47 kB
ℹ dist\index.js               1.39 kB │ gzip:  0.64 kB
ℹ dist\src-d3155247.js      105.71 kB │ gzip: 31.27 kB
ℹ dist\blog.d.ts             24.87 kB │ gzip:  6.37 kB
ℹ dist\index.d.ts             5.01 kB │ gzip:  1.54 kB
ℹ dist\index-5fcfc4a8.d.ts   74.79 kB │ gzip: 19.85 kB
ℹ 6 files, total: 236.32 kB
✔ Build complete in 303ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 0cb7b3addd04b035
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\visual-effects\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist\confetti-engine.js          8.38 kB │ gzip: 2.78 kB
ℹ dist\sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist\reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist\hearts.js                   3.75 kB │ gzip: 1.64 kB
ℹ dist\cursor-glow.js              3.25 kB │ gzip: 1.27 kB
ℹ dist\site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist\whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist\confetti.js                 2.94 kB │ gzip: 1.20 kB
ℹ dist\effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist\backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist\collector.js                1.95 kB │ gzip: 0.93 kB
ℹ dist\media.js                    0.10 kB │ gzip: 0.11 kB
ℹ dist\index.d.ts                  2.63 kB │ gzip: 1.11 kB
ℹ dist\reveal.d.ts                 3.58 kB │ gzip: 1.49 kB
ℹ dist\backdrop.d.ts               2.58 kB │ gzip: 1.16 kB
ℹ dist\hearts.d.ts                 2.06 kB │ gzip: 1.01 kB
ℹ dist\whirl.d.ts                  1.68 kB │ gzip: 0.84 kB
ℹ dist\confetti.d.ts               1.42 kB │ gzip: 0.70 kB
ℹ dist\effects.d.ts                1.26 kB │ gzip: 0.65 kB
ℹ dist\cursor-glow.d.ts            1.11 kB │ gzip: 0.60 kB
ℹ dist\sparkles.d.ts               1.04 kB │ gzip: 0.58 kB
ℹ dist\site-theme-transition.d.ts  0.88 kB │ gzip: 0.34 kB
ℹ dist\collector.d.ts              0.84 kB │ gzip: 0.47 kB
ℹ 24 files, total: 64.15 kB
✔ Build complete in 207ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing fbf541587c014405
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
ℹ dist\main-1d947499.js         179.31 kB │ gzip: 52.52 kB
ℹ dist\usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist\index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist\next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist\bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist\usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist\next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 222.65 kB
✔ Build complete in 223ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 6813c88d1ca39c12
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\ui\tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\scripts.js                    9.13 kB │ gzip: 3.20 kB
ℹ dist\index.js                      2.74 kB │ gzip: 0.83 kB
ℹ dist\navbar.js                    21.15 kB │ gzip: 6.25 kB
ℹ dist\appearance-picker.js         20.69 kB │ gzip: 6.56 kB
ℹ dist\table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist\image-zoom.js                 9.39 kB │ gzip: 3.44 kB
ℹ dist\entry-card-tags.js            7.58 kB │ gzip: 2.74 kB
ℹ dist\locale-switcher.js            6.75 kB │ gzip: 2.52 kB
ℹ dist\entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist\mdx.js                        6.57 kB │ gzip: 2.18 kB
ℹ dist\post.js                       5.78 kB │ gzip: 1.76 kB
ℹ dist\entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist\accordion.js                  4.83 kB │ gzip: 1.77 kB
ℹ dist\code-tabs.js                  4.79 kB │ gzip: 2.02 kB
ℹ dist\lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist\brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist\callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist\dismiss\dist\react\index.js   3.88 kB │ gzip: 1.66 kB
ℹ dist\share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist\code-block.js                 3.79 kB │ gzip: 1.65 kB
ℹ dist\back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist\stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist\image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist\locale-switcher-menu.js       2.61 kB │ gzip: 1.10 kB
ℹ dist\scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist\series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist\browser.js                    2.06 kB │ gzip: 0.85 kB
ℹ dist\pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist\appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist\layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist\term-list.js                  1.85 kB │ gzip: 0.88 kB
ℹ dist\archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist\labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist\breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist\link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist\lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist\print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist\provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist\use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist\structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist\skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist\code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist\scripts.d.ts                  7.16 kB │ gzip: 2.26 kB
ℹ dist\index.d.ts                    6.93 kB │ gzip: 1.97 kB
ℹ dist\navbar.d.ts                   6.63 kB │ gzip: 2.69 kB
ℹ dist\mdx.d.ts                      5.25 kB │ gzip: 1.85 kB
ℹ dist\table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist\appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist\post.d.ts                     4.32 kB │ gzip: 1.33 kB
ℹ dist\entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist\accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist\series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist\pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist\callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist\breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist\layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist\image-zoom.d.ts               2.11 kB │ gzip: 0.99 kB
ℹ dist\scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist\lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist\skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist\code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist\locale-switcher-props.d.ts    1.55 kB │ gzip: 0.69 kB
ℹ dist\back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist\code-block.d.ts               1.49 kB │ gzip: 0.73 kB
ℹ dist\link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist\browser.d.ts                  1.38 kB │ gzip: 0.66 kB
ℹ dist\provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist\share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist\archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist\lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist\appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist\locale-switcher.d.ts          1.05 kB │ gzip: 0.52 kB
ℹ dist\term-list.d.ts                0.99 kB │ gzip: 0.48 kB
ℹ dist\entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist\structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist\print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist\use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist\entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist\code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist\brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 82 files, total: 287.78 kB
✔ Build complete in 299ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing d2f396b9e5f04be7
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\next16\tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\routes.js                    20.68 kB │ gzip: 6.07 kB
ℹ dist\kit\routes.js                17.10 kB │ gzip: 4.90 kB
ℹ dist\config.js                     9.64 kB │ gzip: 3.66 kB
ℹ dist\pages.js                      8.31 kB │ gzip: 2.62 kB
ℹ dist\facets.js                     8.19 kB │ gzip: 2.89 kB
ℹ dist\listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist\index.js                      6.65 kB │ gzip: 2.50 kB
ℹ dist\kit\messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist\images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist\kit\lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist\themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist\kit\blog.js                   1.20 kB │ gzip: 0.35 kB
ℹ dist\kit\index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist\kit\sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist\kit\lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist\kit\header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist\build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist\kit\mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist\kit\create-blog.js           23.66 kB │ gzip: 6.13 kB
ℹ dist\kit\blog-listing-views.js    18.01 kB │ gzip: 5.32 kB
ℹ dist\kit\create-site.js           13.83 kB │ gzip: 4.58 kB
ℹ dist\kit\next-interop.js          10.16 kB │ gzip: 3.47 kB
ℹ dist\kit\blog-pages.js             9.30 kB │ gzip: 2.57 kB
ℹ dist\kit\archive-list.js           9.25 kB │ gzip: 3.24 kB
ℹ dist\kit\blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist\kit\create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist\kit\blog-views.js             6.65 kB │ gzip: 2.32 kB
ℹ dist\kit\header-bar.js             4.85 kB │ gzip: 1.80 kB
ℹ dist\kit\entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist\kit\blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist\kit\mdx-components.js         3.94 kB │ gzip: 1.64 kB
ℹ dist\kit\section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist\kit\section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist\kit\error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist\kit\section-list.js           3.21 kB │ gzip: 1.16 kB
ℹ dist\kit\blog-post.js              3.03 kB │ gzip: 1.11 kB
ℹ dist\kit\site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist\kit\locale-document.js        2.86 kB │ gzip: 1.11 kB
ℹ dist\kit\site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist\kit\site-header.js            2.17 kB │ gzip: 0.89 kB
ℹ dist\kit\ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist\kit\pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist\kit\archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist\kit\global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist\kit\loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist\kit\post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist\feed-posts.js                 0.69 kB │ gzip: 0.43 kB
ℹ dist\kit\routes.d.ts              29.25 kB │ gzip: 6.27 kB
ℹ dist\routes.d.ts                  17.75 kB │ gzip: 4.01 kB
ℹ dist\pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist\kit\messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist\listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist\config.d.ts                   5.86 kB │ gzip: 2.06 kB
ℹ dist\images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist\index.d.ts                    4.11 kB │ gzip: 1.55 kB
ℹ dist\facets.d.ts                   3.75 kB │ gzip: 1.42 kB
ℹ dist\kit\blog.d.ts                 3.32 kB │ gzip: 0.83 kB
ℹ dist\themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist\kit\index.d.ts                2.42 kB │ gzip: 0.71 kB
ℹ dist\kit\sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist\kit\lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist\kit\lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist\kit\header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist\build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist\kit\mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist\kit\create-site.d.ts         15.31 kB │ gzip: 4.92 kB
ℹ dist\kit\blog-pages.d.ts          11.52 kB │ gzip: 2.72 kB
ℹ dist\kit\blog-listing-views.d.ts   7.47 kB │ gzip: 2.57 kB
ℹ dist\kit\blog-views.d.ts           6.01 kB │ gzip: 1.61 kB
ℹ dist\kit\create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist\kit\entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist\kit\site-header.d.ts          4.95 kB │ gzip: 1.79 kB
ℹ dist\kit\blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist\kit\create-blog.d.ts          4.78 kB │ gzip: 1.56 kB
ℹ dist\kit\header-bar.d.ts           4.57 kB │ gzip: 1.64 kB
ℹ dist\kit\blog-post.d.ts            4.49 kB │ gzip: 1.42 kB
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
ℹ dist\feed-posts.d.ts               1.05 kB │ gzip: 0.61 kB
ℹ dist\kit\ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 92 files, total: 464.46 kB
✔ Build complete in 385ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    5.939s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 16179 ms

0 errors, 27 warnings, 31 info in 34 files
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
    ▲ 1457 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/blog/empire/chronicles/en/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 42142 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 42112 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 42168 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 46379 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 46345 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 46397 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 46337 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 46343 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 42095 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/imperial-firewall-ordinance-corsican-citizenship-granted-to-typescript.mdx
    ▲ this article has 46398 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/how-to-catch-coppa.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 42083 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/raising-castagna-in-the-maquis.mdx
    ▲ this article has 42000 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/how-to-catch-coppa.mdx
    ▲ this article has 46335 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 46334 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/raising-castagna-in-the-maquis.mdx
    ▲ this article has 46236 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/brocciu-fritters-dish-of-state.mdx
    ▲ this article has 46400 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/fiadone-dish-of-state.mdx
    ▲ this article has 42080 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 42086 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/fiadone-dish-of-state.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  landingPages (collection)
    ▲ 2 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  pages (collection)
    ▲ 48 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/pages/docs/configuration.mdx
    ▲ this article has 53515 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/pages/en/docs/configuration.mdx
    ▲ this article has 50368 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  tags (taxonomy)
    ℹ taxonomy pages under /tags have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1562 written · 0 unchanged · 0 removed · 11671 ms
Done
✓ Running next.config.ts took 28.5s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 23.3s
  Running TypeScript ...
  Finished TypeScript in 10.1s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4361) ...
  Generating static pages using 3 workers (1090/4361) 
  Generating static pages using 3 workers (2180/4361) 
  Generating static pages using 3 workers (3270/4361) 
✓ Generating static pages using 3 workers (4361/4361) in 42s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/archive
│ └ ● [+92 more paths]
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
├ ƒ /[locale]/feed.json
├ ƒ /[locale]/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/academy/linting
│ ├ ● /fr/listing/academy/typescript
│ ├ ● /fr/listing/court/banquets
│ └ ● [+220 more paths]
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
│ └ ● [+39 more paths]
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
│ └ ● [+23 more paths]
├   /[locale]/series/[...url]
│ ├ ● /en/series/type-discipline
│ ├ ● /en/series/vigil-tales
│ ├ ● /fr/series/type-discipline
│ └ ● /fr/series/vigil-tales
├   /[locale]/tag-listing/[...term]
│ ├ ● /en/tag-listing/accordion
│ ├ ● /en/tag-listing/bagpipes
│ ├ ● /en/tag-listing/balalaika
│ └ ● [+125 more paths]
├   /[locale]/tags
│ ├ ● /fr/tags
│ └ ● /en/tags
├   /[locale]/tags/[...url]
│ ├ ● /en/tags/accordion
│ ├ ● /en/tags/accordion/page/2
│ ├ ● /en/tags/accordion/page/3
│ └ ● [+288 more paths]
├ ○ /apple-icon.png
├ ○ /icon.svg
├ ○ /manifest.webmanifest
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand

figatellultimate search
✓ en: 748 pages, 244653 words · fr: 777 pages, 297203 words · 4 not searchable
Done: public\pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 8715   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 2270   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 2270   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 4540   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 11266  │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 4540   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Index of the blog root'                                │ 2      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Site icon'                                             │ 7      │ 'Passed' │
│ 16      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 47     │ 'Passed' │
│ 17      │ 'Navigation'    │ 'List of the tags'                                      │ 73     │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Navbar and locale links'                               │ 11353  │ 'Passed' │
│ 19      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 20      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 21      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 22      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 23      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 25      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3042   │ 'Passed' │
│ 26      │ 'Accessibility' │ 'Semantic heading order'                                │ 2270   │ 'Passed' │
│ 27      │ 'Content'       │ 'Author and tag pages, and pagination'                  │ 7368   │ 'Passed' │
│ 28      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 29      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7496   │ 'Passed' │
│ 30      │ 'Images'        │ 'Prerendered content images'                            │ 1530   │ 'Passed' │
│ 31      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4938   │ 'Passed' │
│ 32      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 33      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 34      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 35      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 36      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 37      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 2273   │ 'Passed' │
│ 38      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 39      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4614   │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 90     │ 'Passed' │
│ 41      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 42      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 12     │ 'Passed' │
│ 43      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 2278   │ 'Passed' │
│ 44      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 45      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 46      │ 'Content'       │ 'Home and section headings'                             │ 10     │ 'Passed' │
│ 47      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 48      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 49      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 6810   │ 'Passed' │
│ 50      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 2349   │ 'Passed' │
│ 51      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 52      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 53      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 54      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 55      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 56      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 57      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 58      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1530   │ 'Passed' │
│ 59      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 60      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
108367 assertions across 61 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬──────────────────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                                            │ Checks │ Result   │
├─────────┼─────────────────┼──────────────────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                                │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                                  │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'                             │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'                         │ 20     │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'                            │ 3      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                                         │ 9      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                                    │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                                          │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Overview tables share a column boundary'                            │ 2      │ 'Passed' │
│ 9       │ 'Content'       │ 'Series disclosure state per page'                                   │ 4      │ 'Passed' │
│ 10      │ 'Effects'       │ 'Corsicamon stacking'                                                │ 2      │ 'Passed' │
│ 11      │ 'Navigation'    │ 'A post, its tag and the list of the tags'                           │ 9      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Filters applied before the index loads'                             │ 3      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Blog root filtered by its address'                                  │ 9      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Posts loaded on scroll on a phone'                                  │ 45     │ 'Passed' │
│ 15      │ 'Listings'      │ 'Server and browser card parity'                                     │ 1      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Lazy chunks for large listings'                                     │ 5      │ 'Passed' │
│ 17      │ 'Listings'      │ 'Page prefetch'                                                      │ 1      │ 'Passed' │
│ 18      │ 'Listings'      │ 'Listing batch navigation and Back'                                  │ 7      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category batch navigation'                                          │ 4      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Prefetched navigation from a category'                              │ 2      │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Responsive navbar fits one line'                                    │ 3      │ 'Passed' │
│ 22      │ 'Accessibility' │ 'Keyboard stops in code and tables'                                  │ 4      │ 'Passed' │
│ 23      │ 'Listings'      │ 'Facet controls'                                                     │ 1      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Compact pagination links'                                           │ 1      │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Right-to-left layout'                                               │ 4      │ 'Passed' │
│ 26      │ 'Images'        │ 'Zoom image preloads on hover'                                       │ 2      │ 'Passed' │
│ 27      │ 'Images'        │ 'Zoom left open, Back and Forward'                                   │ 3      │ 'Passed' │
│ 28      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'                          │ 20     │ 'Passed' │
│ 29      │ 'Accessibility' │ 'Appearance picker passes axe'                                       │ 1      │ 'Passed' │
│ 30      │ 'Headers'       │ 'Content security policy in the browser'                             │ 1      │ 'Passed' │
│ 31      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'                          │ 1      │ 'Passed' │
│ 32      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 33      │ 'Appearance'    │ 'Tailwind palette and brightness'                                    │ 1      │ 'Passed' │
│ 34      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 36      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 37      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 38      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Passed' │
│ 39      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 40      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 42      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 43      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Passed' │
│ 44      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 45      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 46      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 47      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 48      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 49      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 50      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 51      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 52      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 53      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 54      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 55      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 56      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 57      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 60      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 61      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 62      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 63      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 64      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 65      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 67      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 68      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 71      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 72      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 73      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 74      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 75      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 76      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 77      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 78      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 79      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 80      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 81      │ 'Accessibility' │ 'No sideways scroll at any width'                                    │ 44     │ 'Passed' │
│ 82      │ 'Accessibility' │ 'Text twice as large on a phone'                                     │ 22     │ 'Passed' │
│ 83      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 84      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 85      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 86      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 87      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 88      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Passed' │
│ 89      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 90      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 91      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 92      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 93      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 94      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 95      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 96      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 97      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 98      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 99      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 100     │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 101     │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 102     │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1152 assertions across 103 criteria.

```

</details>
# Example app: Windows, Cache Components

- results: 2 passed, 1 failed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✖ |

## Content and rendering

| Locale | Mounted URLs | Blog entries |
| --- | ---: | ---: |
| en | 1114 | 725 |
| fr | 1156 | 754 |

| Rendering metric | Value |
| --- | ---: |
| Mounted URLs | 2270 |
| Routes in the prerender manifest | 4357 |
| Fully static routes | 4357 |
| Other rendering modes | 0 |

## Generated artifacts

| Artifact | Files | Raw | Gzip | Brotli (quality 3) |
| --- | ---: | ---: | ---: | ---: |
| Prerendered HTML | 2333 | 207827.8 KiB | 39726.8 KiB | 37195.0 KiB |
| Client JavaScript | 56 | 1252.3 KiB | 418.0 KiB | 432.7 KiB |
| CSS | 1 | 213.0 KiB | 36.3 KiB | 39.5 KiB |
| Search indexes | 1610 | 4121.2 KiB | 3371.3 KiB | 3355.1 KiB |

## Static acceptance

- 61 criteria, 108367 assertions executed

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Rendering | Static routes and prerender manifest | 8715 | Passed |
| Rendering | Mounted URLs are prerendered | 2270 | Passed |
| Metadata | Canonical URLs | 2270 | Passed |
| Accessibility | Skip link and main landmark | 4540 | Passed |
| Metadata | Language alternates and x-default | 11266 | Passed |
| Metadata | Open Graph and publication dates | 4540 | Passed |
| Metadata | Open Graph URLs and article metadata | 4437 | Passed |
| Rendering | Drafts excluded from production | 1 | Passed |
| Listings | Default cards and pagination links | 10 | Passed |
| Listings | Prerendered pages and listing index | 8 | Passed |
| Listings | Large listing chunks | 6 | Passed |
| Listings | Batches of listing cards | 4 | Passed |
| Listings | Index of the blog root | 2 | Passed |
| Listings | Batches of folder sections | 8 | Passed |
| Listings | Prerendered controls and translations | 12 | Passed |
| Metadata | Site icon | 7 | Passed |
| Metadata | Mounted URLs in sitemap | 47 | Passed |
| Navigation | List of the tags | 73 | Passed |
| Navigation | Navbar and locale links | 11353 | Passed |
| Navigation | Prerendered breadcrumbs | 3 | Passed |
| Navigation | Folder pages and translated hierarchy | 37 | Passed |
| Listings | Category pagination and facets | 389 | Passed |
| Images | Image availability and reuse | 354 | Passed |
| Navigation | Links to category and documentation pages | 3 | Passed |
| Listings | Blog category previews | 8 | Passed |
| Content | Table of contents and heading anchors | 3042 | Passed |
| Accessibility | Semantic heading order | 2270 | Passed |
| Content | Author and tag pages, and pagination | 7368 | Passed |
| Content | Folder previews and Open Graph images | 301 | Passed |
| MDX | Rendered primitives and post attribution | 7496 | Passed |
| Images | Prerendered content images | 1530 | Passed |
| MDX | Code highlighting and copy controls | 4938 | Passed |
| Search | Pagefind bundles and indexed entries | 5 | Passed |
| Search | Search queries, stemming and collection filters | 8 | Passed |
| Search | Documentation pages ranked first | 10 | Passed |
| Search | Collection filters and search metadata | 6 | Passed |
| Search | Sorting and dates on search results | 248 | Passed |
| Metadata | Sitemap exclusions, structured data, feeds and robots | 2273 | Passed |
| Payload | Client bundles omit message and content registries | 15 | Passed |
| Appearance | Theme, palette and appearance controls | 4614 | Passed |
| Discovery | Localized llms.txt and Markdown links | 90 | Passed |
| Discovery | Markdown content exclusions | 6 | Passed |
| Discovery | Agent manifest and skill | 12 | Passed |
| Effects | Desktop effects outside prerendered HTML | 2278 | Passed |
| Content | Author bios and Markdown tables | 41 | Passed |
| Content | Documentation order, pager and section box | 13 | Passed |
| Content | Home and section headings | 10 | Passed |
| MDX | Prerendered code tabs | 6 | Passed |
| Appearance | Print title | 1 | Passed |
| Navigation | Footer links and search exclusion | 6810 | Passed |
| Images | Optimized images and responsive preloads | 2349 | Passed |
| Listings | Documentation section batches | 20 | Passed |
| Metadata | Folder and author descriptions | 3 | Passed |
| MDX | External link attributes | 4 | Passed |
| Appearance | Static theme sheets and palette swatches | 7 | Passed |
| Content | Series order, badges and structured data | 133 | Passed |
| Metadata | Localized oEmbed and authors | 4438 | Passed |
| Content | Reading time, related posts, callouts and archive | 6014 | Passed |
| Content | Share controls on blog posts only | 1530 | Passed |
| Navigation | Archive links and localized navigation | 111 | Passed |
| Metadata | Home page title and preview | 4 | Passed |

## Browser acceptance

- 103 criteria, 1152 assertions executed
- Results available for the checks the script completed.

| Area | Criterion | Checks | Result |
| --- | --- | ---: | --- |
| Setup | Suite prerequisites | 2 | Passed |
| Headers | Page, 404 and static file headers | 24 | Passed |
| Navigation | Pagination keeps the controls in place | 12 | Passed |
| Navigation | Forward navigation and Back restore scroll | 20 | Passed |
| Navigation | Archive scroll during client navigation | 3 | Passed |
| Navigation | Repeated history traversal | 9 | Passed |
| Navigation | In-page anchors | 2 | Passed |
| Accessibility | Visible navbar focus ring | 1 | Passed |
| Content | Overview tables share a column boundary | 2 | Passed |
| Content | Series disclosure state per page | 4 | Passed |
| Effects | Corsicamon stacking | 2 | Passed |
| Navigation | A post, its tag and the list of the tags | 9 | Passed |
| Listings | Filters applied before the index loads | 3 | Passed |
| Listings | Blog root filtered by its address | 9 | Passed |
| Listings | Posts loaded on scroll on a phone | 45 | Passed |
| Listings | Server and browser card parity | 1 | Passed |
| Listings | Lazy chunks for large listings | 5 | Passed |
| Listings | Page prefetch | 1 | Passed |
| Listings | Listing batch navigation and Back | 7 | Passed |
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
| Navigation | One navbar height on every page | 2 | Passed |
| Content | Home branding in both layouts | 197 | Failed |
| Effects | Parade and reduced motion | 28 | Passed |
| Content | The closing band fills the end of the page | 4 | Passed |
| Effects | Scrolling past the call to action starts no confetti | 1 | Passed |
| Effects | The pretend chat leaves the page where it is | 1 | Passed |
| Effects | The TV clip dies away over the next page | 1 | Failed |
| Effects | A card preview interrupted by swipe | 2 | Passed |
| Effects | A card preview interrupted by arrow | 3 | Passed |
| Effects | Card labels and a reveal interrupted by the reader | 8 | Passed |
| Effects | A Corsicamon gives its card | 26 | Passed |
| Effects | The music fades out over the next page | 5 | Passed |
| Effects | The TV clip cut when it is scrolled away or muted | 4 | Passed |
| Effects | A walker caught and dropped elsewhere | 9 | Passed |
| Effects | Walkers follow their band when a question opens | 5 | Passed |
| Effects | Walkers stay in view while the window changes size | 8 | Passed |
| Content | Folded text without scripts and on paper | 6 | Passed |
| Effects | Castagna follows the motion preference | 1 | Passed |
| Content | Corsicamon layout and questions that turn over | 5 | Passed |
| Navigation | Appearance changes preserve reading position | 1 | Passed |
| Search | Closing search preserves reading position | 1 | Passed |
| Listings | Desktop-only pagination code | 4 | Passed |
| Listings | Responsive controls follow the effective batch mode | 3 | Passed |
| Accessibility | Dialogs fit landscape phones | 2 | Passed |
| Navigation | Back restores mobile batches and scroll | 9 | Passed |
| Listings | Listing filter trigger size | 1 | Passed |
| Listings | Pagination menu size and keyboard access | 6 | Passed |
| Listings | Filtered registry initial load CLS | 4 | Passed |
| Appearance | Locale navigation preserves appearance | 1 | Passed |
| Appearance | Appearance prefetch and first paint | 2 | Passed |
| Content | Animated series disclosure and related posts | 27 | Passed |
| Content | Title link hit area | 4 | Passed |
| Navigation | Table-of-contents transitions | 10 | Passed |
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
| Navigation | Mobile scroll after links, history and anchors | 62 | Passed |
| Navigation | Long list, link and Back in WebKit | 4 | Passed |
| Search | Desktop search shortcut | 2 | Passed |
| Search | Search accessible label and input | 9 | Passed |
| Accessibility | Field contrast follows the visible text and skips empty rectangles | 2 | Passed |
| Accessibility | Full pages pass axe | 152 | Passed |
| Accessibility | Code contrast across themes | 26 | Passed |
| Footer | Desktop Reveal and responsive controls | 25 | Passed |
| Listings | Documentation batches and pagination | 21 | Passed |
| Listings | Archive batches, years and pagination | 15 | Passed |
| Listings | Archive controls on arrival | 12 | Passed |
| Layout | Archive controls on a phone | 3 | Passed |
| Layout | Short listings at the top in full width | 1 | Passed |
| Accessibility | Navbar keyboard navigation | 13 | Passed |
| Navigation | Localized 404 status and links | 14 | Passed |

### Details

| Criterion | Problem or reason |
| --- | --- |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1440 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1280 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1024 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 390 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 320 |
| The TV clip dies away over the next page | /: the TV clip is cut by a change of page, or outlives it ({"heardUntil":0,"slowest":1,"paused":true,"path":"/docs/installation"}) |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/themes:build
cache miss, executing 16e6edca311b46a3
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
✔ Build complete in 120ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing 1a4de1ddadca6aa0
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\toc\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    11.82 kB │ gzip: 3.93 kB
ℹ dist\index.d.ts  11.31 kB │ gzip: 3.52 kB
ℹ 2 files, total: 23.13 kB
✔ Build complete in 181ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing ea9070910d9bfb39
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\dismiss\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\react\index.js    6.19 kB │ gzip: 2.49 kB
ℹ dist\index.js          3.08 kB │ gzip: 1.37 kB
ℹ dist\index.d.ts        3.74 kB │ gzip: 1.49 kB
ℹ dist\react\index.d.ts  3.35 kB │ gzip: 1.39 kB
ℹ 4 files, total: 16.36 kB
✔ Build complete in 221ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing cd10fd1f6dde7c20
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\use-intl\tsdown.config.ts 
ℹ entry: src/index.ts, src/react.ts, src/precompile.ts, src/format.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\format.js            7.31 kB │ gzip: 2.65 kB
ℹ dist\precompile.js        5.58 kB │ gzip: 1.99 kB
ℹ dist\index.js             1.54 kB │ gzip: 0.74 kB
ℹ dist\react.js             0.29 kB │ gzip: 0.19 kB
ℹ dist\precompile.d.ts      3.80 kB │ gzip: 1.22 kB
ℹ dist\index.d.ts           3.02 kB │ gzip: 1.22 kB
ℹ dist\format.d.ts          1.28 kB │ gzip: 0.57 kB
ℹ dist\react.d.ts           0.60 kB │ gzip: 0.35 kB
ℹ dist\types-23c7d6d0.d.ts  3.87 kB │ gzip: 1.48 kB
ℹ 9 files, total: 27.29 kB
✔ Build complete in 167ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing b0133d9d20c096e6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\core\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    253.42 kB │ gzip: 70.32 kB
ℹ dist\index.d.ts  138.91 kB │ gzip: 36.67 kB
ℹ 2 files, total: 392.33 kB
✔ Build complete in 327ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing e9ee85ad4331614f
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\fs-node\tsdown.config.ts 
ℹ entry: src/index.ts, src/next-build.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js         23.63 kB │ gzip: 8.01 kB
ℹ dist\next-build.js     5.10 kB │ gzip: 2.09 kB
ℹ dist\index.d.ts        6.20 kB │ gzip: 2.20 kB
ℹ dist\next-build.d.ts   1.29 kB │ gzip: 0.58 kB
ℹ 4 files, total: 36.21 kB
✔ Build complete in 283ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 2191130c2034b1ee
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\messages\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    27.16 kB │ gzip: 8.21 kB
ℹ dist\index.d.ts  10.74 kB │ gzip: 2.96 kB
ℹ 2 files, total: 37.90 kB
✔ Build complete in 234ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing a685b32499f52ee6
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\search\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts, src/react/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                       15.42 kB │ gzip:  5.42 kB
ℹ dist\react\scripts.js                2.00 kB │ gzip:  1.01 kB
ℹ dist\react\index.js                  0.72 kB │ gzip:  0.22 kB
ℹ dist\react\search-box.js            37.07 kB │ gzip: 10.65 kB
ℹ dist\react\search-dialog.js          6.70 kB │ gzip:  2.50 kB
ℹ dist\dismiss\dist\react\index.js     6.14 kB │ gzip:  2.48 kB
ℹ dist\react\use-search.js             3.43 kB │ gzip:  1.25 kB
ℹ dist\react\search-labels.js          3.20 kB │ gzip:  1.15 kB
ℹ dist\react\media.js                  1.49 kB │ gzip:  0.74 kB
ℹ dist\dismiss\dist\index.js           1.30 kB │ gzip:  0.63 kB
ℹ dist\react\searchable-content.js     1.24 kB │ gzip:  0.64 kB
ℹ dist\safe-url.js                     1.01 kB │ gzip:  0.59 kB
ℹ dist\react\grid-navigation.js        0.85 kB │ gzip:  0.43 kB
ℹ dist\index.d.ts                      5.79 kB │ gzip:  2.21 kB
ℹ dist\react\scripts.d.ts              1.76 kB │ gzip:  0.86 kB
ℹ dist\react\index.d.ts                1.62 kB │ gzip:  0.45 kB
ℹ dist\react\search-box.d.ts          13.13 kB │ gzip:  4.30 kB
ℹ dist\react\search-labels.d.ts        3.91 kB │ gzip:  1.18 kB
ℹ dist\react\search-dialog.d.ts        1.94 kB │ gzip:  0.85 kB
ℹ dist\react\use-search.d.ts           1.75 kB │ gzip:  0.82 kB
ℹ dist\react\searchable-content.d.ts   1.66 kB │ gzip:  0.75 kB
ℹ 21 files, total: 112.14 kB
✔ Build complete in 306ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing b6db870eeab13d89
$ tsdown && node ../../tooling/scaffold-versions.ts dist/versions.json
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\scaffold\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    126.76 kB │ gzip: 35.96 kB
ℹ dist\index.d.ts   27.13 kB │ gzip:  7.28 kB
ℹ 2 files, total: 153.89 kB
✔ Build complete in 276ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing b47ecc7c828e1d9d
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\facets\tsdown.config.ts 
ℹ entry: src/index.ts, src/react/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                                       14.02 kB │ gzip: 4.85 kB
ℹ dist\react\index.js                                  3.01 kB │ gzip: 0.75 kB
ℹ dist\react\components\facet-options-parts.js        13.95 kB │ gzip: 4.28 kB
ℹ dist\react\use-paged-collection.js                  11.93 kB │ gzip: 3.88 kB
ℹ dist\react\components\pagination-links.js           11.49 kB │ gzip: 3.65 kB
ℹ dist\react\use-responsive-batches.js                 9.19 kB │ gzip: 3.14 kB
ℹ dist\react\use-batch-restoration.js                  7.46 kB │ gzip: 2.52 kB
ℹ dist\react\components\batch-status.js                6.90 kB │ gzip: 2.43 kB
ℹ dist\dismiss\dist\react\index.js                     6.14 kB │ gzip: 2.48 kB
ℹ dist\react\components\sort-select.js                 6.13 kB │ gzip: 2.11 kB
ℹ dist\react\components\listing-options.js             5.73 kB │ gzip: 2.30 kB
ℹ dist\react\components\facet-options.js               5.66 kB │ gzip: 2.12 kB
ℹ dist\react\components\responsive-batch-list.js       5.07 kB │ gzip: 2.01 kB
ℹ dist\index-strategy.js                               4.96 kB │ gzip: 1.99 kB
ℹ dist\paged.js                                        4.92 kB │ gzip: 1.82 kB
ℹ dist\codec.js                                        4.83 kB │ gzip: 1.96 kB
ℹ dist\react\use-index-chunks.js                       4.82 kB │ gzip: 1.73 kB
ℹ dist\pagination.js                                   4.65 kB │ gzip: 1.75 kB
ℹ dist\reconcile.js                                    4.39 kB │ gzip: 1.58 kB
ℹ dist\batches.js                                      4.30 kB │ gzip: 1.70 kB
ℹ dist\react\use-faceted-collection.js                 3.85 kB │ gzip: 1.54 kB
ℹ dist\react\components\page-select.js                 3.80 kB │ gzip: 1.45 kB
ℹ dist\react\components\pagination-ellipsis.js         3.58 kB │ gzip: 1.50 kB
ℹ dist\react\components\lazy-batch-pagination.js       3.34 kB │ gzip: 1.16 kB
ℹ dist\react\use-batch-pagination.js                   3.06 kB │ gzip: 1.34 kB
ℹ dist\react\lazy-module.js                            2.48 kB │ gzip: 1.17 kB
ℹ dist\react\menu-navigation.js                        2.42 kB │ gzip: 0.95 kB
ℹ dist\react\pagination-labels.js                      2.29 kB │ gzip: 0.78 kB
ℹ dist\react\media.js                                  2.08 kB │ gzip: 0.92 kB
ℹ dist\react\use-idle-preload.js                       1.92 kB │ gzip: 0.85 kB
ℹ dist\react\components\facets-reset.js                1.83 kB │ gzip: 0.86 kB
ℹ dist\react\components\pagination.js                  1.60 kB │ gzip: 0.66 kB
ℹ dist\react\components\context.js                     1.58 kB │ gzip: 0.78 kB
ℹ dist\react\components\batch-pagination-layout.js     1.40 kB │ gzip: 0.61 kB
ℹ dist\dismiss\dist\index.js                           1.30 kB │ gzip: 0.63 kB
ℹ dist\react\lazy-resilient.js                         1.21 kB │ gzip: 0.59 kB
ℹ dist\react\components\batch-pagination.js            1.03 kB │ gzip: 0.53 kB
ℹ dist\react\idle.js                                   0.73 kB │ gzip: 0.42 kB
ℹ dist\react\components\facet-options-context.js       0.62 kB │ gzip: 0.32 kB
ℹ dist\page-number.js                                  0.56 kB │ gzip: 0.34 kB
ℹ dist\react\batch-scroll-context.js                   0.49 kB │ gzip: 0.29 kB
ℹ dist\react\components\pagination-menus.js            0.15 kB │ gzip: 0.10 kB
ℹ dist\react\index.d.ts                                5.80 kB │ gzip: 1.36 kB
ℹ dist\index.d.ts                                      2.92 kB │ gzip: 1.16 kB
ℹ dist\types.d.ts                                      9.60 kB │ gzip: 3.28 kB
ℹ dist\react\use-paged-collection.d.ts                 7.89 kB │ gzip: 2.75 kB
ℹ dist\react\use-responsive-batches.d.ts               5.75 kB │ gzip: 2.28 kB
ℹ dist\react\components\responsive-batch-list.d.ts     5.42 kB │ gzip: 2.07 kB
ℹ dist\react\components\pagination.d.ts                5.40 kB │ gzip: 2.09 kB
ℹ dist\react\components\batch-status.d.ts              5.25 kB │ gzip: 1.85 kB
ℹ dist\paged.d.ts                                      4.98 kB │ gzip: 1.73 kB
ℹ dist\index-strategy.d.ts                             4.63 kB │ gzip: 1.75 kB
ℹ dist\react\components\pagination-links.d.ts          4.52 kB │ gzip: 1.50 kB
ℹ dist\pagination.d.ts                                 4.37 kB │ gzip: 1.59 kB
ℹ dist\react\pagination-labels.d.ts                    3.99 kB │ gzip: 1.18 kB
ℹ dist\react\components\lazy-batch-pagination.d.ts     3.98 kB │ gzip: 1.50 kB
ℹ dist\react\components\facet-options-parts.d.ts       3.75 kB │ gzip: 1.29 kB
ℹ dist\batches.d.ts                                    3.64 kB │ gzip: 1.37 kB
ℹ dist\reconcile.d.ts                                  3.54 kB │ gzip: 1.25 kB
ℹ dist\react\components\sort-select.d.ts               3.21 kB │ gzip: 1.18 kB
ℹ dist\react\use-faceted-collection.d.ts               3.05 kB │ gzip: 1.33 kB
ℹ dist\react\components\page-select.d.ts               2.83 kB │ gzip: 1.20 kB
ℹ dist\react\components\facet-options.d.ts             2.41 kB │ gzip: 0.92 kB
ℹ dist\react\use-batch-pagination.d.ts                 2.18 kB │ gzip: 0.96 kB
ℹ dist\react\components\listing-options.d.ts           1.95 kB │ gzip: 0.83 kB
ℹ dist\react\use-idle-preload.d.ts                     1.77 kB │ gzip: 0.73 kB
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
ℹ 78 files, total: 297.26 kB
✔ Build complete in 508ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bcdd1d31336027f8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\codegen\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    128.33 kB │ gzip: 31.96 kB
ℹ dist\index.d.ts    6.10 kB │ gzip:  2.51 kB
ℹ 2 files, total: 134.43 kB
✔ Build complete in 195ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing 2a16a7b0d694ee9e
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\content-collections\tsdown.config.ts 
ℹ entry: src/index.ts, src/config.ts, src/images.ts, src/llms.ts, src/shiki.ts, src/mdx-worker.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                 35.83 kB │ gzip: 11.32 kB
ℹ dist\llms.js                   9.58 kB │ gzip:  3.56 kB
ℹ dist\shiki.js                  6.87 kB │ gzip:  2.62 kB
ℹ dist\images.js                 4.20 kB │ gzip:  1.82 kB
ℹ dist\mdx-worker.js             1.11 kB │ gzip:  0.57 kB
ℹ dist\config.js                 0.30 kB │ gzip:  0.22 kB
ℹ dist\config-a7273273.js       51.66 kB │ gzip: 16.22 kB
ℹ dist\footnotes-72843efc.js    12.04 kB │ gzip:  4.59 kB
ℹ dist\image-files-268517f0.js   3.66 kB │ gzip:  1.63 kB
ℹ dist\session-96998a21.js       2.08 kB │ gzip:  0.97 kB
ℹ dist\shiki.d.ts                4.64 kB │ gzip:  1.87 kB
ℹ dist\llms.d.ts                 1.77 kB │ gzip:  0.82 kB
ℹ dist\index.d.ts                1.59 kB │ gzip:  0.72 kB
ℹ dist\config.d.ts               1.36 kB │ gzip:  0.48 kB
ℹ dist\images.d.ts               1.19 kB │ gzip:  0.67 kB
ℹ dist\mdx-worker.d.ts           0.01 kB │ gzip:  0.03 kB
ℹ dist\mdx-42826cf7.d.ts        16.29 kB │ gzip:  5.08 kB
ℹ dist\config-21a921e2.d.ts      8.35 kB │ gzip:  2.94 kB
ℹ dist\headings-99ef189e.d.ts    1.42 kB │ gzip:  0.71 kB
ℹ 19 files, total: 163.94 kB
✔ Build complete in 284ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 81496dbfe01ec343
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\pagefind\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: node24
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js    17.40 kB │ gzip: 6.51 kB
ℹ dist\index.d.ts   2.92 kB │ gzip: 1.25 kB
ℹ 2 files, total: 20.33 kB
✔ Build complete in 146ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 28b348dfe6519ee8
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\site\tsdown.config.ts 
ℹ entry: src/index.ts, src/blog.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\blog.js               24.55 kB │ gzip:  7.47 kB
ℹ dist\index.js               1.39 kB │ gzip:  0.64 kB
ℹ dist\src-d3155247.js      105.71 kB │ gzip: 31.27 kB
ℹ dist\blog.d.ts             24.87 kB │ gzip:  6.37 kB
ℹ dist\index.d.ts             5.01 kB │ gzip:  1.54 kB
ℹ dist\index-5fcfc4a8.d.ts   74.79 kB │ gzip: 19.85 kB
ℹ 6 files, total: 236.32 kB
✔ Build complete in 206ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 0cb7b3addd04b035
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\visual-effects\tsdown.config.ts 
ℹ entry: src/index.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\index.js                    0.61 kB │ gzip: 0.24 kB
ℹ dist\confetti-engine.js          8.38 kB │ gzip: 2.78 kB
ℹ dist\sparkles.js                 8.19 kB │ gzip: 3.01 kB
ℹ dist\reveal.js                   4.75 kB │ gzip: 1.98 kB
ℹ dist\hearts.js                   3.75 kB │ gzip: 1.64 kB
ℹ dist\cursor-glow.js              3.25 kB │ gzip: 1.27 kB
ℹ dist\site-theme-transition.js    3.03 kB │ gzip: 1.18 kB
ℹ dist\whirl.js                    2.97 kB │ gzip: 1.35 kB
ℹ dist\confetti.js                 2.94 kB │ gzip: 1.20 kB
ℹ dist\effects.js                  2.72 kB │ gzip: 1.24 kB
ℹ dist\backdrop.js                 2.41 kB │ gzip: 1.15 kB
ℹ dist\collector.js                1.95 kB │ gzip: 0.93 kB
ℹ dist\media.js                    0.10 kB │ gzip: 0.11 kB
ℹ dist\index.d.ts                  2.63 kB │ gzip: 1.11 kB
ℹ dist\reveal.d.ts                 3.58 kB │ gzip: 1.49 kB
ℹ dist\backdrop.d.ts               2.58 kB │ gzip: 1.16 kB
ℹ dist\hearts.d.ts                 2.06 kB │ gzip: 1.01 kB
ℹ dist\whirl.d.ts                  1.68 kB │ gzip: 0.84 kB
ℹ dist\confetti.d.ts               1.42 kB │ gzip: 0.70 kB
ℹ dist\effects.d.ts                1.26 kB │ gzip: 0.65 kB
ℹ dist\cursor-glow.d.ts            1.11 kB │ gzip: 0.60 kB
ℹ dist\sparkles.d.ts               1.04 kB │ gzip: 0.58 kB
ℹ dist\site-theme-transition.d.ts  0.88 kB │ gzip: 0.34 kB
ℹ dist\collector.d.ts              0.84 kB │ gzip: 0.47 kB
ℹ 24 files, total: 64.15 kB
✔ Build complete in 149ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing fbf541587c014405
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
ℹ dist\main-1d947499.js         179.31 kB │ gzip: 52.52 kB
ℹ dist\usage-cache-fd1f7475.js   29.00 kB │ gzip:  9.06 kB
ℹ dist\index.d.ts                 2.85 kB │ gzip:  1.28 kB
ℹ dist\next.d.ts                  2.77 kB │ gzip:  1.15 kB
ℹ dist\bin.d.ts                   0.01 kB │ gzip:  0.03 kB
ℹ dist\usage-worker.d.ts          0.01 kB │ gzip:  0.03 kB
ℹ dist\next-app-b1300159.d.ts     0.32 kB │ gzip:  0.22 kB
ℹ 11 files, total: 222.65 kB
✔ Build complete in 120ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 6813c88d1ca39c12
$ tsdown && node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\ui\tsdown.config.ts 
ℹ entry: src/index.ts, src/scripts.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\scripts.js                    9.13 kB │ gzip: 3.20 kB
ℹ dist\index.js                      2.74 kB │ gzip: 0.83 kB
ℹ dist\navbar.js                    21.15 kB │ gzip: 6.25 kB
ℹ dist\appearance-picker.js         20.69 kB │ gzip: 6.56 kB
ℹ dist\table-of-contents.js         20.00 kB │ gzip: 6.67 kB
ℹ dist\image-zoom.js                 9.39 kB │ gzip: 3.44 kB
ℹ dist\entry-card-tags.js            7.58 kB │ gzip: 2.74 kB
ℹ dist\locale-switcher.js            6.75 kB │ gzip: 2.52 kB
ℹ dist\entry-card-author.js          6.59 kB │ gzip: 1.85 kB
ℹ dist\mdx.js                        6.57 kB │ gzip: 2.18 kB
ℹ dist\post.js                       5.78 kB │ gzip: 1.76 kB
ℹ dist\entry-card.js                 5.48 kB │ gzip: 2.04 kB
ℹ dist\accordion.js                  4.83 kB │ gzip: 1.77 kB
ℹ dist\code-tabs.js                  4.79 kB │ gzip: 2.02 kB
ℹ dist\lazy-mdx.js                   4.34 kB │ gzip: 1.42 kB
ℹ dist\brightness.js                 4.07 kB │ gzip: 1.60 kB
ℹ dist\callout.js                    4.04 kB │ gzip: 1.59 kB
ℹ dist\dismiss\dist\react\index.js   3.88 kB │ gzip: 1.66 kB
ℹ dist\share-button.js               3.86 kB │ gzip: 1.65 kB
ℹ dist\code-block.js                 3.79 kB │ gzip: 1.65 kB
ℹ dist\back-to-top.js                3.50 kB │ gzip: 1.42 kB
ℹ dist\stylesheets.js                3.02 kB │ gzip: 1.33 kB
ℹ dist\image.js                      2.95 kB │ gzip: 1.27 kB
ℹ dist\locale-switcher-menu.js       2.61 kB │ gzip: 1.10 kB
ℹ dist\scroll-region.js              2.48 kB │ gzip: 1.15 kB
ℹ dist\series.js                     2.40 kB │ gzip: 0.84 kB
ℹ dist\browser.js                    2.06 kB │ gzip: 0.85 kB
ℹ dist\pager.js                      2.04 kB │ gzip: 0.70 kB
ℹ dist\appearance-hooks.js           1.90 kB │ gzip: 0.71 kB
ℹ dist\layout-previews.js            1.88 kB │ gzip: 0.91 kB
ℹ dist\term-list.js                  1.85 kB │ gzip: 0.88 kB
ℹ dist\archive.js                    1.81 kB │ gzip: 0.77 kB
ℹ dist\labels.js                     1.69 kB │ gzip: 0.53 kB
ℹ dist\breadcrumb.js                 1.69 kB │ gzip: 0.78 kB
ℹ dist\link.js                       1.54 kB │ gzip: 0.70 kB
ℹ dist\lazy-table-of-contents.js     1.43 kB │ gzip: 0.73 kB
ℹ dist\print-margins.js              1.19 kB │ gzip: 0.61 kB
ℹ dist\provider.js                   0.84 kB │ gzip: 0.43 kB
ℹ dist\use-reduced-motion.js         0.79 kB │ gzip: 0.40 kB
ℹ dist\structured-data-script.js     0.78 kB │ gzip: 0.45 kB
ℹ dist\skip-link.js                  0.68 kB │ gzip: 0.44 kB
ℹ dist\code-tabs-key.js              0.19 kB │ gzip: 0.17 kB
ℹ dist\scripts.d.ts                  7.16 kB │ gzip: 2.26 kB
ℹ dist\index.d.ts                    6.93 kB │ gzip: 1.97 kB
ℹ dist\navbar.d.ts                   6.63 kB │ gzip: 2.69 kB
ℹ dist\mdx.d.ts                      5.25 kB │ gzip: 1.85 kB
ℹ dist\table-of-contents.d.ts        4.94 kB │ gzip: 2.09 kB
ℹ dist\appearance-picker.d.ts        4.92 kB │ gzip: 1.75 kB
ℹ dist\post.d.ts                     4.32 kB │ gzip: 1.33 kB
ℹ dist\entry-card.d.ts               3.88 kB │ gzip: 1.62 kB
ℹ dist\accordion.d.ts                3.44 kB │ gzip: 1.13 kB
ℹ dist\series.d.ts                   2.99 kB │ gzip: 1.27 kB
ℹ dist\pager.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\image.d.ts                    2.65 kB │ gzip: 1.12 kB
ℹ dist\labels.d.ts                   2.39 kB │ gzip: 0.76 kB
ℹ dist\callout.d.ts                  2.29 kB │ gzip: 0.91 kB
ℹ dist\breadcrumb.d.ts               2.27 kB │ gzip: 0.98 kB
ℹ dist\layout-previews.d.ts          2.15 kB │ gzip: 0.90 kB
ℹ dist\image-zoom.d.ts               2.11 kB │ gzip: 0.99 kB
ℹ dist\scroll-region.d.ts            1.93 kB │ gzip: 0.91 kB
ℹ dist\lazy-mdx.d.ts                 1.89 kB │ gzip: 0.81 kB
ℹ dist\skip-link.d.ts                1.86 kB │ gzip: 0.89 kB
ℹ dist\code-tabs.d.ts                1.60 kB │ gzip: 0.80 kB
ℹ dist\locale-switcher-props.d.ts    1.55 kB │ gzip: 0.69 kB
ℹ dist\back-to-top.d.ts              1.51 kB │ gzip: 0.68 kB
ℹ dist\code-block.d.ts               1.49 kB │ gzip: 0.73 kB
ℹ dist\link.d.ts                     1.40 kB │ gzip: 0.63 kB
ℹ dist\browser.d.ts                  1.38 kB │ gzip: 0.66 kB
ℹ dist\provider.d.ts                 1.31 kB │ gzip: 0.60 kB
ℹ dist\share-button.d.ts             1.31 kB │ gzip: 0.61 kB
ℹ dist\archive.d.ts                  1.26 kB │ gzip: 0.62 kB
ℹ dist\lazy-table-of-contents.d.ts   1.16 kB │ gzip: 0.58 kB
ℹ dist\appearance-hooks.d.ts         1.08 kB │ gzip: 0.39 kB
ℹ dist\locale-switcher.d.ts          1.05 kB │ gzip: 0.52 kB
ℹ dist\term-list.d.ts                0.99 kB │ gzip: 0.48 kB
ℹ dist\entry-card-author.d.ts        0.96 kB │ gzip: 0.48 kB
ℹ dist\structured-data-script.d.ts   0.85 kB │ gzip: 0.45 kB
ℹ dist\print-margins.d.ts            0.70 kB │ gzip: 0.39 kB
ℹ dist\use-reduced-motion.d.ts       0.33 kB │ gzip: 0.22 kB
ℹ dist\entry-card-tags.d.ts          0.15 kB │ gzip: 0.13 kB
ℹ dist\code-tabs-key.d.ts            0.14 kB │ gzip: 0.15 kB
ℹ dist\brightness.d.ts               0.12 kB │ gzip: 0.12 kB
ℹ 82 files, total: 287.78 kB
✔ Build complete in 191ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing d2f396b9e5f04be7
$ tsdown
ℹ tsdown v0.23.9 powered by rolldown v1.4.0
ℹ config file: D:\a\figatellultimate\figatellultimate\packages\next16\tsdown.config.ts 
ℹ entry: src/index.ts, src/facets.ts, src/config.ts, src/listing-index.ts, src/build.ts, src/images.ts, src/pages.ts, src/routes.ts, src/themes.ts, src/kit/index.ts, src/kit/blog.ts, src/kit/mdx.ts, src/kit/header.ts, src/kit/messages.ts, src/kit/sections.ts, src/kit/routes.ts, src/kit/lists.ts, src/kit/lazy-lists.ts
ℹ target: es2022
ℹ tsconfig: tsconfig.json
ℹ Build start
ℹ dist\routes.js                    20.68 kB │ gzip: 6.07 kB
ℹ dist\kit\routes.js                17.10 kB │ gzip: 4.90 kB
ℹ dist\config.js                     9.64 kB │ gzip: 3.66 kB
ℹ dist\pages.js                      8.31 kB │ gzip: 2.62 kB
ℹ dist\facets.js                     8.19 kB │ gzip: 2.89 kB
ℹ dist\listing-index.js              6.88 kB │ gzip: 2.44 kB
ℹ dist\index.js                      6.65 kB │ gzip: 2.50 kB
ℹ dist\kit\messages.js               4.84 kB │ gzip: 1.58 kB
ℹ dist\images.js                     4.22 kB │ gzip: 1.76 kB
ℹ dist\kit\lazy-lists.js             2.43 kB │ gzip: 0.98 kB
ℹ dist\themes.js                     1.23 kB │ gzip: 0.67 kB
ℹ dist\kit\blog.js                   1.20 kB │ gzip: 0.35 kB
ℹ dist\kit\index.js                  0.76 kB │ gzip: 0.26 kB
ℹ dist\kit\sections.js               0.59 kB │ gzip: 0.23 kB
ℹ dist\kit\lists.js                  0.26 kB │ gzip: 0.14 kB
ℹ dist\kit\header.js                 0.14 kB │ gzip: 0.10 kB
ℹ dist\build.js                      0.09 kB │ gzip: 0.10 kB
ℹ dist\kit\mdx.js                    0.06 kB │ gzip: 0.08 kB
ℹ dist\kit\create-blog.js           23.66 kB │ gzip: 6.13 kB
ℹ dist\kit\blog-listing-views.js    18.01 kB │ gzip: 5.32 kB
ℹ dist\kit\create-site.js           13.83 kB │ gzip: 4.58 kB
ℹ dist\kit\next-interop.js          10.16 kB │ gzip: 3.47 kB
ℹ dist\kit\blog-pages.js             9.30 kB │ gzip: 2.57 kB
ℹ dist\kit\archive-list.js           9.25 kB │ gzip: 3.24 kB
ℹ dist\kit\blog-loaders.js           8.86 kB │ gzip: 2.40 kB
ℹ dist\kit\create-sections.js        7.56 kB │ gzip: 2.67 kB
ℹ dist\kit\blog-views.js             6.65 kB │ gzip: 2.32 kB
ℹ dist\kit\header-bar.js             4.85 kB │ gzip: 1.80 kB
ℹ dist\kit\entry-page.js             4.13 kB │ gzip: 1.62 kB
ℹ dist\kit\blog-labels.js            4.01 kB │ gzip: 1.29 kB
ℹ dist\kit\mdx-components.js         3.94 kB │ gzip: 1.64 kB
ℹ dist\kit\section-loaders.js        3.31 kB │ gzip: 1.16 kB
ℹ dist\kit\section-pages.js          3.29 kB │ gzip: 1.34 kB
ℹ dist\kit\error-page.js             3.27 kB │ gzip: 1.40 kB
ℹ dist\kit\section-list.js           3.21 kB │ gzip: 1.16 kB
ℹ dist\kit\blog-post.js              3.03 kB │ gzip: 1.11 kB
ℹ dist\kit\site-footer.js            2.88 kB │ gzip: 1.11 kB
ℹ dist\kit\locale-document.js        2.86 kB │ gzip: 1.11 kB
ℹ dist\kit\site-shell.js             2.55 kB │ gzip: 1.13 kB
ℹ dist\kit\site-header.js            2.17 kB │ gzip: 0.89 kB
ℹ dist\kit\ui-provider.js            2.13 kB │ gzip: 0.83 kB
ℹ dist\kit\pagination.js             1.98 kB │ gzip: 0.85 kB
ℹ dist\kit\archive-pages.js          1.56 kB │ gzip: 0.72 kB
ℹ dist\kit\global-error.js           1.36 kB │ gzip: 0.67 kB
ℹ dist\kit\loaded-entry.js           1.09 kB │ gzip: 0.41 kB
ℹ dist\kit\post-card.js              0.86 kB │ gzip: 0.48 kB
ℹ dist\feed-posts.js                 0.69 kB │ gzip: 0.43 kB
ℹ dist\kit\routes.d.ts              29.25 kB │ gzip: 6.27 kB
ℹ dist\routes.d.ts                  17.75 kB │ gzip: 4.01 kB
ℹ dist\pages.d.ts                    8.00 kB │ gzip: 2.25 kB
ℹ dist\kit\messages.d.ts             6.90 kB │ gzip: 1.61 kB
ℹ dist\listing-index.d.ts            6.30 kB │ gzip: 2.02 kB
ℹ dist\config.d.ts                   5.86 kB │ gzip: 2.06 kB
ℹ dist\images.d.ts                   4.16 kB │ gzip: 1.37 kB
ℹ dist\index.d.ts                    4.11 kB │ gzip: 1.55 kB
ℹ dist\facets.d.ts                   3.75 kB │ gzip: 1.42 kB
ℹ dist\kit\blog.d.ts                 3.32 kB │ gzip: 0.83 kB
ℹ dist\themes.d.ts                   2.69 kB │ gzip: 1.15 kB
ℹ dist\kit\index.d.ts                2.42 kB │ gzip: 0.71 kB
ℹ dist\kit\sections.d.ts             1.33 kB │ gzip: 0.44 kB
ℹ dist\kit\lazy-lists.d.ts           0.75 kB │ gzip: 0.25 kB
ℹ dist\kit\lists.d.ts                0.46 kB │ gzip: 0.26 kB
ℹ dist\kit\header.d.ts               0.38 kB │ gzip: 0.20 kB
ℹ dist\build.d.ts                    0.37 kB │ gzip: 0.23 kB
ℹ dist\kit\mdx.d.ts                  0.33 kB │ gzip: 0.19 kB
ℹ dist\kit\create-site.d.ts         15.31 kB │ gzip: 4.92 kB
ℹ dist\kit\blog-pages.d.ts          11.52 kB │ gzip: 2.72 kB
ℹ dist\kit\blog-listing-views.d.ts   7.47 kB │ gzip: 2.57 kB
ℹ dist\kit\blog-views.d.ts           6.01 kB │ gzip: 1.61 kB
ℹ dist\kit\create-sections.d.ts      5.47 kB │ gzip: 1.98 kB
ℹ dist\kit\entry-page.d.ts           5.20 kB │ gzip: 1.84 kB
ℹ dist\kit\site-header.d.ts          4.95 kB │ gzip: 1.79 kB
ℹ dist\kit\blog-labels.d.ts          4.95 kB │ gzip: 1.37 kB
ℹ dist\kit\create-blog.d.ts          4.78 kB │ gzip: 1.56 kB
ℹ dist\kit\header-bar.d.ts           4.57 kB │ gzip: 1.64 kB
ℹ dist\kit\blog-post.d.ts            4.49 kB │ gzip: 1.42 kB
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
ℹ dist\feed-posts.d.ts               1.05 kB │ gzip: 0.61 kB
ℹ dist\kit\ui-provider.d.ts          0.91 kB │ gzip: 0.48 kB
ℹ 92 files, total: 464.46 kB
✔ Build complete in 220ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    3.951s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 12055 ms

0 errors, 27 warnings, 31 info in 34 files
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
    ▲ 1457 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/blog/empire/chronicles/en/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 42142 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 42112 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/en/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 42168 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/eyewitnesses-ajaccio-prerendered-every-one-of-its-pages.mdx
    ▲ this article has 46379 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-donkey-filled-in-chaotic-form.mdx
    ▲ this article has 46345 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/chronicles/imperial-chronicle-saint-igor-received-gospel-of-sacred-upload.mdx
    ▲ this article has 46397 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 46337 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 46343 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-blurry-selfies-banned-from-sacred-upload.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/en/amending-decree-on-kvass-as-drink-of-state.mdx
    ▲ this article has 42095 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/empire/decrees/imperial-firewall-ordinance-corsican-citizenship-granted-to-typescript.mdx
    ▲ this article has 46398 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/how-to-catch-coppa.mdx
    ▲ this article has 42089 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 42083 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/en/raising-castagna-in-the-maquis.mdx
    ▲ this article has 42000 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/how-to-catch-coppa.mdx
    ▲ this article has 46335 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/pietra-strengths-and-weaknesses.mdx
    ▲ this article has 46334 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/corsicamon/raising-castagna-in-the-maquis.mdx
    ▲ this article has 46236 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/brocciu-fritters-dish-of-state.mdx
    ▲ this article has 46400 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/fiadone-dish-of-state.mdx
    ▲ this article has 42080 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/en/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 42086 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/fiadone-dish-of-state.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/blog/maquis/kitchen/serving-myrtle-liqueur-in-production.mdx
    ▲ this article has 46321 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  landingPages (collection)
    ▲ 2 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  pages (collection)
    ▲ 48 entries get no modification date from git: this clone is shallow, and git does not know when they last changed, so their publication date stands in, if any  [shallow-git-history]
      → fetch the whole history before building (`fetch-depth: 0` in actions/checkout, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` elsewhere), or write `updated:` in the frontmatter
  content/pages/docs/configuration.mdx
    ▲ this article has 53515 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  content/pages/en/docs/configuration.mdx
    ▲ this article has 50368 characters, above the 35000-character threshold  [long-article]
      → split it into shorter articles and optionally group them into a series
  series (taxonomy)
    ℹ taxonomy pages under /series have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]
  tags (taxonomy)
    ℹ taxonomy pages under /tags have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]

✓ 1562 written · 0 unchanged · 0 removed · 9136 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 21.7s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 17.2s
  Running TypeScript ...
  Finished TypeScript in 7.9s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4381) ...
  Generating static pages using 3 workers (1095/4381) 
  Generating static pages using 3 workers (2190/4381) 
  Generating static pages using 3 workers (3285/4381) 
✓ Generating static pages using 3 workers (4381/4381) in 57s
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├ ○ /.well-known/ai-catalog.json
├ ○ /.well-known/ard.json
├   /[locale]/[[...url]]
│ ├ ◐ /[locale]/[[...url]]
│ ├ ◐ /en/[[...url]]
│ ├ ○ /en
│ └ ◐ [+95 more paths]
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
├ ƒ /[locale]/feed.json
├ ƒ /[locale]/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/academy/linting
│ ├ ● /fr/listing/academy/typescript
│ ├ ● /fr/listing/court/banquets
│ └ ● [+220 more paths]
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
│ └ ● [+39 more paths]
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
│ └ ● [+23 more paths]
├   /[locale]/series/[...url]
│ ├ ◐ /[locale]/series/[...url]
│ ├ ◐ /en/series/[...url]
│ ├ ○ /en/series/type-discipline
│ └ ◐ [+4 more paths]
├   /[locale]/tag-listing/[...term]
│ ├ ● /en/tag-listing/accordion
│ ├ ● /en/tag-listing/bagpipes
│ ├ ● /en/tag-listing/balalaika
│ └ ● [+125 more paths]
├   /[locale]/tags
│ ├ ◐ /[locale]/tags
│ ├ ○ /fr/tags
│ └ ○ /en/tags
├   /[locale]/tags/[...url]
│ ├ ◐ /[locale]/tags/[...url]
│ ├ ◐ /en/tags/[...url]
│ ├ ○ /en/tags/accordion
│ └ ◐ [+291 more paths]
├ ○ /apple-icon.png
├ ○ /icon.svg
├ ○ /manifest.webmanifest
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
ƒ  (Dynamic)            server-rendered on demand

figatellultimate search
✓ en: 748 pages, 244653 words · fr: 777 pages, 297203 words · 4 not searchable
Done: public\pagefind/<locale>/pagefind.js

```

</details>
<details><summary>Verify the generated site</summary>

```text
$ node scripts/verify.ts
┌─────────┬─────────────────┬─────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                               │ Checks │ Result   │
├─────────┼─────────────────┼─────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Rendering'     │ 'Static routes and prerender manifest'                  │ 8715   │ 'Passed' │
│ 1       │ 'Rendering'     │ 'Mounted URLs are prerendered'                          │ 2270   │ 'Passed' │
│ 2       │ 'Metadata'      │ 'Canonical URLs'                                        │ 2270   │ 'Passed' │
│ 3       │ 'Accessibility' │ 'Skip link and main landmark'                           │ 4540   │ 'Passed' │
│ 4       │ 'Metadata'      │ 'Language alternates and x-default'                     │ 11266  │ 'Passed' │
│ 5       │ 'Metadata'      │ 'Open Graph and publication dates'                      │ 4540   │ 'Passed' │
│ 6       │ 'Metadata'      │ 'Open Graph URLs and article metadata'                  │ 4437   │ 'Passed' │
│ 7       │ 'Rendering'     │ 'Drafts excluded from production'                       │ 1      │ 'Passed' │
│ 8       │ 'Listings'      │ 'Default cards and pagination links'                    │ 10     │ 'Passed' │
│ 9       │ 'Listings'      │ 'Prerendered pages and listing index'                   │ 8      │ 'Passed' │
│ 10      │ 'Listings'      │ 'Large listing chunks'                                  │ 6      │ 'Passed' │
│ 11      │ 'Listings'      │ 'Batches of listing cards'                              │ 4      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Index of the blog root'                                │ 2      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Batches of folder sections'                            │ 8      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Prerendered controls and translations'                 │ 12     │ 'Passed' │
│ 15      │ 'Metadata'      │ 'Site icon'                                             │ 7      │ 'Passed' │
│ 16      │ 'Metadata'      │ 'Mounted URLs in sitemap'                               │ 47     │ 'Passed' │
│ 17      │ 'Navigation'    │ 'List of the tags'                                      │ 73     │ 'Passed' │
│ 18      │ 'Navigation'    │ 'Navbar and locale links'                               │ 11353  │ 'Passed' │
│ 19      │ 'Navigation'    │ 'Prerendered breadcrumbs'                               │ 3      │ 'Passed' │
│ 20      │ 'Navigation'    │ 'Folder pages and translated hierarchy'                 │ 37     │ 'Passed' │
│ 21      │ 'Listings'      │ 'Category pagination and facets'                        │ 389    │ 'Passed' │
│ 22      │ 'Images'        │ 'Image availability and reuse'                          │ 354    │ 'Passed' │
│ 23      │ 'Navigation'    │ 'Links to category and documentation pages'             │ 3      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Blog category previews'                                │ 8      │ 'Passed' │
│ 25      │ 'Content'       │ 'Table of contents and heading anchors'                 │ 3042   │ 'Passed' │
│ 26      │ 'Accessibility' │ 'Semantic heading order'                                │ 2270   │ 'Passed' │
│ 27      │ 'Content'       │ 'Author and tag pages, and pagination'                  │ 7368   │ 'Passed' │
│ 28      │ 'Content'       │ 'Folder previews and Open Graph images'                 │ 301    │ 'Passed' │
│ 29      │ 'MDX'           │ 'Rendered primitives and post attribution'              │ 7496   │ 'Passed' │
│ 30      │ 'Images'        │ 'Prerendered content images'                            │ 1530   │ 'Passed' │
│ 31      │ 'MDX'           │ 'Code highlighting and copy controls'                   │ 4938   │ 'Passed' │
│ 32      │ 'Search'        │ 'Pagefind bundles and indexed entries'                  │ 5      │ 'Passed' │
│ 33      │ 'Search'        │ 'Search queries, stemming and collection filters'       │ 8      │ 'Passed' │
│ 34      │ 'Search'        │ 'Documentation pages ranked first'                      │ 10     │ 'Passed' │
│ 35      │ 'Search'        │ 'Collection filters and search metadata'                │ 6      │ 'Passed' │
│ 36      │ 'Search'        │ 'Sorting and dates on search results'                   │ 248    │ 'Passed' │
│ 37      │ 'Metadata'      │ 'Sitemap exclusions, structured data, feeds and robots' │ 2273   │ 'Passed' │
│ 38      │ 'Payload'       │ 'Client bundles omit message and content registries'    │ 15     │ 'Passed' │
│ 39      │ 'Appearance'    │ 'Theme, palette and appearance controls'                │ 4614   │ 'Passed' │
│ 40      │ 'Discovery'     │ 'Localized llms.txt and Markdown links'                 │ 90     │ 'Passed' │
│ 41      │ 'Discovery'     │ 'Markdown content exclusions'                           │ 6      │ 'Passed' │
│ 42      │ 'Discovery'     │ 'Agent manifest and skill'                              │ 12     │ 'Passed' │
│ 43      │ 'Effects'       │ 'Desktop effects outside prerendered HTML'              │ 2278   │ 'Passed' │
│ 44      │ 'Content'       │ 'Author bios and Markdown tables'                       │ 41     │ 'Passed' │
│ 45      │ 'Content'       │ 'Documentation order, pager and section box'            │ 13     │ 'Passed' │
│ 46      │ 'Content'       │ 'Home and section headings'                             │ 10     │ 'Passed' │
│ 47      │ 'MDX'           │ 'Prerendered code tabs'                                 │ 6      │ 'Passed' │
│ 48      │ 'Appearance'    │ 'Print title'                                           │ 1      │ 'Passed' │
│ 49      │ 'Navigation'    │ 'Footer links and search exclusion'                     │ 6810   │ 'Passed' │
│ 50      │ 'Images'        │ 'Optimized images and responsive preloads'              │ 2349   │ 'Passed' │
│ 51      │ 'Listings'      │ 'Documentation section batches'                         │ 20     │ 'Passed' │
│ 52      │ 'Metadata'      │ 'Folder and author descriptions'                        │ 3      │ 'Passed' │
│ 53      │ 'MDX'           │ 'External link attributes'                              │ 4      │ 'Passed' │
│ 54      │ 'Appearance'    │ 'Static theme sheets and palette swatches'              │ 7      │ 'Passed' │
│ 55      │ 'Content'       │ 'Series order, badges and structured data'              │ 133    │ 'Passed' │
│ 56      │ 'Metadata'      │ 'Localized oEmbed and authors'                          │ 4438   │ 'Passed' │
│ 57      │ 'Content'       │ 'Reading time, related posts, callouts and archive'     │ 6014   │ 'Passed' │
│ 58      │ 'Content'       │ 'Share controls on blog posts only'                     │ 1530   │ 'Passed' │
│ 59      │ 'Navigation'    │ 'Archive links and localized navigation'                │ 111    │ 'Passed' │
│ 60      │ 'Metadata'      │ 'Home page title and preview'                           │ 4      │ 'Passed' │
└─────────┴─────────────────┴─────────────────────────────────────────────────────────┴────────┴──────────┘
108367 assertions across 61 criteria.

```

</details>
<details><summary>Run the browser acceptance suite</summary>

```text
$ node scripts/browse.ts
┌─────────┬─────────────────┬──────────────────────────────────────────────────────────────────────┬────────┬──────────┐
│ (index) │ Area            │ Criterion                                                            │ Checks │ Result   │
├─────────┼─────────────────┼──────────────────────────────────────────────────────────────────────┼────────┼──────────┤
│ 0       │ 'Setup'         │ 'Suite prerequisites'                                                │ 2      │ 'Passed' │
│ 1       │ 'Headers'       │ 'Page, 404 and static file headers'                                  │ 24     │ 'Passed' │
│ 2       │ 'Navigation'    │ 'Pagination keeps the controls in place'                             │ 12     │ 'Passed' │
│ 3       │ 'Navigation'    │ 'Forward navigation and Back restore scroll'                         │ 20     │ 'Passed' │
│ 4       │ 'Navigation'    │ 'Archive scroll during client navigation'                            │ 3      │ 'Passed' │
│ 5       │ 'Navigation'    │ 'Repeated history traversal'                                         │ 9      │ 'Passed' │
│ 6       │ 'Navigation'    │ 'In-page anchors'                                                    │ 2      │ 'Passed' │
│ 7       │ 'Accessibility' │ 'Visible navbar focus ring'                                          │ 1      │ 'Passed' │
│ 8       │ 'Content'       │ 'Overview tables share a column boundary'                            │ 2      │ 'Passed' │
│ 9       │ 'Content'       │ 'Series disclosure state per page'                                   │ 4      │ 'Passed' │
│ 10      │ 'Effects'       │ 'Corsicamon stacking'                                                │ 2      │ 'Passed' │
│ 11      │ 'Navigation'    │ 'A post, its tag and the list of the tags'                           │ 9      │ 'Passed' │
│ 12      │ 'Listings'      │ 'Filters applied before the index loads'                             │ 3      │ 'Passed' │
│ 13      │ 'Listings'      │ 'Blog root filtered by its address'                                  │ 9      │ 'Passed' │
│ 14      │ 'Listings'      │ 'Posts loaded on scroll on a phone'                                  │ 45     │ 'Passed' │
│ 15      │ 'Listings'      │ 'Server and browser card parity'                                     │ 1      │ 'Passed' │
│ 16      │ 'Listings'      │ 'Lazy chunks for large listings'                                     │ 5      │ 'Passed' │
│ 17      │ 'Listings'      │ 'Page prefetch'                                                      │ 1      │ 'Passed' │
│ 18      │ 'Listings'      │ 'Listing batch navigation and Back'                                  │ 7      │ 'Passed' │
│ 19      │ 'Listings'      │ 'Category batch navigation'                                          │ 4      │ 'Passed' │
│ 20      │ 'Listings'      │ 'Prefetched navigation from a category'                              │ 2      │ 'Passed' │
│ 21      │ 'Navigation'    │ 'Responsive navbar fits one line'                                    │ 3      │ 'Passed' │
│ 22      │ 'Accessibility' │ 'Keyboard stops in code and tables'                                  │ 4      │ 'Passed' │
│ 23      │ 'Listings'      │ 'Facet controls'                                                     │ 1      │ 'Passed' │
│ 24      │ 'Listings'      │ 'Compact pagination links'                                           │ 1      │ 'Passed' │
│ 25      │ 'Accessibility' │ 'Right-to-left layout'                                               │ 4      │ 'Passed' │
│ 26      │ 'Images'        │ 'Zoom image preloads on hover'                                       │ 2      │ 'Passed' │
│ 27      │ 'Images'        │ 'Zoom left open, Back and Forward'                                   │ 3      │ 'Passed' │
│ 28      │ 'Appearance'    │ 'Picker transitions and keyboard dismissal'                          │ 20     │ 'Passed' │
│ 29      │ 'Accessibility' │ 'Appearance picker passes axe'                                       │ 1      │ 'Passed' │
│ 30      │ 'Headers'       │ 'Content security policy in the browser'                             │ 1      │ 'Passed' │
│ 31      │ 'Accessibility' │ 'Mobile viewport and minimum touch targets'                          │ 1      │ 'Passed' │
│ 32      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 33      │ 'Appearance'    │ 'Tailwind palette and brightness'                                    │ 1      │ 'Passed' │
│ 34      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 35      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 36      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 37      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 38      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Failed' │
│ 39      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 40      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 41      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 42      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 43      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Failed' │
│ 44      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 45      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 46      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 47      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 48      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 49      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 50      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 51      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 52      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 53      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 54      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 55      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 56      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 57      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 60      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 61      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 62      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 63      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 64      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 65      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 66      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 67      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 68      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 71      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 72      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 73      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 74      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 75      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 76      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 77      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 78      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 79      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 80      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 81      │ 'Accessibility' │ 'No sideways scroll at any width'                                    │ 44     │ 'Passed' │
│ 82      │ 'Accessibility' │ 'Text twice as large on a phone'                                     │ 22     │ 'Passed' │
│ 83      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 84      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 85      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 86      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 87      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 88      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Passed' │
│ 89      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 90      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 91      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 92      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 93      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 94      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 95      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 96      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 97      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 98      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 99      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 100     │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 101     │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 102     │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1152 assertions across 103 criteria.
✖ 6 problem(s):
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1440
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1280
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1024
  - Home branding in both layouts: scandola: unexpected license section or link destination at 390
  - Home branding in both layouts: scandola: unexpected license section or link destination at 320
  - The TV clip dies away over the next page: /: the TV clip is cut by a change of page, or outlives it ({"heardUntil":0,"slowest":1,"paused":true,"path":"/docs/installation"})
[ELIFECYCLE] Command failed with exit code 1.
Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL

  × "pnpm recursive run" failed in D:
  │ \a\figatellultimate\figatellultimate\examples\next


```

</details>
