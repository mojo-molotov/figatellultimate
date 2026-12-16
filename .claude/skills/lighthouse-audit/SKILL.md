---
name: lighthouse-audit
description: Run, analyze, and verify Lighthouse performance, accessibility, best-practices, and SEO audits on figatellultimate's production deployment (https://figatellultimate.vercel.app) or a local Next.js production build (examples/next), with a reusable runner script that checks desktop and mobile presets across representative routes, reports Core Web Vitals and downloaded /_next/image widths, and flags non-perfect audits. Use this skill whenever the user asks for a Lighthouse pass, Core Web Vitals check, CLS/LCP/image-sizing audit, or performance verification before or after UI, theme, image, or Next.js changes.
---

# Running Lighthouse Audits

Lighthouse measures what static checks and unit tests cannot: real paint timings (`FCP`, `LCP`), layout stability (`CLS`), main-thread blocking (`TBT`), actual `/_next/image` variants fetched by the browser, and runtime accessibility/SEO/best-practices issues. Always audit a **production** build (the deployed Vercel site or `next build && next start`), never `next dev`.

## Representative pages

Each default route exercises a distinct layout and loading pattern of `examples/next`:

| Route | What it exercises |
|---|---|
| `/` | Home page, hero/backdrop, navbar, footer, initial critical path |
| `/docs` | Paginated section hub (`NextSectionList`), desktop `<link rel="preload" media>`, lazy pagination fallbacks |
| `/archive` | Chronological archive (`NextArchiveList`), desktop pagination + "Show all" toggle, mobile scroll batches |
| `/blog/maquis/corsicamon` | Faceted blog listing (`BlogListingView`), card thumbnails (`256w` desktop / `750w` mobile), author avatars |
| `/blog/academy/typescript/first-lesson-on-strict-types` | Article layout, series box and pager, TOC, related posts |

## Method

1. **Run the audit script.**

   ```sh
   node .claude/skills/lighthouse-audit/scripts/lighthouse-run.mts
   ```

   Useful options:

   ```sh
   # Audit a local production server (after `example:build` and `next start`)
   node .claude/skills/lighthouse-audit/scripts/lighthouse-run.mts --origin http://localhost:3000

   # Narrow to specific modes or paths
   node .claude/skills/lighthouse-audit/scripts/lighthouse-run.mts --modes desktop --paths /,/docs,/archive

   # Save HTML and JSON reports in a specific folder and enforce the local score thresholds
   node .claude/skills/lighthouse-audit/scripts/lighthouse-run.mts --out /tmp/lh-pass --strict
   ```

   The script auto-detects Chrome/Chromium (`--chrome`, `CHROME_PATH`, Playwright's Chromium cache, or system Chrome), runs a pinned Lighthouse CLI headlessly for each `(mode, path)`, and prints:
   - A Markdown score table (`Perf`, `A11y`, `BP`, `SEO`, `FCP`, `LCP`, `TBT`, `CLS`, `imgWastedKiB`).
   - Actual `/_next/image` widths, MIME types, and transfer sizes fetched per route.
   - Every non-perfect audit (`score < 1`) and `image-delivery-insight` item.

   The **Lighthouse** GitHub Actions workflow audits the production deployment weekly and on demand. The job summary and the reports index's `lighthouse/` page show the audit origin, start time, scores, auditor revision from `GITHUB_SHA`, and audited revision from `LIGHTHOUSE_AUDITED_REVISION` or the deployed site's `X-App-Revision` response header (exposed automatically from `VERCEL_GIT_COMMIT_SHA` or `APP_REVISION`). The artifact includes the HTML, JSON and the structured counts of completed and failed audits. Scores are informational, and canonical checks against localhost can differ from the deployed site.

2. **Read the weight, not only the scores.** A page can score 100 and download two megabytes. In each JSON report, read `total-byte-weight` and the largest entries of `network-requests`. The `imgWastedKiB` column only knows the images of `/_next/image`: a CSS background or a plain file of `public/` never shows there.

3. **Triage non-perfect audits.**
   - **Real regression:** any `CLS > 0`, `A11y < 100`, `SEO < 100`, `BP < 100`, `imgWastedKiB > 0`, or desktop `LCP` / `TBT` spike. Inspect the raw JSON in `--out` to pinpoint the exact DOM element or network request.
   - **Noise / known trade-offs:** cold-start network jitter (e.g. a single `0.7 s` LCP on `/archive` giving `Perf 99`) or minor AVIF `q=75` compression hints (`~7–8 kB`) on `750w` mobile covers. Check `references/known-findings.md` before changing code.

4. **Fix and re-verify locally.**
   - Apply the fix in the owning package (`packages/ui`, `packages/facets`, `packages/themes`, `packages/next16`) or `examples/next`.
   - Rebuild the touched packages, run `pnpm --filter figatellultimate-example-next example:build`, start `next start`, and re-run `lighthouse-run.mts --origin http://localhost:<port>` on the affected routes.
   - Confirm `example:verify` and check that the HTML and JavaScript gzip sizes stay within the budgets of `examples/next/scripts/load-test.ts` (read them there: they move with the design).

5. **Report concisely.** Share the Markdown table, the downloaded image widths (`w=256` desktop / `w=750` mobile), and any remaining non-perfect audits with a one-line verdict.

## Guardrails

- Never run Lighthouse against `next dev`: dev bundles, unminified React, and HMR invalidate every metric.
- Keep `imageSizes` and `deviceSizes` disjoint in `FIGATELLULTIMATE_IMAGES` (`packages/next16/src/config.ts`): Next.js concatenates both into `srcset` without deduplicating. Every site using the package gets a change made there.
- Never strip `'unsafe-inline'` from the CSP of `createSecurityHeaders` (same file) without verifying 100 % SSG compatibility with Next.js 16 inline RSC payload scripts.
- Keep the HTML and JSON reports in a temporary directory locally or in the GitHub Actions artifact.

## References

- `references/known-findings.md`: past Lighthouse regressions, accepted trade-offs, and budget interactions in this repository.
