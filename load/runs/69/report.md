# Load test: 2500 generated posts per locale

- **Runner**: AMD EPYC 9V74 80-Core Processor (4 cores, Node v26.15.0, linux-x64)
- [Raw measurements](files/load-test.json)

## Budgets

![Share of each budget used: past the dashed line, a budget is exceeded](files/budgets.svg)

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 5.9 | 10 | ✓ |
| JS gzip of / (kB) | 225.9 | 228 | ✓ |
| JS gzip of /blog (kB) | 243.6 | 244 | ✓ |
| JS gzip of /blog/empire (kB) | 243.6 | 244 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 243.6 | 244 | ✓ |
| JS gzip of /authors/igor (kB) | 243.6 | 244 | ✓ |
| JS gzip of /docs (kB) | 227.5 | 228 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 222.8 | 228 | ✓ |
| HTML gzip of / (kB) | 25.0 | 27 | ✓ |
| HTML gzip of /blog (kB) | 13.4 | 14 | ✓ |
| HTML gzip of /docs (kB) | 13.4 | 14 | ✓ |
| HTML gzip of a post (kB) | 18.3 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 16.7 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 20.7 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 135.1 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 56.6 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 92.3 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 62.1 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 119.5 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |

## Times

![Time of each step: on one machine, the same run](files/times.svg)

| Step | Time |
|---|---|
| figatellultimate build | 38.8 s |
| figatellultimate build (--no-workers) | 49.7 s |
| next typegen | 7.4 s |
| typecheck (tsc) | 5.9 s |
| next build | 245.2 s |
| figatellultimate search | 17.6 s |

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 74747.7 kB
- All client JavaScript (`.next/static`): 45 files, 1097.5 kB
- Search index (`public/pagefind`): 14563.0 kB
- Shell, the scripts every page below loads, fetched once and kept: 18 files, 216.5 kB gzip

| Page | HTML | HTML gzip | HTML Brotli (quality 3) | JS loaded by the page | JS gzip | JS Brotli (quality 3) | JS gzip, the shell aside |
|---|---|---|---|---|---|---|---|
| `/` | 134.6 kB | 25.0 kB | 19.9 kB | 713.2 kB | 225.9 kB | 232.4 kB | 9.4 kB |
| `/blog` | 70.3 kB | 13.4 kB | 13.7 kB | 762.5 kB | 243.6 kB | 250.8 kB | 27.1 kB |
| `/blog/empire` | 80.5 kB | 14.4 kB | 14.3 kB | 762.5 kB | 243.6 kB | 250.8 kB | 27.1 kB |
| `/blog/empire/decrees` | 92.4 kB | 16.7 kB | 15.9 kB | 762.5 kB | 243.6 kB | 250.8 kB | 27.1 kB |
| `/authors/igor` | 120.1 kB | 20.7 kB | 17.9 kB | 762.5 kB | 243.6 kB | 250.8 kB | 27.1 kB |
| `/docs` | 68.5 kB | 13.4 kB | 13.3 kB | 717.7 kB | 227.5 kB | 234.1 kB | 11.0 kB |
| `/blog/empire/decrees/load-00000` | 80.2 kB | 18.3 kB | 17.1 kB | 704.6 kB | 222.8 kB | 229.2 kB | 6.3 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

![Bytes on the wire, step by step: what each kind of file weighs in it](files/navigation.svg)

Changing page after the first load (6 times): 150.5 kB at the median. Their JavaScript alone: 0.0 kB at the median. The heaviest: go to a category, 173.5 kB.

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 26.2 kB | 39.7 kB (7) | 261.8 kB | 67.3 kB | 22.4 kB | **417.4 kB** |
| go to the blog | 0.0 kB | 61.7 kB (14) | 32.1 kB | 70.8 kB | 1.4 kB | **165.9 kB** |
| go to a category | 0.0 kB | 112.6 kB (23) | 0.0 kB | 58.1 kB | 2.8 kB | **173.5 kB** |
| go to a subcategory | 0.0 kB | 48.8 kB (10) | 0.0 kB | 58.9 kB | 3.6 kB | **111.3 kB** |
| page 2 | 0.0 kB | 53.6 kB (12) | 0.0 kB | 25.2 kB | 0.0 kB | **78.8 kB** |
| sort oldest first | 0.0 kB | 62.7 kB (12) | 0.0 kB | 40.2 kB | 12.9 kB | **115.8 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.6 kB | 127.5 kB | 0.0 kB | **135.1 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 61.3 kB (12) | 0.0 kB | 98.9 kB | 6.1 kB | **166.2 kB** |
| search "migrations" | 0.0 kB | 11.9 kB (2) | 42.5 kB | 0.0 kB | 116.1 kB | **170.4 kB** |

## Pagination, the server 300 ms away (a burst of clicks on next)

![Time from a click on next to the new page: with the listing’s batches and without them](files/pagination.svg)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 388 ms | 433 ms | **57 ms** | **92 ms** |
| `/authors/igor` | 405 ms | 438 ms | **62 ms** | **120 ms** |
