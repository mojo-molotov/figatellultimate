---
name: report-dashboards
description: Design and review the nine custom CI dashboards, their data and their publication on GitHub Pages. Use this skill whenever changing a report view, interpreting benchmark trends, checking graph results, adjusting retention or auditing the dashboards on mobile and desktop. For failing jobs start with ci-triage.
---

# Custom report dashboards

## Start with the decision

Give each view a question a maintainer can answer from the first screen. Write down the answer from the raw data before looking at the UI. Hide the chart for a moment. Can the reader still tell which run, workload, failure or change matters and where to investigate it?

[Grafana’s dashboard guidance](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/) recommends progressing from a question to the relevant detail. Here that means a short factual summary beside the title, a few headline measurements and a direct route from each actionable number to its panel. A description listing the available chart types costs several lines on a phone.

| Report | First decision | Follow the evidence |
| --- | --- | --- |
| Graphs | Did a dependency rule fail? | Inspect the cycle or violation, then the package and file. A missing cycles array leaves the check unknown. |
| Benchmarks | Which step accounts for the time, and can two runs be compared? | Check the workload and runner, compare medians and spread, then open the current V8 profile. |
| Load | What could break next? | Separate exceeded limits from passing budgets with at most 5% headroom. The 95% shortcut should show the same count as the filtered list. |
| Lighthouse | Which route and device need attention? | Keep the worst measured score visible beside the averages. Link to the exact audit, preserving query parameters in the detail. |
| Example | Is a functional check failing or did the output size change? | Match criteria by area and name across configurations. Compare route counts, file counts and compressed sizes separately. Equal totals can hide different failures. |
| Packages | What would a release break, or make heavier, for its users? | Start with the breaking changes no changeset announces, then read both signatures of what is to check. Indirect changes stay hidden until asked for. |
| Gitflow | What waits before the next train or batch, and what does each lack? | Select a train or a batch in the flow: what it carries, how it was reviewed, what it closed. A review without its table is unreadable, never clean. |
| Roadmap | Which active milestone is nearest to completion? | Show outstanding issue counts beside percentages. Exclude completed and empty milestones from the next candidate. |
| Scaffolding | Which package-manager and template scenario passed or failed? | Filter by status, inspect the step matrix and console output, and link back to the run provenance. |

## Keep the comparison honest

- Check the producer and the units. Some historical image and load measurements labelled kB were divided by 1024. Display those as KiB. Normalize seconds and milliseconds before sorting. Sort absent values last in both directions.
- Use an explicit missing state for an absent measurement. A real zero belongs at zero. **A count that cannot be made yet is missing too**: an open batch counted what had joined it, so nothing, and was drawn with "0 changes" beside the changes waiting for it. Try each drawing with something still open, running or cancelled. `rt.n` reads an absent field as 0, so test the field for `undefined` before it: the load report showed `0.0 KiB` of scripts for the runs that had not measured them. That is no reader of an old format, only the truth about what is missing. Break lines across missing observations. Keep the full score range available when a chart could otherwise clip the worst result.
- Distinguish an observed delta from a failure. Compare equivalent workloads. Check the CPU model, core count, Node version and memory source. Two shards of one run can be on different machines. Overlapping ranges suggest caution. They do not establish statistical equivalence.
- [Datawrapper’s small multiples](https://www.datawrapper.de/blog/small-multiple-line-charts) give overlapping trends separate space. Keep the same run order, name the metric and unit directly, label the endpoints and expose exact values in a table. Mark independent scales. Avoid comparing slopes across different units.
- Use the Scandola tokens in `tooling/dashboards/kit.ts`. Reserve red for failure, amber for risk and green for verified success. Show the state in text too. A large number alone says nothing about severity.

## No backward compatibility

A change to the reports is written for the new format alone: no reader of the old one, no migration, no fallback for a field that older runs lack. Retention replaces the old runs with time, and a view that is incomplete until then is accepted. When the change cannot work beside what is published, reset the reports it concerns and run their workflows again (the report-reset skill): the user has agreed to it once for all.

A dashboard without a report, never published or reset, has a page that names the workflow to run (`missingDashboard` in `tooling/dashboards/index.ts`), so a reset leaves no dead link in the menu. A new dashboard is added to `DASHBOARD_WORKFLOWS` there, and to the menu in the kit.

## Data for programs

Every dashboard has a `data.json` beside its page, for its latest run and each run kept, and `reports.json` at the site's root lists every report with its page and its data. An agent reads those rather than the HTML: the headline figures are in `figures`, what the views draw is in `data`. The file is read back from the page (`dashboardData` in `tooling/dashboards/kit.ts`), so whatever a new view draws goes into the page's `data`, never into its markup alone.

## Avoid duplicate navigation

Across all nine dashboards, remove buttons and links that only lead to a tab, even when they also set a filter there: the tab and its own filters do that job. The Compare and Diagram tabs replaced `Compare differences →` and `Open in Diagram →`; Load's `Review ≥ 95%` and the Architecture tab's `Interactive dependency graphs` link went the same way. Keep the tabs, KPI links and URL hashes.

The one shortcut kept is a selection the tab cannot make by itself: in Graphs, `Explore files →` opens the selected package via `graphs:pkg`. What such a control carries over must be in sight on arrival, or the reader cannot tell what it did: the explorer's package list scrolls to the package, the list only, never the page. A hidden panel has no height, so place it on `dash:tab`, and check it on a short desktop screen (1280 × 720): a row inside its list can still be under the fold.

## Write for every screen

These rules hold on all nine dashboards and the reports' pages; `tooling/__tests__/dashboards.test.ts` and `reports-index.test.ts` check them on the rendered HTML.

- No em dash (`—`) and no middle dot (`·`), in labels, notes, tooltips and the data the producers write. Write a colon, a comma, a slash or `n/a` for a missing value. Fix the producer rather than the renderer: when its text changes, reset the report branches and run the workflows again (report-reset) instead of parsing the old format.
- No hover on a phone: write `:hover` rules as usual, and `hoverOnly` (kit, also applied by `reports-index.ts`) moves them into `@media (hover:hover) and (pointer:fine)`. It leaves each where it was written: gathered at the end of the stylesheet, they changed the cascade, and a selected item lost its look when hovered. A state that matters is shown without hovering.
- The hero is one block on every screen: the title, then its sentence beneath it, never two columns.
- Think fluid, not in breakpoints: a margin, a padding or a font size that differs between a phone and a wide screen is one `clamp()` growing in a straight line between them, `fluid(min, max)` of the kit, never a value per media query (the idea of [fluid-tailwind](https://github.com/barvian/fluid-tailwind), which is a plugin for Tailwind 3: an inspiration, not a dependency). A font size keeps a `rem` part in its `clamp()`, so that zooming the text still enlarges it. A media query is for what cannot be interpolated: columns appearing, a direction changing. Case: at 640px the margins jumped from 33 to 57px on each side, so a wider screen had less room than a narrower one, and the board's sort menu fell alone on a second line, up to the widest screens.
- Never draw a distance with a border without its forced-colors rule: Windows high contrast repaints a border in the page's own color with the text's. The tab bar's 16px inset, moved to a border to keep the **+** in place, would have shown as two solid bars; `border-inline-color:Canvas` hides it there.
- Write words whole, in labels, headings, legends and tooltips (`Average`, `Performance`, `Accessibility`, `against`): `expectDashboardRules` refuses the short forms met so far. A column's acronym gives its meaning in `full` (`sortableHead`), which a screen reader says.
- Explain every formula and abbreviation where it shows: what each letter counts, then how to read both ends of the scale. "Instability (Ce / (Ca + Ce))" was a title nobody could read.
- A size is shown Raw, Gzip and Brotli, measured by `sizesOf` (`tooling/sizes.ts`), never by a compression call of the producer's own. Say Brotli's quality wherever its size shows (`BROTLI_LABEL`): from 3 to 11 the same script goes from heavier than Gzip to well below it.
- The page of an older run says so and leads to the latest (`latestRun`, given by the publisher, which draws the kept runs again each time): a bar across a wide screen, a line under the breadcrumb on a phone. Compare run numbers: the latest run also has a `runs/<number>/` address.
- Every page says when its own run was, the latest as an older one: a list of the previous runs with their dates left the reader of the newest without its own. The band of an older run gives no number, only that it is not the latest and the way there. Hand a run to the page with `runOf(options)`: seven dashboards listed its fields by hand, and a new one would have reached the eighth alone.
- A chart offers what the page measures elsewhere. The weights by entry could be read raw, in Gzip and in Brotli, and their history in Gzip alone. Measures of different sizes get a chart each, with a scale of its own: on one scale, the raw weight flattens the two others.
- Name a report after what it draws (`arch-graphs`), not after its form: several reports hold graphs.
- Fields side by side in a card's head (a search and its selects) share the room left: `flex: 1 1 <base>` with a `max-width` on their row, never a fixed width that wraps the last one alone. Leave out rows that hold buttons: `initDashboardRows` folds what a capped row cannot show.
- Check a layout at the breakpoints themselves, one pixel before and after each (639 and 640, 759 and 760, 1023 and 1024), with a mouse and with touch, in every tab: a phone's and a laptop's widths both looked right while everything from 640px was wrong. Compare the old and the new render of every dashboard from the data of its `reports/<family>` branch: a rule of the kit written for one folded a button of another.
- Every label is written with [interface-text.md](../docs-writing/references/interface-text.md) of the docs-writing skill: "The same in a table" and "On dev, not on main" were met on a page that every check had passed.
- A title never touches what follows: 14px at least before a table or a list (`:is(h2,h3,h4)+.table-wrap` in the kit). Look at each tab at its real size: Gitflow's reviews had each title stuck to its table.
- In a drawing with links, what belongs together is grouped, centered on what it joins, and parted from the next group by more than its own spacing. A link ends straight, on the axis of its arrowhead. Laid out by date alone, every line of Gitflow's flow leaned to the right and crossed its neighbor's.
- When the project has an image for a thing, draw it, with little: trains with their cars, batches as parcels on a belt. The drawing scrolls inside its tab, opens on the latest, and each mark is a button that shows its details below.
- **The Gitflow page is where a new form is tried first**; it enters the kit once a second page needs it. Its slider goes back to any past state of the data, with the curve of what it changes just above and the redrawn part just below: under a tall part, the reader moved it without seeing the result. A replay starts on a press, can be paused, and keeps the height of its tallest state, so nothing under it jumps. **At every date, each item is in one place**: changes aboard a train not opened yet, a back-merge, and what a release brought each vanished from the pipeline at one step. Go through the kinds and the dates, and count.
- One gutter, `--gutter` (16px), between the cards of a grid, between a card head and what follows it, and between controls; a grid inside a card uses it too. Cards in a row are as high as the tallest, their bottom parts (a progress bar, a meta line) aligned: push them down with `margin-bottom:auto` on what sits above.
- A chart's y axis names its values: at least its top, middle and bottom lines, in the chart's unit.
- A chart too dense to read point by point opens enlarged in `openZoomDialog` (`tooling/dashboards/zoom-dialog.ts`, shipped as a client helper): its own scale, zoom by buttons and the wheel, every point a focusable button whose value the readout says, since a tooltip would sit under the dialog.
- Nothing widens the page: a grid or flex item holding a `<pre>`, a long command or an open `<details>` gets `min-width:0`, so its content scrolls inside it. Measure `scrollWidth - clientWidth` of the document at 360px with every accordion open: 0.
- State labels (passed, failed, partial) are capitalized the same way, share one width and one inset, the card's own label included, so they line up on one vertical axis.
- A run's date carries its zone, `2026-12-21 02:48 (UTC)` (`runDate`, shared with the reports' pages). On a phone, the previous runs are centered cards, the number above the date.
- A chart's legend is illustrated: `rt.legend` draws each item's mark (square, dot, line, dashed line) in its color beside its meaning, chips in a row on a desktop and one per line on a phone. Never a sentence of `Color = meaning`.
- **What can be selected can be let go, in every drawing**: by clicking it again, by clicking where nothing is drawn, and with Escape. At the very least the empty part. Written for Graphs alone, the rule did not reach the trains and the batches of Gitflow, where a selection could only move. The panel under the drawing then says what to select, never the last details. Clear the marks on the drawing that is there: a redraw takes away the node that has the focus, and shows the simpler version until Mermaid comes back.
- **A drawing that scrolls sideways opens on its latest part, in every tab**: placed once its box has a width (`dash:tab`, and the first frame for the tab the address opens), then left where the reader puts it.

## Read before a change

- **A layout, a control, a search field, a tooltip or a row of buttons**: [references/phone.md](references/phone.md), what a phone needs of the nine dashboards, with the kit's helper for each.
- **One dashboard, a client script or an animation**: its entry in [references/cases.md](references/cases.md), the faults it had, to try again before saying it works.

## Trace the publication

The entry point is `buildFamilyDashboard` in `tooling/dashboards/index.ts`. Check the family renderer and the producer before changing shared code. Client functions are serialized into standalone HTML. Register any browser helper they call and exercise the generated HTML in a real browser. Type checking cannot catch every missing closure.

- `tooling/reports-index.ts` renders family pages and the index. The index reads published metadata. For Graphs, `tooling/dependency-graphs.ts` emits one result for the workspace and all packages together. The same count drives the final gate in `.github/workflows/graphs.yml`. Publish diagnostics first. A job that stops before publication leaves the previous result visible.
- Keep the benchmark workflow at one full run. Read the old archive **before** replacing the family directory. `tooling/dashboards/benchmark-history.ts` retains ten scalar summaries, keyed by run number. A retry replaces a point. Seed the first migration from the previous JSON and metadata. The latest bundle owns all samples, CPU and heap profiles and the Speedscope viewer. Copying an entire run per point multiplies the largest files.
- Test a single run, migration to two, a retry, an eleventh run and missing data. Verify the archive contains no profiles or sample arrays. Confirm the latest profile opens. For other retained dashboards check the older run’s own assets and the link back to the reports index.

## Inspect the rendered result

1. Record each source run and commit. Compare the relevant `reports/<family>` branch with the local fixtures. Use a temporary directory for the rendered site. Reuse identical inputs and viewport sizes for before and after captures. Keep synthetic history clearly labelled.
2. Run `pnpm vitest run --project tooling` and the repository checks for the change. The publication tests in `tooling/__tests__/reports-publish.test.ts` exercise retention and migration.
3. In Playwright, collect all `[role=tab][data-tab]` IDs before switching panels. A visible-only loop skips the closed dropdown. Reacquire each tab by its data-tab value and open **More tabs** when needed. Tap **More options** for hidden filters. Exercise WebKit and Chromium with touch enabled at phone widths such as 320, 375 and 390 CSS pixels. Resize through the tablet breakpoint to a wide desktop and back without reloading. Use a separate desktop context with a fine pointer to verify slash search and hover.
4. In both themes check for page errors, resize loops and document overflow. Keep the tab strip free of horizontal padding. A tab can push the + into that padding while scrollWidth still equals clientWidth. Measure the button’s right edge against the inside of the strip’s border. Compare the tab strip’s scroll and client dimensions on both axes with the menu closed. Inspect the first and last visible button bounds for fractional clipping. Check long table cells, zero-width tracks, sticky headers and chart labels. A contained scrollable chart needs keyboard access.
5. Use arrow keys, Home and End on the tab strip. Activate headline metrics, sort twice, switch devices and change the selected matrix run. Confirm focus survives redraws and all dependent labels update. Run axe on the active panel in each theme. Check contrast and keyboard behavior manually too.
6. For Mermaid, exercise both the pinned script and a blocked CDN. Select nodes with Enter and Space, change direction and theme, fit to width, reset and parse exported SVG as XML. A successful native fallback can conceal broken interaction after the library replaces the SVG.
7. State which checks used real data, which used simulations and which remain unverified. For an authorized publication, verify the run number and result on Pages after the family and site workflows finish. The post-deploy freshness check in `.github/workflows/reports-site.yml` is advisory (`::warning::`) because concurrent Pages deployments can supersede an older run mid-check. Graphs and Roadmap react to dashboard changes on dev. Pages rebuilds the current dashboards from saved inputs when assembling the site. Check the rendered controls as well as the run number. A layout update preserves the underlying run, timestamps and archived pages. Confirm the requested scope before starting expensive benchmark jobs.
