# Measurements

Sizes are gzip, in kB, of a production build of `examples/next`. Compare only figures of one machine and one build mode.

## CI measures the example's pages heavier than a local build
- date: 2026-12-23
- evidence: same commit, `/blog` scripts 243.77 local and 244.44 CI; `/docs` scripts 226.11 and 226.70; `/docs` HTML 13.88 and 14.02.
- consequence: keep about 0.7 of margin on scripts and 0.15 on HTML before trusting a local figure against a budget of the load test.
- redo: `pnpm example:load` locally, then the Load test workflow on the same commit.

## Radix 1.8.2 to 1.8.4 adds about 0.56 of script to every page
- date: 2026-12-23
- evidence: two builds compared module by module.
- stale when: Radix is upgraded again.

## Loading the pagination's menus on demand saves 0.9 of script on the blog's listings
- date: 2026-12-23
- evidence: `/blog` scripts 243.77 before, 242.89 after; `/docs` HTML 13.88 before, 13.29 after, from dropping `Suspense` (see [Dead-ends](dead-ends.md)).

## Pairing runs of backquotes in one pass makes long hostile Markdown cheap
- date: 2026-12-23
- evidence: 1,000 runs of growing length left open (503,497 characters) read in 5.3 ms, 2,000 runs in 44.8 ms. The single expression it replaces took over 2 s on input of that kind.
- consequence: on 1,896 Markdown files of the repository, both readings were identical.

## The slowest check of `dev` is the example's, about a quarter of an hour
- date: 2026-12-23
- evidence: minutes per workflow over the last runs: example 14-17, macos 7-13, load 8, security 3-8, ci 2-5, conformance 3-4, browsers 3-4.
- consequence: started together, they are read once, after about 17 minutes. A macOS run can also wait for a machine.

## All the quick checks fit in 80 seconds when run side by side
- date: 2026-12-23
- evidence: types, lint of the changed files, format, knip, dependency-cruiser, the agent scan and 5,228 unit tests: 78 s on a laptop, 338 s of processor time.
- consequence: run them all before each push. Choosing which tests a change concerns failed twice in one day, on a check of the whole repository each time.

## What these notes save is not measured yet
- date: 2026-12-23
- evidence: 23 notes on the first day, no session has started from them. The savings in tokens that such wikis announce were read, never measured here.
- redo: give a fresh session one question a note answers, with and without `.ai/wiki`, by hand; compare the answer first, then the tokens.
- stale when: that trial is done, or four weeks pass without a note used.

## Published reports weigh 603.8 MB raw; CI and Lighthouse drive the Pages limit, not Gitflow
- date: 2026-12-25
- evidence: 15 `origin/reports/*` branches total 603.77 MB (575.80 MiB, 51,364 files) vs `PAGES_MAX_BYTES` 900 MB and GitHub Pages' 1 GB limit (`sizesOf` for gzip/Brotli q3): `ci` 306.23 MB (50.7%; `history` 79.50 MB, `test-results` 121.66 MB, `widgets` 70.10 MB, `_history/*.jsonl.gz` 11.55 MB), `lighthouse` 131.30 MB (21.7%; run 61 `.report.json` 20.46 MB drops 44.8% without `fullPageScreenshot`, 70.4% without any screenshots), `macos` 69.76 MB (11.6%), `benchmarks` 42.48 MB (7.0%; 20 profiles 35.84 MB raw, 2.16 MB gzip, 1.78 MB Brotli q3). `gitflow` is 1.37 MB (0.2%); minifying `dashboardData()` cuts all `data.json` 4.45 to 3.64 MB (-18.3%; `gitflow` 549 to 350 KB, -36.3%).
- consequence: `dev` grew from 175 test files (2026-12-02) to 348 (2026-12-24), +55.8/wk avg (+75.0/wk recent): `ci` + `macos` add 60.2-81.0 MB/wk raw, reaching 900 MB around 2027-01-19 to 2027-01-28. Orphan-pushed branches keep GitHub at 192.13 MiB, while unpruned local packs can pass 16 GiB.
- redo: `git ls-tree -r -l origin/reports/<family>` and `sizesOf` (`tooling/sizes.ts`).
- stale when: Lighthouse strips JSON screenshots, `ci` changes `historyLimit` or matrix output, or `dashboardData()` minifies.

## Markdown diagnostics agreed with the parser on 1,000 generated inline examples
- date: 2026-12-27
- evidence: the built core’s deadLinks and localImageReferences matched mdast-util-from-markdown 2.1.0 on 799 links and 761 images. The sample mixed standalone images, plain links and images inside links, bare and angle destinations, titles and zero to eight nested pairs of parentheses.
- redo: compare the two lists of local destinations with the parser’s link and image nodes in document order. The long unclosed inputs in packages/core/src/content/__tests__/links.test.ts and images.test.ts cover the separate cost of scanning malformed text.

## All nine custom reports could paint an empty panel while receiving their data

- date: 2026-12-26
- evidence: Chromium on the published Gitflow HTML and the other eight reports from origin/reports/* showed the tabs with an empty active panel in 9/9 paused responses. With the visibility guard in tooling/dashboards/kit.ts, 0/9 showed the tabs early. The first and second tabs had content on direct navigation in all nine.
- redo: serve index.html over loopback, stop writing just before the dash-data script, inspect the tab strip after two animation frames, then finish the response. Repeat with scripts disabled for the static summary. The guard trades early partial content for a later first paint.

## The older-run link wraps off center when its two parts share space between them
- date: 2026-12-27
- evidence: in Chromium at 320 CSS pixels, the notice and action on Roadmap run 56 were 51 and 47 pixels left of center. At 640 pixels the wide link measured 42.6 pixels high.
- redo: buildFamilyDashboard in tooling/dashboards/index.ts with published inputs and a simulated newer run. Compare each wrapped row’s midpoint with the link midpoint, or the combined bounds on one line. With centered rows and a shared minimum height, all nine dashboards stayed within one pixel of center and at least 44 pixels high at every integer width from 320 to 639 in Chromium. WebKit passed at 320, 360, 375, 390, 420, 480, 639, 640 and 1280.

## Gitflow’s motion button left too little room for a train date
- date: 2026-12-27
- evidence: Gitflow run 45 in Chromium and WebKit. At 360 CSS pixels the text button wrapped. At 390 the select had 166 pixels for an option needing 176. With a 44-pixel icon button the list had 234 pixels at 360 and 264 at 390.
- redo: render the Trains tab with tooling/dashboards/gitflow.ts. Compare the longest option in the computed font plus padding and borders to the select width. Chromium forced colors painted a triangle made of transparent borders as a rectangle. Clipping a solid shape kept the triangle.

## The three largest batches in Gitflow run 45 reached the same parcel width
- date: 2026-12-27
- evidence: reports/gitflow commit 1056fe1a9, gitflow/files/gitflow.json. Counting changes as parcelLayout does gave 203, 94 and 83, all 118 CSS pixels wide after rounding.
- redo: render the Batches tab with tooling/dashboards/gitflow.ts and compare the SVG bounds of the full tape and the parcel. At 360 and 1280 pixels in Chromium and WebKit they matched. Tape against parcel measured 11.69 to 1 in light mode and 10.81 to 1 in dark mode, 6.01 and 7.70 when selected.

## Gitflow run 45 reached 203 waiting changes at slider index 342
- date: 2026-12-27
- evidence: reports/gitflow commit 1056fe1a9, gitflow/files/gitflow.json. In Chromium and WebKit the Overview showed 697 slider positions and 141 observed replay updates. The 11-pixel square leaves three pixels on either side of its three-pixel tape inside a one-pixel border.
- redo: renderGitflowDashboard in tooling/dashboards/gitflow.ts with the published data. Dispatch input at every position of .pipe-range. Compare each waiting count to its parcels and each row’s scrollWidth to clientWidth. No row or page overflow at 320 CSS pixels, including the peak.

## Gitflow run 45 had 96 numbered review passes on 45 trains
- date: 2026-12-27
- evidence: reports/gitflow commit 1056fe1a9, gitflow/files/gitflow.json. A supplementary matrix of one to eight passes with 1, 8 or 24 findings gave 108 more lines. All fit in Chromium and WebKit in both themes at 320, 360, 768 and 1280 CSS pixels.
- redo: renderGitflowDashboard in tooling/dashboards/gitflow.ts and open the Reviews tab. Compare each line with the source pass number and count, and the top coordinates of all dots in the line. After resizing from desktop to phone the first synchronous document width included overflow before the tab controls settled. After three animation frames the page and review rows fit.

## Safari overestimated the length of a wide SVG belt
- date: 2026-12-27
- evidence: Safari 27.3.1 measured 42607.914 for two 21272-pixel runs and two radius-10 semicircles (42606.832 analytically). Normalizing with pathLength misplaced gaps near the closing arc. Setting stroke-dasharray and the animated offset directly from the perimeter gave zero mismatches in Safari, Firefox and Chromium.
- redo: renderGitflowDashboard in tooling/dashboards/gitflow.ts with Gitflow run 45 or 190 synthetic batches. Pause the belt animation at 100 ms increments through 1200 ms. Compare isPointInStroke with the distance modulo the dash period at both arcs, the straight runs and midpoint. Skip points within 0.4 units of a dash edge. Repeat with CSS zoom at 100%, 125% and 200%.
- stale when: Safari changes its SVG length calculation.

## Gitflow train scenery covers the strip at both scroll limits
- date: 2026-12-27
- evidence: run 45 at 390 px in Chromium, Firefox and WebKit. From 0 to 35,841 px and back, the sampled layer bounds covered the frame. A 100 px scroll shifted clouds, hills and trees by 10, 20 and 50 px. Paused and reduced motion held the offsets.
- redo: render the published Gitflow JSON locally. Compare computed translate modulo each tile and layer bounds against the scene at both ends and after reversing.
- stale when: tile sizes, motion or scroll handling change.

## Train wheel changes leave the Batches roller frames unchanged
- date: 2026-12-27
- evidence: run 45 rendered in Chromium at 390 and 1280 px in both themes. All 16 Batches frame PNGs matched dev at 0, 300, 600 and 900 ms. Chromium, Firefox and WebKit rotated the small and selected train rims at 196 ms and dropped both rim and smoke animations under reduced motion.
- redo: render the same Gitflow JSON on both branches. Pause frame animations via getAnimations with subtree enabled, set currentTime to each step and compare frame screenshots.
- stale when: the roller timing, train drawing or motion controls change.

## Gitflow stations fit a 320 px viewport when reached by keyboard
- date: 2026-12-27
- evidence: run 45, 52 stations at 320 and 1280 px in Chromium, WebKit and Firefox. The widest platform (176 px) fit after ArrowRight from the engine and Enter opened its details. A synthetic open train without cars left 7 px between the sign and each wall on a 112 px platform in Chromium.
- redo: render the report, focus a locomotive, press ArrowRight and compare the focused group bounds with the scroll box. Check the sign against the wall before pressing Enter.
- stale when: station sizing, focus scrolling or the report layout changes.

## Gitflow replay visits every merge in a long report
- date: 2026-12-27
- evidence: run 46 at 320 px in Chromium. Driving the interval callback to completion yielded 697 distinct pull requests in 697 slider positions. Chromium, Firefox and WebKit advanced one position in 1500 ms, held for 3000 ms after pause, and resumed at the next merge.
- redo: render the published JSON, use a browser clock to step the interval and compare the slider index and displayed pull request with the merge list. Check focus at each end.
- stale when: replay timing, merge ordering or slider controls change.

## Recheck reduced motion when scrolling the workshop
- date: 2026-12-27
- evidence: in Playwright WebKit, changing reduced motion to reduce left an existing MediaQueryList false while a fresh query returned true. Reading the current preference on scroll held the wall still across Chromium, Firefox and WebKit. Run 46 and 160 synthetic batches covered both ends at 320 and 1440 px. Chromium wall screenshots matched exactly 2880 px apart.
- redo: save a MediaQueryList before emulateMedia, wait for a fresh match and compare both results. Scroll with motion reduced and check that the wall offset holds.
- stale when: WebKit media emulation or the workshop scroll handler changes.
