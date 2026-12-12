# Load test: 2500 generated posts per locale

## Times

- figatellultimate build: 113.4 s
- next typegen: 51.2 s
- typecheck (tsc): 5.2 s
- next build: 261.0 s
- figatellultimate search: 44.4 s

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 72165.8 kB
- All client JavaScript (`.next/static`): 40 files, 1052.1 kB
- Search index (`public/pagefind`): 14441.4 kB

| Page | HTML | HTML gzip | JS loaded by the page | JS gzip |
|---|---|---|---|---|
| `/` | 106.6 kB | 20.9 kB | 694.4 kB | 218.9 kB |
| `/blog` | 63.7 kB | 12.1 kB | 742.7 kB | 235.9 kB |
| `/blog/empire` | 76.8 kB | 14.4 kB | 742.7 kB | 235.9 kB |
| `/blog/empire/decrees` | 88.9 kB | 16.0 kB | 742.7 kB | 235.9 kB |
| `/authors/igor` | 116.2 kB | 19.5 kB | 742.7 kB | 235.9 kB |
| `/docs` | 65.0 kB | 13.0 kB | 694.4 kB | 218.9 kB |
| `/blog/empire/decrees/load-00000` | 75.6 kB | 17.6 kB | 742.7 kB | 235.9 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 22.2 kB | 41.1 kB (7) | 259.5 kB | 62.2 kB | 32.8 kB | **417.8 kB** |
| go to the blog | 0.0 kB | 60.3 kB (14) | 25.0 kB | 70.8 kB | 1.7 kB | **157.6 kB** |
| go to a category | 0.0 kB | 114.7 kB (23) | 0.0 kB | 58.1 kB | 3.1 kB | **175.8 kB** |
| go to a subcategory | 0.0 kB | 49.9 kB (10) | 0.0 kB | 58.9 kB | 3.9 kB | **112.7 kB** |
| page 2 | 0.0 kB | 55.0 kB (12) | 0.0 kB | 34.3 kB | 0.0 kB | **89.2 kB** |
| sort oldest first | 0.0 kB | 63.9 kB (12) | 0.0 kB | 40.2 kB | 14.1 kB | **118.2 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.5 kB | 37.9 kB | 0.0 kB | **45.4 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 62.7 kB (12) | 0.0 kB | 98.9 kB | 6.3 kB | **167.9 kB** |
| search "migrations" | 0.0 kB | 11.3 kB (2) | 41.9 kB | 0.0 kB | 111.3 kB | **164.4 kB** |

## Pagination, the server 300 ms away (12 clicks on next, 150 ms apart)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 408 ms | 502 ms | **61 ms** | **146 ms** |
| `/authors/igor` | 438 ms | 486 ms | **67 ms** | **157 ms** |

## Budgets

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 5.2 | 10 | ✓ |
| JS gzip of / (kB) | 218.9 | 240 | ✓ |
| JS gzip of /blog (kB) | 235.9 | 240 | ✓ |
| JS gzip of /blog/empire (kB) | 235.9 | 240 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 235.9 | 240 | ✓ |
| JS gzip of /authors/igor (kB) | 235.9 | 240 | ✓ |
| JS gzip of /docs (kB) | 218.9 | 240 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 235.9 | 240 | ✓ |
| HTML gzip of / (kB) | 20.9 | 22 | ✓ |
| HTML gzip of /blog (kB) | 12.1 | 13 | ✓ |
| HTML gzip of /docs (kB) | 13.0 | 14 | ✓ |
| HTML gzip of a post (kB) | 17.6 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 16.0 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 19.5 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 45.4 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 61.4 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 145.7 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 67.5 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 157.0 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |
