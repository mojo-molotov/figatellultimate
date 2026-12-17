# Load test: 2500 generated posts per locale

- **Runner**: AMD EPYC 9V74 80-Core Processor (4 cores, Node v26.13.1, linux-x64)
- [Raw measurements](files/load-test.json)

## Budgets

![Share of each budget used: past the dashed line, a budget is exceeded](files/budgets.svg)

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 5.3 | 10 | ✓ |
| JS gzip of / (kB) | 223.1 | 228 | ✓ |
| JS gzip of /blog (kB) | 241.3 | 244 | ✓ |
| JS gzip of /blog/empire (kB) | 241.3 | 244 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 241.3 | 244 | ✓ |
| JS gzip of /authors/igor (kB) | 241.3 | 244 | ✓ |
| JS gzip of /docs (kB) | 224.6 | 228 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 220.0 | 228 | ✓ |
| HTML gzip of / (kB) | 24.8 | 27 | ✓ |
| HTML gzip of /blog (kB) | 12.6 | 13 | ✓ |
| HTML gzip of /docs (kB) | 13.7 | 14 | ✓ |
| HTML gzip of a post (kB) | 18.2 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 16.6 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 20.5 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 135.1 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 52.4 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 85.6 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 61.3 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 96.9 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |

## Times

![Time of each step: on one machine, the same run](files/times.svg)

| Step | Time |
|---|---|
| figatellultimate build | 36.5 s |
| figatellultimate build (--no-workers) | 49.5 s |
| next typegen | 7.2 s |
| typecheck (tsc) | 5.3 s |
| next build | 224.0 s |
| figatellultimate search | 16.9 s |

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 72958.0 kB
- All client JavaScript (`.next/static`): 46 files, 1067.7 kB
- Search index (`public/pagefind`): 14549.1 kB

| Page | HTML | HTML gzip | JS loaded by the page | JS gzip |
|---|---|---|---|---|
| `/` | 133.6 kB | 24.8 kB | 704.3 kB | 223.1 kB |
| `/blog` | 67.2 kB | 12.6 kB | 754.1 kB | 241.3 kB |
| `/blog/empire` | 80.2 kB | 15.0 kB | 754.1 kB | 241.3 kB |
| `/blog/empire/decrees` | 92.4 kB | 16.6 kB | 754.1 kB | 241.3 kB |
| `/authors/igor` | 119.7 kB | 20.5 kB | 754.1 kB | 241.3 kB |
| `/docs` | 69.0 kB | 13.7 kB | 708.6 kB | 224.6 kB |
| `/blog/empire/decrees/load-00000` | 79.2 kB | 18.2 kB | 695.7 kB | 220.0 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

![Bytes on the wire, step by step: what each kind of file weighs in it](files/navigation.svg)

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 25.9 kB | 39.2 kB (7) | 260.4 kB | 67.3 kB | 21.8 kB | **414.6 kB** |
| go to the blog | 0.0 kB | 58.8 kB (14) | 23.8 kB | 70.8 kB | 1.4 kB | **154.9 kB** |
| go to a category | 0.0 kB | 111.3 kB (23) | 0.0 kB | 58.1 kB | 2.8 kB | **172.1 kB** |
| go to a subcategory | 0.0 kB | 48.2 kB (10) | 0.0 kB | 58.9 kB | 3.6 kB | **110.7 kB** |
| page 2 | 0.0 kB | 52.9 kB (12) | 0.0 kB | 25.2 kB | 0.0 kB | **78.1 kB** |
| sort oldest first | 0.0 kB | 82.5 kB (16) | 0.0 kB | 40.2 kB | 12.9 kB | **135.6 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.5 kB | 127.5 kB | 0.0 kB | **135.1 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 60.5 kB (12) | 0.0 kB | 98.9 kB | 6.1 kB | **165.5 kB** |
| search "migrations" | 0.0 kB | 15.8 kB (2) | 42.3 kB | 0.0 kB | 110.7 kB | **168.8 kB** |

## Pagination, the server 300 ms away (a burst of clicks on next)

![Time from a click on next to the new page: with the listing’s batches and without them](files/pagination.svg)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 393 ms | 442 ms | **52 ms** | **86 ms** |
| `/authors/igor` | 411 ms | 440 ms | **61 ms** | **97 ms** |
