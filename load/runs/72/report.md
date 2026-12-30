# Load test: 2500 generated posts per locale

- **Runner**: AMD EPYC 9V74 80-Core Processor (4 cores, Node v26.15.0, linux-x64)
- [Raw measurements](files/load-test.json)

## Budgets

![Share of each budget used: past the dashed line, a budget is exceeded](files/budgets.svg)

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 6.4 | 10 | ✓ |
| JS gzip of / (kB) | 228.5 | 228 | ✖ |
| JS gzip of /blog (kB) | 246.3 | 244 | ✖ |
| JS gzip of /blog/empire (kB) | 246.3 | 244 | ✖ |
| JS gzip of /blog/empire/decrees (kB) | 246.3 | 244 | ✖ |
| JS gzip of /authors/igor (kB) | 246.3 | 244 | ✖ |
| JS gzip of /docs (kB) | 230.1 | 228 | ✖ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 225.4 | 228 | ✓ |
| HTML gzip of / (kB) | 23.9 | 27 | ✓ |
| HTML gzip of /blog (kB) | 13.2 | 14 | ✓ |
| HTML gzip of /docs (kB) | 13.3 | 14 | ✓ |
| HTML gzip of a post (kB) | 18.3 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 16.4 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 20.2 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 135.1 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 49.9 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 87.0 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 66.1 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 105.9 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |

## Times

![Time of each step: on one machine, the same run](files/times.svg)

| Step | Time |
|---|---|
| figatellultimate build | 38.9 s |
| figatellultimate build (--no-workers) | 52.3 s |
| next typegen | 8.1 s |
| typecheck (tsc) | 6.4 s |
| next build | 248.8 s |
| figatellultimate search | 17.8 s |

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 75783.8 kB
- All client JavaScript (`.next/static`): 45 files, 1106.4 kB
- Search index (`public/pagefind`): 14566.9 kB
- Shell, the scripts every page below loads, fetched once and kept: 18 files, 219.0 kB gzip

| Page | HTML | HTML gzip | HTML Brotli (quality 3) | JS loaded by the page | JS gzip | JS Brotli (quality 3) | JS gzip, the shell aside |
|---|---|---|---|---|---|---|---|
| `/` | 123.4 kB | 23.9 kB | 19.2 kB | 721.2 kB | 228.5 kB | 235.1 kB | 9.5 kB |
| `/blog` | 67.7 kB | 13.2 kB | 13.5 kB | 770.7 kB | 246.3 kB | 253.7 kB | 27.3 kB |
| `/blog/empire` | 74.4 kB | 14.0 kB | 14.0 kB | 770.7 kB | 246.3 kB | 253.7 kB | 27.3 kB |
| `/blog/empire/decrees` | 89.8 kB | 16.4 kB | 15.7 kB | 770.7 kB | 246.3 kB | 253.7 kB | 27.3 kB |
| `/authors/igor` | 115.7 kB | 20.2 kB | 17.8 kB | 770.7 kB | 246.3 kB | 253.7 kB | 27.3 kB |
| `/docs` | 66.8 kB | 13.3 kB | 13.2 kB | 725.7 kB | 230.1 kB | 236.8 kB | 11.1 kB |
| `/blog/empire/decrees/load-00000` | 79.7 kB | 18.3 kB | 17.0 kB | 712.6 kB | 225.4 kB | 231.9 kB | 6.4 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

![Bytes on the wire, step by step: what each kind of file weighs in it](files/navigation.svg)

Changing page after the first load (6 times): 150.3 kB at the median. Their JavaScript alone: 0.0 kB at the median. The heaviest: go to a category, 173.5 kB.

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 25.0 kB | 39.7 kB (7) | 264.6 kB | 79.1 kB | 22.4 kB | **430.9 kB** |
| go to the blog | 0.0 kB | 61.1 kB (14) | 32.3 kB | 70.8 kB | 1.4 kB | **165.5 kB** |
| go to a category | 0.0 kB | 112.2 kB (23) | 0.0 kB | 58.5 kB | 2.8 kB | **173.5 kB** |
| go to a subcategory | 0.0 kB | 48.7 kB (10) | 0.0 kB | 58.9 kB | 3.6 kB | **111.3 kB** |
| page 2 | 0.0 kB | 53.6 kB (12) | 0.0 kB | 25.2 kB | 0.0 kB | **78.8 kB** |
| sort oldest first | 0.0 kB | 62.7 kB (12) | 0.0 kB | 40.2 kB | 12.9 kB | **115.9 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.6 kB | 127.5 kB | 0.0 kB | **135.1 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 61.2 kB (12) | 0.0 kB | 99.5 kB | 6.1 kB | **166.8 kB** |
| search "migrations" | 0.0 kB | 11.9 kB (2) | 42.6 kB | 0.0 kB | 116.1 kB | **170.5 kB** |

## Pagination, the server 300 ms away (a burst of clicks on next)

![Time from a click on next to the new page: with the listing’s batches and without them](files/pagination.svg)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 388 ms | 411 ms | **50 ms** | **87 ms** |
| `/authors/igor` | 404 ms | 462 ms | **66 ms** | **106 ms** |
