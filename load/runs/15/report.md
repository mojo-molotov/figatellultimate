# Load test: 2500 generated posts per locale

## Times

- figatellultimate build: 124.6 s
- next typegen: 0.4 s
- typecheck (tsc): 6.6 s
- next build: 247.3 s
- figatellultimate search: 27.7 s

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 6467 blog files
- `.figatellultimate/`: 72118.9 kB
- All client JavaScript (`.next/static`): 6537 files, 68726.5 kB
- Search index (`public/pagefind`): 14302.7 kB

| Page | HTML | HTML gzip | JS loaded by the page | JS gzip |
|---|---|---|---|---|
| `/` | 39.9 kB | 8.6 kB | 666.2 kB | 210.4 kB |
| `/blog` | 52.4 kB | 10.0 kB | 709.6 kB | 225.7 kB |
| `/blog/empire` | 64.6 kB | 11.6 kB | 709.6 kB | 225.7 kB |
| `/blog/empire/decrees` | 79.6 kB | 13.6 kB | 709.6 kB | 225.7 kB |
| `/authors/igor` | 107.4 kB | 18.1 kB | 707.1 kB | 225.0 kB |
| `/docs` | 55.7 kB | 11.2 kB | 666.2 kB | 210.4 kB |
| `/blog/empire/decrees/load-00000` | 65.7 kB | 15.1 kB | 709.6 kB | 225.7 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 9.4 kB | 105.1 kB (9) | 716.3 kB | 32.1 kB | 13.7 kB | **876.5 kB** |
| go to the blog | 0.0 kB | 31.1 kB (11) | 0.0 kB | 95.3 kB | 1.1 kB | **127.4 kB** |
| go to a category | 0.0 kB | 91.1 kB (23) | 8.9 kB | 125.6 kB | 2.3 kB | **228.0 kB** |
| go to a subcategory | 0.0 kB | 4.9 kB (4) | 0.0 kB | 124.8 kB | 0.0 kB | **129.7 kB** |
| page 2 | 0.0 kB | 87.7 kB (18) | 0.0 kB | 177.4 kB | 3.3 kB | **268.4 kB** |
| sort oldest first | 0.0 kB | 54.7 kB (14) | 0.0 kB | 141.4 kB | 11.7 kB | **207.8 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 5.2 kB | 37.6 kB | 0.0 kB | **42.8 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 3.7 kB (3) | 0.0 kB | 113.0 kB | 5.8 kB | **122.5 kB** |
| search "migrations" | 0.0 kB | 47.8 kB (9) | 15.4 kB | 257.8 kB | 0.0 kB | **320.9 kB** |

## Pagination, the server 300 ms away (12 clicks on next, 150 ms apart)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 799 ms | 1000 ms | **67 ms** | **117 ms** |
| `/authors/igor` | 812 ms | 1299 ms | **74 ms** | **144 ms** |

## Budgets

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 6.6 | 10 | ✓ |
| JS gzip of / (kB) | 210.4 | 240 | ✓ |
| JS gzip of /blog (kB) | 225.7 | 240 | ✓ |
| JS gzip of /blog/empire (kB) | 225.7 | 240 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 225.7 | 240 | ✓ |
| JS gzip of /authors/igor (kB) | 225.0 | 240 | ✓ |
| JS gzip of /docs (kB) | 210.4 | 240 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 225.7 | 240 | ✓ |
| HTML gzip of / (kB) | 8.6 | 12 | ✓ |
| HTML gzip of /blog (kB) | 10.0 | 12 | ✓ |
| HTML gzip of /docs (kB) | 11.2 | 12 | ✓ |
| HTML gzip of a post (kB) | 15.1 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 13.6 | 14 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 10.2 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 18.1 | 20 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 11.7 | 120 | ✓ |
| opening a post (kB on the wire) | 42.8 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 67.1 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 117.1 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 73.7 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 143.7 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |
