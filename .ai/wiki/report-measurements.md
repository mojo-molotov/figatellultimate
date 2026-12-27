# Report measurements

Date-stamped browser and layout measurements for the custom CI dashboards.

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

## Gitflow tree crowns and highlighted cars hide the moving scenery
- date: 2026-12-27
- evidence: run 46 at 320 and 1440 px, both themes, Chromium, Firefox and WebKit. The sampled crown and car interiors matched with the underlying scenery visible and hidden. Loop boundaries matched exactly in Chromium and Firefox. WebKit differed by at most one channel level in 255.
- redo: freeze the scene animations at zero, then just before each loop ends. For occlusion put the hills at 165 seconds with trees at zero and compare the first crown interior with the hills hidden.
- stale when: the hill or tree paths, motion rates or car fills change.
