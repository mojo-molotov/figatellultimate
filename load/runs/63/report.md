# Load test: 2500 generated posts per locale

- **Runner**: AMD EPYC 9V74 80-Core Processor (4 cores, Node v26.15.0, linux-x64)
- [Raw measurements](files/load-test.json)

## Budgets

![Share of each budget used: past the dashed line, a budget is exceeded](files/budgets.svg)

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 5.7 | 10 | ✓ |
| JS gzip of / (kB) | 224.0 | 228 | ✓ |
| JS gzip of /blog (kB) | 242.4 | 244 | ✓ |
| JS gzip of /blog/empire (kB) | 242.4 | 244 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 242.4 | 244 | ✓ |
| JS gzip of /authors/igor (kB) | 242.4 | 244 | ✓ |
| JS gzip of /docs (kB) | 225.6 | 228 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 220.9 | 228 | ✓ |
| HTML gzip of / (kB) | 24.9 | 27 | ✓ |
| HTML gzip of /blog (kB) | 12.7 | 13 | ✓ |
| HTML gzip of /docs (kB) | 13.8 | 14 | ✓ |
| HTML gzip of a post (kB) | 18.3 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 16.7 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 20.6 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 135.1 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 66.1 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 95.3 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 63.4 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 104.7 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |

## Times

![Time of each step: on one machine, the same run](files/times.svg)

| Step | Time |
|---|---|
| figatellultimate build | 38.4 s |
| figatellultimate build (--no-workers) | 51.6 s |
| next typegen | 6.9 s |
| typecheck (tsc) | 5.7 s |
| next build | 237.6 s |
| figatellultimate search | 16.9 s |

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 72970.1 kB
- All client JavaScript (`.next/static`): 45 files, 1070.5 kB
- Search index (`public/pagefind`): 14547.7 kB

| Page | HTML | HTML gzip | JS loaded by the page | JS gzip |
|---|---|---|---|---|
| `/` | 133.9 kB | 24.9 kB | 706.9 kB | 224.0 kB |
| `/blog` | 67.5 kB | 12.7 kB | 757.2 kB | 242.4 kB |
| `/blog/empire` | 80.5 kB | 15.1 kB | 757.2 kB | 242.4 kB |
| `/blog/empire/decrees` | 92.7 kB | 16.7 kB | 757.2 kB | 242.4 kB |
| `/authors/igor` | 120.0 kB | 20.6 kB | 757.2 kB | 242.4 kB |
| `/docs` | 69.3 kB | 13.8 kB | 711.3 kB | 225.6 kB |
| `/blog/empire/decrees/load-00000` | 79.5 kB | 18.3 kB | 698.3 kB | 220.9 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

![Bytes on the wire, step by step: what each kind of file weighs in it](files/navigation.svg)

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 26.0 kB | 39.5 kB (7) | 261.4 kB | 67.3 kB | 22.0 kB | **416.2 kB** |
| go to the blog | 0.0 kB | 59.3 kB (14) | 24.0 kB | 70.8 kB | 1.4 kB | **155.5 kB** |
| go to a category | 0.0 kB | 112.1 kB (23) | 0.0 kB | 58.1 kB | 2.8 kB | **173.0 kB** |
| go to a subcategory | 0.0 kB | 48.6 kB (10) | 0.0 kB | 58.9 kB | 3.6 kB | **111.1 kB** |
| page 2 | 0.0 kB | 53.3 kB (12) | 0.0 kB | 25.2 kB | 0.0 kB | **78.5 kB** |
| sort oldest first | 0.0 kB | 83.1 kB (16) | 0.0 kB | 40.2 kB | 12.9 kB | **136.2 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.5 kB | 127.5 kB | 0.0 kB | **135.1 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 61.0 kB (12) | 0.0 kB | 98.9 kB | 6.1 kB | **165.9 kB** |
| search "migrations" | 0.0 kB | 16.3 kB (2) | 42.3 kB | 0.0 kB | 110.7 kB | **169.3 kB** |

## Pagination, the server 300 ms away (a burst of clicks on next)

![Time from a click on next to the new page: with the listing’s batches and without them](files/pagination.svg)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 384 ms | 453 ms | **66 ms** | **95 ms** |
| `/authors/igor` | 405 ms | 440 ms | **63 ms** | **105 ms** |
