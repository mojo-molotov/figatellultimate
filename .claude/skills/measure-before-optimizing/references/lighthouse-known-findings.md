# Known Lighthouse Findings & Trade-offs

## 1. Card image widths (`imageSizes` vs `deviceSizes`)

- **Symptom:** Desktop cards with `sizes="(max-width: 36rem) 100vw, 12rem"` downloaded `640w` images instead of `256w`/`384w`, triggering `image-delivery-insight` wasted bytes.
- **Cause:** Next.js ignores `imageSizes` whenever `sizes` contains a `vw` unit, falling back to `deviceSizes`'s lowest entry (`640` by default).
- **Fix (`FIGATELLULTIMATE_IMAGES`, `packages/next16/src/config.ts`):** Keep `imageSizes` and `deviceSizes` disjoint (Next.js concatenates both into `srcset` without deduplicating), move `256` and `384` into `deviceSizes`, and omit unused `2048`/`3840` (covers are `1024×1024`, OG images `1200×630`):
  - `imageSizes: [16, 32, 48, 64, 96, 128]`
  - `deviceSizes: [256, 384, 640, 750, 828, 1080, 1200, 1920]`
- **The example site offers fewer** (`images` in `examples/next/next.config.ts`): its host counts each converted width against a monthly quota, and `example:verify` holds the total. Do not put the others back for a few kB.
- **Expected prod widths (`image/avif`):** `w=256` on desktop cards (`5–10 kB`), `w=48`/`w=128` on avatars/thumbnails, `w=828` on mobile `100vw` cards.

## 2. Zero CLS on lazy pagination (`LazyBatchPagination`)

- **Symptom:** Desktop `/docs` and `/archive` shifted, then flickered, while the lazy-loaded Radix menus of the pagination arrived: React draws the listing again under `useSearchParams`, and holds what it reveals for 300 ms.
- **Fix:** `packages/facets/src/react/components/lazy-batch-pagination.tsx` draws the links at once and loads only the menus; the page select (`[data-slot='page-select-fallback']`) and the ellipses look the same until then. An empty or hidden placeholder keeps the CLS at zero and still makes every button vanish: Lighthouse does not see it, the example's `browse.ts` does ("Archive controls on arrival").
- **Expected:** `CLS = 0.0000` on all desktop and mobile routes.

## 3. Interaction with `load-test.ts` HTML gzip budgets

- Adding `256`/`384` to `deviceSizes` and anti-CLS pagination fallbacks slightly increases HTML size on `/docs` (`~12.2 kB` gzip).
- The budgets are in `examples/next/scripts/load-test.ts`. Always check them after adding markup or `<link rel="preload">` tags.

## 4. Accepted trade-offs & expected noise

- **CSP `'unsafe-inline'` in `script-src`:** Required for 100 % SSG with Next.js 16 per-page RSC payload scripts and static `headers()`. Do not remove `'unsafe-inline'` unless the static-export / SSG architecture changes.
- **Cold-start LCP jitter:** A single `0.7 s` LCP on `/archive` desktop can yield `Perf 99` on cold edge cache; re-running confirms `100`.
- **Mobile `image-delivery-insight` (~7–8 kB):** Lighthouse occasionally suggests higher AVIF compression on `828w` `q=75` mobile covers; informational only (does not affect the `100` Performance score).

## 5. A heavy image behind perfect scores

- **Symptom:** every desktop page downloaded a logo of 1.5 MB at high priority, three quarters of its weight, with a performance score of 98 to 100.
- **Cause:** a CSS `background` in `examples/next/app/globals.css` names the original PNG of `public/`, which Next.js does not resize.
- **Rule:** an image named by a stylesheet is exported at its displayed size, in WebP or AVIF, before it is committed.
