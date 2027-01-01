# Example app: Linux

- results: 3 passed, 1 failed
- Node.js: v26.15.0

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✖ |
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
| Prerendered HTML | 2313 | 202846.4 KiB | 38435.2 KiB | 36580.9 KiB |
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
| Mobile scroll after links, history and anchors | WebKit Back after button: expected scrollY 5561 ±2, observed 5573 at http://localhost:3198/ |

## Looks, screens and pages

- 33 criteria, 411 steps executed

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 667x375 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - calanque | 22 | Passed |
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
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Tailwind - maquis | 8 | Passed |
| Looks, screens and pages | Policy - maquis | 11 | Passed |
| Looks, screens and pages | Tailwind - calanque | 8 | Passed |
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
cache miss, executing 785374af0523c73a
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
✔ Build complete in 279ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing c53c0536e5feffe8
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
✔ Build complete in 295ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 5c66aff43995d0c8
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
✔ Build complete in 342ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 0c3f337d36c5b259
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
✔ Build complete in 323ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 9d75af927a78ec8e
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
✔ Build complete in 654ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing fc067731209f4b29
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
✔ Build complete in 221ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing d42bec9e8aa29cab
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
✔ Build complete in 206ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 4900d7d2f5f8063a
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
✔ Build complete in 320ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 8fa24bd5f7da3e7f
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
✔ Build complete in 658ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing b3315be8c2ee1a72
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
✔ Build complete in 315ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing cd90fd7488b6f247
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
✔ Build complete in 196ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bf8bd7d94eaba20f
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
✔ Build complete in 241ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing a5f44ca0557021eb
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
✔ Build complete in 407ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing b89eace2363c3032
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
✔ Build complete in 360ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 179b3cd0ffd9beff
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
✔ Build complete in 261ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing e65d828e1f38f964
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
✔ Build complete in 178ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing cf9c5b9cae9fb3a3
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
✔ Build complete in 234ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing 88d10c920e209a0a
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
✔ Build complete in 232ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    3.805s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 11264 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 8464 ms
Done
✓ Running next.config.ts took 20.2s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 19.0s
  Running TypeScript ...
  Finished TypeScript in 8.6s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4361) ...
  Generating static pages using 3 workers (1090/4361) 
  Generating static pages using 3 workers (2180/4361) 
  Generating static pages using 3 workers (3270/4361) 
✓ Generating static pages using 3 workers (4361/4361) in 31.9s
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
│ 82      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Failed' │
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
✖ 1 problem(s):
  - Mobile scroll after links, history and anchors: WebKit Back after button: expected scrollY 5561 ±2, observed 5573 at http://localhost:3198/
[ELIFECYCLE] Command failed with exit code 1.
Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL

  × "pnpm recursive run" failed in /__w/figatellultimate/figatellultimate/
  │ examples/next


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
Installed 6 packages in 998ms
[UTC_DATE::2027-01-01T02:19:02.315503+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T02:19:02.459746+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T02:19:02.510482+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T02:19:02.729800+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T02:19:03.048362+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T02:19:03.666716+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:04.070249+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:04.114814+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / opens
[UTC_DATE::2027-01-01T02:19:04.454123+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/294916bc.png
[UTC_DATE::2027-01-01T02:19:04.501673+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:04.542206+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:05.156747+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:05.197246+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0de08814.png
[UTC_DATE::2027-01-01T02:19:05.213200+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:05.260206+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:05.396637+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2812f40b.png
[UTC_DATE::2027-01-01T02:19:05.408656+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:19:05.684986+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5a00f48a.png
[UTC_DATE::2027-01-01T02:19:05.701117+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:05.842534+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:05.937892+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/23d1a602.png
[UTC_DATE::2027-01-01T02:19:05.958929+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:06.033200+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/881174f0.png
[UTC_DATE::2027-01-01T02:19:06.050376+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:06.184972+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/07f4d7b0.png
[UTC_DATE::2027-01-01T02:19:06.190780+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:06.571924+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:19:06.622072+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:06.676869+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bff39b46.png
[UTC_DATE::2027-01-01T02:19:06.680003+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:06.705515+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:06.705952+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:06.740514+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bc69e7aa.png
[UTC_DATE::2027-01-01T02:19:06.745166+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:06.757442+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:06.801255+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/35f311cb.png
[UTC_DATE::2027-01-01T02:19:06.805239+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:06.904399+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/24ff4348.png
[UTC_DATE::2027-01-01T02:19:06.924831+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:07.088135+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1c6dffca.png
[UTC_DATE::2027-01-01T02:19:07.115865+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:07.192308+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:07.288890+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/221e266d.png
[UTC_DATE::2027-01-01T02:19:07.299963+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:07.342045+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:07.394725+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:19:07.439442+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:07.462502+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7338a831.png
[UTC_DATE::2027-01-01T02:19:07.508408+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:07.558230+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/86cac1de.png
[UTC_DATE::2027-01-01T02:19:07.569078+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:07.689715+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:19:07.868929+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b62b185e.png
[UTC_DATE::2027-01-01T02:19:07.912963+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:07.988305+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/76318dd1.png
[UTC_DATE::2027-01-01T02:19:07.994592+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:08.058892+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:19:08.201346+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:19:08.263971+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b2933af5.png
[UTC_DATE::2027-01-01T02:19:08.268889+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:08.372001+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:08.375439+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/969ffe34.png
[UTC_DATE::2027-01-01T02:19:08.380373+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:08.481789+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:19:08.494668+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b225e221.png
[UTC_DATE::2027-01-01T02:19:08.503723+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:08.617934+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b18ccda8.png
[UTC_DATE::2027-01-01T02:19:08.623364+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:08.659549+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:08.876019+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7c2adc6f.png
[UTC_DATE::2027-01-01T02:19:08.881640+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:08.891042+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:08.923097+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:09.035954+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5a438123.png
[UTC_DATE::2027-01-01T02:19:09.042523+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:09.130690+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/83991854.png
[UTC_DATE::2027-01-01T02:19:09.142538+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:09.155194+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:09.223261+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:09.361524+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bdca1115.png
[UTC_DATE::2027-01-01T02:19:09.371850+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:09.453722+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:09.466274+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/542e94a4.png
[UTC_DATE::2027-01-01T02:19:09.477489+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:09.660080+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e9dc0535.png
[UTC_DATE::2027-01-01T02:19:09.666817+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:10.095065+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:10.194048+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:10.208793+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:10.257923+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/53a40ca3.png
[UTC_DATE::2027-01-01T02:19:10.271996+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:10.335436+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:10.359961+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0bae0140.png
[UTC_DATE::2027-01-01T02:19:10.371018+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:10.461699+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:10.464667+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ff359bbd.png
[UTC_DATE::2027-01-01T02:19:10.474769+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:10.517492+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/210118b6.png
[UTC_DATE::2027-01-01T02:19:10.524974+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:10.656510+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c35cdd32.png
[UTC_DATE::2027-01-01T02:19:10.679326+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:10.732951+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:10.760276+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:10.899715+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6c745cd5.png
[UTC_DATE::2027-01-01T02:19:10.927350+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:10.928066+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:10.965142+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ba4e457e.png
[UTC_DATE::2027-01-01T02:19:10.990737+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:11.017373+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/47fbcc3a.png
[UTC_DATE::2027-01-01T02:19:11.028075+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:11.074960+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:11.268085+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/80c57888.png
[UTC_DATE::2027-01-01T02:19:11.283144+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:11.392540+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:11.552523+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/68973d4d.png
[UTC_DATE::2027-01-01T02:19:11.558140+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:12.054795+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:12.075962+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:12.087532+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:12.124603+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:19:12.328046+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:19:12.340860+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a20a5652.png
[UTC_DATE::2027-01-01T02:19:12.349901+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:12.391293+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8bcf1e99.png
[UTC_DATE::2027-01-01T02:19:12.410400+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:12.511976+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d832217e.png
[UTC_DATE::2027-01-01T02:19:12.524008+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:12.577586+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/673bc851.png
[UTC_DATE::2027-01-01T02:19:12.583818+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:12.717589+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b57aa90a.png
[UTC_DATE::2027-01-01T02:19:12.722876+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:12.753525+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:19:12.869971+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:19:12.975374+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/02771ae2.png
[UTC_DATE::2027-01-01T02:19:12.980919+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:13.024876+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:19:13.061267+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a8238710.png
[UTC_DATE::2027-01-01T02:19:13.065326+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:13.072841+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:13.131942+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b57dfc0e.png
[UTC_DATE::2027-01-01T02:19:13.137346+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:13.193216+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/64d802aa.png
[UTC_DATE::2027-01-01T02:19:13.217081+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:13.225838+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:13.363748+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/df45736e.png
[UTC_DATE::2027-01-01T02:19:13.371234+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:13.426686+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:13.546219+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:13.653479+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/88780756.png
[UTC_DATE::2027-01-01T02:19:13.659227+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:13.754285+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/260ec3cd.png
[UTC_DATE::2027-01-01T02:19:13.765790+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:13.791832+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:13.822879+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:13.902114+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/66985726.png
[UTC_DATE::2027-01-01T02:19:13.908280+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:13.953376+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/936b2f9f.png
[UTC_DATE::2027-01-01T02:19:13.957976+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:14.027553+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:14.166840+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b23600bb.png
[UTC_DATE::2027-01-01T02:19:14.173029+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:14.203487+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:14.260519+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3fa5232b.png
[UTC_DATE::2027-01-01T02:19:14.265519+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:14.320643+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:14.399067+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e6f856cf.png
[UTC_DATE::2027-01-01T02:19:14.402392+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:14.453538+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:14.495521+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a3bcb3fe.png
[UTC_DATE::2027-01-01T02:19:14.502102+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:14.874511+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T02:19:15.051163+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T02:19:15.399025+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T02:19:15.929554+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T02:19:16.146566+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - home
[UTC_DATE::2027-01-01T02:19:16.287361+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:16.831367+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T02:19:17.038248+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:17.100573+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a2008c56.png
[UTC_DATE::2027-01-01T02:19:17.182220+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:17.413484+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T02:19:17.432521+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/af5adbc2.png
[UTC_DATE::2027-01-01T02:19:17.454551+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:19:17.832198+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:18.034635+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1b955078.png
[UTC_DATE::2027-01-01T02:19:18.060810+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:19:18.078341+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:18.414295+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/967682e4.png
[UTC_DATE::2027-01-01T02:19:18.443987+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:19:18.551953+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5b68ea11.png
[UTC_DATE::2027-01-01T02:19:18.563196+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:18.761375+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4db45b55.png
[UTC_DATE::2027-01-01T02:19:18.772673+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:18.877512+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:18.991233+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:19:19.023650+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T02:19:19.032602+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2fb31fce.png
[UTC_DATE::2027-01-01T02:19:19.042638+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:19.224797+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1a9485d1.png
[UTC_DATE::2027-01-01T02:19:19.229384+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:19.310564+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:19.588435+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:19.657272+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:19.684073+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5964f497.png
[UTC_DATE::2027-01-01T02:19:19.765257+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2f9c03be.png
[UTC_DATE::2027-01-01T02:19:19.787168+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:19.817080+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a01984ea.png
[UTC_DATE::2027-01-01T02:19:19.838488+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:19.842298+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:20.008936+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/66fcc190.png
[UTC_DATE::2027-01-01T02:19:20.043648+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:20.167906+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/65995fbc.png
[UTC_DATE::2027-01-01T02:19:20.196865+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:20.253982+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:19:20.383071+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/607be192.png
[UTC_DATE::2027-01-01T02:19:20.389104+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:19:20.393412+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:20.586608+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:19:20.587531+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/77914f2a.png
[UTC_DATE::2027-01-01T02:19:20.592842+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:20.706385+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:20.738493+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/12bf896c.png
[UTC_DATE::2027-01-01T02:19:20.742161+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:20.920524+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:19:20.986801+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:21.025689+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ad063568.png
[UTC_DATE::2027-01-01T02:19:21.170548+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:21.237557+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bf59a816.png
[UTC_DATE::2027-01-01T02:19:21.246116+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:21.291672+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:21.359623+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/abec7691.png
[UTC_DATE::2027-01-01T02:19:21.380053+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:21.527813+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2e5800d8.png
[UTC_DATE::2027-01-01T02:19:21.544679+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:21.723592+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/61f4deef.png
[UTC_DATE::2027-01-01T02:19:21.729346+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:21.806737+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:21.957402+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:21.963072+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:21.975910+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1c2bd7ab.png
[UTC_DATE::2027-01-01T02:19:21.984436+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:22.370327+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:22.437224+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d1b70a75.png
[UTC_DATE::2027-01-01T02:19:22.509994+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:22.563138+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/639dc467.png
[UTC_DATE::2027-01-01T02:19:22.571748+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:22.719657+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/033f1ad4.png
[UTC_DATE::2027-01-01T02:19:22.727355+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:22.757294+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:22.877671+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/129eee60.png
[UTC_DATE::2027-01-01T02:19:22.891089+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:23.074176+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/464fd841.png
[UTC_DATE::2027-01-01T02:19:23.078449+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:23.120560+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:23.197027+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:23.246732+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1f666dfc.png
[UTC_DATE::2027-01-01T02:19:23.253743+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:23.263432+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:23.453072+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:23.605125+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:23.736820+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1bde6be3.png
[UTC_DATE::2027-01-01T02:19:23.756636+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:23.873516+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8fc72e94.png
[UTC_DATE::2027-01-01T02:19:23.878456+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:23.968326+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/068a3a44.png
[UTC_DATE::2027-01-01T02:19:24.052657+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:24.076991+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/81ae98e4.png
[UTC_DATE::2027-01-01T02:19:24.099894+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:24.198762+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f2473c07.png
[UTC_DATE::2027-01-01T02:19:24.206595+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:24.415182+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:24.465082+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:24.803232+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:19:24.823751+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:24.953271+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:25.066380+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dd46f3f5.png
[UTC_DATE::2027-01-01T02:19:25.190433+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/50bffbe4.png
[UTC_DATE::2027-01-01T02:19:25.204524+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.283093+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/74b034be.png
[UTC_DATE::2027-01-01T02:19:25.298528+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:25.422930+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/78ecc69d.png
[UTC_DATE::2027-01-01T02:19:25.436910+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.563258+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cedc3344.png
[UTC_DATE::2027-01-01T02:19:25.572628+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.675890+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:19:25.789097+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:25.964250+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/50559a27.png
[UTC_DATE::2027-01-01T02:19:25.972380+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:26.000563+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:19:26.080931+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7651044a.png
[UTC_DATE::2027-01-01T02:19:26.088527+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:26.245567+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2962f010.png
[UTC_DATE::2027-01-01T02:19:26.252832+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:19:26.270735+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:26.400739+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/803b4b1f.png
[UTC_DATE::2027-01-01T02:19:26.417941+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:26.610056+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:26.776432+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:26.855447+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bd0fc7e6.png
[UTC_DATE::2027-01-01T02:19:26.871511+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:26.949628+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/aaa0b644.png
[UTC_DATE::2027-01-01T02:19:26.956735+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:26.972148+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T02:19:27.041532+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:27.053212+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:27.292365+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fceff5a1.png
[UTC_DATE::2027-01-01T02:19:27.341756+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8428f2cb.png
[UTC_DATE::2027-01-01T02:19:27.353511+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:27.354786+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:27.461829+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b137b44a.png
[UTC_DATE::2027-01-01T02:19:27.466854+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:27.659180+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8b345875.png
[UTC_DATE::2027-01-01T02:19:27.663576+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:27.809934+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:27.891743+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3b2e1b4c.png
[UTC_DATE::2027-01-01T02:19:27.897625+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:28.091443+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - docs
[UTC_DATE::2027-01-01T02:19:28.154932+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:28.235413+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:28.251973+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1adca49f.png
[UTC_DATE::2027-01-01T02:19:28.272393+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:28.542360+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1c2e8628.png
[UTC_DATE::2027-01-01T02:19:29.161365+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T02:19:29.310582+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T02:19:29.427282+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/060e780a.png
[UTC_DATE::2027-01-01T02:19:29.505013+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T02:19:29.561861+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - blog
[UTC_DATE::2027-01-01T02:19:29.724551+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:29.846321+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:30.219365+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f36e254a.png
[UTC_DATE::2027-01-01T02:19:30.415555+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bf797977.png
[UTC_DATE::2027-01-01T02:19:30.775631+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:30.804351+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T02:19:30.936296+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/65140982.png
[UTC_DATE::2027-01-01T02:19:31.023932+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T02:19:31.118854+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bddb8133.png
[UTC_DATE::2027-01-01T02:19:31.239379+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:31.576218+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0ca8c6db.png
[UTC_DATE::2027-01-01T02:19:31.655564+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:31.683739+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:31.703804+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T02:19:31.749865+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1baedf39.png
[UTC_DATE::2027-01-01T02:19:31.845250+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2841526c.png
[UTC_DATE::2027-01-01T02:19:31.987636+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:31.990720+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:32.073519+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:32.221004+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bdfdd39a.png
[UTC_DATE::2027-01-01T02:19:32.280239+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7d27cc99.png
[UTC_DATE::2027-01-01T02:19:32.398567+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/81e8f767.png
[UTC_DATE::2027-01-01T02:19:32.526321+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/07400f6c.png
[UTC_DATE::2027-01-01T02:19:32.691644+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/512a1dd0.png
[UTC_DATE::2027-01-01T02:19:32.973044+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:33.078534+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:33.114975+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T02:19:33.136707+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1f42bb5a.png
[UTC_DATE::2027-01-01T02:19:33.295863+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/787281aa.png
[UTC_DATE::2027-01-01T02:19:33.315685+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:33.416978+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:33.428244+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:33.494258+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:33.517173+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b6609eb4.png
[UTC_DATE::2027-01-01T02:19:33.555675+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/882d1f96.png
[UTC_DATE::2027-01-01T02:19:33.673596+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/aae8d28e.png
[UTC_DATE::2027-01-01T02:19:33.806661+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:33.866221+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:33.912407+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:34.180692+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5afdc609.png
[UTC_DATE::2027-01-01T02:19:34.259410+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/753bc91f.png
[UTC_DATE::2027-01-01T02:19:34.367401+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9e09085c.png
[UTC_DATE::2027-01-01T02:19:34.556900+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ca37aeaa.png
[UTC_DATE::2027-01-01T02:19:34.661406+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T02:19:34.683298+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/71a4e5c6.png
[UTC_DATE::2027-01-01T02:19:34.854004+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:34.910098+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9f522034.png
[UTC_DATE::2027-01-01T02:19:35.148071+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T02:19:35.200770+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a62f41cd.png
[UTC_DATE::2027-01-01T02:19:35.249553+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:35.363789+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T02:19:35.372729+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8afc9998.png
[UTC_DATE::2027-01-01T02:19:35.478753+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:35.660025+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e87b63a1.png
[UTC_DATE::2027-01-01T02:19:35.776219+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d2b86c15.png
[UTC_DATE::2027-01-01T02:19:35.813132+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:35.939692+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:36.039438+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/55fa51ed.png
[UTC_DATE::2027-01-01T02:19:36.073675+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T02:19:36.129528+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:36.140671+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c452684d.png
[UTC_DATE::2027-01-01T02:19:36.235038+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b946267a.png
[UTC_DATE::2027-01-01T02:19:36.251042+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:36.368076+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5f0157a6.png
[UTC_DATE::2027-01-01T02:19:36.532030+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:36.536891+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4bc7e9a7.png
[UTC_DATE::2027-01-01T02:19:36.603521+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/00b9cf2c.png
[UTC_DATE::2027-01-01T02:19:36.826525+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:36.929808+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:37.012224+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:37.141775+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:37.146122+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2efdab09.png
[UTC_DATE::2027-01-01T02:19:37.219754+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e5473535.png
[UTC_DATE::2027-01-01T02:19:37.380366+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:37.386096+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/35e00143.png
[UTC_DATE::2027-01-01T02:19:37.409223+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T02:19:37.541571+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3ab71bb7.png
[UTC_DATE::2027-01-01T02:19:37.644312+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4f282f94.png
[UTC_DATE::2027-01-01T02:19:37.775034+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bc064a9a.png
[UTC_DATE::2027-01-01T02:19:37.846721+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:37.984739+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:38.123278+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - archive
[UTC_DATE::2027-01-01T02:19:38.227932+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0cd249ca.png
[UTC_DATE::2027-01-01T02:19:38.404979+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fc8ee44f.png
[UTC_DATE::2027-01-01T02:19:38.551636+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:38.800080+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:38.874863+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6b98709b.png
[UTC_DATE::2027-01-01T02:19:38.924555+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T02:19:38.957516+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/617a8475.png
[UTC_DATE::2027-01-01T02:19:39.022915+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T02:19:39.100045+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ef1d4b79.png
[UTC_DATE::2027-01-01T02:19:39.230250+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/62f5a86d.png
[UTC_DATE::2027-01-01T02:19:39.369875+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T02:19:39.763554+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:39.777555+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:39.853530+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/18dcba62.png
[UTC_DATE::2027-01-01T02:19:39.883532+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:39.949650+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/445521a7.png
[UTC_DATE::2027-01-01T02:19:40.170047+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:40.329916+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/51570773.png
[UTC_DATE::2027-01-01T02:19:40.397312+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T02:19:40.435334+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/058c7bae.png
[UTC_DATE::2027-01-01T02:19:40.555919+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1ac289d6.png
[UTC_DATE::2027-01-01T02:19:40.658536+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:40.840536+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:40.866624+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ffdc9561.png
[UTC_DATE::2027-01-01T02:19:41.038620+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/adff6046.png
[UTC_DATE::2027-01-01T02:19:41.215659+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:41.355686+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5108ff9d.png
[UTC_DATE::2027-01-01T02:19:41.386148+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:41.558539+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:41.565559+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T02:19:41.587962+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/304c1b75.png
[UTC_DATE::2027-01-01T02:19:41.702351+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/00d5ae29.png
[UTC_DATE::2027-01-01T02:19:41.948121+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:41.970134+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:42.061189+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/309a7e09.png
[UTC_DATE::2027-01-01T02:19:42.153635+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7e3d00a7.png
[UTC_DATE::2027-01-01T02:19:42.359575+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T02:19:42.360529+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:42.500418+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2a6983c7.png
[UTC_DATE::2027-01-01T02:19:42.566540+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T02:19:42.685062+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/021d49a7.png
[UTC_DATE::2027-01-01T02:19:42.876867+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4e8a95f5.png
[UTC_DATE::2027-01-01T02:19:42.880820+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:43.028851+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a871d567.png
[UTC_DATE::2027-01-01T02:19:43.298105+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:43.300543+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:43.444099+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:43.462474+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d293a002.png
[UTC_DATE::2027-01-01T02:19:43.662966+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8af49919.png
[UTC_DATE::2027-01-01T02:19:43.778769+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:43.810087+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/847ed0b4.png
[UTC_DATE::2027-01-01T02:19:43.873216+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T02:19:43.925358+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/412890ee.png
[UTC_DATE::2027-01-01T02:19:44.107539+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:44.215791+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f1bdf8cd.png
[UTC_DATE::2027-01-01T02:19:44.433348+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/be43a447.png
[UTC_DATE::2027-01-01T02:19:44.505536+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:44.608869+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d46e36b5.png
[UTC_DATE::2027-01-01T02:19:44.664493+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:44.770290+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:44.793190+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T02:19:44.838248+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3d1042e5.png
[UTC_DATE::2027-01-01T02:19:45.020760+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/68408deb.png
[UTC_DATE::2027-01-01T02:19:45.039528+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:45.232523+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/25395ba5.png
[UTC_DATE::2027-01-01T02:19:45.439150+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:45.440034+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T02:19:45.502858+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T02:19:45.523812+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cc2928d7.png
[UTC_DATE::2027-01-01T02:19:45.607027+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4f23a78a.png
[UTC_DATE::2027-01-01T02:19:45.785834+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:45.806019+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ffd69a4f.png
[UTC_DATE::2027-01-01T02:19:45.859408+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a694d7e2.png
[UTC_DATE::2027-01-01T02:19:46.068451+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:46.155296+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/98e38e5f.png
[UTC_DATE::2027-01-01T02:19:46.249544+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:46.271301+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:46.296250+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:46.352525+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:46.400269+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e140a138.png
[UTC_DATE::2027-01-01T02:19:46.536940+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c91a8cf3.png
[UTC_DATE::2027-01-01T02:19:46.637016+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e7ddf303.png
[UTC_DATE::2027-01-01T02:19:46.734899+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/279b272a.png
[UTC_DATE::2027-01-01T02:19:46.875981+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:46.908601+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:47.072356+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b45f6594.png
[UTC_DATE::2027-01-01T02:19:47.145630+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/185f6994.png
[UTC_DATE::2027-01-01T02:19:47.287094+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:47.522519+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e8efd50e.png
[UTC_DATE::2027-01-01T02:19:47.590522+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T02:19:47.642969+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T02:19:47.711247+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:47.732332+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:47.799730+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5a154f8d.png
[UTC_DATE::2027-01-01T02:19:47.979783+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7c208721.png
[UTC_DATE::2027-01-01T02:19:48.020528+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:48.226324+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ea9f34fe.png
[UTC_DATE::2027-01-01T02:19:48.296479+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7755dd3a.png
[UTC_DATE::2027-01-01T02:19:48.624513+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T02:19:48.693687+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T02:19:48.788860+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/463e4ade.png
[UTC_DATE::2027-01-01T02:19:48.850200+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:48.956173+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bb088e08.png
[UTC_DATE::2027-01-01T02:19:49.166574+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:49.317818+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:49.371960+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:49.474121+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:49.531328+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d3daf358.png
[UTC_DATE::2027-01-01T02:19:49.601853+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/170f4707.png
[UTC_DATE::2027-01-01T02:19:49.677721+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/752da61f.png
[UTC_DATE::2027-01-01T02:19:49.756408+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T02:19:49.958879+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:49.981285+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bac2e89b.png
[UTC_DATE::2027-01-01T02:19:50.054896+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:50.174673+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1f93c182.png
[UTC_DATE::2027-01-01T02:19:50.268888+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cf97a417.png
[UTC_DATE::2027-01-01T02:19:50.381004+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T02:19:50.429899+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T02:19:50.430715+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b21f4d66.png
[UTC_DATE::2027-01-01T02:19:50.589452+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/499ae06f.png
[UTC_DATE::2027-01-01T02:19:50.909182+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:51.024018+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c2f89a7a.png
[UTC_DATE::2027-01-01T02:19:51.128578+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T02:19:51.205604+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T02:19:51.262368+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d90de06b.png
[UTC_DATE::2027-01-01T02:19:51.354317+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T02:19:51.525454+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T02:19:51.570801+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/29736684.png
[UTC_DATE::2027-01-01T02:19:51.662067+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:51.702989+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:19:51.837706+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4bc8bd3b.png
[UTC_DATE::2027-01-01T02:19:52.166272+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b5eb97d6.png
[UTC_DATE::2027-01-01T02:19:52.368878+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:19:52.566412+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:19:52.596758+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T02:19:52.637361+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T02:19:52.731475+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/467255c4.png
[UTC_DATE::2027-01-01T02:19:52.901709+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T02:19:52.951644+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c8d5d346.png
[UTC_DATE::2027-01-01T02:19:53.033023+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:19:53.040171+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/061264d4.png
[UTC_DATE::2027-01-01T02:19:53.205690+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a0bd11a2.png
[UTC_DATE::2027-01-01T02:19:53.258670+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T02:19:53.312536+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:19:53.353645+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6f8d9c6a.png
[UTC_DATE::2027-01-01T02:19:53.382955+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:19:53.857374+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T02:19:53.937734+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T02:19:54.026237+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f516df27.png
[UTC_DATE::2027-01-01T02:19:54.213204+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:19:54.215129+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:54.230740+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0168ea81.png
[UTC_DATE::2027-01-01T02:19:54.259865+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:19:54.314618+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/11de6099.png
[UTC_DATE::2027-01-01T02:19:54.336949+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T02:19:54.365386+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:19:54.380240+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6c923517.png
[UTC_DATE::2027-01-01T02:19:54.635895+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/36696773.png
[UTC_DATE::2027-01-01T02:19:54.736069+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b7699b0f.png
[UTC_DATE::2027-01-01T02:19:54.851974+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:19:55.360684+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T02:19:55.481777+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:55.588408+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T02:19:55.764526+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/da5fbca0.png
[UTC_DATE::2027-01-01T02:19:55.844194+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T02:19:55.918756+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:55.921595+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4e7cde88.png
[UTC_DATE::2027-01-01T02:19:56.024781+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5493174f.png
[UTC_DATE::2027-01-01T02:19:56.294768+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T02:19:56.422592+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T02:19:56.507434+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d6c7d84b.png
[UTC_DATE::2027-01-01T02:19:56.585436+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T02:19:56.646813+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/15899012.png
[UTC_DATE::2027-01-01T02:19:56.651396+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:19:56.933046+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:19:57.026528+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ca1cf1b5.png
[UTC_DATE::2027-01-01T02:19:57.091738+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T02:19:57.356960+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fb3e2b23.png
[UTC_DATE::2027-01-01T02:19:57.425068+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7821f255.png
[UTC_DATE::2027-01-01T02:19:57.459578+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T02:19:57.478957+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:19:57.488993+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T02:19:57.723136+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4340eff4.png
[UTC_DATE::2027-01-01T02:19:57.762890+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:57.772605+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:19:57.774127+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/23e238dd.png
[UTC_DATE::2027-01-01T02:19:57.965396+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1ef3ab38.png
[UTC_DATE::2027-01-01T02:19:58.273520+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T02:19:58.319015+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:58.354587+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:19:58.754235+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/85ae9596.png
[UTC_DATE::2027-01-01T02:19:58.871657+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dd2a4ca0.png
[UTC_DATE::2027-01-01T02:19:58.949116+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T02:19:59.017507+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:19:59.055546+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e4ece42a.png
[UTC_DATE::2027-01-01T02:19:59.112743+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:19:59.352585+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:19:59.369528+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T02:19:59.723852+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7154bf33.png
[UTC_DATE::2027-01-01T02:19:59.836419+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:59.901993+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:00.167509+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T02:20:00.275168+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/986679eb.png
[UTC_DATE::2027-01-01T02:20:00.450260+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3bab86f2.png
[UTC_DATE::2027-01-01T02:20:00.547012+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T02:20:00.616693+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/52cc68c4.png
[UTC_DATE::2027-01-01T02:20:00.686270+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6ac55dd4.png
[UTC_DATE::2027-01-01T02:20:00.706172+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:00.951093+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T02:20:01.042029+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T02:20:01.126482+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T02:20:01.664625+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T02:20:02.375241+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T02:20:02.482449+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0ed403d0.png
[UTC_DATE::2027-01-01T02:20:02.557594+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7e0098f5.png
[UTC_DATE::2027-01-01T02:20:02.607563+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T02:20:02.682483+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f7a07e1e.png
[UTC_DATE::2027-01-01T02:20:03.675443+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T02:20:03.764599+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:20:03.838338+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d06db846.png
[UTC_DATE::2027-01-01T02:20:04.022057+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f9556c85.png
[UTC_DATE::2027-01-01T02:20:04.083544+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T02:20:04.091132+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T02:20:04.192587+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:20:04.281351+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T02:20:04.805531+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/06c4c6fc.png
[UTC_DATE::2027-01-01T02:20:04.823399+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T02:20:04.862062+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7b8ea532.png
[UTC_DATE::2027-01-01T02:20:04.959073+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T02:20:05.034965+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:05.670545+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:20:05.671926+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c4074dc6.png
[UTC_DATE::2027-01-01T02:20:06.132236+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bb4391ec.png
[UTC_DATE::2027-01-01T02:20:06.169870+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T02:20:06.285632+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5eb2d10f.png
[UTC_DATE::2027-01-01T02:20:06.380430+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:06.415559+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/51af2801.png
[UTC_DATE::2027-01-01T02:20:06.433181+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:20:07.190125+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:07.207294+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T02:20:07.229418+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:20:07.504037+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:07.611578+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T02:20:07.860633+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d042e81b.png
[UTC_DATE::2027-01-01T02:20:07.873908+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T02:20:08.010698+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ded6e3a7.png
[UTC_DATE::2027-01-01T02:20:08.015789+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:20:08.305553+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f3189b20.png
[UTC_DATE::2027-01-01T02:20:08.393220+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:20:08.407739+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1b85fa68.png
[UTC_DATE::2027-01-01T02:20:08.506876+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:08.510554+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:08.671844+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:20:08.905583+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:08.935723+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/097db330.png
[UTC_DATE::2027-01-01T02:20:08.938845+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T02:20:08.969543+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:08.998291+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4da5b31e.png
[UTC_DATE::2027-01-01T02:20:09.001793+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:20:09.272524+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/336fb8f8.png
[UTC_DATE::2027-01-01T02:20:09.279389+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:20:09.387649+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/342c84bd.png
[UTC_DATE::2027-01-01T02:20:09.454549+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:09.488199+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:09.503752+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/59cb5ddb.png
[UTC_DATE::2027-01-01T02:20:09.570495+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:09.587050+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ad3f1eef.png
[UTC_DATE::2027-01-01T02:20:09.590826+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:20:09.753982+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e9b60ca7.png
[UTC_DATE::2027-01-01T02:20:09.774647+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:09.839529+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:20:10.003841+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:10.032010+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/111ae056.png
[UTC_DATE::2027-01-01T02:20:10.033604+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:20:10.246751+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3477d254.png
[UTC_DATE::2027-01-01T02:20:10.360105+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:10.485258+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T02:20:10.536572+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:20:10.619692+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:10.929987+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ada9b488.png
[UTC_DATE::2027-01-01T02:20:11.136604+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:11.198782+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d9dfa502.png
[UTC_DATE::2027-01-01T02:20:11.220933+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:11.254522+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:11.350959+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:20:11.395710+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4aca3482.png
[UTC_DATE::2027-01-01T02:20:11.434838+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c457dcee.png
[UTC_DATE::2027-01-01T02:20:11.460021+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:20:11.482955+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:20:11.483590+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:20:11.917909+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:12.019039+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:12.119140+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/00a09fc8.png
[UTC_DATE::2027-01-01T02:20:12.136073+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:12.168697+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/790f257c.png
[UTC_DATE::2027-01-01T02:20:12.232020+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9b60e478.png
[UTC_DATE::2027-01-01T02:20:12.271112+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:12.340547+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:20:12.447979+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:20:12.667345+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:12.714935+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/861587c1.png
[UTC_DATE::2027-01-01T02:20:12.754383+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:12.783826+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:12.835420+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f1cd1afa.png
[UTC_DATE::2027-01-01T02:20:13.118528+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:13.127902+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:20:13.206690+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fd0047ff.png
[UTC_DATE::2027-01-01T02:20:13.248851+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/results/7f2502ee.json
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/runs/20270101T022013Z-8bf33ec0.json
Readers
• Looks, screens and pages
  › Phone 667x375 - maquis
    » PASSED
  › Phone 667x375 - calanque
    » PASSED
  › Phone 320x700 - maquis
    » PASSED
  › Phone 320x700 - calanque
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
  › Any width - archive
    » PASSED
  › Any width - docs interface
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
  › Appearance dialog - scandola with calanque
    » PASSED
  › Appearance dialog - scandola with maquis
    » PASSED
  › Any width - en docs content
    » PASSED
  › Appearance dialog - scandola with scandola
    » PASSED
  › Text twice as large on a phone
    » PASSED
  › Tailwind - maquis
    » PASSED
  › Policy - maquis
    » PASSED
  › Tailwind - calanque
    » PASSED
  › Policy - calanque
    » PASSED
  › Policy - scandola
    » PASSED
  › Tailwind - scandola
    » PASSED

Test results:
33 PASSED

Tests duration: 1 minute and 11 seconds (71.78 seconds)

```

</details>
# Example app: Linux, Cache Components

- results: 3 passed, 1 failed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✖ |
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
| Prerendered HTML | 2333 | 207821.1 KiB | 39700.6 KiB | 37153.2 KiB |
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
| Search | Date and separator wrapping | 1 | Passed |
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
| Home branding in both layouts | scandola: unexpected license section or link destination at 1440 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1280 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 1024 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 390 |
| Home branding in both layouts | scandola: unexpected license section or link destination at 320 |
| The TV clip dies away over the next page | /: the TV clip is cut by a change of page, or outlives it ({"heardUntil":0,"slowest":1,"paused":true,"path":"/docs/installation"}) |
| Mobile scroll after links, history and anchors | WebKit Back after button: expected scrollY 5561 ±2, observed 5573 at http://localhost:3198/ |

## Looks, screens and pages

- 33 criteria, 411 steps executed

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 320x700 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - calanque | 22 | Passed |
| Looks, screens and pages | Any width - home | 10 | Passed |
| Looks, screens and pages | Any width - docs | 10 | Passed |
| Looks, screens and pages | Any width - blog | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis corsicamon | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis vigils tale-of-eternal-loader | 10 | Passed |
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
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

::group::@figatellultimate/themes:build
cache miss, executing c53c0536e5feffe8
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
✔ Build complete in 110ms
::endgroup::
::group::@figatellultimate/toc:build
cache miss, executing 785374af0523c73a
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
✔ Build complete in 366ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 5c66aff43995d0c8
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
✔ Build complete in 389ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 0c3f337d36c5b259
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
✔ Build complete in 371ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 9d75af927a78ec8e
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
✔ Build complete in 628ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing fc067731209f4b29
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
✔ Build complete in 189ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 8fa24bd5f7da3e7f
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
✔ Build complete in 536ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing d42bec9e8aa29cab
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
✔ Build complete in 372ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 4900d7d2f5f8063a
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
✔ Build complete in 457ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing b3315be8c2ee1a72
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
✔ Build complete in 271ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing b89eace2363c3032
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
✔ Build complete in 433ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing a5f44ca0557021eb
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
✔ Build complete in 443ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bf8bd7d94eaba20f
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
✔ Build complete in 253ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 179b3cd0ffd9beff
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
✔ Build complete in 348ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing cd90fd7488b6f247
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
✔ Build complete in 92ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing e65d828e1f38f964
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
✔ Build complete in 169ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing cf9c5b9cae9fb3a3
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
✔ Build complete in 294ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing 88d10c920e209a0a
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
✔ Build complete in 221ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    3.922s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 10663 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 8193 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 19.3s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 17.8s
  Running TypeScript ...
  Finished TypeScript in 8.6s ...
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
│ 34      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Failed' │
│ 35      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 36      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 37      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 38      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 39      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Failed' │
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
│ 82      │ 'Navigation'    │ 'Mobile scroll after links, history and anchors'                     │ 62     │ 'Failed' │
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
✖ 7 problem(s):
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1440
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1280
  - Home branding in both layouts: scandola: unexpected license section or link destination at 1024
  - Home branding in both layouts: scandola: unexpected license section or link destination at 390
  - Home branding in both layouts: scandola: unexpected license section or link destination at 320
  - The TV clip dies away over the next page: /: the TV clip is cut by a change of page, or outlives it ({"heardUntil":0,"slowest":1,"paused":true,"path":"/docs/installation"})
  - Mobile scroll after links, history and anchors: WebKit Back after button: expected scrollY 5561 ±2, observed 5573 at http://localhost:3198/
[ELIFECYCLE] Command failed with exit code 1.
Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL

  × "pnpm recursive run" failed in /__w/figatellultimate/figatellultimate/
  │ examples/next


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
Installed 6 packages in 990ms
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
[UTC_DATE::2027-01-01T02:19:15.429261+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T02:19:15.438307+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T02:19:15.445283+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T02:19:15.720663+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T02:19:15.738906+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T02:19:18.716760+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:18.736867+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:18.737336+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:18.737964+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / opens
[UTC_DATE::2027-01-01T02:19:18.738936+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:18.837515+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e0a8ba3c.png
[UTC_DATE::2027-01-01T02:19:18.842466+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:19.029523+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/41d958cb.png
[UTC_DATE::2027-01-01T02:19:19.060897+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:19.389005+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/23147ebe.png
[UTC_DATE::2027-01-01T02:19:19.412175+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:19:19.664085+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/480c83d7.png
[UTC_DATE::2027-01-01T02:19:19.689206+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:19.870254+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4e6015b8.png
[UTC_DATE::2027-01-01T02:19:19.880565+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:19.930994+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:19.962998+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:19.999188+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:19:20.043990+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6012b129.png
[UTC_DATE::2027-01-01T02:19:20.046679+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:20.115001+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:20.125600+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7f40aac0.png
[UTC_DATE::2027-01-01T02:19:20.134206+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:20.233956+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0a6afb01.png
[UTC_DATE::2027-01-01T02:19:20.239247+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:20.279925+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:20.331788+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/957bde0c.png
[UTC_DATE::2027-01-01T02:19:20.337603+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:20.394028+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c4fa781e.png
[UTC_DATE::2027-01-01T02:19:20.402354+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:20.465494+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:20.664927+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:20.670095+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/88955397.png
[UTC_DATE::2027-01-01T02:19:20.697381+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:20.803872+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/97ee2046.png
[UTC_DATE::2027-01-01T02:19:20.823842+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:20.829376+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:20.879950+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:20.932027+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/45d6f5d9.png
[UTC_DATE::2027-01-01T02:19:20.952318+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:20.964433+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:21.068949+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8c608db0.png
[UTC_DATE::2027-01-01T02:19:21.100969+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:21.250891+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:19:21.260834+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/14cbc018.png
[UTC_DATE::2027-01-01T02:19:21.287558+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:21.392765+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6d6b0ea2.png
[UTC_DATE::2027-01-01T02:19:21.397114+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:21.424776+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:19:21.452762+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:19:21.577151+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8b72d176.png
[UTC_DATE::2027-01-01T02:19:21.587152+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:21.749956+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8ea48427.png
[UTC_DATE::2027-01-01T02:19:21.764624+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:21.830238+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:19:21.908535+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:19:21.917685+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/de3221f5.png
[UTC_DATE::2027-01-01T02:19:21.930647+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:22.004826+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6df8b219.png
[UTC_DATE::2027-01-01T02:19:22.011694+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:22.116407+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:22.278528+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e44b3c24.png
[UTC_DATE::2027-01-01T02:19:22.283137+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:22.299297+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:22.351273+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:22.411032+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cc52d267.png
[UTC_DATE::2027-01-01T02:19:22.425770+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:22.437799+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:22.485281+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:22.609333+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9eabbbd2.png
[UTC_DATE::2027-01-01T02:19:22.623981+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:22.706069+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/313b2b5d.png
[UTC_DATE::2027-01-01T02:19:22.713047+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:22.784734+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1977fec3.png
[UTC_DATE::2027-01-01T02:19:22.787764+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:23.313628+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:23.330148+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:23.443137+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5dc1d5da.png
[UTC_DATE::2027-01-01T02:19:23.449118+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:23.538227+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/15d7ed06.png
[UTC_DATE::2027-01-01T02:19:23.546387+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:23.546928+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:23.561673+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:23.563165+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:23.648563+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ad96423e.png
[UTC_DATE::2027-01-01T02:19:23.656886+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:23.788471+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0a855b0c.png
[UTC_DATE::2027-01-01T02:19:23.804257+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:23.871805+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e5bb1370.png
[UTC_DATE::2027-01-01T02:19:23.875007+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:23.897096+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:23.915244+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:23.956712+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a31dbf6d.png
[UTC_DATE::2027-01-01T02:19:23.969109+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:24.046871+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:24.092543+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/994962ba.png
[UTC_DATE::2027-01-01T02:19:24.118967+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:24.173083+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:24.178200+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3ea5cadc.png
[UTC_DATE::2027-01-01T02:19:24.196057+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:24.247112+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:24.357214+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b8b5c57c.png
[UTC_DATE::2027-01-01T02:19:24.362105+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:24.413874+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b263c107.png
[UTC_DATE::2027-01-01T02:19:24.422767+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:24.883260+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:24.982257+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:25.036576+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ace02123.png
[UTC_DATE::2027-01-01T02:19:25.042697+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.268961+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:25.273391+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b2eabb43.png
[UTC_DATE::2027-01-01T02:19:25.298014+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:25.317964+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.463819+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:25.481008+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1c2a112f.png
[UTC_DATE::2027-01-01T02:19:25.498978+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.554814+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/38a62974.png
[UTC_DATE::2027-01-01T02:19:25.567084+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.698844+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:19:25.788789+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c27af9fa.png
[UTC_DATE::2027-01-01T02:19:25.808203+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:25.851363+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0b729aef.png
[UTC_DATE::2027-01-01T02:19:25.855758+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:25.872183+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:19:25.965842+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:19:26.017670+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ead302bf.png
[UTC_DATE::2027-01-01T02:19:26.028097+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:26.154930+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e026b3a2.png
[UTC_DATE::2027-01-01T02:19:26.157816+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:19:26.172999+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:26.248034+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ae445862.png
[UTC_DATE::2027-01-01T02:19:26.251914+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:26.380945+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:26.532015+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7e3dfa6e.png
[UTC_DATE::2027-01-01T02:19:26.538031+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:26.680011+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:26.695713+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:19:26.732014+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:26.795635+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:26.808170+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dc0c1882.png
[UTC_DATE::2027-01-01T02:19:26.817224+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:26.897291+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f2645e39.png
[UTC_DATE::2027-01-01T02:19:26.906217+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:26.957413+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ed3782c8.png
[UTC_DATE::2027-01-01T02:19:26.961558+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:27.062407+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b8588e36.png
[UTC_DATE::2027-01-01T02:19:27.070147+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:27.231440+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:27.262769+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:27.263734+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c50a70b6.png
[UTC_DATE::2027-01-01T02:19:27.267717+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:27.297201+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:27.336563+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8537e124.png
[UTC_DATE::2027-01-01T02:19:27.338378+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:27.393189+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bfc10f23.png
[UTC_DATE::2027-01-01T02:19:27.395326+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:27.429472+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:27.446378+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:27.466553+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/aec1a1ee.png
[UTC_DATE::2027-01-01T02:19:27.468959+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:27.506956+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fb649498.png
[UTC_DATE::2027-01-01T02:19:27.509601+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:27.764741+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:27.851758+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/62e70fa6.png
[UTC_DATE::2027-01-01T02:19:27.854142+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:28.233465+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T02:19:28.259397+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T02:19:28.463992+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T02:19:28.673942+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T02:19:29.273852+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - home
[UTC_DATE::2027-01-01T02:19:29.789049+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T02:19:30.431234+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:30.497341+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T02:19:30.510310+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:31.019780+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e50066b6.png
[UTC_DATE::2027-01-01T02:19:31.039363+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:19:31.340131+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/17d0cbda.png
[UTC_DATE::2027-01-01T02:19:31.358214+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:31.707768+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:19:31.904946+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/903da64f.png
[UTC_DATE::2027-01-01T02:19:31.920550+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:19:31.966922+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:32.178271+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9a865185.png
[UTC_DATE::2027-01-01T02:19:32.201755+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:32.206953+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T02:19:32.323385+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a74962e6.png
[UTC_DATE::2027-01-01T02:19:32.327941+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:32.366139+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:19:32.393421+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d6caa0fe.png
[UTC_DATE::2027-01-01T02:19:32.402919+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:32.701573+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:32.836297+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e712714b.png
[UTC_DATE::2027-01-01T02:19:32.864608+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:32.932611+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:32.942632+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4a220c9e.png
[UTC_DATE::2027-01-01T02:19:32.947076+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:33.032542+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/85c60e77.png
[UTC_DATE::2027-01-01T02:19:33.038557+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:33.120188+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/025a9f6a.png
[UTC_DATE::2027-01-01T02:19:33.150831+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:33.222421+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/eb2df8c1.png
[UTC_DATE::2027-01-01T02:19:33.250233+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:33.529581+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:33.628745+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:19:33.644050+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0485673b.png
[UTC_DATE::2027-01-01T02:19:33.664598+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:33.715786+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:33.756801+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1cc03691.png
[UTC_DATE::2027-01-01T02:19:33.763468+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:33.815430+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:19:33.849792+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:19:34.032890+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c2fda8f1.png
[UTC_DATE::2027-01-01T02:19:34.112353+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:19:34.197124+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0d8deee2.png
[UTC_DATE::2027-01-01T02:19:34.207594+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:19:34.239941+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5580a651.png
[UTC_DATE::2027-01-01T02:19:34.247832+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:34.263414+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:34.439565+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dbca5f74.png
[UTC_DATE::2027-01-01T02:19:34.445438+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:34.626938+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7a0947c9.png
[UTC_DATE::2027-01-01T02:19:34.632762+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:34.696586+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:34.715555+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:19:34.823053+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4d1b9b55.png
[UTC_DATE::2027-01-01T02:19:34.835027+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:34.923223+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:34.995853+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:35.001050+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4cdf6a63.png
[UTC_DATE::2027-01-01T02:19:35.008962+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:19:35.330837+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:35.379912+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:35.405520+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7d5168f0.png
[UTC_DATE::2027-01-01T02:19:35.502245+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2e868b67.png
[UTC_DATE::2027-01-01T02:19:35.508851+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:35.546332+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:19:35.605684+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/adbdc047.png
[UTC_DATE::2027-01-01T02:19:35.613138+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:35.791589+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5d444ed2.png
[UTC_DATE::2027-01-01T02:19:35.809099+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:36.001376+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:36.038086+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9cc6ffad.png
[UTC_DATE::2027-01-01T02:19:36.043193+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:19:36.092649+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:36.109581+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:36.128032+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f351d8d4.png
[UTC_DATE::2027-01-01T02:19:36.146031+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:36.295651+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:36.304237+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c510a38a.png
[UTC_DATE::2027-01-01T02:19:36.315202+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:36.595041+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:19:36.711986+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:36.762448+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:36.810442+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a9097d84.png
[UTC_DATE::2027-01-01T02:19:36.864023+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5d6ecc7d.png
[UTC_DATE::2027-01-01T02:19:36.870110+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:37.018363+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b1441c6e.png
[UTC_DATE::2027-01-01T02:19:37.021669+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:19:37.178590+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a3a91bb2.png
[UTC_DATE::2027-01-01T02:19:37.193038+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:37.324376+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a607bcae.png
[UTC_DATE::2027-01-01T02:19:37.343567+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:37.445620+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:37.448172+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:19:37.499482+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:37.613246+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9878e895.png
[UTC_DATE::2027-01-01T02:19:37.620421+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:37.812127+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/629c303f.png
[UTC_DATE::2027-01-01T02:19:37.823150+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:19:37.866437+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:19:38.051595+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:38.271991+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:19:38.305214+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b673e654.png
[UTC_DATE::2027-01-01T02:19:38.386427+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3b895080.png
[UTC_DATE::2027-01-01T02:19:38.394359+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:38.434965+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:19:38.475908+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fc13592a.png
[UTC_DATE::2027-01-01T02:19:38.486233+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:38.582771+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4ee68f7c.png
[UTC_DATE::2027-01-01T02:19:38.596984+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:38.798602+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:38.890370+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/196e24b1.png
[UTC_DATE::2027-01-01T02:19:38.903314+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:19:38.971299+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cf03436c.png
[UTC_DATE::2027-01-01T02:19:38.976616+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:39.029326+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:39.083277+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:19:39.116762+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4ac6105c.png
[UTC_DATE::2027-01-01T02:19:39.123184+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:39.183210+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/80f3af5b.png
[UTC_DATE::2027-01-01T02:19:39.197415+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:39.432942+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:39.519091+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/949ca016.png
[UTC_DATE::2027-01-01T02:19:39.529975+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:39.626476+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:39.695564+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:19:39.713256+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:39.719087+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/15b67541.png
[UTC_DATE::2027-01-01T02:19:39.721935+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:39.829030+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8d7efa49.png
[UTC_DATE::2027-01-01T02:19:39.836357+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:19:39.896381+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3b5da631.png
[UTC_DATE::2027-01-01T02:19:39.901812+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:40.313107+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:19:40.313584+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:40.461662+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/40a99932.png
[UTC_DATE::2027-01-01T02:19:40.476756+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:40.591492+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - docs
[UTC_DATE::2027-01-01T02:19:40.709877+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a1900414.png
[UTC_DATE::2027-01-01T02:19:40.715763+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:19:40.914736+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T02:19:41.264138+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:19:41.377130+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b664b5de.png
[UTC_DATE::2027-01-01T02:19:41.389924+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T02:19:41.499939+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/97c6c7b3.png
[UTC_DATE::2027-01-01T02:19:41.507396+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:19:41.576226+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T02:19:41.747132+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f7bb326c.png
[UTC_DATE::2027-01-01T02:19:42.011104+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - blog
[UTC_DATE::2027-01-01T02:19:42.273871+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:42.426597+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2e473c85.png
[UTC_DATE::2027-01-01T02:19:42.533903+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:42.774276+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T02:19:42.825440+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:42.917074+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b959e662.png
[UTC_DATE::2027-01-01T02:19:43.026623+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T02:19:43.030009+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/76c1fc07.png
[UTC_DATE::2027-01-01T02:19:43.099834+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T02:19:43.167445+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6aaeda61.png
[UTC_DATE::2027-01-01T02:19:43.274272+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:43.311170+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/914a46f0.png
[UTC_DATE::2027-01-01T02:19:43.479664+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cf1c2753.png
[UTC_DATE::2027-01-01T02:19:43.779733+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:43.809550+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T02:19:43.827740+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:43.911794+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/64bc517f.png
[UTC_DATE::2027-01-01T02:19:43.993687+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:44.032556+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6494e5cf.png
[UTC_DATE::2027-01-01T02:19:44.047728+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:44.110668+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:44.151266+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ebd4390f.png
[UTC_DATE::2027-01-01T02:19:44.482316+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T02:19:44.485562+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:44.514653+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/be65d790.png
[UTC_DATE::2027-01-01T02:19:44.548832+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6cc07be9.png
[UTC_DATE::2027-01-01T02:19:44.631858+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f8971eb6.png
[UTC_DATE::2027-01-01T02:19:44.841581+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a2dcba8e.png
[UTC_DATE::2027-01-01T02:19:44.855940+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:44.986941+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/136440ab.png
[UTC_DATE::2027-01-01T02:19:45.034164+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:45.136259+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f918d92a.png
[UTC_DATE::2027-01-01T02:19:45.164987+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:45.240876+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9d85146a.png
[UTC_DATE::2027-01-01T02:19:45.254640+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:45.278110+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:45.360315+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:45.365022+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1c1b83d5.png
[UTC_DATE::2027-01-01T02:19:45.521724+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:45.580048+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:45.751569+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b9caaa12.png
[UTC_DATE::2027-01-01T02:19:45.818001+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/14e25cc0.png
[UTC_DATE::2027-01-01T02:19:45.950719+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/7b1bb931.png
[UTC_DATE::2027-01-01T02:19:45.958627+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:46.036858+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5c60c9c1.png
[UTC_DATE::2027-01-01T02:19:46.227921+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/49f45613.png
[UTC_DATE::2027-01-01T02:19:46.502581+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c0e31ec7.png
[UTC_DATE::2027-01-01T02:19:46.516252+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T02:19:46.579625+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:46.698522+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b98897e5.png
[UTC_DATE::2027-01-01T02:19:46.769562+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:46.824949+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/61c96086.png
[UTC_DATE::2027-01-01T02:19:46.827061+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:46.845900+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:46.977558+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a1a99f4b.png
[UTC_DATE::2027-01-01T02:19:47.024179+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:47.148100+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/9db70b21.png
[UTC_DATE::2027-01-01T02:19:47.647896+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T02:19:47.749393+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:47.859402+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e1dada64.png
[UTC_DATE::2027-01-01T02:19:47.947729+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/14a8cac3.png
[UTC_DATE::2027-01-01T02:19:48.128571+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/486081c4.png
[UTC_DATE::2027-01-01T02:19:48.261885+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T02:19:48.288799+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:48.404210+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/902f12a1.png
[UTC_DATE::2027-01-01T02:19:48.449688+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:48.481161+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/07c49d96.png
[UTC_DATE::2027-01-01T02:19:48.639376+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e679b7f4.png
[UTC_DATE::2027-01-01T02:19:48.658024+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T02:19:48.846686+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/142270b2.png
[UTC_DATE::2027-01-01T02:19:49.151870+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:49.276238+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - archive
[UTC_DATE::2027-01-01T02:19:49.495652+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/68ee199c.png
[UTC_DATE::2027-01-01T02:19:49.561074+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:49.612627+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T02:19:49.629344+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/bbb32e9a.png
[UTC_DATE::2027-01-01T02:19:49.745427+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:49.763592+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/579d7bd7.png
[UTC_DATE::2027-01-01T02:19:50.032460+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f7077cce.png
[UTC_DATE::2027-01-01T02:19:50.045701+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:50.075058+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:50.097766+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T02:19:50.427949+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/edd17398.png
[UTC_DATE::2027-01-01T02:19:50.523255+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/379b9888.png
[UTC_DATE::2027-01-01T02:19:50.592571+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:50.614924+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dc04fe65.png
[UTC_DATE::2027-01-01T02:19:50.734628+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:50.867830+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1198d47f.png
[UTC_DATE::2027-01-01T02:19:50.920736+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:50.959164+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ad1eaf50.png
[UTC_DATE::2027-01-01T02:19:51.047219+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/90153f1a.png
[UTC_DATE::2027-01-01T02:19:51.184746+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:51.331758+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:51.382552+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b31a8d07.png
[UTC_DATE::2027-01-01T02:19:51.398108+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T02:19:51.507951+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:51.521442+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/024d0555.png
[UTC_DATE::2027-01-01T02:19:51.615213+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/80d581f3.png
[UTC_DATE::2027-01-01T02:19:51.786350+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:51.819571+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:51.846781+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:51.922641+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/efccd415.png
[UTC_DATE::2027-01-01T02:19:52.317686+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1c1679a1.png
[UTC_DATE::2027-01-01T02:19:52.378059+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T02:19:52.435208+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a3335bb1.png
[UTC_DATE::2027-01-01T02:19:52.445439+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T02:19:52.530885+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8e47b8ac.png
[UTC_DATE::2027-01-01T02:19:52.602564+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:52.652537+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/05a63a45.png
[UTC_DATE::2027-01-01T02:19:52.800658+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ddcee906.png
[UTC_DATE::2027-01-01T02:19:53.033155+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:53.147598+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5963dc62.png
[UTC_DATE::2027-01-01T02:19:53.469939+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:53.541902+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3f9c1773.png
[UTC_DATE::2027-01-01T02:19:53.591211+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T02:19:53.826976+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:53.901044+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:53.915572+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b005bd60.png
[UTC_DATE::2027-01-01T02:19:53.950991+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T02:19:53.985470+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:54.007831+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/41a0ab7f.png
[UTC_DATE::2027-01-01T02:19:54.152834+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c4aec9af.png
[UTC_DATE::2027-01-01T02:19:54.162889+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:54.319845+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T02:19:54.329485+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0d0c53fd.png
[UTC_DATE::2027-01-01T02:19:54.438972+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6245061e.png
[UTC_DATE::2027-01-01T02:19:54.550374+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:54.599850+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e6ef20df.png
[UTC_DATE::2027-01-01T02:19:54.721163+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e4151215.png
[UTC_DATE::2027-01-01T02:19:54.803717+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:54.810356+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:55.028286+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:55.043714+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/998df15b.png
[UTC_DATE::2027-01-01T02:19:55.130302+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5cdcb3f0.png
[UTC_DATE::2027-01-01T02:19:55.284063+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/66a6ad90.png
[UTC_DATE::2027-01-01T02:19:55.553611+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:55.612491+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:55.674212+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/51e528f4.png
[UTC_DATE::2027-01-01T02:19:55.821116+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/28535e81.png
[UTC_DATE::2027-01-01T02:19:56.039266+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T02:19:56.069888+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:56.102570+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:56.174243+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5413c65d.png
[UTC_DATE::2027-01-01T02:19:56.204581+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:56.324947+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2fcc72b3.png
[UTC_DATE::2027-01-01T02:19:56.418299+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/cc01a5e3.png
[UTC_DATE::2027-01-01T02:19:56.581520+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1aed05e1.png
[UTC_DATE::2027-01-01T02:19:56.721562+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:56.866719+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0fcf693a.png
[UTC_DATE::2027-01-01T02:19:57.005800+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:57.012832+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T02:19:57.301646+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:57.330302+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/b99f4ff5.png
[UTC_DATE::2027-01-01T02:19:57.406051+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:57.554593+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2c2ddc9f.png
[UTC_DATE::2027-01-01T02:19:57.685852+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fb935991.png
[UTC_DATE::2027-01-01T02:19:57.697598+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T02:19:57.929298+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0f73f0d1.png
[UTC_DATE::2027-01-01T02:19:57.929902+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T02:19:58.043572+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ab19ab38.png
[UTC_DATE::2027-01-01T02:19:58.229944+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:58.288052+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a670b4d0.png
[UTC_DATE::2027-01-01T02:19:58.377333+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:19:58.411434+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:58.545164+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:58.565537+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T02:19:58.604892+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T02:19:58.624900+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/78ad9cbf.png
[UTC_DATE::2027-01-01T02:19:58.769571+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/69ca5f3c.png
[UTC_DATE::2027-01-01T02:19:58.892290+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/194aef2e.png
[UTC_DATE::2027-01-01T02:19:59.243272+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:19:59.337041+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/16da0a0a.png
[UTC_DATE::2027-01-01T02:19:59.370764+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:19:59.546996+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:19:59.639185+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/55aaf724.png
[UTC_DATE::2027-01-01T02:19:59.646557+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T02:19:59.723137+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8efc52e5.png
[UTC_DATE::2027-01-01T02:19:59.840562+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/01ac3dab.png
[UTC_DATE::2027-01-01T02:20:00.098999+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T02:20:00.200381+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:00.230263+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T02:20:00.275715+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/467902e8.png
[UTC_DATE::2027-01-01T02:20:00.357420+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:00.362214+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:00.378563+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T02:20:00.444725+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/487209d0.png
[UTC_DATE::2027-01-01T02:20:00.480262+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ede547bf.png
[UTC_DATE::2027-01-01T02:20:00.522985+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c4a52b94.png
[UTC_DATE::2027-01-01T02:20:00.635746+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:00.706668+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a20285e7.png
[UTC_DATE::2027-01-01T02:20:00.763895+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:00.809302+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/66293d5e.png
[UTC_DATE::2027-01-01T02:20:00.855611+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e2e876c6.png
[UTC_DATE::2027-01-01T02:20:00.943409+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6e7dd700.png
[UTC_DATE::2027-01-01T02:20:01.145891+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:01.266604+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:01.273769+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:01.279047+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T02:20:01.444662+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fe459f9f.png
[UTC_DATE::2027-01-01T02:20:01.480692+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:01.505186+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/eb77c942.png
[UTC_DATE::2027-01-01T02:20:01.535074+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/faa4fc4c.png
[UTC_DATE::2027-01-01T02:20:01.610895+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ab08ed43.png
[UTC_DATE::2027-01-01T02:20:01.659393+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T02:20:01.720090+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:01.774716+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:01.854449+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/74ce6445.png
[UTC_DATE::2027-01-01T02:20:01.903307+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a2ab9e52.png
[UTC_DATE::2027-01-01T02:20:01.982104+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3245742f.png
[UTC_DATE::2027-01-01T02:20:02.146124+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T02:20:02.221900+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/49110297.png
[UTC_DATE::2027-01-01T02:20:02.784556+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T02:20:02.800263+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T02:20:02.827085+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:03.042895+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6f9b9c27.png
[UTC_DATE::2027-01-01T02:20:03.144101+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3c7303f1.png
[UTC_DATE::2027-01-01T02:20:03.211395+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T02:20:03.221112+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T02:20:03.245791+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:03.321156+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/11c47dfc.png
[UTC_DATE::2027-01-01T02:20:03.376840+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fe637124.png
[UTC_DATE::2027-01-01T02:20:03.611191+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4035cad4.png
[UTC_DATE::2027-01-01T02:20:03.769210+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:03.846081+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T02:20:04.012601+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:04.091576+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:04.153071+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f5260ff8.png
[UTC_DATE::2027-01-01T02:20:04.257415+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T02:20:04.298577+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/28a4d22f.png
[UTC_DATE::2027-01-01T02:20:04.349922+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T02:20:04.413568+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5a5a019a.png
[UTC_DATE::2027-01-01T02:20:04.479216+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:04.492268+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8f23dcc3.png
[UTC_DATE::2027-01-01T02:20:04.828108+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:05.206752+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:05.270426+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8efd80d4.png
[UTC_DATE::2027-01-01T02:20:05.310726+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:05.386751+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0e8db87f.png
[UTC_DATE::2027-01-01T02:20:05.470046+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T02:20:05.508660+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:05.517632+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:05.634671+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dbf20bc8.png
[UTC_DATE::2027-01-01T02:20:05.672385+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2affc2c4.png
[UTC_DATE::2027-01-01T02:20:05.857980+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:05.923550+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/41905100.png
[UTC_DATE::2027-01-01T02:20:05.965434+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:06.020362+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1d48e161.png
[UTC_DATE::2027-01-01T02:20:06.029593+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T02:20:06.117063+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3ee16796.png
[UTC_DATE::2027-01-01T02:20:06.160823+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T02:20:06.212237+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/3b45cb8d.png
[UTC_DATE::2027-01-01T02:20:06.262482+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:06.622611+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T02:20:06.714006+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T02:20:06.837691+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d31f9383.png
[UTC_DATE::2027-01-01T02:20:06.896683+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T02:20:07.032262+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T02:20:07.044902+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/03de98c5.png
[UTC_DATE::2027-01-01T02:20:07.179856+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:07.406728+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:07.695676+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:07.704665+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f51b7441.png
[UTC_DATE::2027-01-01T02:20:07.877144+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/909aec36.png
[UTC_DATE::2027-01-01T02:20:07.901921+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:08.015734+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6c3e4488.png
[UTC_DATE::2027-01-01T02:20:08.090295+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T02:20:08.108674+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:08.165102+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d4c0c974.png
[UTC_DATE::2027-01-01T02:20:08.220311+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:08.497037+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/85b5c77a.png
[UTC_DATE::2027-01-01T02:20:08.549568+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T02:20:08.692202+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/aa79c6b6.png
[UTC_DATE::2027-01-01T02:20:08.793002+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c8ba2845.png
[UTC_DATE::2027-01-01T02:20:08.802601+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:08.855863+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T02:20:08.957016+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/541a6e96.png
[UTC_DATE::2027-01-01T02:20:08.987840+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T02:20:09.241472+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:09.273422+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:09.379649+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T02:20:09.632858+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0f30c292.png
[UTC_DATE::2027-01-01T02:20:09.701189+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4d567758.png
[UTC_DATE::2027-01-01T02:20:09.755590+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T02:20:09.770002+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:09.812129+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4806218e.png
[UTC_DATE::2027-01-01T02:20:10.138961+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/0e8b8872.png
[UTC_DATE::2027-01-01T02:20:10.151108+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:10.200881+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:10.341388+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:10.415254+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T02:20:10.579393+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T02:20:10.662250+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e8153f52.png
[UTC_DATE::2027-01-01T02:20:10.882016+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:10.976154+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a8634de7.png
[UTC_DATE::2027-01-01T02:20:11.063255+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/49cddb44.png
[UTC_DATE::2027-01-01T02:20:11.183454+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T02:20:11.252042+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/2ce2eace.png
[UTC_DATE::2027-01-01T02:20:11.492980+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T02:20:11.512792+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:12.017984+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T02:20:12.591779+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:13.142606+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T02:20:13.340730+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/f5520884.png
[UTC_DATE::2027-01-01T02:20:13.800268+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:13.856582+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T02:20:14.545047+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:20:14.668727+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5710b55c.png
[UTC_DATE::2027-01-01T02:20:14.817538+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d0a64271.png
[UTC_DATE::2027-01-01T02:20:15.013222+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:20:15.515089+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T02:20:15.705255+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T02:20:15.977725+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:16.144261+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T02:20:16.366903+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T02:20:16.532990+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/fe737f66.png
[UTC_DATE::2027-01-01T02:20:16.627910+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:20:16.636010+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a5c85901.png
[UTC_DATE::2027-01-01T02:20:16.747064+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:17.281692+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/71335f1d.png
[UTC_DATE::2027-01-01T02:20:17.316019+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:17.601592+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T02:20:17.943580+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d730933f.png
[UTC_DATE::2027-01-01T02:20:17.950696+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T02:20:18.140997+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T02:20:18.357759+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/be9c2aa6.png
[UTC_DATE::2027-01-01T02:20:18.505957+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a27df061.png
[UTC_DATE::2027-01-01T02:20:18.555059+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:20:18.600489+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:18.647494+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:20:19.178559+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:19.191307+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:19.243799+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/faaf8a17.png
[UTC_DATE::2027-01-01T02:20:19.252567+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T02:20:19.646322+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ab5dcc61.png
[UTC_DATE::2027-01-01T02:20:19.649772+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T02:20:19.678623+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:20:19.701596+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/e94b36ee.png
[UTC_DATE::2027-01-01T02:20:19.704086+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:20:19.821166+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/ac23bc6a.png
[UTC_DATE::2027-01-01T02:20:19.904589+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:19.923778+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/d9f30a9e.png
[UTC_DATE::2027-01-01T02:20:20.010057+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:20.245648+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:20.335662+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/10f6e1a3.png
[UTC_DATE::2027-01-01T02:20:20.341688+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:20:20.465214+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:20.489416+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/82dc000c.png
[UTC_DATE::2027-01-01T02:20:20.527956+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:20:20.693289+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/a0cfb41c.png
[UTC_DATE::2027-01-01T02:20:20.760838+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:20.768943+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/de5d9e11.png
[UTC_DATE::2027-01-01T02:20:20.776669+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:20.819800+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:20:20.967596+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:20:21.005612+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T02:20:21.100349+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/52311c58.png
[UTC_DATE::2027-01-01T02:20:21.256367+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:20:21.286923+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:21.314274+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:21.419417+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8ee43613.png
[UTC_DATE::2027-01-01T02:20:21.558858+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:21.560834+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/c7c578e6.png
[UTC_DATE::2027-01-01T02:20:21.745601+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:21.779901+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:21.784733+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:20:21.922131+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/8ce11b16.png
[UTC_DATE::2027-01-01T02:20:22.010051+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:20:22.098001+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/4be01527.png
[UTC_DATE::2027-01-01T02:20:22.126774+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:22.141264+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/1454a9d5.png
[UTC_DATE::2027-01-01T02:20:22.174707+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/5156802d.png
[UTC_DATE::2027-01-01T02:20:22.187033+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:20:22.204422+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:20:22.281379+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:20:22.480580+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:20:22.628067+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:22.778011+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:22.826763+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:22.837834+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/70b56ff9.png
[UTC_DATE::2027-01-01T02:20:22.877830+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/6da88b3a.png
[UTC_DATE::2027-01-01T02:20:22.929331+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/dafdc3ff.png
[UTC_DATE::2027-01-01T02:20:22.965775+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:20:22.976769+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:20:23.226121+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:20:23.343484+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:23.389599+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/17b5b24a.png
[UTC_DATE::2027-01-01T02:20:23.425895+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:20:23.512249+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:23.556560+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/52a482c0.png
[UTC_DATE::2027-01-01T02:20:23.809799+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:20:23.851427+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:20:23.878829+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/screenshots/491b526f.png
[UTC_DATE::2027-01-01T02:20:23.914401+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/results/820180e3.json
ℹ️  Plugin execution done. Output: /__w/figatellultimate/figatellultimate/.tmp/example-report/ocarina/runs/20270101T022024Z-c7850bb0.json
Readers
• Looks, screens and pages
  › Phone 320x700 - scandola
    » PASSED
  › Phone 320x700 - calanque
    » PASSED
  › Phone 320x700 - maquis
    » PASSED
  › Phone 667x375 - maquis
    » PASSED
  › Phone 667x375 - calanque
    » PASSED
  › Phone 852x393 - maquis
    » PASSED
  › Phone 667x375 - scandola
    » PASSED
  › Phone 852x393 - scandola
    » PASSED
  › Phone 852x393 - calanque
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
  › Any width - archive
    » PASSED
  › Any width - docs interface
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
  › Any width - en docs content
    » PASSED
  › Appearance dialog - scandola with calanque
    » PASSED
  › Appearance dialog - scandola with maquis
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
  › Policy - scandola
    » PASSED
  › Tailwind - scandola
    » PASSED

Test results:
33 PASSED

Tests duration: 1 minute and 9 seconds (69.47 seconds)

```

</details>
# Example app: Windows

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
| Prerendered HTML | 2313 | 202822.4 KiB | 38445.1 KiB | 36598.2 KiB |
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

- 33 criteria, 411 steps executed

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 667x375 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - scandola | 22 | Passed |
| Looks, screens and pages | Any width - docs | 10 | Passed |
| Looks, screens and pages | Any width - home | 10 | Passed |
| Looks, screens and pages | Any width - blog | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis corsicamon | 10 | Passed |
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis vigils tale-of-eternal-loader | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
| Looks, screens and pages | Policy - maquis | 11 | Passed |
| Looks, screens and pages | Policy - calanque | 11 | Passed |
| Looks, screens and pages | Tailwind - maquis | 8 | Passed |
| Looks, screens and pages | Tailwind - calanque | 8 | Passed |
| Looks, screens and pages | Policy - scandola | 11 | Passed |
| Looks, screens and pages | Tailwind - scandola | 8 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing 785374af0523c73a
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
✔ Build complete in 335ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 5c66aff43995d0c8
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
✔ Build complete in 412ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 0c3f337d36c5b259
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
✔ Build complete in 193ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 9d75af927a78ec8e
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
✔ Build complete in 452ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing c53c0536e5feffe8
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
✔ Build complete in 382ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing d42bec9e8aa29cab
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
✔ Build complete in 216ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing fc067731209f4b29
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
✔ Build complete in 247ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 4900d7d2f5f8063a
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
✔ Build complete in 365ms
::endgroup::
::group::@figatellultimate/scaffold:build
cache miss, executing b3315be8c2ee1a72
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
✔ Build complete in 309ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 8fa24bd5f7da3e7f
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
✔ Build complete in 629ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bf8bd7d94eaba20f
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
✔ Build complete in 297ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing a5f44ca0557021eb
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
✔ Build complete in 382ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing cd90fd7488b6f247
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
✔ Build complete in 129ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing b89eace2363c3032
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
✔ Build complete in 240ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 179b3cd0ffd9beff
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
✔ Build complete in 172ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing e65d828e1f38f964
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
✔ Build complete in 167ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing cf9c5b9cae9fb3a3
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
✔ Build complete in 198ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing 88d10c920e209a0a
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
✔ Build complete in 249ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    4.711s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 13557 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 9744 ms
Done
✓ Running next.config.ts took 23.9s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 20.4s
  Running TypeScript ...
  Finished TypeScript in 8.6s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4361) ...
  Generating static pages using 3 workers (1090/4361) 
  Generating static pages using 3 workers (2180/4361) 
  Generating static pages using 3 workers (3270/4361) 
✓ Generating static pages using 3 workers (4361/4361) in 35.9s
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
Downloading playwright (40.7MiB)
Downloading lxml (4.0MiB)
 Downloaded lxml
 Downloaded playwright
warning: Failed to hardlink files; falling back to full copy. This may lead to degraded performance.
         If the cache and target directories are on different filesystems, hardlinking may not be supported.
         If this is intentional, set `export UV_LINK_MODE=copy` or use `--link-mode=copy` to suppress this warning.
Installed 6 packages in 252ms
[UTC_DATE::2027-01-01T02:19:54.313011+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T02:19:54.468504+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T02:19:54.568555+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T02:19:54.591536+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T02:19:55.925466+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T02:19:56.750220+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:56.826698+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / opens
[UTC_DATE::2027-01-01T02:19:56.874397+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:57.175139+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bc705086.png
[UTC_DATE::2027-01-01T02:19:57.193361+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:57.353930+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / opens
[UTC_DATE::2027-01-01T02:19:57.405903+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d004de07.png
[UTC_DATE::2027-01-01T02:19:57.422246+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / opens
[UTC_DATE::2027-01-01T02:19:57.423437+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:19:57.907848+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e15a520d.png
[UTC_DATE::2027-01-01T02:19:57.920355+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:58.299447+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\47942e7b.png
[UTC_DATE::2027-01-01T02:19:58.307366+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:19:58.716705+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\470c94cc.png
[UTC_DATE::2027-01-01T02:19:58.750169+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:19:59.034508+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:59.150502+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1bae032a.png
[UTC_DATE::2027-01-01T02:19:59.153967+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:59.213016+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:59.233020+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:19:59.271388+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c5247664.png
[UTC_DATE::2027-01-01T02:19:59.274833+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:59.292510+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:19:59.299161+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:19:59.362187+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ba4be0ea.png
[UTC_DATE::2027-01-01T02:19:59.365913+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:59.440028+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\03c337ba.png
[UTC_DATE::2027-01-01T02:19:59.443149+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:59.535990+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f527ef20.png
[UTC_DATE::2027-01-01T02:19:59.549063+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:19:59.820320+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:00.094359+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\41bc717e.png
[UTC_DATE::2027-01-01T02:20:00.126533+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:00.322863+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:00.325952+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:00.382890+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\82d6670c.png
[UTC_DATE::2027-01-01T02:20:00.403545+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:00.483846+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:00.502023+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:00.514962+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\919bab71.png
[UTC_DATE::2027-01-01T02:20:00.526024+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:00.588416+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c85b4391.png
[UTC_DATE::2027-01-01T02:20:00.619599+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:00.751388+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ffa6ebb0.png
[UTC_DATE::2027-01-01T02:20:00.772381+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:01.827032+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:20:01.961872+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\00c712a8.png
[UTC_DATE::2027-01-01T02:20:01.965611+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:03.450215+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:20:03.455424+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:20:03.650896+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b291fe02.png
[UTC_DATE::2027-01-01T02:20:03.656646+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:03.749947+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0ac6f03f.png
[UTC_DATE::2027-01-01T02:20:03.771839+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:04.488150+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:20:04.524789+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:20:04.589889+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5723ae51.png
[UTC_DATE::2027-01-01T02:20:04.594323+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:04.663008+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\21845646.png
[UTC_DATE::2027-01-01T02:20:04.666072+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:04.818045+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:04.819776+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:04.819963+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:04.866342+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\855a089d.png
[UTC_DATE::2027-01-01T02:20:04.870177+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:04.936560+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9acdecf6.png
[UTC_DATE::2027-01-01T02:20:04.940557+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:04.986162+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7ad4b435.png
[UTC_DATE::2027-01-01T02:20:04.989600+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:05.352082+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:05.706508+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\71f576df.png
[UTC_DATE::2027-01-01T02:20:05.711324+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:05.795690+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:05.963585+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a0acc4ba.png
[UTC_DATE::2027-01-01T02:20:05.990368+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:06.434612+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:06.578214+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a1c87a0c.png
[UTC_DATE::2027-01-01T02:20:06.580628+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:06.600388+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:06.784183+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0e93bba2.png
[UTC_DATE::2027-01-01T02:20:06.788338+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:07.244651+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:07.266865+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:07.323318+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1ba0059f.png
[UTC_DATE::2027-01-01T02:20:07.329416+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:07.404370+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\79da1f27.png
[UTC_DATE::2027-01-01T02:20:07.407826+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:07.415001+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:07.449151+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\20b4a068.png
[UTC_DATE::2027-01-01T02:20:07.455662+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:07.462093+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:07.547102+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ec5234f2.png
[UTC_DATE::2027-01-01T02:20:07.551137+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:07.655750+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:07.754982+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9594282f.png
[UTC_DATE::2027-01-01T02:20:07.773947+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:08.332644+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:08.333314+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:08.333473+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:08.381298+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\278503b5.png
[UTC_DATE::2027-01-01T02:20:08.394075+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:08.432001+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6532890c.png
[UTC_DATE::2027-01-01T02:20:08.440895+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:08.528901+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0d0d55b6.png
[UTC_DATE::2027-01-01T02:20:08.534969+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:08.563927+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:08.701713+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:08.715432+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1e05dc4f.png
[UTC_DATE::2027-01-01T02:20:08.725081+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:08.781638+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f5161150.png
[UTC_DATE::2027-01-01T02:20:08.786692+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:09.808991+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:20:09.957975+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:09.969801+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:10.039810+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a0b4bae3.png
[UTC_DATE::2027-01-01T02:20:10.048142+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:10.132336+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\59a353a5.png
[UTC_DATE::2027-01-01T02:20:10.166794+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:10.265429+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ff3a36bb.png
[UTC_DATE::2027-01-01T02:20:10.270012+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:10.602924+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:10.811839+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6edca67b.png
[UTC_DATE::2027-01-01T02:20:10.841549+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:10.970475+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:20:11.122245+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\74f4aba1.png
[UTC_DATE::2027-01-01T02:20:11.129515+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:11.530283+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:20:11.574706+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92b2eca5.png
[UTC_DATE::2027-01-01T02:20:11.581745+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:11.655349+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:11.699834+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\85b3e3b5.png
[UTC_DATE::2027-01-01T02:20:11.703280+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:11.745730+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:20:11.782163+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b0a4bfa3.png
[UTC_DATE::2027-01-01T02:20:11.785862+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:11.814420+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:11.831701+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:20:11.928659+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\31474085.png
[UTC_DATE::2027-01-01T02:20:11.957286+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:12.062711+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fe62b86a.png
[UTC_DATE::2027-01-01T02:20:12.063796+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:12.068319+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:12.105804+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\971755cb.png
[UTC_DATE::2027-01-01T02:20:12.109386+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:12.530060+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:12.579927+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d731d94b.png
[UTC_DATE::2027-01-01T02:20:12.583837+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:12.645637+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:12.681013+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2a51ca8b.png
[UTC_DATE::2027-01-01T02:20:12.684482+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:12.704462+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:12.727852+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:12.782082+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\02f6296b.png
[UTC_DATE::2027-01-01T02:20:12.785600+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:12.813827+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:12.869333+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4b549538.png
[UTC_DATE::2027-01-01T02:20:12.873732+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:12.916510+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b48922c3.png
[UTC_DATE::2027-01-01T02:20:12.920283+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:13.130549+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:13.172718+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0b5ef297.png
[UTC_DATE::2027-01-01T02:20:13.177243+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:13.212618+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:13.279393+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c604387e.png
[UTC_DATE::2027-01-01T02:20:13.282563+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:13.931064+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T02:20:13.936122+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T02:20:13.940567+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T02:20:14.831199+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T02:20:15.045595+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2db32229.png
[UTC_DATE::2027-01-01T02:20:15.047719+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T02:20:15.053144+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:20:15.290346+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a853f8ea.png
[UTC_DATE::2027-01-01T02:20:15.300690+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:20:15.444948+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:20:15.648511+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T02:20:15.670670+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\acfe5e54.png
[UTC_DATE::2027-01-01T02:20:15.675583+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:15.819409+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0d65cfbb.png
[UTC_DATE::2027-01-01T02:20:15.828872+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:20:15.866777+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:20:16.044658+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cf286a11.png
[UTC_DATE::2027-01-01T02:20:16.048540+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:16.193364+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:16.327431+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3a5b47b6.png
[UTC_DATE::2027-01-01T02:20:16.337821+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:16.345392+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:20:16.474315+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\19da8068.png
[UTC_DATE::2027-01-01T02:20:16.478453+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:16.568557+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:16.643328+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b268b0e8.png
[UTC_DATE::2027-01-01T02:20:16.653429+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:16.699134+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:20:16.870872+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8ef3bd85.png
[UTC_DATE::2027-01-01T02:20:16.883118+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:17.091303+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:17.227947+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T02:20:17.246483+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ea621923.png
[UTC_DATE::2027-01-01T02:20:17.283463+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:17.285112+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:17.369396+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:20:17.428207+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e985ba7f.png
[UTC_DATE::2027-01-01T02:20:17.440867+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:17.585161+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\452415d5.png
[UTC_DATE::2027-01-01T02:20:17.600769+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:17.880878+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - home
[UTC_DATE::2027-01-01T02:20:17.985568+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:20:18.079802+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\691a8213.png
[UTC_DATE::2027-01-01T02:20:18.085620+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:18.113272+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:18.190906+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1179dd44.png
[UTC_DATE::2027-01-01T02:20:18.206179+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:18.359420+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T02:20:18.637404+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e7920496.png
[UTC_DATE::2027-01-01T02:20:18.651487+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:20:18.690419+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:18.751552+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:18.877827+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cbb8048b.png
[UTC_DATE::2027-01-01T02:20:18.882235+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:18.992983+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ccce9a17.png
[UTC_DATE::2027-01-01T02:20:19.005243+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:19.022069+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:19.305413+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d8e1772f.png
[UTC_DATE::2027-01-01T02:20:19.320518+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:19.398453+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:19.433555+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:20:19.481952+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:19.615137+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8b6bf858.png
[UTC_DATE::2027-01-01T02:20:19.621201+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:19.809109+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:19.937724+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\51127c41.png
[UTC_DATE::2027-01-01T02:20:19.952468+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:20.228722+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:20.248974+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b4d349f2.png
[UTC_DATE::2027-01-01T02:20:20.263550+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:20.515784+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c3a038b6.png
[UTC_DATE::2027-01-01T02:20:20.572643+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:20.739872+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:20.757261+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8b0d0f4e.png
[UTC_DATE::2027-01-01T02:20:20.762921+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:20.923804+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\85a1d149.png
[UTC_DATE::2027-01-01T02:20:20.945157+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:20.956566+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:21.220531+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a80dd9a4.png
[UTC_DATE::2027-01-01T02:20:21.240613+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:21.346496+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:20:21.384373+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:21.482949+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f0c87294.png
[UTC_DATE::2027-01-01T02:20:21.494396+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:21.561660+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:21.578285+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\35a9a3a4.png
[UTC_DATE::2027-01-01T02:20:21.593838+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:21.676861+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2d65adfc.png
[UTC_DATE::2027-01-01T02:20:21.684952+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:21.736416+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:20:21.742964+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T02:20:21.862211+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:21.879755+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\45761b37.png
[UTC_DATE::2027-01-01T02:20:21.883748+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:22.301688+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:20:22.353803+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c49d80de.png
[UTC_DATE::2027-01-01T02:20:22.489823+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2ecd94d9.png
[UTC_DATE::2027-01-01T02:20:22.501192+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:22.514839+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:22.603102+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2559f15b.png
[UTC_DATE::2027-01-01T02:20:22.608209+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:22.953359+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6ba0d21b.png
[UTC_DATE::2027-01-01T02:20:22.962029+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:23.066826+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:23.122732+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:20:23.168943+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2f00959c.png
[UTC_DATE::2027-01-01T02:20:23.173703+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:23.253820+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\33718154.png
[UTC_DATE::2027-01-01T02:20:23.291073+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:23.336032+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:23.512204+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a23532b1.png
[UTC_DATE::2027-01-01T02:20:23.522065+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:23.638182+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:23.737040+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:23.755058+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:23.812184+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\04703a9f.png
[UTC_DATE::2027-01-01T02:20:23.894380+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cbc5705a.png
[UTC_DATE::2027-01-01T02:20:23.912746+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:23.932093+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:24.002344+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f8db5a9f.png
[UTC_DATE::2027-01-01T02:20:24.013787+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:24.226724+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4f0428ec.png
[UTC_DATE::2027-01-01T02:20:24.252591+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:24.455052+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:24.464480+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:24.534374+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:24.666277+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4c0bdae8.png
[UTC_DATE::2027-01-01T02:20:24.786912+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cc0e6f76.png
[UTC_DATE::2027-01-01T02:20:24.797121+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:25.185731+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\388b6171.png
[UTC_DATE::2027-01-01T02:20:25.191845+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:25.293161+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:25.412813+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:25.640336+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5b159a97.png
[UTC_DATE::2027-01-01T02:20:25.766962+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bca0ac7c.png
[UTC_DATE::2027-01-01T02:20:25.777241+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:25.789339+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - docs
[UTC_DATE::2027-01-01T02:20:26.587957+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:20:26.621260+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:26.636461+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\334560b3.png
[UTC_DATE::2027-01-01T02:20:26.652155+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:26.868090+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T02:20:27.068870+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:27.106066+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4b237b81.png
[UTC_DATE::2027-01-01T02:20:27.150624+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T02:20:27.371603+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6f0566ac.png
[UTC_DATE::2027-01-01T02:20:27.558137+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6b0d5426.png
[UTC_DATE::2027-01-01T02:20:27.593220+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:28.067751+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:28.100341+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T02:20:28.175549+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d2d0ef9d.png
[UTC_DATE::2027-01-01T02:20:28.186380+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:28.257527+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:28.261390+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\38f61e1a.png
[UTC_DATE::2027-01-01T02:20:28.343704+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e595b608.png
[UTC_DATE::2027-01-01T02:20:28.502702+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:28.572211+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T02:20:28.594068+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\28e958a2.png
[UTC_DATE::2027-01-01T02:20:28.675726+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:28.831060+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:28.871591+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ff7428db.png
[UTC_DATE::2027-01-01T02:20:28.962948+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0dd91f20.png
[UTC_DATE::2027-01-01T02:20:29.038952+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2fd62847.png
[UTC_DATE::2027-01-01T02:20:29.053440+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:29.163363+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d8ca1949.png
[UTC_DATE::2027-01-01T02:20:29.435733+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:29.542308+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\736db1b7.png
[UTC_DATE::2027-01-01T02:20:29.562455+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T02:20:29.622897+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c9fc9add.png
[UTC_DATE::2027-01-01T02:20:29.822959+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:29.876869+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:29.940521+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6cac5ebf.png
[UTC_DATE::2027-01-01T02:20:29.960350+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:30.036286+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e377ef2c.png
[UTC_DATE::2027-01-01T02:20:30.237341+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5e11375a.png
[UTC_DATE::2027-01-01T02:20:30.306719+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:30.321737+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:30.387424+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4853e98b.png
[UTC_DATE::2027-01-01T02:20:30.533375+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f83dc524.png
[UTC_DATE::2027-01-01T02:20:31.020368+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:31.045385+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:31.265509+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\013db155.png
[UTC_DATE::2027-01-01T02:20:31.471239+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8944b681.png
[UTC_DATE::2027-01-01T02:20:31.771039+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T02:20:31.781235+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - blog
[UTC_DATE::2027-01-01T02:20:31.927632+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\32eb5009.png
[UTC_DATE::2027-01-01T02:20:32.440373+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:32.541438+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:32.773314+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\15612116.png
[UTC_DATE::2027-01-01T02:20:32.792280+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:33.158880+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\45852a84.png
[UTC_DATE::2027-01-01T02:20:33.184388+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T02:20:33.235748+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\db080e13.png
[UTC_DATE::2027-01-01T02:20:33.466367+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T02:20:33.491547+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7b46b831.png
[UTC_DATE::2027-01-01T02:20:33.671707+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:33.757751+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ed1f76f9.png
[UTC_DATE::2027-01-01T02:20:34.754785+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:34.763373+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T02:20:34.949487+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7001214b.png
[UTC_DATE::2027-01-01T02:20:34.971575+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:35.255570+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:35.276443+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:35.361392+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d0f8558b.png
[UTC_DATE::2027-01-01T02:20:35.843357+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:35.870846+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0da730d8.png
[UTC_DATE::2027-01-01T02:20:35.964380+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d0103c5e.png
[UTC_DATE::2027-01-01T02:20:36.043806+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c8761d2f.png
[UTC_DATE::2027-01-01T02:20:36.122773+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:36.147128+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\22abe873.png
[UTC_DATE::2027-01-01T02:20:36.246655+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\00907e3e.png
[UTC_DATE::2027-01-01T02:20:36.337826+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:36.449615+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\47d0e45d.png
[UTC_DATE::2027-01-01T02:20:36.621530+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:36.633445+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T02:20:36.722977+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8d8a9e66.png
[UTC_DATE::2027-01-01T02:20:36.885772+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\68e6a293.png
[UTC_DATE::2027-01-01T02:20:36.990523+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:37.124076+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a14ff26b.png
[UTC_DATE::2027-01-01T02:20:37.224861+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:37.378673+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0e9f49d3.png
[UTC_DATE::2027-01-01T02:20:37.761455+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T02:20:37.825148+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\763a0ed4.png
[UTC_DATE::2027-01-01T02:20:37.850988+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:37.942622+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\10c77bb0.png
[UTC_DATE::2027-01-01T02:20:38.020791+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:38.111536+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3451216f.png
[UTC_DATE::2027-01-01T02:20:38.150221+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:38.285329+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:38.287815+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\552543d6.png
[UTC_DATE::2027-01-01T02:20:38.488883+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\49d7a755.png
[UTC_DATE::2027-01-01T02:20:38.630897+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - archive
[UTC_DATE::2027-01-01T02:20:38.900981+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:39.116362+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f7db7384.png
[UTC_DATE::2027-01-01T02:20:39.196477+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:39.418208+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T02:20:39.470566+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b6e9819f.png
[UTC_DATE::2027-01-01T02:20:39.798032+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T02:20:40.038980+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8ffd2221.png
[UTC_DATE::2027-01-01T02:20:40.219633+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:40.265782+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T02:20:40.339488+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:40.415793+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5e5200f5.png
[UTC_DATE::2027-01-01T02:20:40.459903+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\830e3484.png
[UTC_DATE::2027-01-01T02:20:40.563806+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3cbcbf3b.png
[UTC_DATE::2027-01-01T02:20:40.600948+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:40.669276+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e2ecbae5.png
[UTC_DATE::2027-01-01T02:20:40.852725+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:40.919427+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\beff59f7.png
[UTC_DATE::2027-01-01T02:20:40.962276+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:41.044422+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f32e6be7.png
[UTC_DATE::2027-01-01T02:20:41.120080+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:41.160825+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:41.192322+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:41.251168+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:41.355450+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1e1fe899.png
[UTC_DATE::2027-01-01T02:20:41.412100+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e5a32c00.png
[UTC_DATE::2027-01-01T02:20:41.470366+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\94a854a9.png
[UTC_DATE::2027-01-01T02:20:41.541276+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:41.564246+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9a4d8f20.png
[UTC_DATE::2027-01-01T02:20:41.673910+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\22ad7196.png
[UTC_DATE::2027-01-01T02:20:41.817684+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:41.935441+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5315f72e.png
[UTC_DATE::2027-01-01T02:20:42.053411+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T02:20:42.119916+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\aa651572.png
[UTC_DATE::2027-01-01T02:20:42.431442+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:42.435904+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T02:20:42.450442+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T02:20:42.505603+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5c9eb95d.png
[UTC_DATE::2027-01-01T02:20:42.663493+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\48865fd4.png
[UTC_DATE::2027-01-01T02:20:42.986113+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:43.019459+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:43.073902+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1a5d2b94.png
[UTC_DATE::2027-01-01T02:20:43.117292+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T02:20:43.124430+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\11194c65.png
[UTC_DATE::2027-01-01T02:20:43.210481+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\26216d92.png
[UTC_DATE::2027-01-01T02:20:43.708682+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:43.804573+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:43.809577+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9fb7fac1.png
[UTC_DATE::2027-01-01T02:20:43.873793+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e2340ca1.png
[UTC_DATE::2027-01-01T02:20:43.927559+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:44.047569+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2cf48648.png
[UTC_DATE::2027-01-01T02:20:44.111218+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T02:20:44.201053+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:44.281549+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\18f15501.png
[UTC_DATE::2027-01-01T02:20:44.551206+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:44.562861+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:44.647592+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:44.662228+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\78de1a24.png
[UTC_DATE::2027-01-01T02:20:44.757521+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9422045e.png
[UTC_DATE::2027-01-01T02:20:44.788302+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:44.862570+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bd7e3d61.png
[UTC_DATE::2027-01-01T02:20:44.877838+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T02:20:44.939517+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cb4b3565.png
[UTC_DATE::2027-01-01T02:20:45.024379+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6ad9b9d3.png
[UTC_DATE::2027-01-01T02:20:45.630335+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:45.642908+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:45.683769+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T02:20:45.710732+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f053db24.png
[UTC_DATE::2027-01-01T02:20:45.796612+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a63b8382.png
[UTC_DATE::2027-01-01T02:20:45.860920+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\95bfb606.png
[UTC_DATE::2027-01-01T02:20:45.890122+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:45.968930+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\25bf462b.png
[UTC_DATE::2027-01-01T02:20:46.038485+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:46.134406+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\650010fe.png
[UTC_DATE::2027-01-01T02:20:46.216887+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:46.268748+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:46.327540+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a06bb9fc.png
[UTC_DATE::2027-01-01T02:20:46.424449+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\161ed492.png
[UTC_DATE::2027-01-01T02:20:46.695145+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T02:20:46.830771+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\19b14db5.png
[UTC_DATE::2027-01-01T02:20:46.989996+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:47.105335+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\42bf0ba1.png
[UTC_DATE::2027-01-01T02:20:47.113116+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:47.145927+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T02:20:47.311772+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c3144b8a.png
[UTC_DATE::2027-01-01T02:20:47.583362+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:47.695265+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T02:20:47.701399+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T02:20:47.761045+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7f8355d5.png
[UTC_DATE::2027-01-01T02:20:48.105192+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5c6b1d9d.png
[UTC_DATE::2027-01-01T02:20:48.238244+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:48.324880+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:48.346071+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:48.361977+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T02:20:48.401179+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\89744367.png
[UTC_DATE::2027-01-01T02:20:48.424739+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\71ad4651.png
[UTC_DATE::2027-01-01T02:20:48.595901+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:48.611577+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\85dfa1bf.png
[UTC_DATE::2027-01-01T02:20:48.673102+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bd14a563.png
[UTC_DATE::2027-01-01T02:20:48.768099+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\65af9556.png
[UTC_DATE::2027-01-01T02:20:48.840441+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:49.065253+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:49.138545+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:49.172209+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\69c27fa0.png
[UTC_DATE::2027-01-01T02:20:49.227921+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c66ac507.png
[UTC_DATE::2027-01-01T02:20:49.272058+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\629d12f7.png
[UTC_DATE::2027-01-01T02:20:49.377748+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:49.459713+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f2e5add3.png
[UTC_DATE::2027-01-01T02:20:49.496475+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:49.586228+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8047f4a8.png
[UTC_DATE::2027-01-01T02:20:49.716083+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:49.783341+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:49.799847+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T02:20:49.970852+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T02:20:50.028204+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c333087a.png
[UTC_DATE::2027-01-01T02:20:50.122538+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0cd203aa.png
[UTC_DATE::2027-01-01T02:20:50.183803+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ce405f87.png
[UTC_DATE::2027-01-01T02:20:50.387191+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:50.393107+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:50.427907+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4e538118.png
[UTC_DATE::2027-01-01T02:20:50.509962+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2e87a9c8.png
[UTC_DATE::2027-01-01T02:20:50.734673+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:50.779990+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T02:20:50.782771+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\701c4384.png
[UTC_DATE::2027-01-01T02:20:50.937934+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6773536b.png
[UTC_DATE::2027-01-01T02:20:50.975814+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:51.051248+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\603559aa.png
[UTC_DATE::2027-01-01T02:20:51.117581+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T02:20:51.241997+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ea5436d0.png
[UTC_DATE::2027-01-01T02:20:51.303567+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:51.362533+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T02:20:51.417105+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1dc4cb37.png
[UTC_DATE::2027-01-01T02:20:51.492847+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bf41be49.png
[UTC_DATE::2027-01-01T02:20:51.613408+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T02:20:51.659408+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T02:20:51.713114+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1819eaee.png
[UTC_DATE::2027-01-01T02:20:51.773000+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T02:20:51.827753+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\85a3afe3.png
[UTC_DATE::2027-01-01T02:20:52.036233+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:52.133458+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\09d57248.png
[UTC_DATE::2027-01-01T02:20:52.344204+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:52.393920+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T02:20:52.497488+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8272c4e3.png
[UTC_DATE::2027-01-01T02:20:52.612899+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3384a3fb.png
[UTC_DATE::2027-01-01T02:20:52.744182+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:52.745176+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T02:20:52.824994+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4fcac742.png
[UTC_DATE::2027-01-01T02:20:53.003198+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:53.087078+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\986782f2.png
[UTC_DATE::2027-01-01T02:20:53.235704+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T02:20:53.329959+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\872dcffb.png
[UTC_DATE::2027-01-01T02:20:53.347709+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T02:20:53.388083+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5d126282.png
[UTC_DATE::2027-01-01T02:20:53.721449+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:53.788035+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:54.139604+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2ad46aae.png
[UTC_DATE::2027-01-01T02:20:54.291686+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:54.300619+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\37574a6e.png
[UTC_DATE::2027-01-01T02:20:54.311329+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T02:20:54.345902+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T02:20:54.359883+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:54.386955+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f6bd6f68.png
[UTC_DATE::2027-01-01T02:20:54.452090+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5620db4a.png
[UTC_DATE::2027-01-01T02:20:54.744210+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T02:20:54.795620+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3022e6ca.png
[UTC_DATE::2027-01-01T02:20:54.885187+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T02:20:54.948948+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\527338a5.png
[UTC_DATE::2027-01-01T02:20:55.114239+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:55.278470+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T02:20:55.280717+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ca76dbd1.png
[UTC_DATE::2027-01-01T02:20:55.321566+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8a8171b4.png
[UTC_DATE::2027-01-01T02:20:55.357836+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T02:20:55.397386+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\10d3e8ef.png
[UTC_DATE::2027-01-01T02:20:55.543910+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:55.862946+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:55.910536+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7f5f8f15.png
[UTC_DATE::2027-01-01T02:20:55.990290+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T02:20:56.030624+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:56.038032+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\81e1ead7.png
[UTC_DATE::2027-01-01T02:20:56.167666+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\08b72cd5.png
[UTC_DATE::2027-01-01T02:20:56.180472+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:56.362622+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T02:20:56.417280+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\27ced67e.png
[UTC_DATE::2027-01-01T02:20:56.510870+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T02:20:56.558278+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:56.593020+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7a7d9c59.png
[UTC_DATE::2027-01-01T02:20:56.631820+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T02:20:56.678738+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dc1022d4.png
[UTC_DATE::2027-01-01T02:20:56.911262+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T02:20:56.948797+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\af7ab361.png
[UTC_DATE::2027-01-01T02:20:56.961098+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T02:20:57.002596+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\208a7b83.png
[UTC_DATE::2027-01-01T02:20:57.073919+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:57.210980+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3d1c1179.png
[UTC_DATE::2027-01-01T02:20:57.434346+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T02:20:57.449488+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:57.512113+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c415ee2d.png
[UTC_DATE::2027-01-01T02:20:57.653709+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T02:20:57.793927+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T02:20:57.797943+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e6c35487.png
[UTC_DATE::2027-01-01T02:20:58.117469+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:20:58.360824+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5ad17e89.png
[UTC_DATE::2027-01-01T02:20:58.523438+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:20:58.555395+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:58.643387+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T02:20:58.763222+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\170d493c.png
[UTC_DATE::2027-01-01T02:20:59.022028+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:59.229039+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:20:59.446966+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c44ef957.png
[UTC_DATE::2027-01-01T02:20:59.662282+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T02:20:59.701432+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:20:59.845031+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:00.418927+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3ce4bf3d.png
[UTC_DATE::2027-01-01T02:21:00.600651+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark[UTC_DATE::2027-01-01T02:21:00.607429+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:00.740507+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light

[UTC_DATE::2027-01-01T02:21:00.922257+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e2b3c26e.png
[UTC_DATE::2027-01-01T02:21:01.108923+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\827ef55b.png
[UTC_DATE::2027-01-01T02:21:01.153344+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:21:01.251706+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:01.730030+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T02:21:01.824901+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:02.128520+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\13dc66dd.png
[UTC_DATE::2027-01-01T02:21:02.318389+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:02.440488+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T02:21:03.166753+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T02:21:03.517209+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\832d737c.png
[UTC_DATE::2027-01-01T02:21:03.888246+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T02:21:04.474894+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bb726114.png
[UTC_DATE::2027-01-01T02:21:04.920823+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T02:21:05.252528+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\00544150.png
[UTC_DATE::2027-01-01T02:21:05.256410+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T02:21:05.726308+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:21:05.747644+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T02:21:05.783594+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c3de0892.png
[UTC_DATE::2027-01-01T02:21:06.049370+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4162ce4c.png
[UTC_DATE::2027-01-01T02:21:06.053343+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T02:21:06.158518+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:21:06.577794+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:21:06.643628+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:21:06.770483+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\64f11bbe.png
[UTC_DATE::2027-01-01T02:21:06.872466+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T02:21:06.893149+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\30b9a190.png
[UTC_DATE::2027-01-01T02:21:06.919771+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:21:07.089060+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:21:07.527083+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:21:07.587797+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e8332f15.png
[UTC_DATE::2027-01-01T02:21:07.619282+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:21:07.724185+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T02:21:07.931805+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\15996d4e.png
[UTC_DATE::2027-01-01T02:21:08.033980+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:21:08.237110+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:21:08.517618+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:21:08.626836+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:21:08.636814+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4a3cc872.png
[UTC_DATE::2027-01-01T02:21:08.720238+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\271375a3.png
[UTC_DATE::2027-01-01T02:21:08.755011+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:21:08.772758+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T02:21:08.781178+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:21:08.985687+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:21:09.107298+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\053171ef.png
[UTC_DATE::2027-01-01T02:21:09.249493+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:09.333786+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0cfae17a.png
[UTC_DATE::2027-01-01T02:21:09.337044+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:21:09.536308+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\70de1565.png
[UTC_DATE::2027-01-01T02:21:09.643807+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:09.803022+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:21:10.059802+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a90b6c5b.png
[UTC_DATE::2027-01-01T02:21:10.153737+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:21:10.167506+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:10.244238+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\350c8528.png
[UTC_DATE::2027-01-01T02:21:10.298832+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:10.560998+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T02:21:10.814976+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:10.827289+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e722f3e1.png
[UTC_DATE::2027-01-01T02:21:10.831495+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T02:21:10.909769+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\aba177cd.png
[UTC_DATE::2027-01-01T02:21:10.979342+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:11.309305+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:21:11.385560+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c8afff54.png
[UTC_DATE::2027-01-01T02:21:11.512900+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T02:21:11.691244+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:21:12.080124+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:21:12.231004+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:21:12.289711+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\109d5e7e.png
[UTC_DATE::2027-01-01T02:21:12.345511+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:21:12.498570+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c9b6a268.png
[UTC_DATE::2027-01-01T02:21:12.538521+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T02:21:12.655506+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:21:12.827327+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:12.907654+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bef5e7ce.png
[UTC_DATE::2027-01-01T02:21:12.983389+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:13.152899+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:21:13.278437+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\80fe9216.png
[UTC_DATE::2027-01-01T02:21:13.377016+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:21:13.409856+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:13.428279+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6ad416c7.png
[UTC_DATE::2027-01-01T02:21:13.483141+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:21:13.610611+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2c611e0a.png
[UTC_DATE::2027-01-01T02:21:13.632228+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:21:13.679670+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:14.160411+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:14.235173+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\647bc991.png
[UTC_DATE::2027-01-01T02:21:14.260605+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:21:14.278504+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:14.332534+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:14.350188+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c68ccb6c.png
[UTC_DATE::2027-01-01T02:21:14.417612+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2488bc97.png
[UTC_DATE::2027-01-01T02:21:14.457064+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:14.588998+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:21:14.709778+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:14.757191+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9f4b5d2b.png
[UTC_DATE::2027-01-01T02:21:14.796346+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:15.159931+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:15.239919+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\72d3d1ba.png
[UTC_DATE::2027-01-01T02:21:15.278099+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\results\5b98abe8.json
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\runs\20270101T022115Z-f305160e.json
Readers
• Looks, screens and pages
  › Phone 667x375 - maquis
    » PASSED
  › Phone 667x375 - calanque
    » PASSED
  › Phone 320x700 - maquis
    » PASSED
  › Phone 320x700 - calanque
    » PASSED
  › Phone 320x700 - scandola
    » PASSED
  › Phone 852x393 - calanque
    » PASSED
  › Phone 852x393 - maquis
    » PASSED
  › Phone 852x393 - scandola
    » PASSED
  › Phone 667x375 - scandola
    » PASSED
  › Any width - docs
    » PASSED
  › Any width - home
    » PASSED
  › Any width - blog
    » PASSED
  › Any width - blog maquis corsicamon
    » PASSED
  › Any width - archive
    » PASSED
  › Any width - docs interface
    » PASSED
  › Any width - blog maquis vigils tale-of-eternal-loader
    » PASSED
  › Any width - series vigil-tales
    » PASSED
  › Any width - authors igor
    » PASSED
  › Any width - lp launch-v1
    » PASSED
  › Appearance dialog - maquis with maquis
    » PASSED
  › Any width - en docs content
    » PASSED
  › Appearance dialog - maquis with calanque
    » PASSED
  › Text twice as large on a phone
    » PASSED
  › Appearance dialog - maquis with scandola
    » PASSED
  › Appearance dialog - scandola with maquis
    » PASSED
  › Appearance dialog - scandola with calanque
    » PASSED
  › Appearance dialog - scandola with scandola
    » PASSED
  › Policy - maquis
    » PASSED
  › Policy - calanque
    » PASSED
  › Tailwind - maquis
    » PASSED
  › Tailwind - calanque
    » PASSED
  › Policy - scandola
    » PASSED
  › Tailwind - scandola
    » PASSED

Test results:
33 PASSED

Tests duration: 1 minute and 22 seconds (82.05 seconds)

```

</details>
# Example app: Windows, Cache Components

- results: 3 passed, 1 failed
- Node.js: v26.15.1

| Step | Command | Result |
| --- | --- | --- |
| Build the app | `pnpm example:build` | ✓ |
| Verify the generated site | `pnpm example:verify` | ✓ |
| Run the browser acceptance suite | `pnpm example:browse` | ✖ |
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
| Prerendered HTML | 2333 | 207827.8 KiB | 39728.4 KiB | 37195.8 KiB |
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
| Search | Date and separator wrapping | 1 | Passed |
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

## Looks, screens and pages

- 33 criteria, 411 steps executed

| Area | Criterion | Steps | Result |
| --- | --- | ---: | --- |
| Looks, screens and pages | Phone 667x375 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 320x700 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - calanque | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - maquis | 22 | Passed |
| Looks, screens and pages | Phone 667x375 - scandola | 22 | Passed |
| Looks, screens and pages | Phone 852x393 - scandola | 22 | Passed |
| Looks, screens and pages | Any width - docs | 10 | Passed |
| Looks, screens and pages | Any width - blog | 10 | Passed |
| Looks, screens and pages | Any width - home | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis corsicamon | 10 | Passed |
| Looks, screens and pages | Any width - docs interface | 10 | Passed |
| Looks, screens and pages | Any width - blog maquis vigils tale-of-eternal-loader | 10 | Passed |
| Looks, screens and pages | Any width - archive | 10 | Passed |
| Looks, screens and pages | Any width - authors igor | 10 | Passed |
| Looks, screens and pages | Any width - lp launch-v1 | 10 | Passed |
| Looks, screens and pages | Any width - series vigil-tales | 10 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - maquis with scandola | 4 | Passed |
| Looks, screens and pages | Any width - en docs content | 10 | Passed |
| Looks, screens and pages | Text twice as large on a phone | 22 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with calanque | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with maquis | 4 | Passed |
| Looks, screens and pages | Appearance dialog - scandola with scandola | 4 | Passed |
| Looks, screens and pages | Policy - maquis | 11 | Passed |
| Looks, screens and pages | Tailwind - maquis | 8 | Passed |
| Looks, screens and pages | Policy - calanque | 11 | Passed |
| Looks, screens and pages | Tailwind - calanque | 8 | Passed |
| Looks, screens and pages | Tailwind - scandola | 8 | Passed |
| Looks, screens and pages | Policy - scandola | 11 | Passed |

## Console output

<details><summary>Build the app</summary>

```text
$ turbo run build --filter=figatellultimate-example-next^... && next build && node scripts/search.ts

   • Packages in scope: @figatellultimate/cli, @figatellultimate/codegen, @figatellultimate/content-collections, @figatellultimate/core, @figatellultimate/dismiss, @figatellultimate/facets, @figatellultimate/fs-node, @figatellultimate/messages, @figatellultimate/next16, @figatellultimate/pagefind, @figatellultimate/scaffold, @figatellultimate/search, @figatellultimate/site, @figatellultimate/themes, @figatellultimate/toc, @figatellultimate/ui, @figatellultimate/use-intl, @figatellultimate/visual-effects, figatellultimate-example-next
   • Running build in 19 packages
   • Remote caching disabled

::group::@figatellultimate/toc:build
cache miss, executing 785374af0523c73a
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
✔ Build complete in 195ms
::endgroup::
::group::@figatellultimate/use-intl:build
cache miss, executing 5c66aff43995d0c8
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
✔ Build complete in 331ms
::endgroup::
::group::@figatellultimate/dismiss:build
cache miss, executing 0c3f337d36c5b259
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
✔ Build complete in 236ms
::endgroup::
::group::@figatellultimate/core:build
cache miss, executing 9d75af927a78ec8e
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
✔ Build complete in 372ms
::endgroup::
::group::@figatellultimate/themes:build
cache miss, executing c53c0536e5feffe8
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
✔ Build complete in 192ms
::endgroup::
::group::@figatellultimate/messages:build
cache miss, executing d42bec9e8aa29cab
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
✔ Build complete in 191ms
::endgroup::
::group::@figatellultimate/search:build
cache miss, executing 4900d7d2f5f8063a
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
✔ Build complete in 214ms
::endgroup::
::group::@figatellultimate/fs-node:build
cache miss, executing fc067731209f4b29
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
::group::@figatellultimate/scaffold:build
cache miss, executing b3315be8c2ee1a72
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
✔ Build complete in 229ms
::endgroup::
::group::@figatellultimate/facets:build
cache miss, executing 8fa24bd5f7da3e7f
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
✔ Build complete in 685ms
::endgroup::
::group::@figatellultimate/pagefind:build
cache miss, executing cd90fd7488b6f247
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
✔ Build complete in 186ms
::endgroup::
::group::@figatellultimate/codegen:build
cache miss, executing bf8bd7d94eaba20f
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
✔ Build complete in 203ms
::endgroup::
::group::@figatellultimate/content-collections:build
cache miss, executing a5f44ca0557021eb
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
✔ Build complete in 271ms
::endgroup::
::group::@figatellultimate/site:build
cache miss, executing b89eace2363c3032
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
✔ Build complete in 185ms
::endgroup::
::group::@figatellultimate/visual-effects:build
cache miss, executing 179b3cd0ffd9beff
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
✔ Build complete in 183ms
::endgroup::
::group::@figatellultimate/cli:build
cache miss, executing e65d828e1f38f964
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
✔ Build complete in 142ms
::endgroup::
::group::@figatellultimate/ui:build
cache miss, executing cf9c5b9cae9fb3a3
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
✔ Build complete in 269ms
::endgroup::
::group::@figatellultimate/next16:build
cache miss, executing 88d10c920e209a0a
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
✔ Build complete in 253ms
::endgroup::

 Tasks:    18 successful, 18 total
Cached:    0 cached, 18 total
  Time:    4.244s 

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1532 entries · 2 excluded (production) · 12246 ms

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

✓ 1562 written · 0 unchanged · 0 removed · 9371 ms
Done
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
✓ Running next.config.ts took 22.2s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry

- Cache Components enabled

  Creating an optimized production build ...
✓ Compiled successfully in 19.7s
  Running TypeScript ...
  Finished TypeScript in 10.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/4381) ...
  Generating static pages using 3 workers (1095/4381) 
  Generating static pages using 3 workers (2190/4381) 
  Generating static pages using 3 workers (3285/4381) 
✓ Generating static pages using 3 workers (4381/4381) in 66s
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
│ 34      │ 'Content'       │ 'Home branding in both layouts'                                      │ 197    │ 'Failed' │
│ 35      │ 'Effects'       │ 'Parade and reduced motion'                                          │ 28     │ 'Passed' │
│ 36      │ 'Content'       │ 'The closing band fills the end of the page'                         │ 4      │ 'Passed' │
│ 37      │ 'Effects'       │ 'Scrolling past the call to action starts no confetti'               │ 1      │ 'Passed' │
│ 38      │ 'Effects'       │ 'The pretend chat leaves the page where it is'                       │ 1      │ 'Passed' │
│ 39      │ 'Effects'       │ 'The TV clip dies away over the next page'                           │ 1      │ 'Failed' │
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
<details><summary>Check every look, screen and page</summary>

```text
$ uv run --project ocarina --frozen ocarina/src/main.py --browser chromium --workers 5 --wait-timeout 30 --logger terminal
Using CPython 3.14.11 interpreter at: C:\hostedtoolcache\windows\Python\3.14.11\x64\python3.exe
Creating virtual environment at: ocarina\.venv
Downloading playwright (40.7MiB)
Downloading lxml (4.0MiB)
 Downloaded lxml
 Downloaded playwright
warning: Failed to hardlink files; falling back to full copy. This may lead to degraded performance.
         If the cache and target directories are on different filesystems, hardlinking may not be supported.
         If this is intentional, set `export UV_LINK_MODE=copy` or use `--link-mode=copy` to suppress this warning.
Installed 6 packages in 233ms
⚠ `cacheComponents` is enabled without a corresponding `partialPrefetching` option. Set `partialPrefetching` to either `true` or `false`.

The only reason to set `partialPrefetching` to `false` is if you're migrating an older Cache Components app. The initial release of Cache Components did not include Partial Prefetching. New projects should enable both Cache Components and Partial Prefetching.

Both Cache Components and Partial Prefetching will be enabled everywhere in the next major release, and the old configurations will be removed.

Learn more: https://nextjs.org/docs/app/guides/adopting-partial-prefetching
[UTC_DATE::2027-01-01T02:20:13.684039+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 320x700 - calanque
[UTC_DATE::2027-01-01T02:20:13.692036+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - calanque
[UTC_DATE::2027-01-01T02:20:13.868350+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 320x700 - maquis
[UTC_DATE::2027-01-01T02:20:13.869423+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Phone 667x375 - maquis
[UTC_DATE::2027-01-01T02:20:13.940243+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 320x700 - scandola
[UTC_DATE::2027-01-01T02:20:15.747952+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / opens
[UTC_DATE::2027-01-01T02:20:15.997207+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6804d960.png
[UTC_DATE::2027-01-01T02:20:16.006078+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:20:16.731511+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / opens
[UTC_DATE::2027-01-01T02:20:16.731704+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / opens
[UTC_DATE::2027-01-01T02:20:17.072779+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\22452529.png
[UTC_DATE::2027-01-01T02:20:17.087637+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:20:17.588656+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c612f437.png
[UTC_DATE::2027-01-01T02:20:17.616333+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:20:19.128836+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:20:19.185446+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:20:19.186841+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:20:19.188721+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / opens
[UTC_DATE::2027-01-01T02:20:19.188881+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / opens
[UTC_DATE::2027-01-01T02:20:19.198499+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5183fdc3.png
[UTC_DATE::2027-01-01T02:20:19.201931+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:19.260450+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\03f1b3da.png
[UTC_DATE::2027-01-01T02:20:19.263440+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:19.319446+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\97614e51.png
[UTC_DATE::2027-01-01T02:20:19.322786+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:19.630953+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d92a129d.png
[UTC_DATE::2027-01-01T02:20:19.643471+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:20:19.800570+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:19.802207+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:19.871964+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e44363fe.png
[UTC_DATE::2027-01-01T02:20:19.886242+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:20:19.988264+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\18bc04d6.png
[UTC_DATE::2027-01-01T02:20:19.993484+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:20.000406+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:20.041049+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cf5920f3.png
[UTC_DATE::2027-01-01T02:20:20.053842+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:20.069413+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:20:20.226373+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:20:20.245748+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\341e775d.png
[UTC_DATE::2027-01-01T02:20:20.316009+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:20.474702+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\11745cf6.png
[UTC_DATE::2027-01-01T02:20:20.477715+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:20.684442+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f4a72943.png
[UTC_DATE::2027-01-01T02:20:20.691581+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:20:20.708245+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:20.965749+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\63ddca24.png
[UTC_DATE::2027-01-01T02:20:20.970567+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:21.059683+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:21.113874+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:20:21.123421+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:20:21.158755+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:21.181169+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2b8d16cb.png
[UTC_DATE::2027-01-01T02:20:21.191465+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:21.246634+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\49ce2dd6.png
[UTC_DATE::2027-01-01T02:20:21.249694+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:21.335923+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ef07e412.png
[UTC_DATE::2027-01-01T02:20:21.342688+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:21.345382+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:21.412817+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fc1655b4.png
[UTC_DATE::2027-01-01T02:20:21.425657+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:21.490718+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92a35084.png
[UTC_DATE::2027-01-01T02:20:21.496645+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:21.760043+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:20:21.761073+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:21.851112+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ae4c1296.png
[UTC_DATE::2027-01-01T02:20:21.859929+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:21.912369+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0aa355ed.png
[UTC_DATE::2027-01-01T02:20:21.915411+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:21.966672+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:22.015527+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2b768f2f.png
[UTC_DATE::2027-01-01T02:20:22.020287+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:22.047378+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:20:22.132033+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\05794f5b.png
[UTC_DATE::2027-01-01T02:20:22.134827+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:22.279317+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:22.372714+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\047d11d8.png
[UTC_DATE::2027-01-01T02:20:22.378280+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:22.433719+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:22.593025+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1cd3e447.png
[UTC_DATE::2027-01-01T02:20:22.596031+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:23.259750+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:23.332167+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4efa3d31.png
[UTC_DATE::2027-01-01T02:20:23.336899+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:23.340957+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:23.370098+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:23.371825+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:23.392903+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4710f219.png
[UTC_DATE::2027-01-01T02:20:23.396327+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:23.433054+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:23.475239+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\30f72454.png
[UTC_DATE::2027-01-01T02:20:23.479239+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:23.637017+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d0fb78e7.png
[UTC_DATE::2027-01-01T02:20:23.716312+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:23.805629+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\84822c2f.png
[UTC_DATE::2027-01-01T02:20:23.809482+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:23.825863+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:23.933050+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:23.958295+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:23.974799+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8fc2b52b.png
[UTC_DATE::2027-01-01T02:20:23.978839+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:24.015551+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\66192bb4.png
[UTC_DATE::2027-01-01T02:20:24.022123+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:24.075212+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:24.370014+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\124de3ed.png
[UTC_DATE::2027-01-01T02:20:24.377147+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:20:24.390931+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:24.409825+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:24.604420+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9bd563c1.png
[UTC_DATE::2027-01-01T02:20:24.609279+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:24.726294+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ffee771f.png
[UTC_DATE::2027-01-01T02:20:24.730112+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:24.785877+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\47c92f90.png
[UTC_DATE::2027-01-01T02:20:24.789061+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:25.128459+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:25.262355+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:25.264967+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:25.276295+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1b7538db.png
[UTC_DATE::2027-01-01T02:20:25.285093+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:25.340078+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\baec03dd.png
[UTC_DATE::2027-01-01T02:20:25.348270+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:25.367876+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:25.453954+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\09d00a13.png
[UTC_DATE::2027-01-01T02:20:25.458474+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:25.487990+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d746c758.png
[UTC_DATE::2027-01-01T02:20:25.494795+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:25.619882+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:25.709723+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b627c78f.png
[UTC_DATE::2027-01-01T02:20:25.713014+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:25.941394+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:20:25.974383+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0ddbfb58.png
[UTC_DATE::2027-01-01T02:20:25.979313+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:25.991200+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:20:26.021198+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1e667399.png
[UTC_DATE::2027-01-01T02:20:26.024937+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:26.100889+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:20:26.196795+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:26.210724+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d91b1a3b.png
[UTC_DATE::2027-01-01T02:20:26.214379+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:26.247006+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9a3f0ae3.png
[UTC_DATE::2027-01-01T02:20:26.253424+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:26.501946+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:26.559101+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:26.693130+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8d8ff346.png
[UTC_DATE::2027-01-01T02:20:26.709483+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:26.893735+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e038d28b.png
[UTC_DATE::2027-01-01T02:20:26.896930+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:26.987080+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:20:27.045103+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ff50571a.png
[UTC_DATE::2027-01-01T02:20:27.048359+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:27.051669+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:27.108027+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:27.170378+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\72bfcf00.png
[UTC_DATE::2027-01-01T02:20:27.214313+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:27.309140+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7c7db416.png
[UTC_DATE::2027-01-01T02:20:27.312204+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:27.440950+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:27.458075+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:27.469611+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\39c7e8c8.png
[UTC_DATE::2027-01-01T02:20:27.472044+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:27.499645+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\03719ad8.png
[UTC_DATE::2027-01-01T02:20:27.501853+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:27.509744+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:27.542149+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\32c36943.png
[UTC_DATE::2027-01-01T02:20:27.545245+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:27.590845+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:27.680109+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9431a553.png
[UTC_DATE::2027-01-01T02:20:27.685392+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 320x700 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:27.860113+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:27.891234+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\38fce6de.png
[UTC_DATE::2027-01-01T02:20:27.896567+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:28.182019+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Phone 667x375 - scandola
[UTC_DATE::2027-01-01T02:20:28.716758+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Phone 852x393 - calanque
[UTC_DATE::2027-01-01T02:20:28.761350+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Phone 852x393 - maquis
[UTC_DATE::2027-01-01T02:20:28.924972+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Phone 852x393 - scandola
[UTC_DATE::2027-01-01T02:20:29.221770+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / opens
[UTC_DATE::2027-01-01T02:20:29.888499+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9c398a78.png
[UTC_DATE::2027-01-01T02:20:29.915291+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / opens
[UTC_DATE::2027-01-01T02:20:29.916963+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:20:30.181732+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / opens
[UTC_DATE::2027-01-01T02:20:30.281216+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\530b05b9.png
[UTC_DATE::2027-01-01T02:20:30.294158+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — / fits the phone
[UTC_DATE::2027-01-01T02:20:30.554192+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6abc2099.png
[UTC_DATE::2027-01-01T02:20:30.571072+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — / fits the phone
[UTC_DATE::2027-01-01T02:20:30.580883+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / opens
[UTC_DATE::2027-01-01T02:20:30.697818+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs opens
[UTC_DATE::2027-01-01T02:20:30.729499+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:20:30.743487+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\79326c18.png
[UTC_DATE::2027-01-01T02:20:30.754750+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — / fits the phone
[UTC_DATE::2027-01-01T02:20:30.798520+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1bc2060a.png
[UTC_DATE::2027-01-01T02:20:30.802125+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:30.910162+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f2912cf9.png
[UTC_DATE::2027-01-01T02:20:30.914688+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:31.050832+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs opens
[UTC_DATE::2027-01-01T02:20:31.244625+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c4883f61.png
[UTC_DATE::2027-01-01T02:20:31.247820+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:31.295983+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:31.309119+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs opens
[UTC_DATE::2027-01-01T02:20:31.353943+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ecb34f43.png
[UTC_DATE::2027-01-01T02:20:31.366610+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:31.480246+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:31.506171+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\85e2d67a.png
[UTC_DATE::2027-01-01T02:20:31.528355+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs fits the phone
[UTC_DATE::2027-01-01T02:20:31.631822+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7d726931.png
[UTC_DATE::2027-01-01T02:20:31.642177+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:31.662183+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:31.817062+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog opens
[UTC_DATE::2027-01-01T02:20:31.846861+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5f377012.png
[UTC_DATE::2027-01-01T02:20:31.861815+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:31.917513+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\458aa467.png
[UTC_DATE::2027-01-01T02:20:31.947990+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:32.109172+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation opens
[UTC_DATE::2027-01-01T02:20:32.158490+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:20:32.196669+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7b831306.png
[UTC_DATE::2027-01-01T02:20:32.209071+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /docs/installation fits the phone
[UTC_DATE::2027-01-01T02:20:32.243714+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog opens
[UTC_DATE::2027-01-01T02:20:32.267111+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fcb5267c.png
[UTC_DATE::2027-01-01T02:20:32.273516+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:32.301492+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:32.366274+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92abd61d.png
[UTC_DATE::2027-01-01T02:20:32.370152+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:32.511137+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8cd32d40.png
[UTC_DATE::2027-01-01T02:20:32.517924+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:32.843132+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:32.859036+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog opens
[UTC_DATE::2027-01-01T02:20:32.863010+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:32.915130+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2c6bc5dd.png
[UTC_DATE::2027-01-01T02:20:32.918015+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:32.984232+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:32.992031+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b9143971.png
[UTC_DATE::2027-01-01T02:20:32.995214+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog fits the phone
[UTC_DATE::2027-01-01T02:20:33.078467+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dac69ecb.png
[UTC_DATE::2027-01-01T02:20:33.083127+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:33.225228+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\167960a5.png
[UTC_DATE::2027-01-01T02:20:33.244062+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:33.267099+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:33.509213+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\32478f8d.png
[UTC_DATE::2027-01-01T02:20:33.525604+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:33.546770+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:33.625423+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:33.657676+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\273dcf49.png
[UTC_DATE::2027-01-01T02:20:33.658810+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire opens
[UTC_DATE::2027-01-01T02:20:33.661317+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:33.713384+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3a404263.png
[UTC_DATE::2027-01-01T02:20:33.737995+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:33.831706+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9bc47e78.png
[UTC_DATE::2027-01-01T02:20:33.835768+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/empire fits the phone
[UTC_DATE::2027-01-01T02:20:33.881936+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:34.067413+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:34.115159+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\103b38be.png
[UTC_DATE::2027-01-01T02:20:34.120471+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:34.218790+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\87f744fb.png
[UTC_DATE::2027-01-01T02:20:34.227307+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:34.228186+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:34.321259+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3072878d.png
[UTC_DATE::2027-01-01T02:20:34.332255+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:34.358700+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:20:34.482419+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\57c35a29.png
[UTC_DATE::2027-01-01T02:20:34.580349+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/maquis/corsicamon fits the phone
[UTC_DATE::2027-01-01T02:20:34.830062+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:34.839160+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:34.950624+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9b467506.png
[UTC_DATE::2027-01-01T02:20:34.954148+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:34.980994+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive opens
[UTC_DATE::2027-01-01T02:20:35.001945+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\14299474.png
[UTC_DATE::2027-01-01T02:20:35.006109+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:35.012663+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:20:35.104129+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c885f361.png
[UTC_DATE::2027-01-01T02:20:35.162492+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:35.247929+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\699d4921.png
[UTC_DATE::2027-01-01T02:20:35.300579+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /blog/academy/typescript/diploma-of-banned-any fits the phone
[UTC_DATE::2027-01-01T02:20:35.325574+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive opens
[UTC_DATE::2027-01-01T02:20:35.444836+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6156b6f6.png
[UTC_DATE::2027-01-01T02:20:35.449246+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:35.633519+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - home
[UTC_DATE::2027-01-01T02:20:35.640497+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:20:35.722501+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ef5026f2.png
[UTC_DATE::2027-01-01T02:20:35.734833+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:35.868467+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:35.871779+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:36.085096+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d2db53cf.png
[UTC_DATE::2027-01-01T02:20:36.093019+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:36.144372+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:36.194840+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\22edba9e.png
[UTC_DATE::2027-01-01T02:20:36.199739+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor opens
[UTC_DATE::2027-01-01T02:20:36.204896+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:36.263918+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9a46d271.png
[UTC_DATE::2027-01-01T02:20:36.267151+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:36.401694+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\21437c06.png
[UTC_DATE::2027-01-01T02:20:36.432109+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /authors/igor fits the phone
[UTC_DATE::2027-01-01T02:20:36.522957+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:36.821991+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a8189da9.png
[UTC_DATE::2027-01-01T02:20:36.866358+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - calanque — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:37.064227+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:37.065338+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive opens
[UTC_DATE::2027-01-01T02:20:37.132703+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\990e5fd0.png
[UTC_DATE::2027-01-01T02:20:37.135616+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - maquis — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:37.152726+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:37.166422+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ff4893e1.png
[UTC_DATE::2027-01-01T02:20:37.171092+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /archive fits the phone
[UTC_DATE::2027-01-01T02:20:37.239508+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\53261a04.png
[UTC_DATE::2027-01-01T02:20:37.250041+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Phone 667x375 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:37.494947+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline opens
[UTC_DATE::2027-01-01T02:20:37.516206+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in maquis
[UTC_DATE::2027-01-01T02:20:37.547894+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\41f5f056.png
[UTC_DATE::2027-01-01T02:20:37.551035+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /series/type-discipline fits the phone
[UTC_DATE::2027-01-01T02:20:37.921302+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e183a9be.png
[UTC_DATE::2027-01-01T02:20:37.959453+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:20:38.040894+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1e25c45b.png
[UTC_DATE::2027-01-01T02:20:38.045221+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Phone 852x393 - scandola — /no-such-page fits the phone
[UTC_DATE::2027-01-01T02:20:38.515750+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:38.532929+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - docs
[UTC_DATE::2027-01-01T02:20:38.552657+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - docs interface
[UTC_DATE::2027-01-01T02:20:38.780905+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\aef51d02.png
[UTC_DATE::2027-01-01T02:20:39.349628+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in maquis
[UTC_DATE::2027-01-01T02:20:39.446880+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in maquis
[UTC_DATE::2027-01-01T02:20:39.471666+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:39.482238+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\887b78d1.png
[UTC_DATE::2027-01-01T02:20:39.629476+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:39.634703+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f7b12edf.png
[UTC_DATE::2027-01-01T02:20:39.859714+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\735a8070.png
[UTC_DATE::2027-01-01T02:20:39.949769+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\86e58bc5.png
[UTC_DATE::2027-01-01T02:20:40.021966+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:40.121592+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\be7ec8b1.png
[UTC_DATE::2027-01-01T02:20:40.186057+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:40.280825+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\feddac0f.png
[UTC_DATE::2027-01-01T02:20:40.380623+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:40.407408+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:40.482090+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:40.487615+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c5dfcc3f.png
[UTC_DATE::2027-01-01T02:20:40.603446+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a26f4bcd.png
[UTC_DATE::2027-01-01T02:20:40.996272+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs opens in scandola
[UTC_DATE::2027-01-01T02:20:41.019170+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a37aed11.png
[UTC_DATE::2027-01-01T02:20:41.191857+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:41.215420+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\941f0183.png
[UTC_DATE::2027-01-01T02:20:41.314780+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\02e2201e.png
[UTC_DATE::2027-01-01T02:20:41.397233+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:41.533335+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d5b73341.png
[UTC_DATE::2027-01-01T02:20:41.781728+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:41.794808+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:41.818242+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:41.898321+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7b379510.png
[UTC_DATE::2027-01-01T02:20:41.963082+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\de9cf37c.png
[UTC_DATE::2027-01-01T02:20:42.447737+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\bbd0474c.png
[UTC_DATE::2027-01-01T02:20:42.555373+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:42.669926+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - blog maquis corsicamon
[UTC_DATE::2027-01-01T02:20:42.679578+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - blog
[UTC_DATE::2027-01-01T02:20:42.791745+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:42.814105+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1dc92187.png
[UTC_DATE::2027-01-01T02:20:42.876077+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\91388640.png
[UTC_DATE::2027-01-01T02:20:43.284902+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - docs — /docs never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:43.518970+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - docs — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5387dd3f.png
[UTC_DATE::2027-01-01T02:20:43.902523+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface opens in scandola
[UTC_DATE::2027-01-01T02:20:43.988551+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\26731e67.png
[UTC_DATE::2027-01-01T02:20:43.996062+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / opens in scandola
[UTC_DATE::2027-01-01T02:20:44.289729+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\709f0820.png
[UTC_DATE::2027-01-01T02:20:44.525150+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in maquis
[UTC_DATE::2027-01-01T02:20:44.535551+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in maquis
[UTC_DATE::2027-01-01T02:20:44.682884+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b3ba3ae7.png
[UTC_DATE::2027-01-01T02:20:44.844832+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\056b780b.png
[UTC_DATE::2027-01-01T02:20:44.955548+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:44.970627+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:45.048263+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d6ec5d37.png
[UTC_DATE::2027-01-01T02:20:45.081000+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:45.150094+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\655eae38.png
[UTC_DATE::2027-01-01T02:20:45.229812+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:45.260088+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\96c84639.png
[UTC_DATE::2027-01-01T02:20:45.335169+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:45.343780+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7a130183.png
[UTC_DATE::2027-01-01T02:20:45.520207+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:45.536965+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:45.549425+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\af31346c.png
[UTC_DATE::2027-01-01T02:20:45.612322+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\edd7ad0a.png
[UTC_DATE::2027-01-01T02:20:45.736079+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\17e25d97.png
[UTC_DATE::2027-01-01T02:20:45.771105+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:45.914234+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2f967fbd.png
[UTC_DATE::2027-01-01T02:20:45.918767+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:46.049497+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\937c344d.png
[UTC_DATE::2027-01-01T02:20:46.227088+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:46.370554+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:46.386456+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5ec2348b.png
[UTC_DATE::2027-01-01T02:20:46.630380+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog opens in scandola
[UTC_DATE::2027-01-01T02:20:46.661372+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b7e5aeb9.png
[UTC_DATE::2027-01-01T02:20:46.798864+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6eac21ea.png
[UTC_DATE::2027-01-01T02:20:46.934891+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:47.003625+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a700fba8.png
[UTC_DATE::2027-01-01T02:20:47.170395+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon opens in scandola
[UTC_DATE::2027-01-01T02:20:47.184885+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:47.304168+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0c969e8f.png
[UTC_DATE::2027-01-01T02:20:47.465378+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8cd641df.png
[UTC_DATE::2027-01-01T02:20:47.625334+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:47.627710+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:47.800448+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e3fc634b.png
[UTC_DATE::2027-01-01T02:20:47.805701+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:48.147413+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\df8dac5f.png
[UTC_DATE::2027-01-01T02:20:48.177886+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:48.267782+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\381ad344.png
[UTC_DATE::2027-01-01T02:20:48.480658+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d49f5a05.png
[UTC_DATE::2027-01-01T02:20:48.954841+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:49.199542+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fd7f63f3.png
[UTC_DATE::2027-01-01T02:20:49.303080+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:49.420715+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7f98773b.png
[UTC_DATE::2027-01-01T02:20:49.680644+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:49.793900+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - home — / never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:49.796278+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - blog — /blog never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:49.884509+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ad469e02.png
[UTC_DATE::2027-01-01T02:20:50.333579+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - home — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\368a5148.png
[UTC_DATE::2027-01-01T02:20:50.511303+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — /blog/maquis/corsicamon never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:50.576664+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - blog — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5a897052.png
[UTC_DATE::2027-01-01T02:20:50.754002+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - blog maquis vigils tale-of-eternal-loader
[UTC_DATE::2027-01-01T02:20:50.874272+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis corsicamon — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5ca84dac.png
[UTC_DATE::2027-01-01T02:20:51.227770+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in maquis
[UTC_DATE::2027-01-01T02:20:51.282267+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6d8f938d.png
[UTC_DATE::2027-01-01T02:20:51.401239+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:51.432171+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ade94251.png
[UTC_DATE::2027-01-01T02:20:51.537289+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:51.615529+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\495cbe49.png
[UTC_DATE::2027-01-01T02:20:51.688459+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:51.771158+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\74c3724b.png
[UTC_DATE::2027-01-01T02:20:52.057595+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - docs interface — /docs/interface never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:52.078034+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Any width - authors igor
[UTC_DATE::2027-01-01T02:20:52.100326+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:52.113208+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Any width - archive
[UTC_DATE::2027-01-01T02:20:52.210617+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - docs interface — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c3666ede.png
[UTC_DATE::2027-01-01T02:20:52.387712+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b0cff62d.png
[UTC_DATE::2027-01-01T02:20:52.708341+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in maquis
[UTC_DATE::2027-01-01T02:20:52.813200+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d0632289.png
[UTC_DATE::2027-01-01T02:20:52.833819+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in maquis
[UTC_DATE::2027-01-01T02:20:52.918349+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0159c425.png
[UTC_DATE::2027-01-01T02:20:53.059782+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader opens in scandola
[UTC_DATE::2027-01-01T02:20:53.130066+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:53.253852+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\461749bd.png
[UTC_DATE::2027-01-01T02:20:53.377787+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c452127a.png
[UTC_DATE::2027-01-01T02:20:53.483419+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:53.532886+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:53.538727+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:53.584505+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\478a8b92.png
[UTC_DATE::2027-01-01T02:20:53.618885+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6ff92a33.png
[UTC_DATE::2027-01-01T02:20:53.691162+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f9808b51.png
[UTC_DATE::2027-01-01T02:20:53.736760+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:53.841281+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dbaaf705.png
[UTC_DATE::2027-01-01T02:20:53.951790+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:54.018398+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:54.037894+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:54.041551+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\68612ff8.png
[UTC_DATE::2027-01-01T02:20:54.103389+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\543f9692.png
[UTC_DATE::2027-01-01T02:20:54.169671+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\281b6d2f.png
[UTC_DATE::2027-01-01T02:20:54.171181+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:54.278314+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\61e1246c.png
[UTC_DATE::2027-01-01T02:20:54.372182+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:54.494386+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3e14a341.png
[UTC_DATE::2027-01-01T02:20:54.712315+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive opens in scandola
[UTC_DATE::2027-01-01T02:20:54.725732+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:54.786313+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8f3d426b.png
[UTC_DATE::2027-01-01T02:20:54.904571+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\90a31864.png
[UTC_DATE::2027-01-01T02:20:55.075193+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:55.133026+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92540c55.png
[UTC_DATE::2027-01-01T02:20:55.174365+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor opens in scandola
[UTC_DATE::2027-01-01T02:20:55.236749+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\080383a0.png
[UTC_DATE::2027-01-01T02:20:55.556831+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:55.570121+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — /blog/maquis/vigils/tale-of-eternal-loader never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:55.604195+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\63c44638.png
[UTC_DATE::2027-01-01T02:20:55.697633+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - blog maquis vigils tale-of-eternal-loader — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8ea702b8.png
[UTC_DATE::2027-01-01T02:20:55.867317+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Any width - series vigil-tales
[UTC_DATE::2027-01-01T02:20:55.913957+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Any width - lp launch-v1
[UTC_DATE::2027-01-01T02:20:55.959611+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:56.073096+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\b0bfb61a.png
[UTC_DATE::2027-01-01T02:20:56.107126+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:56.178644+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a0a6f3c3.png
[UTC_DATE::2027-01-01T02:20:56.624172+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in maquis
[UTC_DATE::2027-01-01T02:20:56.670566+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7f887f51.png
[UTC_DATE::2027-01-01T02:20:56.691255+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in maquis
[UTC_DATE::2027-01-01T02:20:56.781604+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0582592f.png
[UTC_DATE::2027-01-01T02:20:56.789027+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:56.884805+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:56.901642+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ba2f9fd4.png
[UTC_DATE::2027-01-01T02:20:56.995063+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Any width - archive — /archive never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:57.093773+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a5a61530.png
[UTC_DATE::2027-01-01T02:20:57.227462+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Any width - archive — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\26e68443.png
[UTC_DATE::2027-01-01T02:20:57.235201+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:57.312193+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:57.319658+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a3dab25c.png
[UTC_DATE::2027-01-01T02:20:57.377107+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0255c1d0.png
[UTC_DATE::2027-01-01T02:20:57.457409+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:57.462484+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:57.531400+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1cb2a5e9.png
[UTC_DATE::2027-01-01T02:20:57.575634+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6e065e6c.png
[UTC_DATE::2027-01-01T02:20:57.667893+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:57.690616+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:57.761071+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fa26955c.png
[UTC_DATE::2027-01-01T02:20:57.822759+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\28d7a669.png
[UTC_DATE::2027-01-01T02:20:57.838030+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:57.946106+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:57.956337+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9118d90b.png
[UTC_DATE::2027-01-01T02:20:58.143985+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\15a228f6.png
[UTC_DATE::2027-01-01T02:20:58.166319+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 opens in scandola
[UTC_DATE::2027-01-01T02:20:58.269771+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2d2935bc.png
[UTC_DATE::2027-01-01T02:20:58.357232+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales opens in scandola
[UTC_DATE::2027-01-01T02:20:58.367769+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:58.494544+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ad1dcff6.png
[UTC_DATE::2027-01-01T02:20:58.528337+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\20394e56.png
[UTC_DATE::2027-01-01T02:20:58.692219+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:20:58.759925+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5af2d843.png
[UTC_DATE::2027-01-01T02:20:58.939347+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:59.032056+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Any width - en docs content
[UTC_DATE::2027-01-01T02:20:59.039171+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d424688d.png
[UTC_DATE::2027-01-01T02:20:59.213113+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:20:59.403353+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1ed89e85.png
[UTC_DATE::2027-01-01T02:20:59.420528+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:59.512956+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\92a86903.png
[UTC_DATE::2027-01-01T02:20:59.580975+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Any width - authors igor — /authors/igor never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:59.711036+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in maquis
[UTC_DATE::2027-01-01T02:20:59.778489+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — /lp/launch-v1 never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:20:59.834111+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Any width - authors igor — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dc4b3fb3.png
[UTC_DATE::2027-01-01T02:20:59.888432+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:20:59.912225+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e2bdac56.png
[UTC_DATE::2027-01-01T02:20:59.964065+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Any width - lp launch-v1 — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cd0044c4.png
[UTC_DATE::2027-01-01T02:21:00.150523+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9ef75ee1.png
[UTC_DATE::2027-01-01T02:21:00.167732+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Text twice as large on a phone
[UTC_DATE::2027-01-01T02:21:00.375656+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:21:00.415564+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7906e1fc.png
[UTC_DATE::2027-01-01T02:21:00.631082+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Any width - series vigil-tales — /series/vigil-tales never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:21:00.741554+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:21:00.916431+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Any width - series vigil-tales — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\8de17a5d.png
[UTC_DATE::2027-01-01T02:21:00.962384+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f296ef46.png
[UTC_DATE::2027-01-01T02:21:01.133756+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:21:01.179861+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / opens
[UTC_DATE::2027-01-01T02:21:01.196227+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3d205fd3.png
[UTC_DATE::2027-01-01T02:21:01.317899+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\379f614e.png
[UTC_DATE::2027-01-01T02:21:01.319607+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:21:01.426027+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f004d29e.png
[UTC_DATE::2027-01-01T02:21:01.465012+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — / fits with a larger text
[UTC_DATE::2027-01-01T02:21:01.570899+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - maquis with maquis
[UTC_DATE::2027-01-01T02:21:01.602401+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f3e72f28.png
[UTC_DATE::2027-01-01T02:21:01.996378+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs opens
[UTC_DATE::2027-01-01T02:21:02.095409+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ad336eae.png
[UTC_DATE::2027-01-01T02:21:02.128828+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs fits with a larger text
[UTC_DATE::2027-01-01T02:21:02.176060+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1a314d82.png
[UTC_DATE::2027-01-01T02:21:02.324733+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content opens in scandola
[UTC_DATE::2027-01-01T02:21:02.395644+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:21:02.401951+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\19c70f29.png
[UTC_DATE::2027-01-01T02:21:02.638140+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4e425697.png
[UTC_DATE::2027-01-01T02:21:02.729759+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - maquis with calanque
[UTC_DATE::2027-01-01T02:21:02.809906+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface opens
[UTC_DATE::2027-01-01T02:21:02.901246+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:21:02.941171+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6f7a271e.png
[UTC_DATE::2027-01-01T02:21:03.059259+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 320 to 640 pixels wide
[UTC_DATE::2027-01-01T02:21:03.129137+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\da64c65d.png
[UTC_DATE::2027-01-01T02:21:03.153943+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /docs/interface fits with a larger text
[UTC_DATE::2027-01-01T02:21:03.224606+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c92e0270.png
[UTC_DATE::2027-01-01T02:21:03.643164+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:03.708378+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog opens
[UTC_DATE::2027-01-01T02:21:03.926159+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\14d0baba.png
[UTC_DATE::2027-01-01T02:21:04.027305+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:21:04.088309+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:04.147115+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f7c705f4.png
[UTC_DATE::2027-01-01T02:21:04.172816+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog fits with a larger text
[UTC_DATE::2027-01-01T02:21:04.272917+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f8e38471.png
[UTC_DATE::2027-01-01T02:21:04.322106+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9d1687d3.png
[UTC_DATE::2027-01-01T02:21:04.336347+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 680 to 1040 pixels wide
[UTC_DATE::2027-01-01T02:21:04.512574+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\716b8320.png
[UTC_DATE::2027-01-01T02:21:04.529856+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:21:04.790331+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - maquis with scandola
[UTC_DATE::2027-01-01T02:21:04.838150+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:21:04.922191+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\7a5dcbb0.png
[UTC_DATE::2027-01-01T02:21:04.985714+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/corsicamon fits with a larger text
[UTC_DATE::2027-01-01T02:21:05.023797+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0e275e6a.png
[UTC_DATE::2027-01-01T02:21:05.202610+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:05.367066+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\016f952c.png
[UTC_DATE::2027-01-01T02:21:05.450506+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader opens
[UTC_DATE::2027-01-01T02:21:05.496059+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:05.507720+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\71839182.png
[UTC_DATE::2027-01-01T02:21:05.548062+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /blog/maquis/vigils/tale-of-eternal-loader fits with a larger text
[UTC_DATE::2027-01-01T02:21:05.570150+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3e67a064.png
[UTC_DATE::2027-01-01T02:21:05.679897+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T02:21:05.860135+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive opens
[UTC_DATE::2027-01-01T02:21:05.874666+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4373ada3.png
[UTC_DATE::2027-01-01T02:21:05.907572+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\94372518.png
[UTC_DATE::2027-01-01T02:21:05.931453+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /archive fits with a larger text
[UTC_DATE::2027-01-01T02:21:05.951531+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1080 to 1440 pixels wide
[UTC_DATE::2027-01-01T02:21:05.976489+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\cae4cbae.png
[UTC_DATE::2027-01-01T02:21:06.112460+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:21:06.190607+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\756f078a.png
[UTC_DATE::2027-01-01T02:21:06.488487+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor opens
[UTC_DATE::2027-01-01T02:21:06.574322+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0b7830f1.png
[UTC_DATE::2027-01-01T02:21:06.649539+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /authors/igor fits with a larger text
[UTC_DATE::2027-01-01T02:21:06.689859+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\99d53e30.png
[UTC_DATE::2027-01-01T02:21:06.724951+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:06.905082+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a6097f01.png
[UTC_DATE::2027-01-01T02:21:07.032804+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - maquis with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:07.073806+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales opens
[UTC_DATE::2027-01-01T02:21:07.136757+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0d0b9d77.png
[UTC_DATE::2027-01-01T02:21:07.177391+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /series/vigil-tales fits with a larger text
[UTC_DATE::2027-01-01T02:21:07.241075+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3b7270d3.png
[UTC_DATE::2027-01-01T02:21:07.271615+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Appearance dialog - scandola with maquis
[UTC_DATE::2027-01-01T02:21:07.540802+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 opens
[UTC_DATE::2027-01-01T02:21:07.594849+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f8114967.png
[UTC_DATE::2027-01-01T02:21:07.616607+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /lp/launch-v1 fits with a larger text
[UTC_DATE::2027-01-01T02:21:07.653610+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Any width - en docs content — /en/docs/content never scrolls sideways, 1480 to 1920 pixels wide
[UTC_DATE::2027-01-01T02:21:07.660470+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ce95ae19.png
[UTC_DATE::2027-01-01T02:21:07.782802+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Any width - en docs content — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\567ddc75.png
[UTC_DATE::2027-01-01T02:21:08.003828+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, light
[UTC_DATE::2027-01-01T02:21:08.141014+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\09ff256f.png
[UTC_DATE::2027-01-01T02:21:08.141930+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content opens
[UTC_DATE::2027-01-01T02:21:08.209874+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a6478cc9.png
[UTC_DATE::2027-01-01T02:21:08.285177+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Text twice as large on a phone — /en/docs/content fits with a larger text
[UTC_DATE::2027-01-01T02:21:08.375146+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Text twice as large on a phone — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9aa29d37.png
[UTC_DATE::2027-01-01T02:21:08.382891+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:21:08.482854+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Appearance dialog - scandola with calanque
[UTC_DATE::2027-01-01T02:21:09.118387+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:09.243242+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, light
[UTC_DATE::2027-01-01T02:21:09.311786+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Appearance dialog - scandola with scandola
[UTC_DATE::2027-01-01T02:21:09.470903+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d2d4291a.png
[UTC_DATE::2027-01-01T02:21:09.665387+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with maquis — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:09.709360+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\00a33786.png
[UTC_DATE::2027-01-01T02:21:09.935515+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:21:10.101482+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, light
[UTC_DATE::2027-01-01T02:21:10.295003+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d4e3fa2e.png
[UTC_DATE::2027-01-01T02:21:10.528660+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, light
[UTC_DATE::2027-01-01T02:21:10.709435+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:10.727024+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Policy - maquis
[UTC_DATE::2027-01-01T02:21:10.899119+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ecbe4c53.png
[UTC_DATE::2027-01-01T02:21:11.033372+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with calanque — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:11.271129+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog opens, dark
[UTC_DATE::2027-01-01T02:21:11.291617+00:00][THREAD::ThreadPoolExecutor-0_4] 🧪  Policy - calanque
[UTC_DATE::2027-01-01T02:21:11.787161+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d64a3eb9.png
[UTC_DATE::2027-01-01T02:21:11.936334+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Appearance dialog - scandola with scandola — The dialog passes axe, dark
[UTC_DATE::2027-01-01T02:21:12.267254+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — / opens
[UTC_DATE::2027-01-01T02:21:12.515548+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\159bca19.png
[UTC_DATE::2027-01-01T02:21:13.233444+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — / opens
[UTC_DATE::2027-01-01T02:21:13.236118+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — The search answers
[UTC_DATE::2027-01-01T02:21:13.486837+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0ff7924a.png
[UTC_DATE::2027-01-01T02:21:13.491178+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /: nothing blocked
[UTC_DATE::2027-01-01T02:21:13.880202+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\9a388ab7.png
[UTC_DATE::2027-01-01T02:21:13.982718+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:21:14.062328+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c502f00b.png
[UTC_DATE::2027-01-01T02:21:14.386183+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:21:14.997448+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:21:15.133648+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\db11534f.png
[UTC_DATE::2027-01-01T02:21:15.179636+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — The search answers
[UTC_DATE::2027-01-01T02:21:15.232220+00:00][THREAD::ThreadPoolExecutor-0_0] 🧪  Policy - scandola
[UTC_DATE::2027-01-01T02:21:15.284906+00:00][THREAD::ThreadPoolExecutor-0_3] 🧪  Tailwind - maquis
[UTC_DATE::2027-01-01T02:21:15.391133+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:21:15.707984+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\0ef49871.png
[UTC_DATE::2027-01-01T02:21:15.734721+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /: nothing blocked
[UTC_DATE::2027-01-01T02:21:15.940725+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:21:16.047824+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\1132447f.png
[UTC_DATE::2027-01-01T02:21:16.049674+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:21:16.130250+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\dc9ac34b.png
[UTC_DATE::2027-01-01T02:21:16.204780+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:21:16.269331+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:21:16.535303+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:21:16.785339+00:00][THREAD::ThreadPoolExecutor-0_1] 🧪  Tailwind - calanque
[UTC_DATE::2027-01-01T02:21:16.868677+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:16.884499+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d75afc67.png
[UTC_DATE::2027-01-01T02:21:16.897350+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:21:16.930248+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page opens
[UTC_DATE::2027-01-01T02:21:17.008124+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ef71c60e.png
[UTC_DATE::2027-01-01T02:21:17.135916+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:17.213589+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Policy - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\be936848.png
[UTC_DATE::2027-01-01T02:21:17.219385+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Policy - maquis — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:21:17.645389+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:17.681038+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:21:17.785458+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\fb190bc8.png
[UTC_DATE::2027-01-01T02:21:17.827396+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — / opens
[UTC_DATE::2027-01-01T02:21:17.848757+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:17.919279+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:21:18.035556+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\a0c1aab2.png
[UTC_DATE::2027-01-01T02:21:18.193947+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:21:18.286544+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:18.315400+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\d4263dee.png
[UTC_DATE::2027-01-01T02:21:18.525272+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\2625f091.png
[UTC_DATE::2027-01-01T02:21:18.582990+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:21:18.587070+00:00][THREAD::ThreadPoolExecutor-0_3] ℹ️  example/Readers/Looks, screens and pages/Tailwind - maquis — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\4a2476db.png
[UTC_DATE::2027-01-01T02:21:18.664534+00:00][THREAD::ThreadPoolExecutor-0_3] ✅  example/Readers/Looks, screens and pages/Tailwind - maquis — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:18.694109+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:21:19.008017+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f8a9ef72.png
[UTC_DATE::2027-01-01T02:21:19.028130+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:21:19.388204+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:19.461537+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — The search answers
[UTC_DATE::2027-01-01T02:21:19.468562+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\87b68885.png
[UTC_DATE::2027-01-01T02:21:19.622524+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:19.623303+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page opens
[UTC_DATE::2027-01-01T02:21:19.844780+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\318642ab.png
[UTC_DATE::2027-01-01T02:21:19.851555+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /: nothing blocked
[UTC_DATE::2027-01-01T02:21:20.007431+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:20.107708+00:00][THREAD::ThreadPoolExecutor-0_4] ℹ️  example/Readers/Looks, screens and pages/Policy - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\ffca5d05.png
[UTC_DATE::2027-01-01T02:21:20.110705+00:00][THREAD::ThreadPoolExecutor-0_4] ✅  example/Readers/Looks, screens and pages/Policy - calanque — /no-such-page: nothing blocked
[UTC_DATE::2027-01-01T02:21:20.296680+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f5b244bd.png
[UTC_DATE::2027-01-01T02:21:20.330377+00:00][THREAD::ThreadPoolExecutor-0_2] 🧪  Tailwind - scandola
[UTC_DATE::2027-01-01T02:21:20.359788+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:20.492394+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind opens
[UTC_DATE::2027-01-01T02:21:20.563033+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\62d48e9b.png
[UTC_DATE::2027-01-01T02:21:20.808250+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:20.846079+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /docs/tailwind: nothing blocked
[UTC_DATE::2027-01-01T02:21:20.865069+00:00][THREAD::ThreadPoolExecutor-0_1] ℹ️  example/Readers/Looks, screens and pages/Tailwind - calanque — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\c97b2eb8.png
[UTC_DATE::2027-01-01T02:21:20.920123+00:00][THREAD::ThreadPoolExecutor-0_1] ✅  example/Readers/Looks, screens and pages/Tailwind - calanque — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:20.957344+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced none
[UTC_DATE::2027-01-01T02:21:21.032749+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\6e2427fd.png
[UTC_DATE::2027-01-01T02:21:21.105504+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced none
[UTC_DATE::2027-01-01T02:21:21.228824+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon opens
[UTC_DATE::2027-01-01T02:21:21.411236+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\93423e41.png
[UTC_DATE::2027-01-01T02:21:21.590659+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:21.662117+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\5781c825.png
[UTC_DATE::2027-01-01T02:21:21.702270+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced none
[UTC_DATE::2027-01-01T02:21:21.906962+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/maquis/corsicamon: nothing blocked
[UTC_DATE::2027-01-01T02:21:22.090722+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:22.154529+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\e7719785.png
[UTC_DATE::2027-01-01T02:21:22.200254+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system dark, forced light
[UTC_DATE::2027-01-01T02:21:22.239969+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any opens
[UTC_DATE::2027-01-01T02:21:22.314905+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\f0d364f8.png
[UTC_DATE::2027-01-01T02:21:22.590343+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Opens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:22.646071+00:00][THREAD::ThreadPoolExecutor-0_2] ℹ️  example/Readers/Looks, screens and pages/Tailwind - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\53bf56da.png
[UTC_DATE::2027-01-01T02:21:22.669970+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /blog/academy/typescript/diploma-of-banned-any: nothing blocked
[UTC_DATE::2027-01-01T02:21:22.689547+00:00][THREAD::ThreadPoolExecutor-0_2] ✅  example/Readers/Looks, screens and pages/Tailwind - scandola — Follows the tokens, system light, forced dark
[UTC_DATE::2027-01-01T02:21:23.006158+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page opens
[UTC_DATE::2027-01-01T02:21:23.045010+00:00][THREAD::ThreadPoolExecutor-0_0] ℹ️  example/Readers/Looks, screens and pages/Policy - scandola — Screenshot: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\screenshots\3191a49d.png
[UTC_DATE::2027-01-01T02:21:23.358487+00:00][THREAD::ThreadPoolExecutor-0_0] ✅  example/Readers/Looks, screens and pages/Policy - scandola — /no-such-page: nothing blocked
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\results\77a354a8.json
ℹ️  Plugin execution done. Output: D:\a\figatellultimate\figatellultimate\.tmp\example-report\ocarina\runs\20270101T022123Z-92044496.json
Readers
• Looks, screens and pages
  › Phone 667x375 - calanque
    » PASSED
  › Phone 320x700 - maquis
    » PASSED
  › Phone 320x700 - scandola
    » PASSED
  › Phone 320x700 - calanque
    » PASSED
  › Phone 667x375 - maquis
    » PASSED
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
  › Any width - blog
    » PASSED
  › Any width - home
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
  › Any width - lp launch-v1
    » PASSED
  › Any width - series vigil-tales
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
  › Tailwind - maquis
    » PASSED
  › Policy - calanque
    » PASSED
  › Tailwind - calanque
    » PASSED
  › Tailwind - scandola
    » PASSED
  › Policy - scandola
    » PASSED

Test results:
33 PASSED

Tests duration: 1 minute and 10 seconds (70.75 seconds)

```

</details>
