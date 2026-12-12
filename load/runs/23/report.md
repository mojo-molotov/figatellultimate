# Load test: 2500 generated posts per locale

## Times

- figatellultimate build: 90.5 s
- next typegen: 34.5 s
- typecheck (tsc): 4.5 s
- next build: 232.7 s
- figatellultimate search: 24.9 s

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6481 blog files
- `.figatellultimate/`: 71977.4 kB
- All client JavaScript (`.next/static`): 40 files, 1032.3 kB
- Search index (`public/pagefind`): 14426.9 kB

| Page | HTML | HTML gzip | JS loaded by the page | JS gzip |
|---|---|---|---|---|
| `/` | 102.2 kB | 20.0 kB | 689.0 kB | 216.9 kB |
| `/blog` | 63.0 kB | 12.0 kB | 737.2 kB | 233.9 kB |
| `/blog/empire` | 76.0 kB | 13.6 kB | 737.2 kB | 233.9 kB |
| `/blog/empire/decrees` | 88.1 kB | 15.9 kB | 737.2 kB | 233.9 kB |
| `/authors/igor` | 115.4 kB | 19.8 kB | 737.2 kB | 233.9 kB |
| `/docs` | 64.2 kB | 12.8 kB | 689.0 kB | 216.9 kB |
| `/blog/empire/decrees/load-00000` | 74.8 kB | 17.4 kB | 737.2 kB | 233.9 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 21.3 kB | 41.1 kB (7) | 258.3 kB | 59.3 kB | 31.6 kB | **411.6 kB** |
| go to the blog | 0.0 kB | 60.1 kB (14) | 24.7 kB | 70.8 kB | 1.7 kB | **157.2 kB** |
| go to a category | 0.0 kB | 114.6 kB (23) | 0.0 kB | 58.1 kB | 3.1 kB | **175.7 kB** |
| go to a subcategory | 0.0 kB | 49.9 kB (10) | 0.0 kB | 58.9 kB | 3.9 kB | **112.7 kB** |
| page 2 | 0.0 kB | 54.9 kB (12) | 0.0 kB | 34.3 kB | 0.0 kB | **89.2 kB** |
| sort oldest first | 0.0 kB | 63.8 kB (12) | 0.0 kB | 40.2 kB | 14.1 kB | **118.1 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 7.5 kB | 37.9 kB | 0.0 kB | **45.4 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 62.7 kB (12) | 0.0 kB | 98.9 kB | 6.3 kB | **167.9 kB** |
| search "migrations" | 0.0 kB | 11.2 kB (2) | 41.9 kB | 0.0 kB | 110.4 kB | **163.5 kB** |

## Pagination, the server 300 ms away (12 clicks on next, 150 ms apart)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 392 ms | 469 ms | **51 ms** | **145 ms** |
| `/authors/igor` | 416 ms | 431 ms | **69 ms** | **112 ms** |

## Budgets

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 4.5 | 10 | ✓ |
| JS gzip of / (kB) | 216.9 | 240 | ✓ |
| JS gzip of /blog (kB) | 233.9 | 240 | ✓ |
| JS gzip of /blog/empire (kB) | 233.9 | 240 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 233.9 | 240 | ✓ |
| JS gzip of /authors/igor (kB) | 233.9 | 240 | ✓ |
| JS gzip of /docs (kB) | 216.9 | 240 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 233.9 | 240 | ✓ |
| HTML gzip of / (kB) | 20.0 | 22 | ✓ |
| HTML gzip of /blog (kB) | 12.0 | 12 | ✓ |
| HTML gzip of /docs (kB) | 12.8 | 14 | ✓ |
| HTML gzip of a post (kB) | 17.4 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 15.9 | 25 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 19.8 | 25 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 45.4 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 50.7 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 144.6 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 68.8 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 111.8 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |
