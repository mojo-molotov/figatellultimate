---
name: report-dashboards
description: Use this skill whenever building, reviewing, or safely resetting the published CI dashboards and their data retention.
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

A change to the reports is written for the new format alone: no reader of the old one, no migration, no fallback for a field that older runs lack. Retention replaces the old runs with time, and a view that is incomplete until then is accepted. When the change cannot work beside what is published, reset the reports it concerns and run their workflows again (the `references/reset.md` skill): the user has agreed to it once for all.

A dashboard without a report, never published or reset, has a page that names the workflow to run (`missingDashboard` in `tooling/dashboards/index.ts`), so a reset leaves no dead link in the menu. A new dashboard is added to `DASHBOARD_WORKFLOWS` there, and to the menu in the kit.

## Data for programs

Every dashboard has a `data.json` beside its page, for its latest run and each run kept, and `reports.json` at the site's root lists every report with its page and its data. An agent reads those rather than the HTML: the headline figures are in `figures`, what the views draw is in `data`. The file is read back from the page (`dashboardData` in `tooling/dashboards/kit.ts`), so whatever a new view draws goes into the page's `data`, never into its markup alone.

## A tool's own dashboard

Ocarina draws its own (`TOOL_DASHBOARDS` in `tooling/dashboards/index.ts`): the index, the menu and `reports.json` link it, and none of the kit's rules apply to its pages. `tooling/ocarina-run.ts` makes one run of the four configurations, so that a run is compared with the one before it and never Windows with Linux, then squeezes the pictures once the dashboard has read them.

## Avoid duplicate navigation

Across all nine dashboards, remove buttons and links that only lead to a tab, even when they also set a filter there: the tab and its own filters do that job. The Compare and Diagram tabs replaced `Compare differences →` and `Open in Diagram →`; Load's `Review ≥ 95%` and the Architecture tab's `Interactive dependency graphs` link went the same way. Keep the tabs, KPI links and URL hashes.

The one shortcut kept is a selection the tab cannot make by itself: in Graphs, `Explore files →` opens the selected package via `graphs:pkg`. What such a control carries over must be in sight on arrival, or the reader cannot tell what it did: the explorer's package list scrolls to the package, the list only, never the page. A hidden panel has no height, so place it on `dash:tab`, and check it on a short desktop screen (1280 × 720): a row inside its list can still be under the fold.

## Write for every screen

Rules for all nine dashboards and the reports' pages (checked by `tooling/__tests__/dashboards.test.ts` and `reports-index.test.ts`):
- No em dash (U+2014) or middle dot (`·`), whole words in labels/tooltips, formulas explained, Raw/Gzip/Brotli sizes via `sizesOf`, run dates via `runDate` with zone, and illustrated legends via `rt.legend`.
- Fluid spacing/type via `clamp()`/`fluid(min, max)`, `hoverOnly` for `:hover`, `--gutter` (16px) rhythm, `min-width:0` so nothing overflows at 360px, and forced-colors rules on structural borders.
- Drawings group related nodes, deselect via re-click/empty area/Escape, open scrolled to the latest part, and enlarge dense charts via `openZoomDialog`.
- **Read [references/screens.md](references/screens.md) whole** for every copy, sizing, run-banner, layout, breakpoint, and interactive-drawing rule.

## Read before a change

- **A layout, a control, a search field, a tooltip or a row of buttons**: [references/phone.md](references/phone.md), what a phone needs of the nine dashboards, with the kit's helper for each.
- **One dashboard, a client script or an animation**: its entry in [references/cases.md](references/cases.md), the faults it had, to try again before saying it works.
- **Resetting a `reports/<family>` branch**: [references/reset.md](references/reset.md) (never touches `main` or `dev`).

## Trace the publication

The entry point is `buildFamilyDashboard` in `tooling/dashboards/index.ts`. Check the family renderer and the producer before changing shared code. Client functions are serialized into standalone HTML. Register any browser helper they call and exercise the generated HTML in a real browser. Type checking cannot catch every missing closure.

- `tooling/reports-index.ts` renders family pages and the index. The index reads published metadata. For Graphs, `tooling/dependency-graphs.ts` emits one result for the workspace and all packages together. The same count drives the final gate in `.github/workflows/graphs.yml`. Publish diagnostics first. A job that stops before publication leaves the previous result visible.
- Keep the benchmark workflow at one full run. Read the old archive **before** replacing the family directory. `tooling/dashboards/benchmark-history.ts` retains ten scalar summaries, keyed by run number. A retry replaces a point. Seed the first migration from the previous JSON and metadata. The latest bundle owns all samples, CPU and heap profiles and the Speedscope viewer. Copying an entire run per point multiplies the largest files.
- Test a single run, migration to two, a retry, an eleventh run and missing data. Verify the archive contains no profiles or sample arrays. Confirm the latest profile opens. For other retained dashboards check the older run’s own assets and the link back to the reports index.

## Inspect the rendered result

1. Record each source run and commit. Compare the relevant `reports/<family>` branch with the local fixtures. Use a temporary directory for the rendered site. Reuse identical inputs and viewport sizes for before and after captures. Keep synthetic history clearly labelled.
2. Run `pnpm vitest run --project tooling` and the repository checks for the change. The publication tests in `tooling/__tests__/reports-publish.test.ts` exercise retention and migration.
3. In Playwright, collect all `[role=tab][data-tab]` IDs before switching panels. A visible-only loop skips the closed dropdown. Reacquire each tab by its data-tab value and open **More tabs** when needed. Tap **More options** for hidden filters. Exercise WebKit and Chromium with touch enabled at phone widths such as 320, 375 and 390 CSS pixels. Resize across breakpoints mid-action. Check focus and selection after reflow. Use a separate desktop context with a fine pointer to verify slash search and hover.
4. In both themes check for page errors, resize loops and document overflow. Keep the tab strip free of horizontal padding. A tab can push the + into that padding while scrollWidth still equals clientWidth. Measure the button’s right edge against the inside of the strip’s border. Compare the tab strip’s scroll and client dimensions on both axes with the menu closed. Inspect the first and last visible button bounds for fractional clipping. Check long table cells, zero-width tracks, sticky headers and chart labels. A contained scrollable chart needs keyboard access.
5. Use arrow keys, Home and End on the tab strip. Activate headline metrics, sort twice, switch devices and change the selected matrix run. Confirm focus survives redraws and all dependent labels update. Run axe on the active panel in each theme. Check contrast and keyboard behavior manually too.
6. For Mermaid, exercise both the pinned script and a blocked CDN. Select nodes with Enter and Space, change direction and theme, fit to width, reset and parse exported SVG as XML. A successful native fallback can conceal broken interaction after the library replaces the SVG.
7. State which checks used real data, which used simulations and which remain unverified. For an authorized publication, verify the run number and result on Pages after the family and site workflows finish. The post-deploy freshness check in `.github/workflows/reports-site.yml` is advisory (`::warning::`) because concurrent Pages deployments can supersede an older run mid-check. Graphs and Roadmap react to dashboard changes on dev. Pages rebuilds the current dashboards from saved inputs when assembling the site. Check the rendered controls as well as the run number. A layout update preserves the underlying run, timestamps and archived pages. Confirm the requested scope before starting expensive benchmark jobs.
