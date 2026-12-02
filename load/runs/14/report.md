# Load test: 2500 generated posts per locale

## Times

- figatellultimate build: 70.5 s
- next typegen: 0.2 s
- typecheck (tsc): 4.0 s
- next build: 140.9 s
- figatellultimate search: 17.2 s

## Sizes

- Strictly typed getter calls typechecked: 5000 (`getBlogPost`, a literal query per generated post and locale)
- Content: 5507 blog files
- `.figatellultimate/`: 67358.1 kB
- All client JavaScript (`.next/static`): 5574 files, 64510.7 kB
- Search index (`public/pagefind`): 13450.1 kB

| Page | HTML | HTML gzip | JS loaded by the page | JS gzip |
|---|---|---|---|---|
| `/` | 38.3 kB | 8.4 kB | 665.5 kB | 210.1 kB |
| `/blog` | 51.9 kB | 10.0 kB | 704.9 kB | 224.2 kB |
| `/blog/empire` | 64.0 kB | 11.5 kB | 704.9 kB | 224.2 kB |
| `/blog/empire/decrees` | 79.3 kB | 13.6 kB | 704.9 kB | 224.2 kB |
| `/authors/igor` | 107.3 kB | 18.1 kB | 702.4 kB | 223.4 kB |
| `/docs` | 55.5 kB | 11.2 kB | 665.5 kB | 210.1 kB |
| `/blog/empire/decrees/load-00000` | 78.4 kB | 16.8 kB | 704.9 kB | 224.2 kB |

## Navigation in Chromium (bytes on the wire, per step, prefetches included)

| Step | HTML | RSC | JS | images | other | total |
|---|---|---|---|---|---|---|
| open the home page | 9.1 kB | 93.0 kB (9) | 623.4 kB | 32.1 kB | 13.5 kB | **771.1 kB** |
| go to the blog | 0.0 kB | 30.8 kB (11) | 0.0 kB | 95.3 kB | 1.1 kB | **127.2 kB** |
| go to a category | 0.0 kB | 92.5 kB (23) | 3.8 kB | 125.6 kB | 2.3 kB | **224.3 kB** |
| go to a subcategory | 0.0 kB | 41.0 kB (10) | 0.0 kB | 219.9 kB | 3.3 kB | **264.2 kB** |
| page 2 | 0.0 kB | 38.6 kB (10) | 0.0 kB | 82.4 kB | 0.0 kB | **121.0 kB** |
| sort oldest first | 0.0 kB | 54.4 kB (12) | 0.0 kB | 141.4 kB | 26.2 kB | **222.0 kB** |
| open a post | 0.0 kB | 0.0 kB (0) | 4.5 kB | 104.8 kB | 0.0 kB | **109.2 kB** |
| back to the list | 0.0 kB | 0.0 kB (0) | 0.0 kB | 0.0 kB | 0.0 kB | **0.0 kB** |
| an author page | 0.0 kB | 52.6 kB (12) | 0.0 kB | 370.8 kB | 5.8 kB | **429.2 kB** |
| search "migrations" | 0.0 kB | 0.0 kB (0) | 15.3 kB | 0.0 kB | 0.0 kB | **15.3 kB** |

## Pagination, the server 300 ms away (12 clicks on next, 150 ms apart)

| Listing | Without batches: median | worst | With batches: median | worst |
|---|---|---|---|---|
| `/blog/empire/decrees` | 402 ms | 449 ms | **50 ms** | **92 ms** |
| `/authors/igor` | 404 ms | 701 ms | **65 ms** | **93 ms** |

## Budgets

| Budget | Measured | At most | |
|---|---|---|---|
| typecheck (s) | 4.0 | 10 | ✓ |
| JS gzip of / (kB) | 210.1 | 240 | ✓ |
| JS gzip of /blog (kB) | 224.2 | 240 | ✓ |
| JS gzip of /blog/empire (kB) | 224.2 | 240 | ✓ |
| JS gzip of /blog/empire/decrees (kB) | 224.2 | 240 | ✓ |
| JS gzip of /authors/igor (kB) | 223.4 | 240 | ✓ |
| JS gzip of /docs (kB) | 210.1 | 240 | ✓ |
| JS gzip of /blog/empire/decrees/load-00000 (kB) | 224.2 | 240 | ✓ |
| HTML gzip of / (kB) | 8.4 | 12 | ✓ |
| HTML gzip of /blog (kB) | 10.0 | 12 | ✓ |
| HTML gzip of /docs (kB) | 11.2 | 12 | ✓ |
| HTML gzip of a post (kB) | 16.8 | 25 | ✓ |
| HTML gzip of /blog/empire/decrees (kB) | 13.6 | 14 | ✓ |
| index gzip per listed post on /blog/empire/decrees (bytes) | 39.6 | 120 | ✓ |
| HTML gzip of /authors/igor (kB) | 18.1 | 20 | ✓ |
| index gzip per listed post on /authors/igor (bytes) | 42.8 | 120 | ✓ |
| opening a post (kB on the wire) | 109.2 | 175 | ✓ |
| next on /blog/empire/decrees, the median click (ms) | 49.5 | 100 | ✓ |
| next on /blog/empire/decrees, the worst click (ms) | 92.1 | 250 | ✓ |
| next on /authors/igor, the median click (ms) | 65.1 | 100 | ✓ |
| next on /authors/igor, the worst click (ms) | 92.6 | 250 | ✓ |
| a batch gzip (kB) | 2.1 | 10 | ✓ |
