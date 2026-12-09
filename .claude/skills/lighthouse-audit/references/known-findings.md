# Known Lighthouse Findings & Trade-offs

## 1. Card image widths (`imageSizes` vs `deviceSizes`)

- **Symptom:** Desktop cards with `sizes="(max-width: 36rem) 100vw, 12rem"` downloaded `640w` images instead of `256w`/`384w`, triggering `image-delivery-insight` wasted bytes.
- **Cause:** Next.js ignores `imageSizes` whenever `sizes` contains a `vw` unit, falling back to `deviceSizes`'s lowest entry (`640` by default).
- **Fix (`examples/next/next.config.ts`):** Keep `imageSizes` and `deviceSizes` disjoint (Next.js concatenates both into `srcset` without deduplicating), move `256` and `384` into `deviceSizes`, and omit unused `2048`/`3840` (covers are `1024×1024`, OG images `1200×630`):
  - `imageSizes: [16, 32, 48, 64, 96, 128]`
  - `deviceSizes: [256, 384, 640, 750, 828, 1080, 1200, 1920]`
- **Expected prod widths (`image/avif`):** `w=256` on desktop cards (`5–10 kB`), `w=32`/`w=128` on desktop avatars/thumbnails, `w=750` on mobile `100vw` cards, `w=48` on mobile avatars.

## 2. Zero CLS on lazy pagination (`LazyBatchPagination`)

- **Symptom:** Desktop `/docs` and `/archive` shifted vertically when lazy-loaded Radix `PageSelect` / `Pagination` hydrated.
- **Fix:** Geometry-preserving `[data-slot='page-select-fallback']` and `[data-slot='pagination-fallback']` in `packages/facets/src/react/components/lazy-batch-pagination.tsx`, styled identically across `packages/themes/src/base/listings.css` and `packages/themes/src/scandola/cards.css`.
- **Expected:** `CLS = 0.0000` on all desktop and mobile routes.

## 3. Interaction with `load-test.ts` HTML gzip budgets

- Adding `256`/`384` to `deviceSizes` and anti-CLS pagination fallbacks slightly increases HTML size on `/docs` (`~12.2 kB` gzip).
- Budgets in `examples/next/scripts/load-test.ts`: `/` and `/blog` <= `12 kB`, `/docs` <= `14 kB`. Always check `load-test.ts` budgets after adding markup or `<link rel="preload">` tags.

## 4. Accepted trade-offs & expected noise

- **CSP `'unsafe-inline'` in `script-src`:** Required for 100 % SSG with Next.js 16 per-page RSC payload scripts and static `headers()`. Do not remove `'unsafe-inline'` unless the static-export / SSG architecture changes.
- **Cold-start LCP jitter:** A single `0.7 s` LCP on `/archive` desktop can yield `Perf 99` on cold edge cache; re-running confirms `100`.
- **Mobile `image-delivery-insight` (~7–8 kB):** Lighthouse occasionally suggests higher AVIF compression on `750w` `q=75` mobile covers; informational only (does not affect the `100` Performance score).
