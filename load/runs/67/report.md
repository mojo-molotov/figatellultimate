# Load test: 2500 generated posts per locale

- **Runner**: AMD EPYC 7763 64-Core Processor (4 cores, Node v26.15.0, linux-x64)
- [Raw measurements](files/load-test.json)

## Budgets

![Share of each budget used: past the dashed line, a budget is exceeded](files/budgets.svg)

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 8.0 | 10 | ✓ |
| JS gzip of / (kB) | 225.6 | 228 | ✓ |
| JS gzip of /blog (kB) | 243.9 | 244 | ✓ |
| JS gzip of /blog/empire (kB) | 243.9 | 244 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 243.9 | 244 | ✓ |
| JS gzip of /authors/igor (kB) | 243.9 | 244 | ✓ |
| JS gzip of /docs (kB) | 227.2 | 228 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 222.5 | 228 | ✓ |
| HTML gzip of / (kB) | 25.0 | 27 | ✓ |
| HTML gzip of /blog (kB) | 13.5 | 14 | ✓ |
| HTML gzip of /docs (kB) | 13.4 | 14 | ✓ |
| HTML gzip of a post (kB) | 18.4 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 16.7 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 20.7 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 135.1 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 63.5 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 107.4 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 68.9 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 121.5 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |

## Times

![Time of each step: on one machine, the same run](files/times.svg)

| Step | Time |
|---|---|
| figatellultimate build | 50.9 s |
| figatellultimate build (--no-workers) | 63.2 s |
| next typegen | 9.4 s |
| typecheck (tsc) | 8.0 s |
| next build | 314.8 s |
| figatellultimate search | 21.6 s |

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 74687.7 kB
- All client JavaScript (`.next/static`): 45 files, 1077.9 kB
- Search index (`public/pagefind`): 14562.6 kB
- Shell, the scripts every page below loads, fetched once and kept: 18 files, 216.2 kB gzip

| Page | HTML | HTML gzip | HTML Brotli (quality 3) | JS loaded by the page | JS gzip | JS Brotli (quality 3) | JS gzip, the shell aside |
|---|---|---|---|---|---|---|---|
| `/` | 134.5 kB | 25.0 kB | 19.8 kB | 711.3 kB | 225.6 kB | 232.1 kB | 9.4 kB |
| `/blog` | 70.4 kB | 13.5 kB | 13.7 kB | 761.5 kB | 243.9 kB | 251.3 kB | 27.8 kB |
| `/blog/empire` | 80.5 kB | 14.4 kB | 14.4 kB | 761.5 kB | 243.9 kB | 251.3 kB | 27.8 kB |
| `/blog/empire/decrees` | 92.5 kB | 16.7 kB | 15.9 kB | 761.5 kB | 243.9 kB | 251.3 kB | 27.8 kB |
| `/authors/igor` | 120.1 kB | 20.7 kB | 17.9 kB | 761.5 kB | 243.9 kB | 251.3 kB | 27.8 kB |
| `/docs` | 68.5 kB | 13.4 kB | 13.3 kB | 715.7 kB | 227.2 kB | 233.7 kB | 11.0 kB |
| `/blog/empire/decrees/load-00000` | 80.2 kB | 18.4 kB | 17.1 kB | 702.7 kB | 222.5 kB | 228.9 kB | 6.3 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

![Bytes on the wire, step by step: what each kind of file weighs in it](files/navigation.svg)

Changing page after the first load (6 times): 147.0 kB at the median. Their JavaScript alone: 0.0 kB at the median. The heaviest: go to a category, 173.7 kB.

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 26.2 kB | 39.7 kB (7) | 263.3 kB | 67.3 kB | 22.3 kB | **418.8 kB** |
| go to the blog | 0.0 kB | 61.8 kB (14) | 24.9 kB | 70.8 kB | 1.4 kB | **158.8 kB** |
| go to a category | 0.0 kB | 112.8 kB (23) | 0.0 kB | 58.1 kB | 2.8 kB | **173.7 kB** |
| go to a subcategory | 0.0 kB | 48.9 kB (10) | 0.0 kB | 58.9 kB | 3.6 kB | **111.4 kB** |
| page 2 | 0.0 kB | 53.6 kB (12) | 0.0 kB | 25.2 kB | 0.0 kB | **78.8 kB** |
| sort oldest first | 0.0 kB | 62.8 kB (12) | 0.0 kB | 40.2 kB | 12.9 kB | **115.9 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.6 kB | 127.5 kB | 0.0 kB | **135.1 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 61.4 kB (12) | 0.0 kB | 98.9 kB | 6.1 kB | **166.3 kB** |
| search "migrations" | 0.0 kB | 11.9 kB (2) | 42.3 kB | 0.0 kB | 116.0 kB | **170.2 kB** |

## Pagination, the server 300 ms away (a burst of clicks on next)

![Time from a click on next to the new page: with the listing’s batches and without them](files/pagination.svg)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 408 ms | 511 ms | **64 ms** | **107 ms** |
| `/authors/igor` | 431 ms | 472 ms | **69 ms** | **121 ms** |
