# Example app: Linux

- results: 4 passed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✓ |
| Check every look, screen and page | `pnpm example:ocarina` | ✓ |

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
| Prerendered HTML | 2313 | 202846.4 KiB | 38436.2 KiB | 36583.7 KiB |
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

- 97 criteria, 1082 assertions executed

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
| Search | Date and separator wrapping | 1 | Passed |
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

## Looks, screens and pages

- 33 criteria, 411 steps executed

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 320x700 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - scandola | 22 | Passed |
| Looks, screens and pages | Any width - home | 10 | Passed |
| Looks, screens and pages | Any width - docs | 10 | Passed |
| Looks, screens and pages | Any width - blog | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis corsicamon | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis vigils tale-of-eternal-loader | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
| Looks, screens and pages | Tailwind - maquis | 8 | Passed |
| Looks, screens and pages | Tailwind - calanque | 8 | Passed |
| Looks, screens and pages | Policy - maquis | 11 | Passed |
| Looks, screens and pages | Policy - calanque | 11 | Passed |
| Looks, screens and pages | Tailwind - scandola | 8 | Passed |
| Looks, screens and pages | Policy - scandola | 11 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects
   • Running build in 18 packages
   • Remote caching disabled

::group::@figatellultimate/dismiss:build
cache miss, executing 07ac3205809fe717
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
✔ Build complete in 149ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing 4ff0ea55f4cbef70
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
✔ Build complete in 192ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 24b5ff682dd532ef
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
✔ Build complete in 272ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing fc7fe9e7266be830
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
✔ Build complete in 389ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing 913c80ce79d3b575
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
✔ Build complete in 261ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 1d75d5a9a9bc7701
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
✔ Build complete in 167ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 7fc3687be13c016f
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
✔ Build complete in 151ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6a258167f73d889f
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
✔ Build complete in 317ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 06ff0016dec06f13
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
✔ Build complete in 630ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 8bc8857d44e66f81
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
✔ Build complete in 230ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing aa4faaae5f7da795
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
✔ Build complete in 197ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 3922298789950101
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
✔ Build complete in 166ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing 8dd484ff2bec3766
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
✔ Build complete in 283ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 4a698c8dc2728396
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
✔ Build complete in 220ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 49092fc0f1ad3644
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
✔ Build complete in 191ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing c8ffc1cde003e132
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
✔ Build complete in 154ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 81a55f3980a7ca15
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
✔ Build complete in 177ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing c30f434e1a319632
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
✔ Build complete in 176ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    3.003s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 8926 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 6671 ms
Done
✓ Running next.config.ts took 16.0s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 14.7s
  Running TypeScript ...
  Finished TypeScript in 7.3s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4361) ...
  Generating static pages using 3 workers (1090/4361) 
  Generating static pages using 3 workers (2180/4361) 
  Generating static pages using 3 workers (3270/4361) 
✓ Generating static pages using 3 workers (4361/4361) in 23.7s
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
│ 29      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 33      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 34      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Passed' │
│ 35      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 36      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 37      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 38      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 39      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Passed' │
│ 40      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 41      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 42      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 43      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 44      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 45      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 46      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 47      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 48      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 49      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 50      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 51      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 53      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 54      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 55      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 60      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 61      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 62      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 63      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 64      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 65      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 66      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 67      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 68      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 71      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 72      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 73      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 75      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 76      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 77      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 78      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 79      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 80      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 81      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 82      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Passed' │
│ 83      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 84      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 85      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 86      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 87      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 88      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 89      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 90      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 91      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 92      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 93      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 94      │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 95      │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 96      │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1082 assertions across 97 criteria.

```

</details>
<details><summary>Check every look, screen and page</summary>

```text
$ uv run --project ocarina --frozen ocarina/src/main.py --browser chromium --workers 5 --wait-timeout 30 --logger terminal
Using CPython 3.14.11 interpreter at: /tmp/tools/Python/3.14.11/x64/bin/python3
Creating virtual environment at: ocarina/.venv
Downloading lxml (5.0MiB)
Downloading playwright (52.0MiB)
 Downloaded lxml
 Downloaded playwright
warning: Failed to hardlink files; falling back to full copy. This may lead to degraded performance.
         If the cache and target directories are on different filesystems, hardlinking may not be supported.
         If this is intentional, set `export UV_LINK_MODE=copy` or use `--link-mode=copy` to suppress this warning.
Installed 6 packages in 933ms
[UTC_DATE::2027-01-01T12:21:36.169740+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T12:21:36.220419+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T12:21:36.256214+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T12:21:36.506022+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T12:21:36.518758+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T12:21:38.441604+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / opens
[UTC_DATE::2027-01-01T12:21:38.442437+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / opens
[UTC_DATE::2027-01-01T12:21:38.513050+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / opens
[UTC_DATE::2027-01-01T12:21:38.588654+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bfdd8afc.png
[UTC_DATE::2027-01-01T12:21:38.593819+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:21:38.619259+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / opens
[UTC_DATE::2027-01-01T12:21:38.693153+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / opens
[UTC_DATE::2027-01-01T12:21:38.702819+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f10b9fa1.png
[UTC_DATE::2027-01-01T12:21:38.718963+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:21:38.894315+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/adb8aa38.png
[UTC_DATE::2027-01-01T12:21:38.905119+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:21:39.151013+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/20420b81.png
[UTC_DATE::2027-01-01T12:21:39.165995+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:21:39.217665+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:21:39.345436+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/40bb6a73.png
[UTC_DATE::2027-01-01T12:21:39.355235+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:21:39.383081+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:21:39.422768+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b732f62c.png
[UTC_DATE::2027-01-01T12:21:39.429822+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:39.434232+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:21:39.504634+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/68abc55c.png
[UTC_DATE::2027-01-01T12:21:39.509593+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:39.573945+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5e4d78d6.png
[UTC_DATE::2027-01-01T12:21:39.576655+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:39.583621+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:21:39.735758+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e95391ff.png
[UTC_DATE::2027-01-01T12:21:39.740199+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:39.789953+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:21:39.888713+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d6a32278.png
[UTC_DATE::2027-01-01T12:21:39.896714+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:39.938311+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:40.068346+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:40.093969+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6644a52a.png
[UTC_DATE::2027-01-01T12:21:40.105514+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:40.119362+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:40.156406+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/32676781.png
[UTC_DATE::2027-01-01T12:21:40.166565+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:40.217728+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1871adc5.png
[UTC_DATE::2027-01-01T12:21:40.226777+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:40.299438+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:40.368590+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:40.498503+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f31c1651.png
[UTC_DATE::2027-01-01T12:21:40.516078+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:40.655942+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8d2be9f9.png
[UTC_DATE::2027-01-01T12:21:40.678681+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:40.751821+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:21:40.755791+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:21:40.883165+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8a89ecc4.png
[UTC_DATE::2027-01-01T12:21:40.891233+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:40.918117+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:21:40.991569+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e4ee3b9c.png
[UTC_DATE::2027-01-01T12:21:40.998570+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:41.066528+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:21:41.081466+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6201e628.png
[UTC_DATE::2027-01-01T12:21:41.093865+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:41.190696+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cc64ffca.png
[UTC_DATE::2027-01-01T12:21:41.196136+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:41.239915+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:21:41.313511+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a6c4f093.png
[UTC_DATE::2027-01-01T12:21:41.319321+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:41.435585+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:41.492205+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e456e6b7.png
[UTC_DATE::2027-01-01T12:21:41.495210+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:41.500170+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:41.599790+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:41.633989+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5226bbc1.png
[UTC_DATE::2027-01-01T12:21:41.644218+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:41.651844+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:41.686942+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:41.733781+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/22b95e2c.png
[UTC_DATE::2027-01-01T12:21:41.747333+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:41.827588+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c9665b2b.png
[UTC_DATE::2027-01-01T12:21:41.835986+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:41.883810+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/09477876.png
[UTC_DATE::2027-01-01T12:21:41.889078+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:42.349486+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:42.482804+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:42.499632+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c6177875.png
[UTC_DATE::2027-01-01T12:21:42.504277+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:42.549666+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ecab6220.png
[UTC_DATE::2027-01-01T12:21:42.557030+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:42.581922+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:42.598902+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:42.633335+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/18b76167.png
[UTC_DATE::2027-01-01T12:21:42.640969+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:42.658103+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:42.766878+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/da50b278.png
[UTC_DATE::2027-01-01T12:21:42.771272+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:42.850221+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/57d49fae.png
[UTC_DATE::2027-01-01T12:21:42.854906+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:42.949914+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:42.976514+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:43.016304+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:43.059260+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d77b87b9.png
[UTC_DATE::2027-01-01T12:21:43.072659+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:43.096418+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3c1a172c.png
[UTC_DATE::2027-01-01T12:21:43.105731+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:43.134606+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f0e23eaa.png
[UTC_DATE::2027-01-01T12:21:43.141137+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:43.265131+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:43.335515+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:43.437977+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0d823c0b.png
[UTC_DATE::2027-01-01T12:21:43.451388+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:43.514975+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bd1e79ff.png
[UTC_DATE::2027-01-01T12:21:43.522992+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:43.871961+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:43.991639+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6f644f3a.png
[UTC_DATE::2027-01-01T12:21:43.999354+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:44.003814+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:44.009153+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:44.073732+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c9c53791.png
[UTC_DATE::2027-01-01T12:21:44.078352+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:44.149366+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:44.229067+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9667da5f.png
[UTC_DATE::2027-01-01T12:21:44.237118+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:44.317756+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:44.385819+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/68b68619.png
[UTC_DATE::2027-01-01T12:21:44.390888+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:44.437704+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:21:44.483151+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:21:44.488798+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/718530e3.png
[UTC_DATE::2027-01-01T12:21:44.494655+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:44.559027+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c029e962.png
[UTC_DATE::2027-01-01T12:21:44.571533+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:44.587460+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:21:44.638912+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/50e82805.png
[UTC_DATE::2027-01-01T12:21:44.643114+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:44.803587+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/85c83012.png
[UTC_DATE::2027-01-01T12:21:44.814560+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:44.817834+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:21:45.005147+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:21:45.011882+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/152e1862.png
[UTC_DATE::2027-01-01T12:21:45.051814+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:45.060044+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:45.091833+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:45.103664+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/780ef21b.png
[UTC_DATE::2027-01-01T12:21:45.129888+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:45.192465+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a492f84e.png
[UTC_DATE::2027-01-01T12:21:45.198456+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:45.255521+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:45.268462+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/abbb5f78.png
[UTC_DATE::2027-01-01T12:21:45.276405+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:45.422425+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f74f4be8.png
[UTC_DATE::2027-01-01T12:21:45.426164+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:45.615311+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:45.700861+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:45.713980+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/75d5fafd.png
[UTC_DATE::2027-01-01T12:21:45.718511+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:45.764591+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a0ab4121.png
[UTC_DATE::2027-01-01T12:21:45.768286+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:45.800523+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:45.849172+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:45.851815+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:45.853519+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3c174cd3.png
[UTC_DATE::2027-01-01T12:21:45.856991+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:45.899823+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c94aece7.png
[UTC_DATE::2027-01-01T12:21:45.907957+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:45.983250+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2a08ecdd.png
[UTC_DATE::2027-01-01T12:21:45.986167+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:46.050536+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:46.126697+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9b46edb6.png
[UTC_DATE::2027-01-01T12:21:46.129057+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:46.200005+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:46.237904+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4b1435ae.png
[UTC_DATE::2027-01-01T12:21:46.241080+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:46.620163+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T12:21:46.713193+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T12:21:46.932330+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T12:21:47.218056+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T12:21:47.718110+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - home
[UTC_DATE::2027-01-01T12:21:47.855797+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T12:21:48.247019+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T12:21:48.594851+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T12:21:48.661654+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/880934b7.png
[UTC_DATE::2027-01-01T12:21:48.703618+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:21:48.969684+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T12:21:48.979509+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/570c0feb.png
[UTC_DATE::2027-01-01T12:21:48.991032+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:21:49.132796+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/74e1dd65.png
[UTC_DATE::2027-01-01T12:21:49.157551+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:21:49.220753+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:21:49.387282+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6e8ce4d5.png
[UTC_DATE::2027-01-01T12:21:49.416532+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:21:49.473453+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/73f9babf.png
[UTC_DATE::2027-01-01T12:21:49.487897+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:49.535785+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:21:49.709768+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9192dbf4.png
[UTC_DATE::2027-01-01T12:21:49.719719+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:49.769049+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T12:21:49.790998+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:21:49.953804+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:21:50.084452+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:50.118138+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dce74575.png
[UTC_DATE::2027-01-01T12:21:50.177757+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dbdaaa5e.png
[UTC_DATE::2027-01-01T12:21:50.180471+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:50.237594+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:50.267278+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9e9b6de4.png
[UTC_DATE::2027-01-01T12:21:50.269556+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:21:50.349990+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fbb667cb.png
[UTC_DATE::2027-01-01T12:21:50.366428+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:50.521434+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f8fffaf6.png
[UTC_DATE::2027-01-01T12:21:50.540843+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:50.672068+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:50.778253+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/52477633.png
[UTC_DATE::2027-01-01T12:21:50.796116+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:50.803294+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:21:50.883128+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:21:50.920256+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d88b8843.png
[UTC_DATE::2027-01-01T12:21:50.930852+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:51.014156+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:21:51.052549+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:21:51.054810+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/63c13a28.png
[UTC_DATE::2027-01-01T12:21:51.069304+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:21:51.269755+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:21:51.319284+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d5c8cea7.png
[UTC_DATE::2027-01-01T12:21:51.365294+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:51.443958+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/486f9580.png
[UTC_DATE::2027-01-01T12:21:51.446881+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:51.482142+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:21:51.507821+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6fd8a093.png
[UTC_DATE::2027-01-01T12:21:51.514914+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:51.566755+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4ec92681.png
[UTC_DATE::2027-01-01T12:21:51.569675+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:51.713611+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e8600454.png
[UTC_DATE::2027-01-01T12:21:51.723520+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:21:51.803397+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:52.026123+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:21:52.066537+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:52.081674+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7983c90c.png
[UTC_DATE::2027-01-01T12:21:52.090368+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:52.114815+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:52.187228+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:21:52.359878+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c7afa767.png
[UTC_DATE::2027-01-01T12:21:52.441359+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d2b8a4ea.png
[UTC_DATE::2027-01-01T12:21:52.446123+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:52.525996+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5a2acb43.png
[UTC_DATE::2027-01-01T12:21:52.532128+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:52.542674+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:52.644991+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/abf2c0f6.png
[UTC_DATE::2027-01-01T12:21:52.658181+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:21:52.827002+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:52.852991+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/21d70de2.png
[UTC_DATE::2027-01-01T12:21:52.858900+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:52.976236+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/67df056a.png
[UTC_DATE::2027-01-01T12:21:52.981685+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:53.000551+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:53.006540+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:21:53.132463+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/44fc54ef.png
[UTC_DATE::2027-01-01T12:21:53.147902+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:53.323569+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:21:53.450155+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:53.498708+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:53.505011+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/03362bfc.png
[UTC_DATE::2027-01-01T12:21:53.617385+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d4286cb1.png
[UTC_DATE::2027-01-01T12:21:53.622496+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:21:53.671213+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:53.705563+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/788022c3.png
[UTC_DATE::2027-01-01T12:21:53.712184+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:53.795812+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c3eb3b06.png
[UTC_DATE::2027-01-01T12:21:53.801541+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:53.937474+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bc2d7b64.png
[UTC_DATE::2027-01-01T12:21:53.948201+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:54.094000+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:21:54.118154+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:54.132011+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:21:54.182572+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1d26a89a.png
[UTC_DATE::2027-01-01T12:21:54.193080+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:21:54.436160+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:21:54.515861+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:54.616400+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/db60ff80.png
[UTC_DATE::2027-01-01T12:21:54.700703+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:21:54.716577+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2f5b61e3.png
[UTC_DATE::2027-01-01T12:21:54.737317+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:54.787327+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/78051986.png
[UTC_DATE::2027-01-01T12:21:54.791515+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:54.901015+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4eb1ca12.png
[UTC_DATE::2027-01-01T12:21:54.926637+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:55.024882+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e2464696.png
[UTC_DATE::2027-01-01T12:21:55.037563+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:21:55.183239+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:55.309828+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a6a44eae.png
[UTC_DATE::2027-01-01T12:21:55.321124+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:55.322885+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:21:55.454030+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:21:55.492512+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8a00ca7f.png
[UTC_DATE::2027-01-01T12:21:55.502491+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:55.542404+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/836f6fdc.png
[UTC_DATE::2027-01-01T12:21:55.546035+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:55.674138+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:21:55.772281+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a6fba999.png
[UTC_DATE::2027-01-01T12:21:55.777709+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:21:55.851456+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:55.931731+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d39b6163.png
[UTC_DATE::2027-01-01T12:21:55.937510+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:55.938004+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:56.049908+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:56.093056+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c33bc061.png
[UTC_DATE::2027-01-01T12:21:56.099542+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:56.169473+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/69904b36.png
[UTC_DATE::2027-01-01T12:21:56.172385+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:56.231490+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T12:21:56.351587+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:21:56.550326+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:56.568791+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0957fb32.png
[UTC_DATE::2027-01-01T12:21:56.633749+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bf7715c7.png
[UTC_DATE::2027-01-01T12:21:56.642680+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:21:56.684867+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:56.721641+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/393eb293.png
[UTC_DATE::2027-01-01T12:21:56.734003+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:56.823863+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/eae9ca95.png
[UTC_DATE::2027-01-01T12:21:56.828078+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:56.863182+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - docs
[UTC_DATE::2027-01-01T12:21:57.152552+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:21:57.237056+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/51f538a3.png
[UTC_DATE::2027-01-01T12:21:57.242453+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:21:57.538746+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:21:57.619220+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T12:21:57.765125+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T12:21:57.837904+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/22662520.png
[UTC_DATE::2027-01-01T12:21:57.960031+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d3b2e26b.png
[UTC_DATE::2027-01-01T12:21:58.099086+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - blog
[UTC_DATE::2027-01-01T12:21:58.486612+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:21:58.647544+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4802c731.png
[UTC_DATE::2027-01-01T12:21:58.760128+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T12:21:58.898150+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:21:58.986079+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:21:59.065288+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T12:21:59.116961+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T12:21:59.229009+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3269b45c.png
[UTC_DATE::2027-01-01T12:21:59.317533+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d16ef2d5.png
[UTC_DATE::2027-01-01T12:21:59.468480+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c84e12bc.png
[UTC_DATE::2027-01-01T12:21:59.513562+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T12:21:59.597252+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:21:59.619266+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d0a28259.png
[UTC_DATE::2027-01-01T12:21:59.760131+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f60a68ab.png
[UTC_DATE::2027-01-01T12:21:59.905737+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/add97af7.png
[UTC_DATE::2027-01-01T12:21:59.907720+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:00.048115+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b96c91b4.png
[UTC_DATE::2027-01-01T12:22:00.213988+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:00.250192+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:00.370314+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:00.373244+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/78ab5548.png
[UTC_DATE::2027-01-01T12:22:00.388842+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:00.402918+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:00.680131+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d823bdbe.png
[UTC_DATE::2027-01-01T12:22:00.718421+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T12:22:00.728545+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dee47c04.png
[UTC_DATE::2027-01-01T12:22:00.812623+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a1524059.png
[UTC_DATE::2027-01-01T12:22:00.879987+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:00.900721+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/132cd435.png
[UTC_DATE::2027-01-01T12:22:01.046331+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:01.070752+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b946c95f.png
[UTC_DATE::2027-01-01T12:22:01.215996+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2458bd98.png
[UTC_DATE::2027-01-01T12:22:01.361785+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/eb4d5661.png
[UTC_DATE::2027-01-01T12:22:01.392428+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:01.446485+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:01.484279+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:01.489707+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:01.534976+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e7146a16.png
[UTC_DATE::2027-01-01T12:22:01.590345+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a743d083.png
[UTC_DATE::2027-01-01T12:22:01.660642+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:01.863100+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:01.867994+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:02.004767+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b4b524f3.png
[UTC_DATE::2027-01-01T12:22:02.060582+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e79f6156.png
[UTC_DATE::2027-01-01T12:22:02.126366+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3d3fa445.png
[UTC_DATE::2027-01-01T12:22:02.250334+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/34d23aa6.png
[UTC_DATE::2027-01-01T12:22:02.326834+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:02.359262+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5882bdad.png
[UTC_DATE::2027-01-01T12:22:02.365067+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T12:22:02.473401+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e5542359.png
[UTC_DATE::2027-01-01T12:22:02.571232+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:02.647829+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e62fd420.png
[UTC_DATE::2027-01-01T12:22:02.668282+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:02.844671+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/829094af.png
[UTC_DATE::2027-01-01T12:22:03.010367+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:03.039136+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T12:22:03.059506+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T12:22:03.073537+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/59f6f837.png
[UTC_DATE::2027-01-01T12:22:03.185041+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a3cc9a42.png
[UTC_DATE::2027-01-01T12:22:03.461109+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:03.478382+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:03.559062+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7aff7423.png
[UTC_DATE::2027-01-01T12:22:03.721989+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:03.791702+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9fcbbec2.png
[UTC_DATE::2027-01-01T12:22:03.901095+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9cc447b7.png
[UTC_DATE::2027-01-01T12:22:03.935994+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T12:22:04.023802+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a59005a6.png
[UTC_DATE::2027-01-01T12:22:04.140409+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f7a84f66.png
[UTC_DATE::2027-01-01T12:22:04.183542+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:04.199372+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T12:22:04.360373+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6b8c0e60.png
[UTC_DATE::2027-01-01T12:22:04.432996+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:04.482097+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/84464371.png
[UTC_DATE::2027-01-01T12:22:04.639389+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c1e7cfab.png
[UTC_DATE::2027-01-01T12:22:04.716066+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:04.866371+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - archive
[UTC_DATE::2027-01-01T12:22:04.888982+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/30962f5a.png
[UTC_DATE::2027-01-01T12:22:04.902586+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:04.931601+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:05.015206+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:05.078166+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:05.115177+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/afdad089.png
[UTC_DATE::2027-01-01T12:22:05.203978+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a8d604ad.png
[UTC_DATE::2027-01-01T12:22:05.252796+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/59eaf218.png
[UTC_DATE::2027-01-01T12:22:05.406972+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:05.448621+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e4c5a091.png
[UTC_DATE::2027-01-01T12:22:05.578026+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e2e94005.png
[UTC_DATE::2027-01-01T12:22:05.884293+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T12:22:05.890830+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:06.029430+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/84a8b249.png
[UTC_DATE::2027-01-01T12:22:06.080257+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T12:22:06.194816+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/30740c98.png
[UTC_DATE::2027-01-01T12:22:06.196464+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:06.496523+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:06.588181+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d20a57c3.png
[UTC_DATE::2027-01-01T12:22:06.661496+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7f0d6321.png
[UTC_DATE::2027-01-01T12:22:06.698965+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:06.786377+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ab542333.png
[UTC_DATE::2027-01-01T12:22:06.851291+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T12:22:06.951913+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:06.964390+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/237a936e.png
[UTC_DATE::2027-01-01T12:22:07.029759+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fa0db16f.png
[UTC_DATE::2027-01-01T12:22:07.111069+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T12:22:07.212846+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/211cde4f.png
[UTC_DATE::2027-01-01T12:22:07.267639+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:07.406350+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/044825e0.png
[UTC_DATE::2027-01-01T12:22:07.406676+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:07.509022+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/365140e0.png
[UTC_DATE::2027-01-01T12:22:07.838262+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:07.847833+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T12:22:07.920362+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:07.943150+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/814fae61.png
[UTC_DATE::2027-01-01T12:22:08.053022+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a0fc17a4.png
[UTC_DATE::2027-01-01T12:22:08.407328+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:08.416983+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:08.497692+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T12:22:08.517086+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/97f6cfbc.png
[UTC_DATE::2027-01-01T12:22:08.584998+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/069dbb70.png
[UTC_DATE::2027-01-01T12:22:08.654834+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:08.697272+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/835715bf.png
[UTC_DATE::2027-01-01T12:22:08.709981+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T12:22:08.732900+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:08.780874+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/20f3ac00.png
[UTC_DATE::2027-01-01T12:22:08.890055+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/792d3644.png
[UTC_DATE::2027-01-01T12:22:09.054902+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:09.070975+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0778d013.png
[UTC_DATE::2027-01-01T12:22:09.173854+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:09.196210+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ee812147.png
[UTC_DATE::2027-01-01T12:22:09.289508+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:09.290244+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/77e240ed.png
[UTC_DATE::2027-01-01T12:22:09.402986+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:09.447954+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:09.456317+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d258200c.png
[UTC_DATE::2027-01-01T12:22:09.520004+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c74ad6a7.png
[UTC_DATE::2027-01-01T12:22:09.686731+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/110e09f7.png
[UTC_DATE::2027-01-01T12:22:09.923994+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:10.006245+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:10.091893+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/07ded38d.png
[UTC_DATE::2027-01-01T12:22:10.148795+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:10.169092+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T12:22:10.217126+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/26d7eae0.png
[UTC_DATE::2027-01-01T12:22:10.277409+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/540f8801.png
[UTC_DATE::2027-01-01T12:22:10.293990+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:10.397548+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/23275390.png
[UTC_DATE::2027-01-01T12:22:10.533051+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f2f46923.png
[UTC_DATE::2027-01-01T12:22:10.854600+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:10.988979+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T12:22:11.016522+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7e3caccd.png
[UTC_DATE::2027-01-01T12:22:11.164664+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T12:22:11.208825+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:11.219310+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:11.279964+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c008d4ba.png
[UTC_DATE::2027-01-01T12:22:11.384636+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c2b1b067.png
[UTC_DATE::2027-01-01T12:22:11.542996+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:11.557170+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/850637cc.png
[UTC_DATE::2027-01-01T12:22:11.588504+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:11.634442+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T12:22:11.637779+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/53678401.png
[UTC_DATE::2027-01-01T12:22:11.734409+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7c3efa5f.png
[UTC_DATE::2027-01-01T12:22:11.824981+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ab0caeea.png
[UTC_DATE::2027-01-01T12:22:12.003789+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:12.040874+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3e8e6eae.png
[UTC_DATE::2027-01-01T12:22:12.181811+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:12.182069+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:12.187408+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:12.339220+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T12:22:12.369520+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T12:22:12.370730+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dd6885f7.png
[UTC_DATE::2027-01-01T12:22:12.599985+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2dd0d180.png
[UTC_DATE::2027-01-01T12:22:12.747013+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/05692d2f.png
[UTC_DATE::2027-01-01T12:22:12.959409+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:13.035065+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e1ef761e.png
[UTC_DATE::2027-01-01T12:22:13.163993+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:13.178065+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:13.236345+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T12:22:13.351140+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b3b7b44d.png
[UTC_DATE::2027-01-01T12:22:13.423739+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T12:22:13.447050+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5c422ab7.png
[UTC_DATE::2027-01-01T12:22:13.505365+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:13.593668+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c09273e6.png
[UTC_DATE::2027-01-01T12:22:13.697715+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/55167174.png
[UTC_DATE::2027-01-01T12:22:13.707049+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T12:22:13.750404+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:13.797787+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T12:22:13.839515+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7941840c.png
[UTC_DATE::2027-01-01T12:22:13.928091+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0efe26e4.png
[UTC_DATE::2027-01-01T12:22:13.959071+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:14.160970+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f904ed7b.png
[UTC_DATE::2027-01-01T12:22:14.205991+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3036ca6a.png
[UTC_DATE::2027-01-01T12:22:14.217267+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T12:22:14.250298+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b0c7aec1.png
[UTC_DATE::2027-01-01T12:22:14.341167+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:14.342442+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/25707207.png
[UTC_DATE::2027-01-01T12:22:14.373849+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T12:22:14.385546+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e24b71e4.png
[UTC_DATE::2027-01-01T12:22:14.434250+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/605dcb31.png
[UTC_DATE::2027-01-01T12:22:14.559000+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:14.632443+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:14.655984+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/76c73cf0.png
[UTC_DATE::2027-01-01T12:22:14.674921+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:14.896400+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2a1a1b31.png
[UTC_DATE::2027-01-01T12:22:14.973426+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:14.981981+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T12:22:14.988065+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/faa3ea76.png
[UTC_DATE::2027-01-01T12:22:15.010392+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T12:22:15.060840+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0e8dfba3.png
[UTC_DATE::2027-01-01T12:22:15.238862+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:15.251231+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/53ca6ad9.png
[UTC_DATE::2027-01-01T12:22:15.330549+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ffccfc78.png
[UTC_DATE::2027-01-01T12:22:15.415997+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T12:22:15.441860+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:15.487023+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0f97c48e.png
[UTC_DATE::2027-01-01T12:22:15.629584+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9df84713.png
[UTC_DATE::2027-01-01T12:22:15.777380+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:15.819042+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:22:15.918019+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T12:22:15.922578+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5b1971ad.png
[UTC_DATE::2027-01-01T12:22:15.952567+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T12:22:16.067482+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a84716f3.png
[UTC_DATE::2027-01-01T12:22:16.174528+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/988392a6.png
[UTC_DATE::2027-01-01T12:22:16.215057+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T12:22:16.287194+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dbda03e1.png
[UTC_DATE::2027-01-01T12:22:16.358852+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:22:16.627854+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T12:22:16.810994+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T12:22:16.824541+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/06bc86fd.png
[UTC_DATE::2027-01-01T12:22:16.853464+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:22:16.968466+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7e9847f7.png
[UTC_DATE::2027-01-01T12:22:16.974914+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:22:17.061564+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T12:22:17.216887+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:22:17.306527+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/eccdc3ea.png
[UTC_DATE::2027-01-01T12:22:17.358269+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/72ffb55e.png
[UTC_DATE::2027-01-01T12:22:17.461115+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:22:17.641767+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:22:17.672577+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:22:17.732239+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T12:22:17.855758+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6c1eb1c5.png
[UTC_DATE::2027-01-01T12:22:17.898210+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d0d68980.png
[UTC_DATE::2027-01-01T12:22:17.970998+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:22:18.046365+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0ca7d0af.png
[UTC_DATE::2027-01-01T12:22:18.092005+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:22:18.120982+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4cb78152.png
[UTC_DATE::2027-01-01T12:22:18.178714+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T12:22:18.333995+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:22:18.371532+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e66485d2.png
[UTC_DATE::2027-01-01T12:22:18.417078+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3e85d511.png
[UTC_DATE::2027-01-01T12:22:18.562907+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:22:18.813636+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T12:22:18.836003+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T12:22:18.938149+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6c977726.png
[UTC_DATE::2027-01-01T12:22:18.953766+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:22:18.993714+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T12:22:19.040007+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c6d3f2da.png
[UTC_DATE::2027-01-01T12:22:19.103586+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/267a4321.png
[UTC_DATE::2027-01-01T12:22:19.132622+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:22:19.564596+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/846aa639.png
[UTC_DATE::2027-01-01T12:22:19.604993+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T12:22:19.632197+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T12:22:19.743079+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/afa6908c.png
[UTC_DATE::2027-01-01T12:22:19.791580+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:22:19.835671+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T12:22:19.864775+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:22:20.099984+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/83d3786a.png
[UTC_DATE::2027-01-01T12:22:20.144309+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/71532612.png
[UTC_DATE::2027-01-01T12:22:20.335376+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:22:20.426531+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bccbcd17.png
[UTC_DATE::2027-01-01T12:22:20.471225+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:22:20.471676+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:22:20.483274+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T12:22:20.687554+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T12:22:20.897667+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b30f732e.png
[UTC_DATE::2027-01-01T12:22:20.986218+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/51d2a1d6.png
[UTC_DATE::2027-01-01T12:22:21.032824+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T12:22:21.094310+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4ffa22df.png
[UTC_DATE::2027-01-01T12:22:21.304131+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:22:21.337925+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:22:21.397496+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T12:22:21.676151+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:22:21.782724+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3a791935.png
[UTC_DATE::2027-01-01T12:22:21.850721+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/68cd7d60.png
[UTC_DATE::2027-01-01T12:22:21.876845+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T12:22:21.896134+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:22:21.969830+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:22:22.022954+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/36fcf746.png
[UTC_DATE::2027-01-01T12:22:22.045297+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:22:22.059804+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/501fa847.png
[UTC_DATE::2027-01-01T12:22:22.150857+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9ad81e04.png
[UTC_DATE::2027-01-01T12:22:22.357005+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:22:22.483134+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T12:22:22.503767+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4715364c.png
[UTC_DATE::2027-01-01T12:22:22.640143+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bf84454b.png
[UTC_DATE::2027-01-01T12:22:22.746896+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T12:22:22.822716+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T12:22:22.844204+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:22:22.895171+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b3598df4.png
[UTC_DATE::2027-01-01T12:22:23.093635+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T12:22:23.201088+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:22:23.987613+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T12:22:24.013578+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1cc122a7.png
[UTC_DATE::2027-01-01T12:22:24.380291+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T12:22:24.524045+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:22:25.007561+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T12:22:25.444763+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:22:25.445464+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T12:22:25.574161+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e2ac98e7.png
[UTC_DATE::2027-01-01T12:22:25.901918+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T12:22:26.230615+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8c5a020a.png
[UTC_DATE::2027-01-01T12:22:26.371125+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/47fae48c.png
[UTC_DATE::2027-01-01T12:22:26.437618+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:22:26.933132+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:22:27.002476+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T12:22:27.041108+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T12:22:27.099641+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:22:27.271043+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6419da19.png
[UTC_DATE::2027-01-01T12:22:27.348541+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T12:22:27.371435+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:22:27.631111+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ac001655.png
[UTC_DATE::2027-01-01T12:22:27.898863+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:22:28.168207+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f1cb05a0.png
[UTC_DATE::2027-01-01T12:22:28.178304+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T12:22:28.272904+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/715fcf8a.png
[UTC_DATE::2027-01-01T12:22:28.343066+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T12:22:28.386059+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:22:28.938024+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:22:28.950998+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/91865b08.png
[UTC_DATE::2027-01-01T12:22:28.971189+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T12:22:29.041236+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d22a5b7f.png
[UTC_DATE::2027-01-01T12:22:29.054921+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:22:29.096494+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:22:29.470421+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d1b6d345.png
[UTC_DATE::2027-01-01T12:22:29.474609+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T12:22:29.514183+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:22:29.523334+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/54bcc0e2.png
[UTC_DATE::2027-01-01T12:22:29.527471+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:22:29.588476+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:22:29.601239+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b51f35ef.png
[UTC_DATE::2027-01-01T12:22:29.649237+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:22:29.885036+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/06e76e59.png
[UTC_DATE::2027-01-01T12:22:29.920887+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:22:30.074504+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:22:30.083326+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:22:30.126685+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0ea7c950.png
[UTC_DATE::2027-01-01T12:22:30.190310+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:22:30.203335+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/69dcdccc.png
[UTC_DATE::2027-01-01T12:22:30.260504+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:22:30.286620+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:22:30.336398+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/192092e0.png
[UTC_DATE::2027-01-01T12:22:30.444547+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3ab2d189.png
[UTC_DATE::2027-01-01T12:22:30.484337+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:22:30.597477+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:22:30.640468+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:22:30.648151+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3ceec4e0.png
[UTC_DATE::2027-01-01T12:22:30.696288+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/96e0511c.png
[UTC_DATE::2027-01-01T12:22:30.755117+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:22:30.763351+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:22:30.945714+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T12:22:31.035850+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:22:31.182428+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:22:31.202227+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:22:31.268337+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a1a63bef.png
[UTC_DATE::2027-01-01T12:22:31.441143+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d9d536c6.png
[UTC_DATE::2027-01-01T12:22:31.446754+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:22:31.588673+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/546d578b.png
[UTC_DATE::2027-01-01T12:22:31.646424+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:22:31.660799+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:22:31.696485+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/05dba97c.png
[UTC_DATE::2027-01-01T12:22:31.729141+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:22:31.804249+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:22:31.902726+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:22:31.931033+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:22:31.997802+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bb3bc7b3.png
[UTC_DATE::2027-01-01T12:22:32.215667+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:22:32.261556+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/78d6b4da.png
[UTC_DATE::2027-01-01T12:22:32.268251+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:22:32.298160+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:22:32.304884+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:22:32.326795+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/be92ed07.png
[UTC_DATE::2027-01-01T12:22:32.359529+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:22:32.527590+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/102b791c.png
[UTC_DATE::2027-01-01T12:22:32.621376+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:22:32.678128+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:22:32.714496+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:22:32.769311+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/aba9e5c8.png
[UTC_DATE::2027-01-01T12:22:32.795593+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:22:32.912760+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:22:32.949607+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3f7865c4.png
[UTC_DATE::2027-01-01T12:22:33.129733+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:22:33.182892+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c2edc77f.png
[UTC_DATE::2027-01-01T12:22:33.209444+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:22:33.260339+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/results/6248f18c.json
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/runs/20270101T122233Z-2102eb05.json
Readers
• Looks, screens and pages
  › Phone 320x700 - maquis
    » PASSED
  › Phone 667x375 - maquis
    » PASSED
  › Phone 320x700 - calanque
    » PASSED
  › Phone 667x375 - calanque
    » PASSED
  › Phone 320x700 - scandola
    » PASSED
  › Phone 852x393 - maquis
    » PASSED
  › Phone 852x393 - calanque
    » PASSED
  › Phone 667x375 - scandola
    » PASSED
  › Phone 852x393 - scandola
    » PASSED
  › Any width - home
    » PASSED
  › Any width - docs
    » PASSED
  › Any width - blog
    » PASSED
  › Any width - blog maquis corsicamon
    » PASSED
  › Any width - blog maquis vigils tale-of-eternal-loader
    » PASSED
  › Any width - docs interface
    » PASSED
  › Any width - archive
    » PASSED
  › Any width - series vigil-tales
    » PASSED
  › Any width - authors igor
    » PASSED
  › Any width - lp launch-v1
    » PASSED
  › Appearance dialog - maquis with maquis
    » PASSED
  › Appearance dialog - maquis with calanque
    » PASSED
  › Appearance dialog - maquis with scandola
    » PASSED
  › Appearance dialog - scandola with maquis
    » PASSED
  › Any width - en docs content
    » PASSED
  › Appearance dialog - scandola with calanque
    » PASSED
  › Text twice as large on a phone
    » PASSED
  › Appearance dialog - scandola with scandola
    » PASSED
  › Tailwind - maquis
    » PASSED
  › Tailwind - calanque
    » PASSED
  › Policy - maquis
    » PASSED
  › Policy - calanque
    » PASSED
  › Tailwind - scandola
    » PASSED
  › Policy - scandola
    » PASSED

Test results:
33 PASSED

Tests duration: 57 seconds (57.80 seconds)

```

</details>
# Example app: Linux, Cache Components

- results: 4 passed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✓ |
| Check every look, screen and page | `pnpm example:ocarina` | ✓ |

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
| Prerendered HTML | 2333 | 207821.1 KiB | 39700.9 KiB | 37152.7 KiB |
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

- 97 criteria, 1082 assertions executed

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
| Search | Date and separator wrapping | 1 | Passed |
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

## Looks, screens and pages

- 33 criteria, 411 steps executed

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 667x375 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - scandola | 22 | Passed |
| Looks, screens and pages | Any width - home | 10 | Passed |
| Looks, screens and pages | Any width - docs | 10 | Passed |
| Looks, screens and pages | Any width - blog | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis corsicamon | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis vigils tale-of-eternal-loader | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Tailwind - maquis | 8 | Passed |
| Looks, screens and pages | Tailwind - calanque | 8 | Passed |
| Looks, screens and pages | Policy - maquis | 11 | Passed |
| Looks, screens and pages | Policy - calanque | 11 | Passed |
| Looks, screens and pages | Policy - scandola | 11 | Passed |
| Looks, screens and pages | Tailwind - scandola | 8 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects
   • Running build in 18 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing 4ff0ea55f4cbef70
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
✔ Build complete in 272ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing 913c80ce79d3b575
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
✔ Build complete in 214ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 24b5ff682dd532ef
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
✔ Build complete in 417ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 07ac3205809fe717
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
✔ Build complete in 380ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing fc7fe9e7266be830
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
✔ Build complete in 479ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 1d75d5a9a9bc7701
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
✔ Build complete in 182ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 7fc3687be13c016f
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
✔ Build complete in 210ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6a258167f73d889f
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
✔ Build complete in 376ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 06ff0016dec06f13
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
✔ Build complete in 669ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 8bc8857d44e66f81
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
✔ Build complete in 362ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing 8dd484ff2bec3766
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
✔ Build complete in 205ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 3922298789950101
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
✔ Build complete in 156ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing aa4faaae5f7da795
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
✔ Build complete in 387ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 4a698c8dc2728396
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
✔ Build complete in 253ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 49092fc0f1ad3644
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
✔ Build complete in 152ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing c8ffc1cde003e132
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
✔ Build complete in 193ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 81a55f3980a7ca15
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
✔ Build complete in 199ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing c30f434e1a319632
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
✔ Build complete in 218ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    4.2s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 11008 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 8351 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 19.8s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 16.9s
  Running TypeScript ...
  Finished TypeScript in 8.4s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4381) ...
  Generating static pages using 3 workers (1095/4381) 
  Generating static pages using 3 workers (2190/4381) 
  Generating static pages using 3 workers (3285/4381) 
✓ Generating static pages using 3 workers (4381/4381) in 45s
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
│ 29      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 33      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 34      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Passed' │
│ 35      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 36      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 37      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 38      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 39      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Passed' │
│ 40      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 41      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 42      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 43      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 44      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 45      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 46      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 47      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 48      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 49      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 50      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 51      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 53      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 54      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 55      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 60      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 61      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 62      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 63      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 64      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 65      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 66      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 67      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 68      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 71      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 72      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 73      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 75      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 76      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 77      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 78      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 79      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 80      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 81      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 82      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Passed' │
│ 83      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 84      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 85      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 86      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 87      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 88      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 89      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 90      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 91      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 92      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 93      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 94      │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 95      │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 96      │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1082 assertions across 97 criteria.

```

</details>
<details><summary>Check every look, screen and page</summary>

```text
$ uv run --project ocarina --frozen ocarina/src/main.py --browser chromium --workers 5 --wait-timeout 30 --logger terminal
Using CPython 3.14.11 interpreter at: /tmp/tools/Python/3.14.11/x64/bin/python3
Creating virtual environment at: ocarina/.venv
Downloading playwright (52.0MiB)
Downloading lxml (5.0MiB)
 Downloaded lxml
 Downloaded playwright
warning: Failed to hardlink files; falling back to full copy. This may lead to degraded performance.
         If the cache and target directories are on different filesystems, hardlinking may not be supported.
         If this is intentional, set `export UV_LINK_MODE=copy` or use `--link-mode=copy` to suppress this warning.
Installed 6 packages in 1.06s
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
[UTC_DATE::2027-01-01T12:23:00.925327+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T12:23:01.018516+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T12:23:01.063655+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T12:23:01.072897+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T12:23:01.139069+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T12:23:04.263081+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / opens
[UTC_DATE::2027-01-01T12:23:04.268305+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / opens
[UTC_DATE::2027-01-01T12:23:04.284240+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / opens
[UTC_DATE::2027-01-01T12:23:04.285686+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / opens
[UTC_DATE::2027-01-01T12:23:04.286975+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / opens
[UTC_DATE::2027-01-01T12:23:04.350569+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9f3f0fcb.png
[UTC_DATE::2027-01-01T12:23:04.355630+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:23:04.499239+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/781098cd.png
[UTC_DATE::2027-01-01T12:23:04.537950+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:23:04.673497+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8c7d6a48.png
[UTC_DATE::2027-01-01T12:23:04.686924+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:23:04.744647+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:23:04.933537+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c90897e0.png
[UTC_DATE::2027-01-01T12:23:04.948712+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:23:05.126199+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c151a22a.png
[UTC_DATE::2027-01-01T12:23:05.144494+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:23:05.205082+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e9af5bba.png
[UTC_DATE::2027-01-01T12:23:05.210287+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:05.566963+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:23:05.646743+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:23:05.654883+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/97663f8c.png
[UTC_DATE::2027-01-01T12:23:05.660933+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:05.662485+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:23:05.744213+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c9ac117b.png
[UTC_DATE::2027-01-01T12:23:05.747576+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:05.802663+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/09593add.png
[UTC_DATE::2027-01-01T12:23:05.806238+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:05.811439+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:05.833237+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:23:05.882678+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2bff93bf.png
[UTC_DATE::2027-01-01T12:23:05.892638+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:05.974437+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/501f6bc1.png
[UTC_DATE::2027-01-01T12:23:05.979269+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:06.128247+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:06.264606+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:06.313056+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:23:06.314533+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9b7bdfe3.png
[UTC_DATE::2027-01-01T12:23:06.326423+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:06.372694+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/90efc09b.png
[UTC_DATE::2027-01-01T12:23:06.385395+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:06.406671+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:06.438678+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9f240266.png
[UTC_DATE::2027-01-01T12:23:06.445840+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:06.547316+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:06.578882+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8a03d848.png
[UTC_DATE::2027-01-01T12:23:06.594943+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:06.768348+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3f41bf06.png
[UTC_DATE::2027-01-01T12:23:06.785315+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:06.897986+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:23:07.048634+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:23:07.052580+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0b8732fe.png
[UTC_DATE::2027-01-01T12:23:07.057706+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:07.176696+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1597d1da.png
[UTC_DATE::2027-01-01T12:23:07.191573+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:07.251357+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:07.261184+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:23:07.329619+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/660f3a44.png
[UTC_DATE::2027-01-01T12:23:07.335149+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:07.443007+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a025cdb0.png
[UTC_DATE::2027-01-01T12:23:07.449171+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:07.464287+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:23:07.629781+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2520dd41.png
[UTC_DATE::2027-01-01T12:23:07.636978+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:07.698319+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:07.830374+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:07.865083+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1e9e3058.png
[UTC_DATE::2027-01-01T12:23:07.872448+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:07.940408+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/35187bee.png
[UTC_DATE::2027-01-01T12:23:07.949016+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:07.962389+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:08.024397+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:08.063117+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fa7057d2.png
[UTC_DATE::2027-01-01T12:23:08.076847+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:08.078527+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:08.169379+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d01095f5.png
[UTC_DATE::2027-01-01T12:23:08.179429+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:08.315706+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a1629cc2.png
[UTC_DATE::2027-01-01T12:23:08.328237+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:08.794722+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:08.848998+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:08.874215+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:08.905531+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4cf993df.png
[UTC_DATE::2027-01-01T12:23:08.912455+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:08.914131+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:09.053231+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/722c42c8.png
[UTC_DATE::2027-01-01T12:23:09.063771+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:09.096471+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:09.183962+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/633645c0.png
[UTC_DATE::2027-01-01T12:23:09.194107+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:09.249455+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6c5c0c5b.png
[UTC_DATE::2027-01-01T12:23:09.254051+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:09.423225+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/03c208e3.png
[UTC_DATE::2027-01-01T12:23:09.445190+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:09.498202+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:09.505577+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:09.650208+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/36ef2be5.png
[UTC_DATE::2027-01-01T12:23:09.670037+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:09.720976+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/85e487b0.png
[UTC_DATE::2027-01-01T12:23:09.728601+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:09.744824+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:09.753513+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:09.815326+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/389e2f4d.png
[UTC_DATE::2027-01-01T12:23:09.821019+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:09.913666+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:09.918395+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/81bf7fb5.png
[UTC_DATE::2027-01-01T12:23:09.935784+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:10.100528+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/346b521a.png
[UTC_DATE::2027-01-01T12:23:10.110260+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:10.195218+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:23:10.272209+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f2183722.png
[UTC_DATE::2027-01-01T12:23:10.279209+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:10.861029+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:10.981399+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:11.023722+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/80cc7353.png
[UTC_DATE::2027-01-01T12:23:11.028205+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:11.033558+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:11.115483+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:11.204973+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/18ceb6a7.png
[UTC_DATE::2027-01-01T12:23:11.208210+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:11.210898+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:11.258661+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4f2ed50c.png
[UTC_DATE::2027-01-01T12:23:11.271031+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:11.323496+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/afdb4986.png
[UTC_DATE::2027-01-01T12:23:11.329931+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:11.453094+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/66bc055e.png
[UTC_DATE::2027-01-01T12:23:11.460030+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:11.511477+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:23:11.568262+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f0450c5f.png
[UTC_DATE::2027-01-01T12:23:11.573241+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:11.618230+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:23:11.629219+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:23:11.890254+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/78266df3.png
[UTC_DATE::2027-01-01T12:23:11.898718+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:11.968263+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0b66dd52.png
[UTC_DATE::2027-01-01T12:23:11.978050+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:12.056915+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:23:12.163546+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:12.199216+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/84fdf07e.png
[UTC_DATE::2027-01-01T12:23:12.212618+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:12.384268+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:12.401940+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cce67d7a.png
[UTC_DATE::2027-01-01T12:23:12.408727+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:12.428364+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:12.479703+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f1c9aac6.png
[UTC_DATE::2027-01-01T12:23:12.483955+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:12.577030+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/06dea7ba.png
[UTC_DATE::2027-01-01T12:23:12.588680+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:12.630228+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:12.763756+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:12.767261+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c949b910.png
[UTC_DATE::2027-01-01T12:23:12.770204+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:12.883775+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7276286a.png
[UTC_DATE::2027-01-01T12:23:12.888582+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:12.911862+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:12.968001+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3cc7de7e.png
[UTC_DATE::2027-01-01T12:23:12.971683+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:13.036675+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:13.105209+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a9a87469.png
[UTC_DATE::2027-01-01T12:23:13.108529+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:13.213841+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:13.282209+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:13.289348+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d8991859.png
[UTC_DATE::2027-01-01T12:23:13.295394+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:13.470225+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T12:23:13.480982+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ac7b1894.png
[UTC_DATE::2027-01-01T12:23:13.488591+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:14.125382+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T12:23:14.149084+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T12:23:14.838035+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - home
[UTC_DATE::2027-01-01T12:23:14.923326+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T12:23:15.519862+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T12:23:15.828108+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/45fe17f2.png
[UTC_DATE::2027-01-01T12:23:15.856606+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:23:16.374053+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T12:23:16.484566+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T12:23:16.597601+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:23:16.618732+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6e2aca7b.png
[UTC_DATE::2027-01-01T12:23:16.640677+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:23:16.757131+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T12:23:16.839297+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/900166cd.png
[UTC_DATE::2027-01-01T12:23:16.849528+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:23:16.981263+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e5f3143d.png
[UTC_DATE::2027-01-01T12:23:16.985538+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:17.198375+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:23:17.459121+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:23:17.532080+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8b8c85f1.png
[UTC_DATE::2027-01-01T12:23:17.548301+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:23:17.598547+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/53bfc12c.png
[UTC_DATE::2027-01-01T12:23:17.607826+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:17.672449+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T12:23:17.764736+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0b4801db.png
[UTC_DATE::2027-01-01T12:23:17.768239+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:17.829246+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:18.052253+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:23:18.292520+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a4784e60.png
[UTC_DATE::2027-01-01T12:23:18.331845+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:18.344135+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fd4f2500.png
[UTC_DATE::2027-01-01T12:23:18.351975+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:18.363769+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:18.505040+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ac412299.png
[UTC_DATE::2027-01-01T12:23:18.508734+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:23:18.581448+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d79cd4e5.png
[UTC_DATE::2027-01-01T12:23:18.590572+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:18.732226+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:23:18.812125+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/70f7e6c9.png
[UTC_DATE::2027-01-01T12:23:18.835729+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:18.972719+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a33f6535.png
[UTC_DATE::2027-01-01T12:23:18.991909+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:19.103631+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:19.157087+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:23:19.368986+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:23:19.456335+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bc9b569e.png
[UTC_DATE::2027-01-01T12:23:19.499334+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:23:19.510861+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2608d9ee.png
[UTC_DATE::2027-01-01T12:23:19.513957+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:19.604453+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/101dab0b.png
[UTC_DATE::2027-01-01T12:23:19.614229+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:19.629471+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:19.720380+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bf927380.png
[UTC_DATE::2027-01-01T12:23:19.741064+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:23:19.889797+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:19.901716+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/87a54c8f.png
[UTC_DATE::2027-01-01T12:23:19.922701+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:20.008477+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c939b87b.png
[UTC_DATE::2027-01-01T12:23:20.015144+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:20.172666+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:20.327601+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:20.344743+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f2944ece.png
[UTC_DATE::2027-01-01T12:23:20.364037+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:20.398197+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:23:20.553312+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:20.623321+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:20.778049+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/39a6d049.png
[UTC_DATE::2027-01-01T12:23:20.900212+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/eb8672ac.png
[UTC_DATE::2027-01-01T12:23:20.907309+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:23:20.961580+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:20.997592+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c3ceb52c.png
[UTC_DATE::2027-01-01T12:23:21.006255+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:21.146536+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a0162b41.png
[UTC_DATE::2027-01-01T12:23:21.157500+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:21.349310+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:23:21.396210+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7868abd3.png
[UTC_DATE::2027-01-01T12:23:21.403977+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:21.436920+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:21.563364+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/25f8c3c5.png
[UTC_DATE::2027-01-01T12:23:21.571705+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:23:21.614308+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:21.684421+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:21.895666+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:21.906791+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2ad3f39f.png
[UTC_DATE::2027-01-01T12:23:21.984046+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2783589c.png
[UTC_DATE::2027-01-01T12:23:21.997795+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:22.057105+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d9c1514c.png
[UTC_DATE::2027-01-01T12:23:22.068346+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:22.085335+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:22.275494+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/51b4b513.png
[UTC_DATE::2027-01-01T12:23:22.286081+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:22.513270+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fdb32124.png
[UTC_DATE::2027-01-01T12:23:22.531234+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:23:22.681217+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:22.909918+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:22.956570+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/604777e5.png
[UTC_DATE::2027-01-01T12:23:22.965395+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:23.097473+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:23.195307+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:23:23.212195+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:23.394986+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:23:23.403566+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/47f03f75.png
[UTC_DATE::2027-01-01T12:23:23.509213+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9b2d5c71.png
[UTC_DATE::2027-01-01T12:23:23.519027+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:23.571073+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5c09d0f5.png
[UTC_DATE::2027-01-01T12:23:23.590274+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:23:23.684801+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c84b68aa.png
[UTC_DATE::2027-01-01T12:23:23.707783+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:23.817727+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1fd1d6a4.png
[UTC_DATE::2027-01-01T12:23:23.829937+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:23.918255+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:23:24.294674+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:24.346228+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8f915757.png
[UTC_DATE::2027-01-01T12:23:24.360629+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:24.436393+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9844748a.png
[UTC_DATE::2027-01-01T12:23:24.439893+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:24.632508+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:23:24.745202+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/06512c20.png
[UTC_DATE::2027-01-01T12:23:24.753582+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:24.799972+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:24.845213+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:24.907077+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bb1115fb.png
[UTC_DATE::2027-01-01T12:23:24.912916+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:23:25.028630+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:25.050759+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0b636447.png
[UTC_DATE::2027-01-01T12:23:25.058268+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:25.122684+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9c7718db.png
[UTC_DATE::2027-01-01T12:23:25.128959+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:25.149116+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:25.328259+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bf7e954e.png
[UTC_DATE::2027-01-01T12:23:25.337748+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:25.627306+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:25.651120+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T12:23:25.721293+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:23:25.822245+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9c9d5c30.png
[UTC_DATE::2027-01-01T12:23:25.827554+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:25.899881+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d9dda6f9.png
[UTC_DATE::2027-01-01T12:23:25.908061+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:23:26.060483+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:26.242273+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/555ff6f4.png
[UTC_DATE::2027-01-01T12:23:26.281984+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:23:26.333291+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - docs
[UTC_DATE::2027-01-01T12:23:26.399340+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/13554575.png
[UTC_DATE::2027-01-01T12:23:26.405098+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:26.521407+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/404b7d09.png
[UTC_DATE::2027-01-01T12:23:26.532354+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:23:26.970989+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T12:23:27.014513+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:27.445907+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8c6747c7.png
[UTC_DATE::2027-01-01T12:23:27.502507+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:23:27.606699+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4c594a04.png
[UTC_DATE::2027-01-01T12:23:27.616266+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:23:27.881966+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T12:23:28.158013+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/65d18a31.png
[UTC_DATE::2027-01-01T12:23:28.179475+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - blog
[UTC_DATE::2027-01-01T12:23:28.425651+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T12:23:28.657334+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:28.743258+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3f1e47a6.png
[UTC_DATE::2027-01-01T12:23:28.853963+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:28.877875+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T12:23:29.149302+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T12:23:29.179364+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/65cfdd02.png
[UTC_DATE::2027-01-01T12:23:29.330891+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/739d266c.png
[UTC_DATE::2027-01-01T12:23:29.527699+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/674068e6.png
[UTC_DATE::2027-01-01T12:23:29.656025+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:29.815545+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/32444eba.png
[UTC_DATE::2027-01-01T12:23:29.921180+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T12:23:30.032377+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:30.082392+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:30.085206+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:30.136849+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cae660b8.png
[UTC_DATE::2027-01-01T12:23:30.238335+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/78926c67.png
[UTC_DATE::2027-01-01T12:23:30.277111+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:30.391650+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5dd2a00c.png
[UTC_DATE::2027-01-01T12:23:30.469887+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:30.485914+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/903a7c7f.png
[UTC_DATE::2027-01-01T12:23:30.531236+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:30.616468+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:30.786467+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:30.814557+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/316c7161.png
[UTC_DATE::2027-01-01T12:23:30.876207+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7b18bdbf.png
[UTC_DATE::2027-01-01T12:23:30.967417+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:30.981508+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/46f97cb9.png
[UTC_DATE::2027-01-01T12:23:31.107585+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/111de57a.png
[UTC_DATE::2027-01-01T12:23:31.206016+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:31.209111+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f5ae0b47.png
[UTC_DATE::2027-01-01T12:23:31.369247+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b4e30b90.png
[UTC_DATE::2027-01-01T12:23:31.577648+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:31.599603+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T12:23:31.603237+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/478e1e1a.png
[UTC_DATE::2027-01-01T12:23:31.682240+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:31.700276+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:31.754280+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/423681bb.png
[UTC_DATE::2027-01-01T12:23:31.837638+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:31.888557+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/96137ff1.png
[UTC_DATE::2027-01-01T12:23:32.027713+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e5f4d3b0.png
[UTC_DATE::2027-01-01T12:23:32.160488+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T12:23:32.207535+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:32.257266+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:32.531689+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3613ad18.png
[UTC_DATE::2027-01-01T12:23:32.607860+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b4d82341.png
[UTC_DATE::2027-01-01T12:23:32.707682+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1fc25794.png
[UTC_DATE::2027-01-01T12:23:32.716724+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:32.809883+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5454a953.png
[UTC_DATE::2027-01-01T12:23:32.916407+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:32.927498+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a213d6a4.png
[UTC_DATE::2027-01-01T12:23:33.079564+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d98531a0.png
[UTC_DATE::2027-01-01T12:23:33.144987+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:33.228470+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/734f988c.png
[UTC_DATE::2027-01-01T12:23:33.347499+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T12:23:33.538516+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2821b683.png
[UTC_DATE::2027-01-01T12:23:33.850407+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T12:23:33.934476+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:34.066203+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/83de6e88.png
[UTC_DATE::2027-01-01T12:23:34.134226+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:34.173351+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/014c465f.png
[UTC_DATE::2027-01-01T12:23:34.198214+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T12:23:34.355213+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/87b9097e.png
[UTC_DATE::2027-01-01T12:23:34.469212+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:34.487368+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4b71ad66.png
[UTC_DATE::2027-01-01T12:23:34.587043+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T12:23:34.609280+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:34.674146+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8ea761e9.png
[UTC_DATE::2027-01-01T12:23:34.758558+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:34.769135+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/830b2db5.png
[UTC_DATE::2027-01-01T12:23:34.890209+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:34.963205+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/90b3858b.png
[UTC_DATE::2027-01-01T12:23:35.020341+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/aa83ed9c.png
[UTC_DATE::2027-01-01T12:23:35.186256+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:35.284099+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:35.286115+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:35.330564+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e41bd2e1.png
[UTC_DATE::2027-01-01T12:23:35.447219+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:35.471138+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d7a18cb3.png
[UTC_DATE::2027-01-01T12:23:35.533703+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4f42eb0f.png
[UTC_DATE::2027-01-01T12:23:35.674133+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:35.774849+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b8ce92b3.png
[UTC_DATE::2027-01-01T12:23:35.831382+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4235355e.png
[UTC_DATE::2027-01-01T12:23:36.027258+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3dc9400c.png
[UTC_DATE::2027-01-01T12:23:36.032860+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - archive
[UTC_DATE::2027-01-01T12:23:36.247076+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:36.373939+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:36.539213+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0c4e4241.png
[UTC_DATE::2027-01-01T12:23:36.718643+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/128ccd36.png
[UTC_DATE::2027-01-01T12:23:36.783278+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T12:23:36.960102+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T12:23:37.101038+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bff23817.png
[UTC_DATE::2027-01-01T12:23:37.464228+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T12:23:37.580926+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f3e0acfa.png
[UTC_DATE::2027-01-01T12:23:37.665458+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:37.698240+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:37.864572+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:37.893427+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:38.005856+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bc327cf5.png
[UTC_DATE::2027-01-01T12:23:38.054192+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9bc6447d.png
[UTC_DATE::2027-01-01T12:23:38.060226+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T12:23:38.090187+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e194ee55.png
[UTC_DATE::2027-01-01T12:23:38.172737+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/65dba288.png
[UTC_DATE::2027-01-01T12:23:38.174024+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:38.251514+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0c192e2f.png
[UTC_DATE::2027-01-01T12:23:38.363207+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e9697670.png
[UTC_DATE::2027-01-01T12:23:38.651455+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:38.708353+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:38.809052+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ff1278e3.png
[UTC_DATE::2027-01-01T12:23:38.958126+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bcd22aa0.png
[UTC_DATE::2027-01-01T12:23:39.118433+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:39.118906+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T12:23:39.202419+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d3c316aa.png
[UTC_DATE::2027-01-01T12:23:39.337606+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:39.505970+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2734504b.png
[UTC_DATE::2027-01-01T12:23:39.572125+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:39.706546+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8e1868f7.png
[UTC_DATE::2027-01-01T12:23:39.727362+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:39.884884+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T12:23:39.890479+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/039fbb8b.png
[UTC_DATE::2027-01-01T12:23:40.025364+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:40.097370+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/41fa3d56.png
[UTC_DATE::2027-01-01T12:23:40.242399+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f0f36092.png
[UTC_DATE::2027-01-01T12:23:40.264230+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T12:23:40.494753+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/45895613.png
[UTC_DATE::2027-01-01T12:23:40.560537+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:40.667757+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/52e0d8c9.png
[UTC_DATE::2027-01-01T12:23:40.685758+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:40.813325+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6b162569.png
[UTC_DATE::2027-01-01T12:23:40.931873+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:40.955222+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:40.958846+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:41.086002+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b0b92062.png
[UTC_DATE::2027-01-01T12:23:41.088680+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:41.253379+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/21b1518f.png
[UTC_DATE::2027-01-01T12:23:41.356015+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b256a86f.png
[UTC_DATE::2027-01-01T12:23:41.468216+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:41.533428+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6829d59c.png
[UTC_DATE::2027-01-01T12:23:41.685090+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T12:23:41.712169+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4a871b2e.png
[UTC_DATE::2027-01-01T12:23:41.982215+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:41.995588+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:42.009309+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/118f8d33.png
[UTC_DATE::2027-01-01T12:23:42.173173+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T12:23:42.220937+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6e4d555a.png
[UTC_DATE::2027-01-01T12:23:42.358285+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/62b54e3c.png
[UTC_DATE::2027-01-01T12:23:42.750747+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:42.862956+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T12:23:42.877507+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T12:23:42.897457+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8ab3a92a.png
[UTC_DATE::2027-01-01T12:23:42.949769+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:43.053247+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b467a736.png
[UTC_DATE::2027-01-01T12:23:43.125334+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e840e971.png
[UTC_DATE::2027-01-01T12:23:43.258408+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ecee2087.png
[UTC_DATE::2027-01-01T12:23:43.322223+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:43.378346+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:43.384702+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/06fff604.png
[UTC_DATE::2027-01-01T12:23:43.614610+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:43.624257+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d310c958.png
[UTC_DATE::2027-01-01T12:23:43.681581+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/888ab34c.png
[UTC_DATE::2027-01-01T12:23:43.764096+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:43.910458+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:43.946516+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/90e8c79b.png
[UTC_DATE::2027-01-01T12:23:44.039207+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/35306a90.png
[UTC_DATE::2027-01-01T12:23:44.064213+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:44.104081+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:44.205964+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1bb44738.png
[UTC_DATE::2027-01-01T12:23:44.214563+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:44.239556+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:44.295552+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8f88386f.png
[UTC_DATE::2027-01-01T12:23:44.459954+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/89180dfc.png
[UTC_DATE::2027-01-01T12:23:44.542504+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9f8c869c.png
[UTC_DATE::2027-01-01T12:23:45.014592+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T12:23:45.105370+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:45.170314+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T12:23:45.183203+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/523df4ec.png
[UTC_DATE::2027-01-01T12:23:45.286305+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:45.346744+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T12:23:45.497678+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4a56ab78.png
[UTC_DATE::2027-01-01T12:23:45.509321+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:45.931362+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6aaa5651.png
[UTC_DATE::2027-01-01T12:23:46.007439+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4c867906.png
[UTC_DATE::2027-01-01T12:23:46.438354+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T12:23:46.474214+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:46.612989+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/069732ff.png
[UTC_DATE::2027-01-01T12:23:46.644846+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T12:23:46.715214+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cfe2c4d5.png
[UTC_DATE::2027-01-01T12:23:47.000208+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:47.269035+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:47.338957+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:47.377216+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:47.432268+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f120de4f.png
[UTC_DATE::2027-01-01T12:23:47.524137+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T12:23:47.663081+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7dcbf347.png
[UTC_DATE::2027-01-01T12:23:47.719705+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/23919c1c.png
[UTC_DATE::2027-01-01T12:23:47.919772+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:47.948229+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/86290952.png
[UTC_DATE::2027-01-01T12:23:48.013439+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e3d7d841.png
[UTC_DATE::2027-01-01T12:23:48.165148+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/24dd8210.png
[UTC_DATE::2027-01-01T12:23:48.327466+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3ac05fe8.png
[UTC_DATE::2027-01-01T12:23:48.469736+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:48.588577+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b5f7fa18.png
[UTC_DATE::2027-01-01T12:23:48.715805+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T12:23:48.815546+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T12:23:48.965555+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/af7f8843.png
[UTC_DATE::2027-01-01T12:23:49.052523+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T12:23:49.189323+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/27c80206.png
[UTC_DATE::2027-01-01T12:23:49.294257+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:49.386315+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T12:23:49.502291+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8e28d17a.png
[UTC_DATE::2027-01-01T12:23:50.005344+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T12:23:50.200081+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:23:50.349491+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:50.396695+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T12:23:50.527769+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/54c4fef9.png
[UTC_DATE::2027-01-01T12:23:50.604732+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b78ae745.png
[UTC_DATE::2027-01-01T12:23:50.649477+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:23:50.755700+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3b8bfbec.png
[UTC_DATE::2027-01-01T12:23:50.833905+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:23:50.981187+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T12:23:51.051680+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6686d9ef.png
[UTC_DATE::2027-01-01T12:23:51.097926+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:23:51.149367+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/93b08b7e.png
[UTC_DATE::2027-01-01T12:23:51.470572+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ae6441c3.png
[UTC_DATE::2027-01-01T12:23:51.535030+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:23:51.583719+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T12:23:51.689215+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:23:51.706326+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7d333c05.png
[UTC_DATE::2027-01-01T12:23:51.712244+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T12:23:51.748823+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T12:23:51.857401+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:23:52.163462+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:23:52.166806+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/07436f1b.png
[UTC_DATE::2027-01-01T12:23:52.276731+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1be07d84.png
[UTC_DATE::2027-01-01T12:23:52.326751+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/504ae8be.png
[UTC_DATE::2027-01-01T12:23:52.334396+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:23:52.476891+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:23:52.550997+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/adda0015.png
[UTC_DATE::2027-01-01T12:23:52.806598+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:23:52.863060+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:23:52.896024+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f668c8b9.png
[UTC_DATE::2027-01-01T12:23:53.040024+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5c7a8ecc.png
[UTC_DATE::2027-01-01T12:23:53.041256+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:23:53.106828+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T12:23:53.114265+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/50de2cc6.png
[UTC_DATE::2027-01-01T12:23:53.161696+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ac039ea4.png
[UTC_DATE::2027-01-01T12:23:53.193351+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:23:53.357868+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T12:23:53.612764+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T12:23:53.761505+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e3a57e95.png
[UTC_DATE::2027-01-01T12:23:53.854881+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T12:23:53.867282+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T12:23:53.982125+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d668e7cd.png
[UTC_DATE::2027-01-01T12:23:54.220624+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T12:23:54.363218+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T12:23:54.470287+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:23:54.490735+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ab21cfda.png
[UTC_DATE::2027-01-01T12:23:54.545847+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T12:23:54.608694+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:23:54.767975+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/14bd61f0.png
[UTC_DATE::2027-01-01T12:23:54.808212+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b4a87423.png
[UTC_DATE::2027-01-01T12:23:54.898998+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3819bb49.png
[UTC_DATE::2027-01-01T12:23:55.112636+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:23:55.246033+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:23:55.250374+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:23:55.326542+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T12:23:55.483203+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0f12b0cb.png
[UTC_DATE::2027-01-01T12:23:55.782823+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/992c6b16.png
[UTC_DATE::2027-01-01T12:23:55.811883+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:23:55.828061+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:23:55.961084+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a67bb412.png
[UTC_DATE::2027-01-01T12:23:56.087756+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T12:23:56.143298+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:23:56.224773+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:23:56.463256+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:23:56.518132+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/93b63bd1.png
[UTC_DATE::2027-01-01T12:23:56.578995+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1e3e9013.png
[UTC_DATE::2027-01-01T12:23:56.723848+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ae59cd9b.png
[UTC_DATE::2027-01-01T12:23:56.823459+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:23:56.959561+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T12:23:56.975643+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:23:57.015522+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c8c37ef4.png
[UTC_DATE::2027-01-01T12:23:57.132323+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f467ba34.png
[UTC_DATE::2027-01-01T12:23:57.201601+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T12:23:57.250348+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:23:57.433989+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5ff38251.png
[UTC_DATE::2027-01-01T12:23:57.484389+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/615ed588.png
[UTC_DATE::2027-01-01T12:23:57.818205+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T12:23:57.864200+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:23:57.898237+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T12:23:58.066267+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ace6878c.png
[UTC_DATE::2027-01-01T12:23:58.119642+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T12:23:58.171211+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3e2ceba3.png
[UTC_DATE::2027-01-01T12:23:58.495243+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:23:58.655394+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T12:23:58.712623+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dbe568ca.png
[UTC_DATE::2027-01-01T12:23:59.010506+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T12:23:59.125219+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b20a6898.png
[UTC_DATE::2027-01-01T12:23:59.248646+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T12:23:59.345451+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/08faffa9.png
[UTC_DATE::2027-01-01T12:23:59.405670+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T12:24:00.040288+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T12:24:01.022880+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T12:24:01.083638+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T12:24:01.463081+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:24:01.856127+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/76157554.png
[UTC_DATE::2027-01-01T12:24:02.063498+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8b6f95aa.png
[UTC_DATE::2027-01-01T12:24:02.273997+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:24:02.414771+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:24:02.449221+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T12:24:02.777813+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T12:24:03.212610+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T12:24:03.264986+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:24:03.278950+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7a9aca1d.png
[UTC_DATE::2027-01-01T12:24:03.612204+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cbc97760.png
[UTC_DATE::2027-01-01T12:24:03.722881+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:24:04.128428+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/388f04cc.png
[UTC_DATE::2027-01-01T12:24:04.291956+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T12:24:04.530666+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:24:04.732230+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b22ca73a.png
[UTC_DATE::2027-01-01T12:24:04.743150+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T12:24:04.864788+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d1010ea4.png
[UTC_DATE::2027-01-01T12:24:04.943039+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:24:05.119637+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T12:24:05.396939+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:24:05.492591+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:24:05.509334+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/37b91e8d.png
[UTC_DATE::2027-01-01T12:24:05.520010+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T12:24:05.613334+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fb16d5fb.png
[UTC_DATE::2027-01-01T12:24:05.689313+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:24:06.028848+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4f39d084.png
[UTC_DATE::2027-01-01T12:24:06.032961+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T12:24:06.078670+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:24:06.087519+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/328be7a7.png
[UTC_DATE::2027-01-01T12:24:06.091331+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:24:06.144694+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:24:06.215105+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/05b7a143.png
[UTC_DATE::2027-01-01T12:24:06.330082+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:24:06.524088+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b7d73b25.png
[UTC_DATE::2027-01-01T12:24:06.533027+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:24:06.636618+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:24:06.674756+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:24:06.834428+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3715fbc0.png
[UTC_DATE::2027-01-01T12:24:06.915469+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ae2f5222.png
[UTC_DATE::2027-01-01T12:24:06.917445+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:24:06.963683+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:24:07.034634+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d254fec1.png
[UTC_DATE::2027-01-01T12:24:07.082205+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:24:07.094268+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:24:07.098771+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a26afa2d.png
[UTC_DATE::2027-01-01T12:24:07.204240+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:24:07.205916+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:24:07.310230+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:24:07.402499+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d5fddad2.png
[UTC_DATE::2027-01-01T12:24:07.534646+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/eb4dadee.png
[UTC_DATE::2027-01-01T12:24:07.554419+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:24:07.615245+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:24:07.683705+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:24:07.739607+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:24:07.794671+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0a879cc4.png
[UTC_DATE::2027-01-01T12:24:08.082473+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5ba93e31.png
[UTC_DATE::2027-01-01T12:24:08.088517+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T12:24:08.103922+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:24:08.215206+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:24:08.448330+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/57844d08.png
[UTC_DATE::2027-01-01T12:24:08.450829+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:24:08.509226+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:24:08.568921+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:24:08.575065+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d37c3b04.png
[UTC_DATE::2027-01-01T12:24:08.808316+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:24:08.808727+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:24:08.869609+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:24:08.941517+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:24:08.971467+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a615b5f2.png
[UTC_DATE::2027-01-01T12:24:09.009433+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8b904b55.png
[UTC_DATE::2027-01-01T12:24:09.051524+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:24:09.064767+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/80223d48.png
[UTC_DATE::2027-01-01T12:24:09.199396+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:24:09.291911+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:24:09.491904+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:24:09.556073+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3e2b06b7.png
[UTC_DATE::2027-01-01T12:24:09.593905+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:24:09.628455+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:24:09.679051+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bf6f96f4.png
[UTC_DATE::2027-01-01T12:24:09.974982+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:24:09.980323+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:24:10.028867+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6b91afb1.png
[UTC_DATE::2027-01-01T12:24:10.068937+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:24:10.475008+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:24:10.539094+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/840e1125.png
[UTC_DATE::2027-01-01T12:24:10.586061+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/results/ff63b732.json
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/runs/20270101T122410Z-80cb9ad7.json
Readers
• Looks, screens and pages
  › Phone 667x375 - maquis
    » PASSED
  › Phone 320x700 - scandola
    » PASSED
  › Phone 320x700 - maquis
    » PASSED
  › Phone 320x700 - calanque
    » PASSED
  › Phone 667x375 - calanque
    » PASSED
  › Phone 852x393 - maquis
    » PASSED
  › Phone 852x393 - calanque
    » PASSED
  › Phone 667x375 - scandola
    » PASSED
  › Phone 852x393 - scandola
    » PASSED
  › Any width - home
    » PASSED
  › Any width - docs
    » PASSED
  › Any width - blog
    » PASSED
  › Any width - blog maquis corsicamon
    » PASSED
  › Any width - blog maquis vigils tale-of-eternal-loader
    » PASSED
  › Any width - docs interface
    » PASSED
  › Any width - archive
    » PASSED
  › Any width - series vigil-tales
    » PASSED
  › Any width - authors igor
    » PASSED
  › Any width - lp launch-v1
    » PASSED
  › Appearance dialog - maquis with maquis
    » PASSED
  › Appearance dialog - maquis with calanque
    » PASSED
  › Appearance dialog - maquis with scandola
    » PASSED
  › Appearance dialog - scandola with maquis
    » PASSED
  › Appearance dialog - scandola with calanque
    » PASSED
  › Appearance dialog - scandola with scandola
    » PASSED
  › Any width - en docs content
    » PASSED
  › Text twice as large on a phone
    » PASSED
  › Tailwind - maquis
    » PASSED
  › Tailwind - calanque
    » PASSED
  › Policy - maquis
    » PASSED
  › Policy - calanque
    » PASSED
  › Policy - scandola
    » PASSED
  › Tailwind - scandola
    » PASSED

Test results:
33 PASSED

Tests duration: 1 minute and 10 seconds (70.55 seconds)

```

</details>
# Example app: Windows

- results: 3 passed, 1 failed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✓ |
| Check every look, screen and page | `pnpm example:ocarina` | ✖ |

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
| Prerendered HTML | 2313 | 202822.5 KiB | 38451.1 KiB | 36601.2 KiB |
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

- 97 criteria, 1082 assertions executed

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
| Search | Date and separator wrapping | 1 | Passed |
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

## Looks, screens and pages

- 33 criteria, 316 steps executed
- Results available for the checks the script completed.

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 320x700 - calanque | 3 | Failed |
| Looks, screens and pages | Phone 320x700 - scandola | 3 | Failed |
| Looks, screens and pages | Phone 667x375 - calanque | 3 | Failed |
| Looks, screens and pages | Phone 667x375 - maquis | 3 | Failed |
| Looks, screens and pages | Phone 320x700 - maquis | 3 | Failed |
| Looks, screens and pages | Phone 852x393 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - scandola | 22 | Passed |
| Looks, screens and pages | Any width - docs | 10 | Passed |
| Looks, screens and pages | Any width - home | 10 | Passed |
| Looks, screens and pages | Any width - blog | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis corsicamon | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis vigils tale-of-eternal-loader | 10 | Passed |
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Tailwind - maquis | 8 | Passed |
| Looks, screens and pages | Policy - maquis | 11 | Passed |
| Looks, screens and pages | Policy - calanque | 11 | Passed |
| Looks, screens and pages | Tailwind - calanque | 8 | Passed |
| Looks, screens and pages | Policy - scandola | 11 | Passed |
| Looks, screens and pages | Tailwind - scandola | 8 | Passed |

### Details

| Criterion | Problem or reason |
| --- | --- |
| Phone 320x700 - calanque | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:61050/docs", waiting until "load" |
| Phone 320x700 - scandola | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:61050/docs", waiting until "load" |
| Phone 667x375 - calanque | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:61050/docs", waiting until "load" |
| Phone 667x375 - maquis | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:61050/docs", waiting until "load" |
| Phone 320x700 - maquis | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:61050/docs", waiting until "load" |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing 4ff0ea55f4cbef70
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
✔ Build complete in 224ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 07ac3205809fe717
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
✔ Build complete in 280ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 24b5ff682dd532ef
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
✔ Build complete in 245ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing fc7fe9e7266be830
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
✔ Build complete in 525ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing 913c80ce79d3b575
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
✔ Build complete in 241ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 1d75d5a9a9bc7701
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
✔ Build complete in 323ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6a258167f73d889f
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
✔ Build complete in 391ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 7fc3687be13c016f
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
✔ Build complete in 263ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 06ff0016dec06f13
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
✔ Build complete in 661ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 8bc8857d44e66f81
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
✔ Build complete in 418ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing 8dd484ff2bec3766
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
::group::@figatellultimate/pagefind:build
cache miss, executing 3922298789950101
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
✔ Build complete in 328ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing aa4faaae5f7da795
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
✔ Build complete in 349ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 4a698c8dc2728396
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
✔ Build complete in 262ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 49092fc0f1ad3644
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
✔ Build complete in 212ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing c8ffc1cde003e132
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
✔ Build complete in 178ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 81a55f3980a7ca15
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
cache miss, executing c30f434e1a319632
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
✔ Build complete in 363ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    5.22s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 15956 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 11355 ms
Done
✓ Running next.config.ts took 28.0s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 22.2s
  Running TypeScript ...
  Finished TypeScript in 9.8s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4361) ...
  Generating static pages using 3 workers (1090/4361) 
  Generating static pages using 3 workers (2180/4361) 
  Generating static pages using 3 workers (3270/4361) 
✓ Generating static pages using 3 workers (4361/4361) in 41s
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
│ 29      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 33      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 34      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Passed' │
│ 35      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 36      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 37      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 38      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 39      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Passed' │
│ 40      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 41      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 42      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 43      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 44      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 45      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 46      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 47      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 48      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 49      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 50      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 51      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 53      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 54      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 55      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 60      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 61      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 62      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 63      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 64      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 65      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 66      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 67      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 68      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 71      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 72      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 73      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 75      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 76      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 77      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 78      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 79      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 80      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 81      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 82      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Passed' │
│ 83      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 84      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 85      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 86      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 87      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 88      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 89      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 90      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 91      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 92      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 93      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 94      │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 95      │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 96      │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1082 assertions across 97 criteria.

```

</details>
<details><summary>Check every look, screen and page</summary>

```text
$ uv run --project ocarina --frozen ocarina/src/main.py --browser chromium --workers 5 --wait-timeout 30 --logger terminal
Using CPython 3.14.11 interpreter at: C:\hostedtoolcache\windows\Python\3.14.11\x64\python3.exe
Creating virtual environment at: ocarina\.venv
Downloading lxml (4.0MiB)
Downloading playwright (40.7MiB)
 Downloaded lxml
 Downloaded playwright
warning: Failed to hardlink files; falling back to full copy. This may lead to degraded performance.
         If the cache and target directories are on different filesystems, hardlinking may not be supported.
         If this is intentional, set `export UV_LINK_MODE=copy` or use `--link-mode=copy` to suppress this warning.
Installed 6 packages in 286ms
[UTC_DATE::2027-01-01T12:26:21.659231+00:00][THREAD::ThreadPoolExecutor-0_0] 🛑  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Failed: /docs opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"


[UTC_DATE::2027-01-01T12:26:21.898439+00:00][THREAD::ThreadPoolExecutor-0_1] 🛑  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Failed: /docs opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"


[UTC_DATE::2027-01-01T12:26:22.075188+00:00][THREAD::ThreadPoolExecutor-0_2] 🛑  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Failed: /docs opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"


[UTC_DATE::2027-01-01T12:26:22.759909+00:00][THREAD::ThreadPoolExecutor-0_4] 🛑  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Failed: /docs opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"


[UTC_DATE::2027-01-01T12:26:23.361341+00:00][THREAD::ThreadPoolExecutor-0_3] 🛑  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Failed: /docs opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"


[UTC_DATE::2027-01-01T12:25:26.469869+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T12:25:26.611950+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T12:25:26.720332+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T12:25:26.772101+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T12:25:26.820014+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T12:25:51.392415+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / opens
[UTC_DATE::2027-01-01T12:25:51.457837+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / opens
[UTC_DATE::2027-01-01T12:25:51.495111+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / opens
[UTC_DATE::2027-01-01T12:25:51.596759+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bcf99539.png
[UTC_DATE::2027-01-01T12:25:51.610067+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:25:51.831222+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8fb4a573.png
[UTC_DATE::2027-01-01T12:25:51.860714+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:25:52.042811+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a755b33d.png
[UTC_DATE::2027-01-01T12:25:52.056905+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:25:52.129927+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / opens
[UTC_DATE::2027-01-01T12:25:52.732275+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6b6f4e5e.png
[UTC_DATE::2027-01-01T12:25:52.747740+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:25:52.960587+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / opens
[UTC_DATE::2027-01-01T12:25:53.325765+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0c5a1d4b.png
[UTC_DATE::2027-01-01T12:25:53.337823+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:26:22.709514+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_c5cd9473.png
[UTC_DATE::2027-01-01T12:26:23.470328+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_954a069d.png
[UTC_DATE::2027-01-01T12:26:23.665113+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_2799584c.png
[UTC_DATE::2027-01-01T12:26:23.806132+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_5c91d76f.png
[UTC_DATE::2027-01-01T12:26:23.867174+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_a7954eac.png
[UTC_DATE::2027-01-01T12:26:24.760498+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T12:26:24.841367+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T12:26:25.332513+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T12:26:25.808669+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T12:26:26.038271+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T12:26:26.064275+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T12:26:26.127223+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\02452fa0.png
[UTC_DATE::2027-01-01T12:26:26.138322+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:26:26.369346+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3fd1f027.png
[UTC_DATE::2027-01-01T12:26:26.425236+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:26:26.872182+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T12:26:26.968463+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:26:26.969519+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:26:27.094855+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1a0a2df6.png
[UTC_DATE::2027-01-01T12:26:27.104080+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:26:27.238590+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\139916fa.png
[UTC_DATE::2027-01-01T12:26:27.243628+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:26:27.430277+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bdd7f71c.png
[UTC_DATE::2027-01-01T12:26:27.439650+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:26:27.653388+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:26:27.784865+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T12:26:27.939259+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f87066fc.png
[UTC_DATE::2027-01-01T12:26:27.940888+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:26:27.948682+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:26:28.073133+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:26:28.129035+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7da54495.png
[UTC_DATE::2027-01-01T12:26:28.142310+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:26:28.305795+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e268763a.png
[UTC_DATE::2027-01-01T12:26:28.347283+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:26:28.451871+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0e5ca939.png
[UTC_DATE::2027-01-01T12:26:28.464123+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:26:28.553200+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:26:28.921906+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\33cd2f81.png
[UTC_DATE::2027-01-01T12:26:28.937582+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:26:29.040291+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:26:29.081714+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:26:29.089858+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:26:29.171742+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4805f708.png
[UTC_DATE::2027-01-01T12:26:29.177671+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:26:29.280210+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d02ebcb9.png
[UTC_DATE::2027-01-01T12:26:29.288231+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:26:29.403559+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:26:29.412176+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\70c4d531.png
[UTC_DATE::2027-01-01T12:26:29.415928+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:26:29.662994+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dbe81581.png
[UTC_DATE::2027-01-01T12:26:29.667928+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:26:29.802382+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:26:30.010367+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2eccef7a.png
[UTC_DATE::2027-01-01T12:26:30.043684+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:26:30.093157+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:26:30.117360+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:26:30.194115+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\171ecfbc.png
[UTC_DATE::2027-01-01T12:26:30.198907+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:26:30.255160+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:26:30.300149+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8fafb92c.png
[UTC_DATE::2027-01-01T12:26:30.304431+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:26:30.481257+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\921added.png
[UTC_DATE::2027-01-01T12:26:30.493181+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:26:30.738974+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:26:30.922906+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d7e03d14.png
[UTC_DATE::2027-01-01T12:26:30.924755+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:26:30.930899+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:26:30.937695+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:26:31.060803+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\697d7567.png
[UTC_DATE::2027-01-01T12:26:31.084559+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:26:31.219452+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92328a16.png
[UTC_DATE::2027-01-01T12:26:31.246854+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:26:31.262745+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:26:31.480982+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\58019dcb.png
[UTC_DATE::2027-01-01T12:26:31.490224+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:26:31.542138+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:26:31.628143+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:26:31.682930+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\33a71f1a.png
[UTC_DATE::2027-01-01T12:26:31.690940+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:26:31.803194+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bdb94b89.png
[UTC_DATE::2027-01-01T12:26:31.814303+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:26:31.877321+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:26:31.981883+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:26:32.005086+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b2a352ef.png
[UTC_DATE::2027-01-01T12:26:32.017858+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:26:32.210826+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5a7be4e8.png
[UTC_DATE::2027-01-01T12:26:32.217439+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:26:32.444409+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:26:32.602481+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\862e82ae.png
[UTC_DATE::2027-01-01T12:26:32.612330+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:26:32.724983+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:26:32.802296+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:26:32.838891+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:26:32.840246+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4b8acc82.png
[UTC_DATE::2027-01-01T12:26:32.848170+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:26:32.977316+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d85b0881.png
[UTC_DATE::2027-01-01T12:26:32.992465+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:26:33.087927+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:26:33.265607+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a3c74896.png
[UTC_DATE::2027-01-01T12:26:33.298294+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:26:33.387441+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\171841b1.png
[UTC_DATE::2027-01-01T12:26:33.394643+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:26:33.455420+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:26:33.733909+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:26:33.734311+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2fd31e4f.png
[UTC_DATE::2027-01-01T12:26:33.761247+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:26:33.837385+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e7954289.png
[UTC_DATE::2027-01-01T12:26:33.842587+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:26:33.952506+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:26:34.139711+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6077e023.png
[UTC_DATE::2027-01-01T12:26:34.140262+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:26:34.216832+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:26:34.234667+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - home
[UTC_DATE::2027-01-01T12:26:34.380538+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e2c04005.png
[UTC_DATE::2027-01-01T12:26:34.399929+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:26:34.628169+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:26:34.634376+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:26:34.781826+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\00af6df5.png
[UTC_DATE::2027-01-01T12:26:34.790438+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:26:34.910114+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4c2c1dea.png
[UTC_DATE::2027-01-01T12:26:34.924319+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:26:34.935460+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:26:34.936188+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:26:35.192340+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d8281c19.png
[UTC_DATE::2027-01-01T12:26:35.245433+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:26:35.312758+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:26:35.456817+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ef8ed06f.png
[UTC_DATE::2027-01-01T12:26:35.464424+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:26:35.659170+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4aedd309.png
[UTC_DATE::2027-01-01T12:26:35.666202+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:26:35.742463+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:26:35.826002+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8a18598c.png
[UTC_DATE::2027-01-01T12:26:35.832274+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:26:36.119844+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:26:36.189324+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T12:26:36.230220+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b7679a71.png
[UTC_DATE::2027-01-01T12:26:36.234764+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:26:36.300220+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:26:36.528219+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2a5bb6d7.png
[UTC_DATE::2027-01-01T12:26:36.604284+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\907feab6.png
[UTC_DATE::2027-01-01T12:26:36.607871+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:26:37.069540+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:26:37.139682+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\011fa0bb.png
[UTC_DATE::2027-01-01T12:26:37.143477+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:26:37.193928+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:37.402604+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6a8239bb.png
[UTC_DATE::2027-01-01T12:26:37.735441+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - docs
[UTC_DATE::2027-01-01T12:26:37.830625+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T12:26:38.063627+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:38.380082+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8c8cd40e.png
[UTC_DATE::2027-01-01T12:26:38.527497+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T12:26:38.778358+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\77f66b7b.png
[UTC_DATE::2027-01-01T12:26:39.063126+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:39.224801+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T12:26:39.324822+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:39.472188+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\73688c6c.png
[UTC_DATE::2027-01-01T12:26:39.557434+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\72c471ff.png
[UTC_DATE::2027-01-01T12:26:39.762591+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ee1e6564.png
[UTC_DATE::2027-01-01T12:26:39.924716+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - blog
[UTC_DATE::2027-01-01T12:26:40.242675+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:40.446094+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4deb4748.png
[UTC_DATE::2027-01-01T12:26:40.634672+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:40.743505+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:40.792334+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:40.856941+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T12:26:41.063628+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8c8f54f8.png
[UTC_DATE::2027-01-01T12:26:41.103498+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9b1e028e.png
[UTC_DATE::2027-01-01T12:26:41.214341+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d44b4955.png
[UTC_DATE::2027-01-01T12:26:41.331596+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:41.495818+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fea759a4.png
[UTC_DATE::2027-01-01T12:26:41.676936+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6fdf6913.png
[UTC_DATE::2027-01-01T12:26:42.246059+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:42.280763+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:42.448971+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\741adfe7.png
[UTC_DATE::2027-01-01T12:26:42.589305+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\781a1382.png
[UTC_DATE::2027-01-01T12:26:42.733701+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T12:26:42.811075+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:42.886516+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:42.888455+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7ba7bca4.png
[UTC_DATE::2027-01-01T12:26:43.043994+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3b59a2e9.png
[UTC_DATE::2027-01-01T12:26:43.070970+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T12:26:43.172617+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\316173f9.png
[UTC_DATE::2027-01-01T12:26:43.275700+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:43.424986+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:43.533149+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T12:26:43.605379+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\126e1c13.png
[UTC_DATE::2027-01-01T12:26:43.772415+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:43.828132+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\caa95e93.png
[UTC_DATE::2027-01-01T12:26:44.005920+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\25cd82a2.png
[UTC_DATE::2027-01-01T12:26:44.227696+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f54e5e92.png
[UTC_DATE::2027-01-01T12:26:44.405328+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:44.601455+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\01ede328.png
[UTC_DATE::2027-01-01T12:26:44.640447+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:44.897510+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\999adcc0.png
[UTC_DATE::2027-01-01T12:26:44.902301+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:45.064249+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f59cbf09.png
[UTC_DATE::2027-01-01T12:26:45.277964+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T12:26:45.576930+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4aa72410.png
[UTC_DATE::2027-01-01T12:26:46.252558+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T12:26:46.277744+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T12:26:46.413591+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:46.502731+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8365225b.png
[UTC_DATE::2027-01-01T12:26:46.611454+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:46.671296+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5f5d8e76.png
[UTC_DATE::2027-01-01T12:26:46.712067+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:47.004128+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5a6f55f1.png
[UTC_DATE::2027-01-01T12:26:47.078679+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:47.378994+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1e2e0495.png
[UTC_DATE::2027-01-01T12:26:47.521811+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92d7e27d.png
[UTC_DATE::2027-01-01T12:26:47.745006+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\177317c9.png
[UTC_DATE::2027-01-01T12:26:47.910031+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:48.025053+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:48.075928+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:48.222749+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:48.240829+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5b93f19a.png
[UTC_DATE::2027-01-01T12:26:48.302992+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b3f04a4a.png
[UTC_DATE::2027-01-01T12:26:48.468777+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3924cbef.png
[UTC_DATE::2027-01-01T12:26:48.618678+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:48.620869+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\67e47c9d.png
[UTC_DATE::2027-01-01T12:26:49.012303+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:49.113973+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9fd930ad.png
[UTC_DATE::2027-01-01T12:26:49.146274+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:49.271108+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5417a3ce.png
[UTC_DATE::2027-01-01T12:26:49.455794+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3d348f0f.png
[UTC_DATE::2027-01-01T12:26:49.864063+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:50.111624+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3ad4e735.png
[UTC_DATE::2027-01-01T12:26:50.378397+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:50.697012+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\42529d9b.png
[UTC_DATE::2027-01-01T12:26:50.784889+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:50.904652+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\596ea54b.png
[UTC_DATE::2027-01-01T12:26:51.088276+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T12:26:51.192577+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:51.369136+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\98cc7129.png
[UTC_DATE::2027-01-01T12:26:51.936398+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\19759a3c.png
[UTC_DATE::2027-01-01T12:26:51.957278+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:52.079141+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0da9238f.png
[UTC_DATE::2027-01-01T12:26:52.558395+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:52.752434+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8b5ee5f7.png
[UTC_DATE::2027-01-01T12:26:53.134375+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T12:26:53.648115+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:53.703260+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:53.729309+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2c8825c4.png
[UTC_DATE::2027-01-01T12:26:53.769107+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T12:26:53.957262+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a20d71c9.png
[UTC_DATE::2027-01-01T12:26:54.148564+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cb480a53.png
[UTC_DATE::2027-01-01T12:26:54.255182+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - archive
[UTC_DATE::2027-01-01T12:26:54.594339+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:54.833280+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c9efd83a.png
[UTC_DATE::2027-01-01T12:26:55.177893+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T12:26:55.253418+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:55.351141+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:55.359708+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d8371006.png
[UTC_DATE::2027-01-01T12:26:55.614300+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:55.673118+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b008ccba.png
[UTC_DATE::2027-01-01T12:26:55.728789+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e2cea3a8.png
[UTC_DATE::2027-01-01T12:26:55.769863+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\28f153ec.png
[UTC_DATE::2027-01-01T12:26:55.997128+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:56.021559+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:56.102192+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\860bf9ea.png
[UTC_DATE::2027-01-01T12:26:56.154650+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T12:26:56.191662+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0013b6fe.png
[UTC_DATE::2027-01-01T12:26:56.481264+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:56.527161+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:56.625187+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a33ee6e5.png
[UTC_DATE::2027-01-01T12:26:56.739436+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\024490c9.png
[UTC_DATE::2027-01-01T12:26:57.355911+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:57.455010+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T12:26:57.463236+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d924e99a.png
[UTC_DATE::2027-01-01T12:26:57.564464+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bf9d5acf.png
[UTC_DATE::2027-01-01T12:26:57.653332+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T12:26:57.778365+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d1c197fb.png
[UTC_DATE::2027-01-01T12:26:58.194747+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T12:26:58.292230+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:26:58.357286+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:58.468566+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4028299c.png
[UTC_DATE::2027-01-01T12:26:58.658961+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a85afea9.png
[UTC_DATE::2027-01-01T12:26:58.758189+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ca6062f0.png
[UTC_DATE::2027-01-01T12:26:58.829819+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:58.907650+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\59e60f7c.png
[UTC_DATE::2027-01-01T12:26:59.081629+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:26:59.172798+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\29eb3493.png
[UTC_DATE::2027-01-01T12:26:59.177056+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:59.272170+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d621748e.png
[UTC_DATE::2027-01-01T12:26:59.358859+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:59.437553+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\277e5b1c.png
[UTC_DATE::2027-01-01T12:26:59.448777+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:26:59.572242+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\34e9dd21.png
[UTC_DATE::2027-01-01T12:26:59.763184+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:26:59.831546+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d7c8f560.png
[UTC_DATE::2027-01-01T12:26:59.858196+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:00.027707+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3af6a2f7.png
[UTC_DATE::2027-01-01T12:27:00.124148+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:00.222315+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c000ee95.png
[UTC_DATE::2027-01-01T12:27:00.708110+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:00.736637+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T12:27:00.806583+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\982e730e.png
[UTC_DATE::2027-01-01T12:27:00.988439+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\87b14df4.png
[UTC_DATE::2027-01-01T12:27:01.106378+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:01.219115+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c7b22c28.png
[UTC_DATE::2027-01-01T12:27:01.587645+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:27:01.590790+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:01.637283+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T12:27:01.693399+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\951bfd03.png
[UTC_DATE::2027-01-01T12:27:01.778100+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a5cb7cc2.png
[UTC_DATE::2027-01-01T12:27:02.233471+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T12:27:02.340021+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\158e1d16.png
[UTC_DATE::2027-01-01T12:27:02.760172+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:27:02.880397+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:27:02.938777+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c9a4b146.png
[UTC_DATE::2027-01-01T12:27:03.040468+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\09334b2a.png
[UTC_DATE::2027-01-01T12:27:03.449609+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:27:03.550378+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\33422552.png
[UTC_DATE::2027-01-01T12:27:03.624071+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T12:27:03.848944+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:04.014222+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T12:27:04.020917+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\433cd045.png
[UTC_DATE::2027-01-01T12:27:04.312497+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:04.492071+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:04.566967+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T12:27:04.609253+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\38da46bf.png
[UTC_DATE::2027-01-01T12:27:04.734531+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fb1f58a4.png
[UTC_DATE::2027-01-01T12:27:04.862330+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0b413d46.png
[UTC_DATE::2027-01-01T12:27:04.899924+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T12:27:05.083244+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\37a03ba5.png
[UTC_DATE::2027-01-01T12:27:05.196682+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:27:05.321525+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3fa948dd.png
[UTC_DATE::2027-01-01T12:27:05.396430+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T12:27:05.520432+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ba6be78a.png
[UTC_DATE::2027-01-01T12:27:05.652825+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:27:05.663963+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:27:05.717632+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\baba82b8.png
[UTC_DATE::2027-01-01T12:27:05.772536+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8101ad2c.png
[UTC_DATE::2027-01-01T12:27:05.839399+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:27:05.910893+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:05.995379+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fb4cbcb6.png
[UTC_DATE::2027-01-01T12:27:06.078389+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3f89ee0d.png
[UTC_DATE::2027-01-01T12:27:06.104914+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:27:06.192594+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\74a9c299.png
[UTC_DATE::2027-01-01T12:27:06.396651+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:06.477565+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:06.490246+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:27:06.493440+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0d75cf40.png
[UTC_DATE::2027-01-01T12:27:06.574904+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:06.778196+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\46dd94f7.png
[UTC_DATE::2027-01-01T12:27:06.835409+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T12:27:06.942304+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\860c1ab2.png
[UTC_DATE::2027-01-01T12:27:07.004780+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T12:27:07.016804+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\624ab3b2.png
[UTC_DATE::2027-01-01T12:27:07.075581+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\19956ec8.png
[UTC_DATE::2027-01-01T12:27:07.372779+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:27:07.428700+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:07.436871+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f552a870.png
[UTC_DATE::2027-01-01T12:27:07.538036+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3c1cc2d2.png
[UTC_DATE::2027-01-01T12:27:07.655667+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:07.903441+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:27:07.931791+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5c86c66a.png
[UTC_DATE::2027-01-01T12:27:08.035766+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7956e989.png
[UTC_DATE::2027-01-01T12:27:08.424568+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T12:27:08.455351+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:08.484054+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T12:27:08.588069+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\47bd496a.png
[UTC_DATE::2027-01-01T12:27:08.671797+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:08.674827+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a8896933.png
[UTC_DATE::2027-01-01T12:27:08.768587+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2990f3fd.png
[UTC_DATE::2027-01-01T12:27:08.859492+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T12:27:09.092767+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:09.151415+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ad53afb8.png
[UTC_DATE::2027-01-01T12:27:09.297227+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bf23827e.png
[UTC_DATE::2027-01-01T12:27:09.377014+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\15369591.png
[UTC_DATE::2027-01-01T12:27:09.455705+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:27:09.517911+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8ee111f9.png
[UTC_DATE::2027-01-01T12:27:09.632013+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T12:27:09.710099+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\52d2daa3.png
[UTC_DATE::2027-01-01T12:27:09.763769+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T12:27:09.852585+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\24221e1a.png
[UTC_DATE::2027-01-01T12:27:09.952269+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T12:27:10.582630+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T12:27:10.773063+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9b354b15.png
[UTC_DATE::2027-01-01T12:27:10.793415+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:27:10.879805+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\59a61b02.png
[UTC_DATE::2027-01-01T12:27:10.954639+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:27:10.976710+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T12:27:11.122487+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\add14814.png
[UTC_DATE::2027-01-01T12:27:11.236268+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e717a825.png
[UTC_DATE::2027-01-01T12:27:11.460495+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:27:11.787268+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T12:27:11.956580+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T12:27:12.210780+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\91d9682f.png
[UTC_DATE::2027-01-01T12:27:12.303130+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T12:27:12.470538+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\eafd77de.png
[UTC_DATE::2027-01-01T12:27:12.628448+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:27:12.748028+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\89b145ce.png
[UTC_DATE::2027-01-01T12:27:12.916606+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:27:13.077887+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:27:13.115882+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:27:13.344305+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\08aa93d1.png
[UTC_DATE::2027-01-01T12:27:13.598459+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:27:13.615692+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8a29f5e5.png
[UTC_DATE::2027-01-01T12:27:13.720853+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d6342b6e.png
[UTC_DATE::2027-01-01T12:27:13.774964+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T12:27:13.829169+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8afa8129.png
[UTC_DATE::2027-01-01T12:27:13.929035+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:27:14.316749+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T12:27:14.472797+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cf47386f.png
[UTC_DATE::2027-01-01T12:27:14.505244+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T12:27:14.585779+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T12:27:14.678196+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\45f83c37.png
[UTC_DATE::2027-01-01T12:27:15.075771+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:27:15.099790+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:27:15.203004+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\729ed100.png
[UTC_DATE::2027-01-01T12:27:15.262388+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T12:27:15.422701+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\aab87f7a.png
[UTC_DATE::2027-01-01T12:27:15.584065+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b683cbfc.png
[UTC_DATE::2027-01-01T12:27:15.606285+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:27:15.640579+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:27:15.641302+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T12:27:15.817707+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7184db1f.png
[UTC_DATE::2027-01-01T12:27:15.854249+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f19041da.png
[UTC_DATE::2027-01-01T12:27:16.143547+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:27:16.371135+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T12:27:16.492681+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7f7277b0.png
[UTC_DATE::2027-01-01T12:27:16.578657+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T12:27:16.633696+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4d33d2c4.png
[UTC_DATE::2027-01-01T12:27:16.946173+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T12:27:16.972774+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:27:17.011366+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a3167b10.png
[UTC_DATE::2027-01-01T12:27:17.050531+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T12:27:17.282326+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\02e87b2a.png
[UTC_DATE::2027-01-01T12:27:17.477138+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T12:27:17.509948+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T12:27:17.526219+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:27:17.536006+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8f5f6216.png
[UTC_DATE::2027-01-01T12:27:17.834822+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T12:27:17.835166+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T12:27:17.934454+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\99ee46b9.png
[UTC_DATE::2027-01-01T12:27:18.042950+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T12:27:18.097307+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c0c5b723.png
[UTC_DATE::2027-01-01T12:27:18.808732+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T12:27:18.941329+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9fe0ca2e.png
[UTC_DATE::2027-01-01T12:27:18.944232+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:27:19.091181+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:27:19.104091+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T12:27:19.153871+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:27:19.218122+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dd1505e5.png
[UTC_DATE::2027-01-01T12:27:19.366299+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1207d6f0.png
[UTC_DATE::2027-01-01T12:27:19.394478+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\329fe9b0.png
[UTC_DATE::2027-01-01T12:27:19.497654+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:27:19.719946+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:27:19.868866+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\392dcd07.png
[UTC_DATE::2027-01-01T12:27:20.242377+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:27:20.859027+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:27:20.956056+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:27:21.074009+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:27:21.130856+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c751c8ec.png
[UTC_DATE::2027-01-01T12:27:21.294375+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:27:21.628862+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fce37e2c.png
[UTC_DATE::2027-01-01T12:27:21.644645+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T12:27:21.910408+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:27:21.937615+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6cb02a45.png
[UTC_DATE::2027-01-01T12:27:22.164663+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:27:23.392684+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T12:27:23.641838+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T12:27:23.925141+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T12:27:23.938756+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d04b7b92.png
[UTC_DATE::2027-01-01T12:27:24.991737+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T12:27:25.691366+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T12:27:26.298289+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f2399ac3.png
[UTC_DATE::2027-01-01T12:27:26.319015+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T12:27:26.911101+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T12:27:26.992487+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:27:27.123530+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:27:27.125109+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T12:27:27.509322+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\56350a85.png
[UTC_DATE::2027-01-01T12:27:27.579169+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d024f380.png
[UTC_DATE::2027-01-01T12:27:27.668963+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:27:27.770751+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e789bd86.png
[UTC_DATE::2027-01-01T12:27:28.043739+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:27:28.658957+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:27:28.828223+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8a03e807.png
[UTC_DATE::2027-01-01T12:27:29.015627+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\12b28336.png
[UTC_DATE::2027-01-01T12:27:29.122195+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:27:29.994185+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:27:30.111949+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:27:30.140746+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\aa0fedd6.png
[UTC_DATE::2027-01-01T12:27:30.445891+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5f578dc4.png
[UTC_DATE::2027-01-01T12:27:30.560760+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:27:30.649606+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T12:27:30.801025+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:27:31.412123+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5df61f06.png
[UTC_DATE::2027-01-01T12:27:31.420555+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T12:27:31.702171+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:27:31.705886+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:27:31.871698+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cdfd3732.png
[UTC_DATE::2027-01-01T12:27:31.873265+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T12:27:31.951816+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:27:32.007757+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:27:32.026495+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9cb1d520.png
[UTC_DATE::2027-01-01T12:27:32.166114+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:27:32.360834+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4ddd1332.png
[UTC_DATE::2027-01-01T12:27:32.367721+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T12:27:32.614500+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3153f71d.png
[UTC_DATE::2027-01-01T12:27:32.670758+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:27:32.685582+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:27:32.830709+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e121ad44.png
[UTC_DATE::2027-01-01T12:27:32.994564+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:27:33.139039+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T12:27:33.205206+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:27:33.332486+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92e8f0dc.png
[UTC_DATE::2027-01-01T12:27:33.384871+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:27:33.610604+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:27:33.636881+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a894f9e4.png
[UTC_DATE::2027-01-01T12:27:33.917280+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:27:33.933341+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:27:34.289738+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\399606eb.png
[UTC_DATE::2027-01-01T12:27:34.372216+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:27:34.404923+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:27:34.448055+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:27:34.707529+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ebda0a2b.png
[UTC_DATE::2027-01-01T12:27:34.743633+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T12:27:34.753584+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:27:35.009403+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a115ca38.png
[UTC_DATE::2027-01-01T12:27:35.015090+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:27:35.069083+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:27:35.168948+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4ac28d83.png
[UTC_DATE::2027-01-01T12:27:35.256915+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:27:35.258928+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:27:35.701792+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\35d0900d.png
[UTC_DATE::2027-01-01T12:27:35.714648+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:27:35.732448+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:27:35.803785+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\60722e32.png
[UTC_DATE::2027-01-01T12:27:35.815378+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:27:35.880280+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3cb193c9.png
[UTC_DATE::2027-01-01T12:27:35.932179+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:27:35.946227+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:27:36.156472+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dc9ccbde.png
[UTC_DATE::2027-01-01T12:27:36.171123+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:27:36.251372+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:27:36.682074+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:27:36.759549+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\90f17b8c.png
[UTC_DATE::2027-01-01T12:27:36.784184+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:27:36.832895+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a8e82668.png
[UTC_DATE::2027-01-01T12:27:36.845552+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:27:36.931574+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:27:37.001397+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f531b86f.png
[UTC_DATE::2027-01-01T12:27:37.060981+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:27:37.122550+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:27:37.381449+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:27:37.440413+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\67cea5b5.png
[UTC_DATE::2027-01-01T12:27:37.490075+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:27:37.948369+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:27:38.018650+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\251ec376.png
[UTC_DATE::2027-01-01T12:27:38.068144+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\results\7cfbc2a5.json
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\runs\20270101T122738Z-49fcbb8e.json
Readers
• Looks, screens and pages
  › Phone 320x700 - calanque
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"
        ⫸ At step 3
  › Phone 320x700 - scandola
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"
        ⫸ At step 3
  › Phone 667x375 - calanque
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"
        ⫸ At step 3
  › Phone 667x375 - maquis
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"
        ⫸ At step 3
  › Phone 320x700 - maquis
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:61050/docs", waiting until "load"
        ⫸ At step 3
  › Phone 852x393 - calanque
    » PASSED
  › Phone 852x393 - maquis
    » PASSED
  › Phone 667x375 - scandola
    » PASSED
  › Phone 852x393 - scandola
    » PASSED
  › Any width - docs
    » PASSED
  › Any width - home
    » PASSED
  › Any width - blog
    » PASSED
  › Any width - blog maquis corsicamon
    » PASSED
  › Any width - docs interface
    » PASSED
  › Any width - blog maquis vigils tale-of-eternal-loader
    » PASSED
  › Any width - archive
    » PASSED
  › Any width - authors igor
    » PASSED
  › Any width - series vigil-tales
    » PASSED
  › Any width - lp launch-v1
    » PASSED
  › Any width - en docs content
    » PASSED
  › Appearance dialog - maquis with maquis
    » PASSED
  › Appearance dialog - maquis with calanque
    » PASSED
  › Appearance dialog - maquis with scandola
    » PASSED
  › Appearance dialog - scandola with calanque
    » PASSED
  › Appearance dialog - scandola with scandola
    » PASSED
  › Text twice as large on a phone
    » PASSED
  › Appearance dialog - scandola with maquis
    » PASSED
  › Tailwind - maquis
    » PASSED
  › Policy - maquis
    » PASSED
  › Policy - calanque
    » PASSED
  › Tailwind - calanque
    » PASSED
  › Policy - scandola
    » PASSED
  › Tailwind - scandola
    » PASSED

Test results:
5 FAILED | 28 PASSED

Tests duration: 2 minutes and 12 seconds (132.89 seconds)
[ELIFECYCLE] Command failed with exit code 1.
Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL

  × "pnpm recursive run" failed in D:
  │ \a\figatellultimate\figatellultimate\examples\next


```

</details>
# Example app: Windows, Cache Components

- results: 3 passed, 1 failed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✓ |
| Check every look, screen and page | `pnpm example:ocarina` | ✖ |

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
| Prerendered HTML | 2333 | 207827.8 KiB | 39725.1 KiB | 37195.4 KiB |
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

- 97 criteria, 1082 assertions executed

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
| Search | Date and separator wrapping | 1 | Passed |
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

## Looks, screens and pages

- 33 criteria, 306 steps executed
- Results available for the checks the script completed.

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 320x700 - maquis | 1 | Failed |
| Looks, screens and pages | Phone 320x700 - calanque | 1 | Failed |
| Looks, screens and pages | Phone 320x700 - scandola | 1 | Failed |
| Looks, screens and pages | Phone 667x375 - maquis | 1 | Failed |
| Looks, screens and pages | Phone 667x375 - calanque | 1 | Failed |
| Looks, screens and pages | Phone 667x375 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - scandola | 22 | Passed |
| Looks, screens and pages | Any width - docs | 10 | Passed |
| Looks, screens and pages | Any width - home | 10 | Passed |
| Looks, screens and pages | Any width - blog | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis vigils tale-of-eternal-loader | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis corsicamon | 10 | Passed |
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
| Looks, screens and pages | Policy - maquis | 11 | Passed |
| Looks, screens and pages | Policy - calanque | 11 | Passed |
| Looks, screens and pages | Policy - scandola | 11 | Passed |
| Looks, screens and pages | Tailwind - maquis | 8 | Passed |
| Looks, screens and pages | Tailwind - calanque | 8 | Passed |
| Looks, screens and pages | Tailwind - scandola | 8 | Passed |

### Details

| Criterion | Problem or reason |
| --- | --- |
| Phone 320x700 - maquis | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:60028/", waiting until "load" |
| Phone 320x700 - calanque | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:60028/", waiting until "load" |
| Phone 320x700 - scandola | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:60028/", waiting until "load" |
| Phone 667x375 - maquis | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:60028/", waiting until "load" |
| Phone 667x375 - calanque | Page.goto: Timeout 30000ms exceeded. Call log: - navigating to "http://localhost:60028/", waiting until "load" |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing 4ff0ea55f4cbef70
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
✔ Build complete in 193ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 24b5ff682dd532ef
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
✔ Build complete in 231ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 07ac3205809fe717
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
✔ Build complete in 246ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing 913c80ce79d3b575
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
✔ Build complete in 226ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing fc7fe9e7266be830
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
✔ Build complete in 284ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing 1d75d5a9a9bc7701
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
✔ Build complete in 175ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 06ff0016dec06f13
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
✔ Build complete in 419ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 6a258167f73d889f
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
✔ Build complete in 285ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing 7fc3687be13c016f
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
✔ Build complete in 259ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing 8bc8857d44e66f81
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
✔ Build complete in 242ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing 3922298789950101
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
✔ Build complete in 236ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing 4a698c8dc2728396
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
✔ Build complete in 255ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing 8dd484ff2bec3766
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
✔ Build complete in 273ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 49092fc0f1ad3644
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
✔ Build complete in 271ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing aa4faaae5f7da795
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
✔ Build complete in 253ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing c8ffc1cde003e132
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
✔ Build complete in 161ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing 81a55f3980a7ca15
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
✔ Build complete in 252ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing c30f434e1a319632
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
✔ Build complete in 229ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    4.233s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 12454 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 9463 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 22.5s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 22.3s
  Running TypeScript ...
  Finished TypeScript in 8.6s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4381) ...
  Generating static pages using 3 workers (1095/4381) 
  Generating static pages using 3 workers (2190/4381) 
  Generating static pages using 3 workers (3285/4381) 
✓ Generating static pages using 3 workers (4381/4381) in 60s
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
│ 29      │ 'Search'        │ 'Date and separator wrapping'                                        │ 1      │ 'Passed' │
│ 30      │ 'Effects'       │ 'CTA outline animation'                                              │ 8      │ 'Passed' │
│ 31      │ 'Effects'       │ 'Lazy confetti and dark-mode sunburst'                               │ 10     │ 'Passed' │
│ 32      │ 'Effects'       │ 'Confetti fits both layouts'                                         │ 12     │ 'Passed' │
│ 33      │ 'Navigation'    │ 'One navbar height on every page'                                    │ 2      │ 'Passed' │
│ 34      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Passed' │
│ 35      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 36      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 37      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 38      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 39      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Passed' │
│ 40      │ 'Effects'       │ 'A card preview interrupted by swipe'                                │ 2      │ 'Passed' │
│ 41      │ 'Effects'       │ 'A card preview interrupted by arrow'                                │ 3      │ 'Passed' │
│ 42      │ 'Effects'       │ 'Card labels and a reveal interrupted by the reader'                 │ 8      │ 'Passed' │
│ 43      │ 'Effects'       │ 'A Corsicamon gives its card'                                        │ 26     │ 'Passed' │
│ 44      │ 'Effects'       │ 'The music fades out over the next page'                             │ 5      │ 'Passed' │
│ 45      │ 'Effects'       │ 'The TV clip cut when it is scrolled away or muted'                  │ 4      │ 'Passed' │
│ 46      │ 'Effects'       │ 'A walker caught and dropped elsewhere'                              │ 9      │ 'Passed' │
│ 47      │ 'Effects'       │ 'Walkers follow their band when a question opens'                    │ 5      │ 'Passed' │
│ 48      │ 'Effects'       │ 'Walkers stay in view while the window changes size'                 │ 8      │ 'Passed' │
│ 49      │ 'Content'       │ 'Folded text without scripts and on paper'                           │ 6      │ 'Passed' │
│ 50      │ 'Effects'       │ 'Castagna follows the motion preference'                             │ 1      │ 'Passed' │
│ 51      │ 'Content'       │ 'Corsicamon layout and questions that turn over'                     │ 5      │ 'Passed' │
│ 52      │ 'Navigation'    │ 'Appearance changes preserve reading position'                       │ 1      │ 'Passed' │
│ 53      │ 'Search'        │ 'Closing search preserves reading position'                          │ 1      │ 'Passed' │
│ 54      │ 'Listings'      │ 'Desktop-only pagination code'                                       │ 4      │ 'Passed' │
│ 55      │ 'Listings'      │ 'Responsive controls follow the effective batch mode'                │ 3      │ 'Passed' │
│ 56      │ 'Accessibility' │ 'Dialogs fit landscape phones'                                       │ 2      │ 'Passed' │
│ 57      │ 'Navigation'    │ 'Back restores mobile batches and scroll'                            │ 9      │ 'Passed' │
│ 58      │ 'Listings'      │ 'Listing filter trigger size'                                        │ 1      │ 'Passed' │
│ 59      │ 'Listings'      │ 'Pagination menu size and keyboard access'                           │ 6      │ 'Passed' │
│ 60      │ 'Listings'      │ 'Filtered registry initial load CLS'                                 │ 4      │ 'Passed' │
│ 61      │ 'Appearance'    │ 'Locale navigation preserves appearance'                             │ 1      │ 'Passed' │
│ 62      │ 'Appearance'    │ 'Appearance prefetch and first paint'                                │ 2      │ 'Passed' │
│ 63      │ 'Content'       │ 'Animated series disclosure and related posts'                       │ 27     │ 'Passed' │
│ 64      │ 'Content'       │ 'Title link hit area'                                                │ 4      │ 'Passed' │
│ 65      │ 'Navigation'    │ 'Table-of-contents transitions'                                      │ 10     │ 'Passed' │
│ 66      │ 'Navigation'    │ 'Table-of-contents handle beside the text'                           │ 3      │ 'Passed' │
│ 67      │ 'Navigation'    │ 'Docked table-of-contents position'                                  │ 6      │ 'Passed' │
│ 68      │ 'Navigation'    │ 'Detached navbar resizing'                                           │ 3      │ 'Passed' │
│ 69      │ 'Navigation'    │ 'Table-of-contents drawer stacking'                                  │ 16     │ 'Passed' │
│ 70      │ 'Navigation'    │ 'Detached navbar overflow'                                           │ 3      │ 'Passed' │
│ 71      │ 'Accessibility' │ 'Footer keyboard focus ring'                                         │ 1      │ 'Passed' │
│ 72      │ 'Footer'        │ 'Inline return button visibility'                                    │ 2      │ 'Passed' │
│ 73      │ 'Footer'        │ 'Return button animation and focus'                                  │ 22     │ 'Passed' │
│ 74      │ 'Footer'        │ 'Return button with partial Reveal'                                  │ 2      │ 'Passed' │
│ 75      │ 'Discovery'     │ 'Markdown, llms.txt and agent manifest'                              │ 8      │ 'Passed' │
│ 76      │ 'Rendering'     │ 'No error in the console'                                            │ 1      │ 'Passed' │
│ 77      │ 'Rendering'     │ 'Article as wide before its table of contents arrives'               │ 4      │ 'Passed' │
│ 78      │ 'Accessibility' │ 'Focus ring in forced colors'                                        │ 4      │ 'Passed' │
│ 79      │ 'Appearance'    │ 'System brightness followed live'                                    │ 1      │ 'Passed' │
│ 80      │ 'Appearance'    │ 'Printed pages'                                                      │ 16     │ 'Passed' │
│ 81      │ 'Search'        │ 'Results on a slow network'                                          │ 2      │ 'Passed' │
│ 82      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Passed' │
│ 83      │ 'Navigation'    │ 'Long list, link and Back in WebKit'                                 │ 4      │ 'Passed' │
│ 84      │ 'Search'        │ 'Desktop search shortcut'                                            │ 2      │ 'Passed' │
│ 85      │ 'Search'        │ 'Search accessible label and input'                                  │ 9      │ 'Passed' │
│ 86      │ 'Accessibility' │ 'Field contrast follows the visible text and skips empty rectangles' │ 2      │ 'Passed' │
│ 87      │ 'Accessibility' │ 'Full pages pass axe'                                                │ 152    │ 'Passed' │
│ 88      │ 'Accessibility' │ 'Code contrast across themes'                                        │ 26     │ 'Passed' │
│ 89      │ 'Footer'        │ 'Desktop Reveal and responsive controls'                             │ 25     │ 'Passed' │
│ 90      │ 'Listings'      │ 'Documentation batches and pagination'                               │ 21     │ 'Passed' │
│ 91      │ 'Listings'      │ 'Archive batches, years and pagination'                              │ 15     │ 'Passed' │
│ 92      │ 'Listings'      │ 'Archive controls on arrival'                                        │ 12     │ 'Passed' │
│ 93      │ 'Layout'        │ 'Archive controls on a phone'                                        │ 3      │ 'Passed' │
│ 94      │ 'Layout'        │ 'Short listings at the top in full width'                            │ 1      │ 'Passed' │
│ 95      │ 'Accessibility' │ 'Navbar keyboard navigation'                                         │ 13     │ 'Passed' │
│ 96      │ 'Navigation'    │ 'Localized 404 status and links'                                     │ 14     │ 'Passed' │
└─────────┴─────────────────┴──────────────────────────────────────────────────────────────────────┴────────┴──────────┘
1082 assertions across 97 criteria.

```

</details>
<details><summary>Check every look, screen and page</summary>

```text
$ uv run --project ocarina --frozen ocarina/src/main.py --browser chromium --workers 5 --wait-timeout 30 --logger terminal
Using CPython 3.14.11 interpreter at: C:\hostedtoolcache\windows\Python\3.14.11\x64\python3.exe
Creating virtual environment at: ocarina\.venv
Downloading lxml (4.0MiB)
Downloading playwright (40.7MiB)
 Downloaded lxml
 Downloaded playwright
warning: Failed to hardlink files; falling back to full copy. This may lead to degraded performance.
         If the cache and target directories are on different filesystems, hardlinking may not be supported.
         If this is intentional, set `export UV_LINK_MODE=copy` or use `--link-mode=copy` to suppress this warning.
Installed 6 packages in 252ms
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
[UTC_DATE::2027-01-01T12:24:41.295029+00:00][THREAD::ThreadPoolExecutor-0_4] 🛑  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Failed: / opens
[UTC_DATE::2027-01-01T12:24:41.307390+00:00][THREAD::ThreadPoolExecutor-0_0] 🛑  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Failed: / opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"


Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"


[UTC_DATE::2027-01-01T12:24:41.440134+00:00][THREAD::ThreadPoolExecutor-0_3] 🛑  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Failed: / opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"


[UTC_DATE::2027-01-01T12:24:42.034506+00:00][THREAD::ThreadPoolExecutor-0_2] 🛑  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Failed: / opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"


[UTC_DATE::2027-01-01T12:24:54.960195+00:00][THREAD::ThreadPoolExecutor-0_1] 🛑  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Failed: / opens
Traceback (most recent call last):
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\dsl\testing_with_railway\constructors\create_act.py", line 104, in run_action
    result_pom = action(pom)
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\scenarios\phone_layout.py", line 24, in <lambda>
    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                                                    ~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in open
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 334, in submit
    return future.result(timeout=self._call_timeout_s)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 454, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\hostedtoolcache\windows\Python\3.14.11\x64\Lib\concurrent\futures\_base.py", line 396, in __get_result
    raise self._exception
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 123, in _run
    result = fn()
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\ocarina\infra\playwright\driver.py", line 332, in <lambda>
    future = self._owner.submit(lambda: fn(self._page))
                                        ~~^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\src\pages\site_page.py", line 94, in <lambda>
    self._driver.submit(lambda page: page.goto(os.environ["SITE_URL"] + self._path) and None)
                                     ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\sync_api\_generated.py", line 18793, in goto
    self._sync(
    ~~~~~~~~~~^
        self._impl_obj.goto(
        ^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        )
        ^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\_sync_base.py", line 125, in _sync
    return task.result()
           ~~~~~~~~~~~^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\page.py", line 600, in goto
    return await self._main_frame.goto(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        url=url, timeout=timeout, wait_until=wait_until, referer=referer
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\frame.py", line 217, in goto
    await self._channel.goto(
    ...<4 lines>...
    )
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 410, in _mapped
    return mapper(await awaitable)
                  ^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 394, in finish
    raise e from None
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\channel_owner.py", line 353, in finish
    result = await zone.run_async(lambda: awaitable)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "D:\a\figatellultimate\figatellultimate\examples\next\ocarina\.venv\Lib\site-packages\playwright\_impl\utils\zones.py", line 58, in run_async
    return await func()
           ^^^^^^^^^^^^
playwright._impl._errors.TimeoutError: Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"


[UTC_DATE::2027-01-01T12:24:10.949949+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T12:24:11.018290+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T12:24:11.050452+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T12:24:11.074376+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T12:24:11.430066+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T12:24:51.319834+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_846b8516.png
[UTC_DATE::2027-01-01T12:24:55.577717+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_9c6873f5.png
[UTC_DATE::2027-01-01T12:24:55.817937+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_3a076c22.png
[UTC_DATE::2027-01-01T12:24:56.040619+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_d0b3f602.png
[UTC_DATE::2027-01-01T12:24:56.367425+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\FAIL_ce4da534.png
[UTC_DATE::2027-01-01T12:24:57.049553+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T12:24:57.072748+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T12:24:57.606032+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T12:24:58.046439+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T12:24:58.251799+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ec220f11.png
[UTC_DATE::2027-01-01T12:24:58.260895+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T12:24:58.356225+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T12:24:58.535667+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\52c04558.png
[UTC_DATE::2027-01-01T12:24:58.545518+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:24:58.628936+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T12:24:58.784279+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8db778e7.png
[UTC_DATE::2027-01-01T12:24:58.788030+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T12:24:58.867543+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T12:24:59.044336+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c591ac8d.png
[UTC_DATE::2027-01-01T12:24:59.053790+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T12:24:59.159507+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:24:59.274793+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T12:24:59.304563+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\60a4a64f.png
[UTC_DATE::2027-01-01T12:24:59.311036+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:24:59.377147+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f9c1acac.png
[UTC_DATE::2027-01-01T12:24:59.390590+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:24:59.413143+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T12:24:59.562406+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fe270b3b.png
[UTC_DATE::2027-01-01T12:24:59.566453+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T12:24:59.625235+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T12:24:59.840715+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:24:59.891616+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T12:24:59.992803+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8b78baba.png
[UTC_DATE::2027-01-01T12:25:00.009358+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:25:00.038507+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T12:25:00.066728+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d0feba74.png
[UTC_DATE::2027-01-01T12:25:00.090309+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T12:25:00.352649+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6d33ec7b.png
[UTC_DATE::2027-01-01T12:25:00.401300+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:25:00.789903+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T12:25:00.888418+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\97cee40f.png
[UTC_DATE::2027-01-01T12:25:00.896090+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T12:25:00.904358+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:25:00.933804+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T12:25:00.934940+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T12:25:00.965488+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0b71f05b.png
[UTC_DATE::2027-01-01T12:25:00.968828+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:25:01.047326+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f7899547.png
[UTC_DATE::2027-01-01T12:25:01.056941+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T12:25:01.120847+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9fc90e00.png
[UTC_DATE::2027-01-01T12:25:01.127284+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:25:01.483249+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:25:01.516756+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T12:25:01.557761+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1718124c.png
[UTC_DATE::2027-01-01T12:25:01.561668+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:25:01.582604+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T12:25:01.675807+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3aec2789.png
[UTC_DATE::2027-01-01T12:25:01.679102+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T12:25:01.733357+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:01.762240+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d3634cea.png
[UTC_DATE::2027-01-01T12:25:01.765854+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:25:01.813608+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c7bb0aab.png
[UTC_DATE::2027-01-01T12:25:01.817283+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:25:02.098099+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:02.167698+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\678ca494.png
[UTC_DATE::2027-01-01T12:25:02.171645+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:25:02.384905+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T12:25:02.402285+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:02.443892+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - home
[UTC_DATE::2027-01-01T12:25:02.481932+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9cff00cd.png
[UTC_DATE::2027-01-01T12:25:02.509935+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T12:25:02.569974+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\99f79ae9.png
[UTC_DATE::2027-01-01T12:25:02.574283+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:25:02.822351+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:25:02.880800+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d4021081.png
[UTC_DATE::2027-01-01T12:25:02.888374+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:25:03.016370+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:25:03.051432+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:25:03.054675+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7f88541e.png
[UTC_DATE::2027-01-01T12:25:03.069443+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:25:03.116843+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T12:25:03.165458+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8f4483a0.png
[UTC_DATE::2027-01-01T12:25:03.175808+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:25:03.255234+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3b0311bb.png
[UTC_DATE::2027-01-01T12:25:03.259043+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T12:25:03.906055+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:25:03.908635+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T12:25:03.966023+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T12:25:04.110908+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b12de74a.png
[UTC_DATE::2027-01-01T12:25:04.115111+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:25:04.385871+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T12:25:04.397034+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8f495d8a.png
[UTC_DATE::2027-01-01T12:25:04.403915+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:25:04.508161+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:25:04.613386+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\72987061.png
[UTC_DATE::2027-01-01T12:25:04.623866+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:25:04.766642+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5b5d3e90.png
[UTC_DATE::2027-01-01T12:25:04.773217+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T12:25:04.963217+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\24d693bf.png
[UTC_DATE::2027-01-01T12:25:04.977107+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:25:05.501987+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T12:25:05.568896+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\df66e7cf.png
[UTC_DATE::2027-01-01T12:25:05.573091+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T12:25:05.608985+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:25:05.639214+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:05.639809+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T12:25:05.679512+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1b0fb98f.png
[UTC_DATE::2027-01-01T12:25:05.683108+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:25:05.718436+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T12:25:05.839552+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b83f2b8d.png
[UTC_DATE::2027-01-01T12:25:05.844489+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T12:25:05.902194+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:25:05.929717+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d70bc24d.png
[UTC_DATE::2027-01-01T12:25:05.939313+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T12:25:06.249205+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:25:06.308240+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\58d1fb2e.png
[UTC_DATE::2027-01-01T12:25:06.353938+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4f76fb78.png
[UTC_DATE::2027-01-01T12:25:06.366099+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:25:06.463652+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8cff3ab4.png
[UTC_DATE::2027-01-01T12:25:06.467408+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:25:06.574128+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:25:06.653614+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\aacbd453.png
[UTC_DATE::2027-01-01T12:25:06.660372+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T12:25:06.700002+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:25:06.791938+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\14b224e6.png
[UTC_DATE::2027-01-01T12:25:06.795489+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:25:06.946627+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:07.088505+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:25:07.154728+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2dccc485.png
[UTC_DATE::2027-01-01T12:25:07.214874+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\146a2efe.png
[UTC_DATE::2027-01-01T12:25:07.229572+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:25:07.255711+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:25:07.406513+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2885a8af.png
[UTC_DATE::2027-01-01T12:25:07.427911+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:25:07.558705+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:07.564381+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T12:25:07.756071+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d91c4cba.png
[UTC_DATE::2027-01-01T12:25:07.921730+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0b76a327.png
[UTC_DATE::2027-01-01T12:25:07.947023+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T12:25:08.227971+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:08.487598+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T12:25:08.601288+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b09e6f45.png
[UTC_DATE::2027-01-01T12:25:08.732185+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\62ac3713.png
[UTC_DATE::2027-01-01T12:25:08.745916+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T12:25:09.136860+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T12:25:09.219209+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\daf8ccd5.png
[UTC_DATE::2027-01-01T12:25:09.223029+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:09.227818+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T12:25:09.670010+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a69480d7.png
[UTC_DATE::2027-01-01T12:25:09.722983+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - docs
[UTC_DATE::2027-01-01T12:25:09.749890+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:25:09.850762+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\988128e9.png
[UTC_DATE::2027-01-01T12:25:09.866583+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T12:25:09.882207+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T12:25:10.779043+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T12:25:10.928060+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T12:25:10.965534+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e0a3b5d8.png
[UTC_DATE::2027-01-01T12:25:11.372103+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6e2a31ac.png
[UTC_DATE::2027-01-01T12:25:11.487819+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - blog
[UTC_DATE::2027-01-01T12:25:11.609142+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:11.988330+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T12:25:12.029298+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1e74c642.png
[UTC_DATE::2027-01-01T12:25:12.102032+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T12:25:12.145941+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:12.213107+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:12.308970+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dbab125e.png
[UTC_DATE::2027-01-01T12:25:12.381997+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\67e6c8f7.png
[UTC_DATE::2027-01-01T12:25:12.490762+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3f9e211c.png
[UTC_DATE::2027-01-01T12:25:12.790145+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f570f74f.png
[UTC_DATE::2027-01-01T12:25:12.838703+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:12.850562+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:12.956590+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d08ce2dc.png
[UTC_DATE::2027-01-01T12:25:12.998809+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:13.053186+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d8376d6d.png
[UTC_DATE::2027-01-01T12:25:13.140706+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:13.201969+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c6601a71.png
[UTC_DATE::2027-01-01T12:25:13.287904+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:13.316922+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\007868e4.png
[UTC_DATE::2027-01-01T12:25:13.333279+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:13.391213+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a861d922.png
[UTC_DATE::2027-01-01T12:25:13.522248+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9ea91fa3.png
[UTC_DATE::2027-01-01T12:25:13.523780+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:13.726282+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:13.733476+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fdf85a22.png
[UTC_DATE::2027-01-01T12:25:13.911696+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cf25b115.png
[UTC_DATE::2027-01-01T12:25:13.943567+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:13.945143+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T12:25:14.059860+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4313a0b7.png
[UTC_DATE::2027-01-01T12:25:14.144183+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:14.242353+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cc56f169.png
[UTC_DATE::2027-01-01T12:25:14.387265+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\598aa947.png
[UTC_DATE::2027-01-01T12:25:14.674712+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:14.850960+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:14.941127+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\67aec6d6.png
[UTC_DATE::2027-01-01T12:25:15.058974+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3f73a11c.png
[UTC_DATE::2027-01-01T12:25:15.211863+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T12:25:15.214441+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T12:25:15.317297+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\efc0a824.png
[UTC_DATE::2027-01-01T12:25:15.441501+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:15.561458+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0091edf3.png
[UTC_DATE::2027-01-01T12:25:15.733064+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:15.803122+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T12:25:15.852286+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f73ed792.png
[UTC_DATE::2027-01-01T12:25:15.977385+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:16.144004+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\06f23b50.png
[UTC_DATE::2027-01-01T12:25:16.325217+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:16.593724+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:16.597608+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:16.665463+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\30a1a609.png
[UTC_DATE::2027-01-01T12:25:16.721713+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\79995262.png
[UTC_DATE::2027-01-01T12:25:16.863234+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T12:25:16.952785+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b3ed15da.png
[UTC_DATE::2027-01-01T12:25:17.167942+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b37200a8.png
[UTC_DATE::2027-01-01T12:25:17.936379+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\24426fcd.png
[UTC_DATE::2027-01-01T12:25:18.017010+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:18.495300+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a5c0ffb4.png
[UTC_DATE::2027-01-01T12:25:19.024626+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:19.453599+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:19.473178+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:19.476129+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d99bf344.png
[UTC_DATE::2027-01-01T12:25:19.509156+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:19.626112+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:19.851824+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0de4715b.png
[UTC_DATE::2027-01-01T12:25:19.897556+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\860f2181.png
[UTC_DATE::2027-01-01T12:25:19.971918+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\31dadb87.png
[UTC_DATE::2027-01-01T12:25:20.127690+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:20.185671+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0f2b7577.png
[UTC_DATE::2027-01-01T12:25:20.293113+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b618e4b5.png
[UTC_DATE::2027-01-01T12:25:20.436856+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T12:25:20.560316+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:20.692282+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d8f1f9ef.png
[UTC_DATE::2027-01-01T12:25:20.945763+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:21.040759+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T12:25:21.072196+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f4bd19c6.png
[UTC_DATE::2027-01-01T12:25:21.133736+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\270fa805.png
[UTC_DATE::2027-01-01T12:25:21.321316+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:21.378563+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\27687fd5.png
[UTC_DATE::2027-01-01T12:25:21.471131+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:21.553483+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\80c78f61.png
[UTC_DATE::2027-01-01T12:25:21.646266+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:21.722864+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T12:25:21.727393+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92a5b104.png
[UTC_DATE::2027-01-01T12:25:21.825814+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:21.899779+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - archive
[UTC_DATE::2027-01-01T12:25:21.979553+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c5b6ecf5.png
[UTC_DATE::2027-01-01T12:25:22.177150+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\20f0af2f.png
[UTC_DATE::2027-01-01T12:25:22.186763+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:22.310814+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d06296a7.png
[UTC_DATE::2027-01-01T12:25:22.449247+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T12:25:22.756565+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:22.782207+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7ecfd363.png
[UTC_DATE::2027-01-01T12:25:22.935077+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\46f15f8c.png
[UTC_DATE::2027-01-01T12:25:23.038892+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:23.052164+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T12:25:23.129969+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\26b21a39.png
[UTC_DATE::2027-01-01T12:25:23.198801+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\24343c66.png
[UTC_DATE::2027-01-01T12:25:23.475887+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:23.477019+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:23.534472+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:23.540901+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3a55596b.png
[UTC_DATE::2027-01-01T12:25:23.585487+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a0fe11fe.png
[UTC_DATE::2027-01-01T12:25:23.769398+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f93085fb.png
[UTC_DATE::2027-01-01T12:25:23.824153+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:23.892461+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1ddbae30.png
[UTC_DATE::2027-01-01T12:25:23.965497+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:24.046742+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8c0857e3.png
[UTC_DATE::2027-01-01T12:25:24.271394+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:24.351917+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\30300959.png
[UTC_DATE::2027-01-01T12:25:24.459604+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:24.674254+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:24.800113+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fffadb83.png
[UTC_DATE::2027-01-01T12:25:25.019127+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T12:25:25.098290+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ef8443dc.png
[UTC_DATE::2027-01-01T12:25:25.192578+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T12:25:25.199115+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f781b5a2.png
[UTC_DATE::2027-01-01T12:25:25.376717+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:25.480475+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c3900053.png
[UTC_DATE::2027-01-01T12:25:25.597934+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:25.742684+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dbc20fc0.png
[UTC_DATE::2027-01-01T12:25:25.830230+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:25.979273+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:26.138934+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fe9370b7.png
[UTC_DATE::2027-01-01T12:25:26.192622+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:26.257699+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\43c47781.png
[UTC_DATE::2027-01-01T12:25:26.318342+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5b66c3af.png
[UTC_DATE::2027-01-01T12:25:26.452549+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T12:25:26.544691+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\60fbc9ce.png
[UTC_DATE::2027-01-01T12:25:26.935766+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:27.123127+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\816e764c.png
[UTC_DATE::2027-01-01T12:25:27.136330+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:27.245267+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6c3928d5.png
[UTC_DATE::2027-01-01T12:25:27.382259+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:27.463271+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\68ca080a.png
[UTC_DATE::2027-01-01T12:25:27.544203+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:27.635257+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\24a95146.png
[UTC_DATE::2027-01-01T12:25:27.792667+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:27.799606+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T12:25:27.826757+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:27.901695+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\127bf8e9.png
[UTC_DATE::2027-01-01T12:25:28.085904+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c6a8acdc.png
[UTC_DATE::2027-01-01T12:25:28.304454+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T12:25:28.470173+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T12:25:28.536423+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T12:25:28.573915+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\76fde43a.png
[UTC_DATE::2027-01-01T12:25:28.862233+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c334378b.png
[UTC_DATE::2027-01-01T12:25:28.923635+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T12:25:29.444066+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\40d7b0cd.png
[UTC_DATE::2027-01-01T12:25:29.464665+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:29.560490+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2931117b.png
[UTC_DATE::2027-01-01T12:25:29.662629+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:29.700475+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:29.737386+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\55670f5e.png
[UTC_DATE::2027-01-01T12:25:29.773091+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a24e1bab.png
[UTC_DATE::2027-01-01T12:25:29.806480+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:29.845270+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:29.875650+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:29.902280+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4434777c.png
[UTC_DATE::2027-01-01T12:25:29.981730+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:29.991347+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bf72887b.png
[UTC_DATE::2027-01-01T12:25:30.042640+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\801d2e5c.png
[UTC_DATE::2027-01-01T12:25:30.140211+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8dc36dd9.png
[UTC_DATE::2027-01-01T12:25:30.227228+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:30.315043+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6928e27d.png
[UTC_DATE::2027-01-01T12:25:30.627122+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:30.681747+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T12:25:30.693301+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\17f1a30d.png
[UTC_DATE::2027-01-01T12:25:30.813532+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:30.869433+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a1b9c8ec.png
[UTC_DATE::2027-01-01T12:25:31.010051+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\635fcf6d.png
[UTC_DATE::2027-01-01T12:25:31.048405+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T12:25:31.121127+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T12:25:31.142737+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a556a842.png
[UTC_DATE::2027-01-01T12:25:31.242285+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:31.404380+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\199ce056.png
[UTC_DATE::2027-01-01T12:25:31.416984+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:31.474351+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\eaf13177.png
[UTC_DATE::2027-01-01T12:25:31.895834+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:31.901137+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:31.988452+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:32.025624+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\71552726.png
[UTC_DATE::2027-01-01T12:25:32.052797+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T12:25:32.065122+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1cf1dd84.png
[UTC_DATE::2027-01-01T12:25:32.279546+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cae44463.png
[UTC_DATE::2027-01-01T12:25:32.394977+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:32.410173+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T12:25:32.420041+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92044863.png
[UTC_DATE::2027-01-01T12:25:32.495388+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7fc64d39.png
[UTC_DATE::2027-01-01T12:25:32.610929+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:32.925789+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\79501e70.png
[UTC_DATE::2027-01-01T12:25:33.174733+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:33.309342+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:33.324402+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ded1630e.png
[UTC_DATE::2027-01-01T12:25:33.525206+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\56081283.png
[UTC_DATE::2027-01-01T12:25:33.588923+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T12:25:33.744130+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:33.846682+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:33.850534+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f38fa55f.png
[UTC_DATE::2027-01-01T12:25:33.855227+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:33.990239+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T12:25:34.090906+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\77f85061.png
[UTC_DATE::2027-01-01T12:25:34.133849+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ff9cad6c.png
[UTC_DATE::2027-01-01T12:25:34.309467+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:34.350698+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bbfbfcc8.png
[UTC_DATE::2027-01-01T12:25:34.444859+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5d5023ed.png
[UTC_DATE::2027-01-01T12:25:34.531257+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e5bde584.png
[UTC_DATE::2027-01-01T12:25:34.718331+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T12:25:34.840843+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T12:25:34.860889+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:34.926926+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\74b66860.png
[UTC_DATE::2027-01-01T12:25:34.961317+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T12:25:34.989114+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\41f6a969.png
[UTC_DATE::2027-01-01T12:25:35.050403+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\db6dd542.png
[UTC_DATE::2027-01-01T12:25:35.503835+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:25:35.650984+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T12:25:35.656350+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\817204be.png
[UTC_DATE::2027-01-01T12:25:35.822570+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\eb60501f.png
[UTC_DATE::2027-01-01T12:25:35.904755+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:25:36.084498+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T12:25:36.120758+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T12:25:36.212541+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5c5f28e0.png
[UTC_DATE::2027-01-01T12:25:36.305089+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T12:25:36.413695+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b1d55f8c.png
[UTC_DATE::2027-01-01T12:25:36.801043+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T12:25:36.927665+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2b1fd375.png
[UTC_DATE::2027-01-01T12:25:36.983607+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:25:36.985184+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T12:25:37.200350+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T12:25:37.217843+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4d7b1eb3.png
[UTC_DATE::2027-01-01T12:25:37.271705+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e67e467b.png
[UTC_DATE::2027-01-01T12:25:37.373752+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:25:37.385076+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fbbb1eb9.png
[UTC_DATE::2027-01-01T12:25:37.589927+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:25:37.730708+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:37.750642+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\86c25791.png
[UTC_DATE::2027-01-01T12:25:37.847039+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T12:25:37.864274+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d4248105.png
[UTC_DATE::2027-01-01T12:25:37.925867+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T12:25:38.027466+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:25:38.136670+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6d348631.png
[UTC_DATE::2027-01-01T12:25:38.598578+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T12:25:38.640991+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T12:25:38.664663+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8b6457ff.png
[UTC_DATE::2027-01-01T12:25:38.694668+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T12:25:38.721474+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f30e6093.png
[UTC_DATE::2027-01-01T12:25:38.781821+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:25:38.788929+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f1bf03ca.png
[UTC_DATE::2027-01-01T12:25:38.810939+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:25:38.956592+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d3d08bb2.png
[UTC_DATE::2027-01-01T12:25:39.085938+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:25:39.119858+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T12:25:39.138883+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8bbd2f37.png
[UTC_DATE::2027-01-01T12:25:39.192987+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\afd1b937.png
[UTC_DATE::2027-01-01T12:25:39.229228+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T12:25:39.265148+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e117e82b.png
[UTC_DATE::2027-01-01T12:25:39.387671+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:25:39.718915+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T12:25:39.793282+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\693894d3.png
[UTC_DATE::2027-01-01T12:25:39.853758+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T12:25:39.859167+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T12:25:39.881278+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f84f1210.png
[UTC_DATE::2027-01-01T12:25:39.972660+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b08efcf0.png
[UTC_DATE::2027-01-01T12:25:40.045366+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:25:40.227992+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T12:25:40.251166+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3fa4b5ca.png
[UTC_DATE::2027-01-01T12:25:40.443630+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:25:40.456388+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c1766efa.png
[UTC_DATE::2027-01-01T12:25:40.508923+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T12:25:40.554593+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9921da72.png
[UTC_DATE::2027-01-01T12:25:40.849707+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T12:25:40.974562+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\592106d0.png
[UTC_DATE::2027-01-01T12:25:41.009019+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T12:25:41.079895+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T12:25:41.114764+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\78c1ffcd.png
[UTC_DATE::2027-01-01T12:25:41.183105+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T12:25:41.633884+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T12:25:41.641693+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T12:25:41.737987+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d6e4ab16.png
[UTC_DATE::2027-01-01T12:25:41.784739+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T12:25:41.800339+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\78871863.png
[UTC_DATE::2027-01-01T12:25:41.921127+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T12:25:41.948345+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\84393059.png
[UTC_DATE::2027-01-01T12:25:41.979600+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b2ace52b.png
[UTC_DATE::2027-01-01T12:25:42.130587+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T12:25:42.171364+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:25:42.354612+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\31e49a71.png
[UTC_DATE::2027-01-01T12:25:42.597267+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:25:42.727031+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T12:25:42.971554+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3c257aee.png
[UTC_DATE::2027-01-01T12:25:43.106477+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:25:43.299227+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T12:25:43.306660+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T12:25:43.419105+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T12:25:43.503092+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2279deb4.png
[UTC_DATE::2027-01-01T12:25:43.645360+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:25:43.975876+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T12:25:44.161160+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\215f41b0.png
[UTC_DATE::2027-01-01T12:25:44.383875+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T12:25:45.102463+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T12:25:45.257754+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T12:25:45.502697+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9c6fe8c2.png
[UTC_DATE::2027-01-01T12:25:45.568282+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T12:25:45.667735+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T12:25:45.874941+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\03502662.png
[UTC_DATE::2027-01-01T12:25:46.599784+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T12:25:47.775514+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T12:25:48.240008+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\34cbc7d4.png
[UTC_DATE::2027-01-01T12:25:48.270726+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T12:25:49.027230+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T12:25:49.438886+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:25:49.752519+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\80e8e61f.png
[UTC_DATE::2027-01-01T12:25:49.869606+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0b859973.png
[UTC_DATE::2027-01-01T12:25:49.879640+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:25:50.592909+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T12:25:50.597706+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:50.672129+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T12:25:50.990939+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\eba27cc7.png
[UTC_DATE::2027-01-01T12:25:51.202530+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\40293deb.png
[UTC_DATE::2027-01-01T12:25:51.211780+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:25:51.614996+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\380b43bb.png
[UTC_DATE::2027-01-01T12:25:51.640337+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T12:25:52.191217+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:25:52.272447+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\aabfc408.png
[UTC_DATE::2027-01-01T12:25:52.354210+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:25:52.375540+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T12:25:52.573104+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:25:52.629401+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\07afa21f.png
[UTC_DATE::2027-01-01T12:25:52.720569+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:25:52.986614+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c4646578.png
[UTC_DATE::2027-01-01T12:25:52.990700+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T12:25:53.063105+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T12:25:53.193606+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4a186df0.png
[UTC_DATE::2027-01-01T12:25:53.316002+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:25:53.379608+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:53.569919+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a2241ce0.png
[UTC_DATE::2027-01-01T12:25:53.630571+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T12:25:53.688277+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\138255b9.png
[UTC_DATE::2027-01-01T12:25:53.821935+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:25:54.019630+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T12:25:54.173069+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T12:25:54.396677+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:25:54.543722+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T12:25:54.628166+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\90d0ffb2.png
[UTC_DATE::2027-01-01T12:25:54.631453+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:25:54.791468+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T12:25:54.906920+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1300ed2f.png
[UTC_DATE::2027-01-01T12:25:55.024375+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T12:25:55.047255+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:25:55.072818+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T12:25:55.330655+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\574f8e85.png
[UTC_DATE::2027-01-01T12:25:55.363369+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:25:55.432133+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a6f168eb.png
[UTC_DATE::2027-01-01T12:25:55.486950+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:25:55.515457+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:25:55.563451+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T12:25:55.713192+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T12:25:55.774306+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3aecc9ca.png
[UTC_DATE::2027-01-01T12:25:55.840485+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:25:55.899742+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\90f37753.png
[UTC_DATE::2027-01-01T12:25:55.902186+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T12:25:56.078714+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:25:56.321983+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fa2c4da3.png
[UTC_DATE::2027-01-01T12:25:56.373081+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:25:56.397027+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T12:25:56.464830+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:25:56.475357+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\12ee0ee8.png
[UTC_DATE::2027-01-01T12:25:56.539916+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5b7d4aa3.png
[UTC_DATE::2027-01-01T12:25:56.581202+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T12:25:56.594963+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:25:56.636565+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dbe829ac.png
[UTC_DATE::2027-01-01T12:25:56.692118+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T12:25:56.730131+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:25:56.772942+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T12:25:56.847570+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a8f5fe04.png
[UTC_DATE::2027-01-01T12:25:56.909542+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:25:56.979373+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:25:57.168907+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8de52a85.png
[UTC_DATE::2027-01-01T12:25:57.213075+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:25:57.297245+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:25:57.353796+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ef37fb66.png
[UTC_DATE::2027-01-01T12:25:57.362994+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T12:25:57.415555+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:25:57.457245+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b7f828ef.png
[UTC_DATE::2027-01-01T12:25:57.510092+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T12:25:57.597303+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:25:57.657254+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\09beca5e.png
[UTC_DATE::2027-01-01T12:25:57.693496+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T12:25:57.928736+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T12:25:57.973990+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\18cac1bc.png
[UTC_DATE::2027-01-01T12:25:58.012496+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T12:25:58.396963+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T12:25:58.451916+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\edcbafa6.png
[UTC_DATE::2027-01-01T12:25:58.488945+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\results\714ef269.json
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\runs\20270101T122558Z-b860637d.json
Readers
• Looks, screens and pages
  › Phone 320x700 - maquis
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"
        ⫸ At step 1
  › Phone 320x700 - calanque
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"
        ⫸ At step 1
  › Phone 320x700 - scandola
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"
        ⫸ At step 1
  › Phone 667x375 - maquis
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"
        ⫸ At step 1
  › Phone 667x375 - calanque
    » FAILED
      → Page.goto: Timeout 30000ms exceeded.
Call log:
  - navigating to "http://localhost:60028/", waiting until "load"
        ⫸ At step 1
  › Phone 667x375 - scandola
    » PASSED
  › Phone 852x393 - maquis
    » PASSED
  › Phone 852x393 - calanque
    » PASSED
  › Phone 852x393 - scandola
    » PASSED
  › Any width - docs
    » PASSED
  › Any width - home
    » PASSED
  › Any width - blog
    » PASSED
  › Any width - blog maquis vigils tale-of-eternal-loader
    » PASSED
  › Any width - docs interface
    » PASSED
  › Any width - blog maquis corsicamon
    » PASSED
  › Any width - archive
    » PASSED
  › Any width - lp launch-v1
    » PASSED
  › Any width - series vigil-tales
    » PASSED
  › Any width - authors igor
    » PASSED
  › Appearance dialog - maquis with maquis
    » PASSED
  › Appearance dialog - maquis with calanque
    » PASSED
  › Appearance dialog - maquis with scandola
    » PASSED
  › Any width - en docs content
    » PASSED
  › Text twice as large on a phone
    » PASSED
  › Appearance dialog - scandola with calanque
    » PASSED
  › Appearance dialog - scandola with maquis
    » PASSED
  › Appearance dialog - scandola with scandola
    » PASSED
  › Policy - maquis
    » PASSED
  › Policy - calanque
    » PASSED
  › Policy - scandola
    » PASSED
  › Tailwind - maquis
    » PASSED
  › Tailwind - calanque
    » PASSED
  › Tailwind - scandola
    » PASSED

Test results:
5 FAILED | 28 PASSED

Tests duration: 1 minute and 48 seconds (108.54 seconds)
[ELIFECYCLE] Command failed with exit code 1.
Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL

  × "pnpm recursive run" failed in D:
  │ \a\figatellultimate\figatellultimate\examples\next


```

</details>
