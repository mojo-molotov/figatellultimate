# Load test: 2500 generated posts per locale

## Times

- figatellultimate build: 77.0 s
- next typegen: 0.4 s
- typecheck (tsc): 5.9 s
- next build: 161.5 s
- figatellultimate search: 23.0 s

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 5507 blog files
- `.figatellultimate/`: 65644.7 kB
- All client JavaScript (`.next/static`): 5572 files, 63042.2 kB
- Search index (`public/pagefind`): 13419.8 kB

| Page | HTML | HTML gzip | JS loaded by the page | JS gzip |
|---|---|---|---|---|
| `/` | 38.1 kB | 8.4 kB | 662.5 kB | 209.1 kB |
| `/blog` | 51.7 kB | 10.0 kB | 701.9 kB | 223.3 kB |
| `/blog/empire` | 63.3 kB | 11.5 kB | 701.9 kB | 223.3 kB |
| `/blog/empire/decrees` | 77.6 kB | 13.4 kB | 701.9 kB | 223.3 kB |
| `/authors/igor` | 104.1 kB | 17.9 kB | 701.6 kB | 223.2 kB |
| `/docs` | 55.3 kB | 11.2 kB | 662.5 kB | 209.1 kB |
| `/blog/empire/decrees/load-00000` | 60.3 kB | 13.0 kB | 701.9 kB | 223.3 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 9.1 kB | 21.8 kB (7) | 559.8 kB | 32.1 kB | 12.8 kB | **635.6 kB** |
| go to the blog | 0.0 kB | 30.7 kB (11) | 0.0 kB | 95.3 kB | 1.1 kB | **127.1 kB** |
| go to a category | 0.0 kB | 88.8 kB (23) | 3.9 kB | 125.6 kB | 2.3 kB | **220.6 kB** |
| go to a subcategory | 0.0 kB | 3.8 kB (3) | 0.0 kB | 124.8 kB | 3.2 kB | **131.9 kB** |
| page 2 | 0.0 kB | 70.7 kB (17) | 0.0 kB | 177.4 kB | 0.0 kB | **248.1 kB** |
| sort oldest first | 0.0 kB | 49.9 kB (12) | 0.0 kB | 141.4 kB | 26.0 kB | **217.3 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 4.5 kB | 37.6 kB | 0.0 kB | **42.1 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 3.7 kB (3) | 0.0 kB | 145.4 kB | 5.7 kB | **154.8 kB** |
| search "migrations" | 0.0 kB | 45.9 kB (9) | 15.3 kB | 225.4 kB | 0.0 kB | **286.7 kB** |

## Pagination, the server 300 ms away (12 clicks on next, 150 ms apart)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 744 ms | 1051 ms | **57 ms** | **96 ms** |
| `/authors/igor` | 801 ms | 1297 ms | **67 ms** | **125 ms** |

## Budgets

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 5.9 | 10 | ✓ |
| JS gzip of / (kB) | 209.1 | 240 | ✓ |
| JS gzip of /blog (kB) | 223.3 | 240 | ✓ |
| JS gzip of /blog/empire (kB) | 223.3 | 240 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 223.3 | 240 | ✓ |
| JS gzip of /authors/igor (kB) | 223.2 | 240 | ✓ |
| JS gzip of /docs (kB) | 209.1 | 240 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 223.3 | 240 | ✓ |
| HTML gzip of / (kB) | 8.4 | 12 | ✓ |
| HTML gzip of /blog (kB) | 10.0 | 12 | ✓ |
| HTML gzip of /docs (kB) | 11.2 | 12 | ✓ |
| HTML gzip of a post (kB) | 13.0 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 13.4 | 14 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 39.3 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 17.9 | 20 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 42.4 | 120 | ✓ |
| opening a post (kB on the wire) | 42.1 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 56.8 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 96.0 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 66.9 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 125.3 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |
