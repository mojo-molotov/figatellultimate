# Load test: 2500 generated posts per locale

- **Runner**: AMD EPYC 9V45 96-Core Processor (4 cores, Node v26.15.0, linux-x64)
- [Raw measurements](files/load-test.json)

## Budgets

![Share of each budget used: past the dashed line, a budget is exceeded](files/budgets.svg)

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 5.0 | 10 | ✓ |
| JS gzip of / (kB) | 225.1 | 228 | ✓ |
| JS gzip of /blog (kB) | 244.4 | 244 | ✖ |
| JS gzip of /blog/empire (kB) | 244.4 | 244 | ✖ |
| JS gzip of /blog/empire/decrees (kB) | 244.4 | 244 | ✖ |
| JS gzip of /authors/igor (kB) | 244.4 | 244 | ✖ |
| JS gzip of /docs (kB) | 226.7 | 228 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 222.1 | 228 | ✓ |
| HTML gzip of / (kB) | 25.0 | 27 | ✓ |
| HTML gzip of /blog (kB) | 13.6 | 14 | ✓ |
| HTML gzip of /docs (kB) | 14.0 | 14 | ✖ |
| HTML gzip of a post (kB) | 18.4 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 16.8 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 20.7 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 135.1 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 53.1 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 84.0 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 61.8 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 78.3 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |

## Times

![Time of each step: on one machine, the same run](files/times.svg)

| Step | Time |
|---|---|
| figatellultimate build | 31.3 s |
| figatellultimate build (--no-workers) | 41.8 s |
| next typegen | 6.1 s |
| typecheck (tsc) | 5.0 s |
| next build | 212.7 s |
| figatellultimate search | 13.4 s |

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 74687.7 kB
- All client JavaScript (`.next/static`): 45 files, 1077.0 kB
- Search index (`public/pagefind`): 14562.6 kB
- Shell, the scripts every page below loads, fetched once and kept: 18 files, 215.7 kB gzip

| Page | HTML | HTML gzip | HTML Brotli (quality 3) | JS loaded by the page | JS gzip | JS Brotli (quality 3) | JS gzip, the shell aside |
|---|---|---|---|---|---|---|---|
| `/` | 134.5 kB | 25.0 kB | 19.8 kB | 710.3 kB | 225.1 kB | 231.7 kB | 9.4 kB |
| `/blog` | 71.0 kB | 13.6 kB | 13.8 kB | 763.4 kB | 244.4 kB | 251.8 kB | 28.7 kB |
| `/blog/empire` | 81.1 kB | 15.2 kB | 14.5 kB | 763.4 kB | 244.4 kB | 251.8 kB | 28.7 kB |
| `/blog/empire/decrees` | 93.2 kB | 16.8 kB | 15.9 kB | 763.4 kB | 244.4 kB | 251.8 kB | 28.7 kB |
| `/authors/igor` | 120.9 kB | 20.7 kB | 18.0 kB | 763.4 kB | 244.4 kB | 251.8 kB | 28.7 kB |
| `/docs` | 70.3 kB | 14.0 kB | 14.0 kB | 714.7 kB | 226.7 kB | 233.3 kB | 11.0 kB |
| `/blog/empire/decrees/load-00000` | 80.2 kB | 18.4 kB | 17.1 kB | 701.7 kB | 222.1 kB | 228.5 kB | 6.3 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

![Bytes on the wire, step by step: what each kind of file weighs in it](files/navigation.svg)

Changing page after the first load (6 times): 142.8 kB at the median. Their JavaScript alone: 0.0 kB at the median. The heaviest: go to a category, 182.1 kB.

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 26.2 kB | 39.7 kB (7) | 262.6 kB | 67.3 kB | 22.3 kB | **418.1 kB** |
| go to the blog | 0.0 kB | 60.1 kB (13) | 24.9 kB | 64.0 kB | 1.4 kB | **150.5 kB** |
| go to a category | 0.0 kB | 114.5 kB (24) | 0.0 kB | 64.8 kB | 2.8 kB | **182.1 kB** |
| go to a subcategory | 0.0 kB | 48.9 kB (10) | 0.0 kB | 58.9 kB | 3.6 kB | **111.4 kB** |
| page 2 | 0.0 kB | 53.7 kB (12) | 0.0 kB | 25.2 kB | 0.0 kB | **78.9 kB** |
| sort oldest first | 0.0 kB | 83.7 kB (16) | 0.0 kB | 40.2 kB | 12.9 kB | **136.9 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.6 kB | 127.5 kB | 0.0 kB | **135.1 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 61.4 kB (12) | 0.0 kB | 98.9 kB | 6.1 kB | **166.3 kB** |
| search "migrations" | 0.0 kB | 11.9 kB (2) | 42.3 kB | 0.0 kB | 116.0 kB | **170.2 kB** |

## Pagination, the server 300 ms away (a burst of clicks on next)

![Time from a click on next to the new page: with the listing’s batches and without them](files/pagination.svg)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 368 ms | 404 ms | **53 ms** | **84 ms** |
| `/authors/igor` | 396 ms | 412 ms | **62 ms** | **78 ms** |
