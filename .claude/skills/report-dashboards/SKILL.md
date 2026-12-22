---
name: report-dashboards
description: Design and review the seven custom CI dashboards, their data and their publication on GitHub Pages. Use this skill whenever changing a report view, interpreting benchmark trends, checking graph results, adjusting retention or auditing the dashboards on mobile and desktop. For failing jobs start with ci-triage.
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
| Roadmap | Which active milestone is nearest to completion? | Show outstanding issue counts beside percentages. Exclude completed and empty milestones from the next candidate. |
| Scaffolding | Which package-manager and template scenario passed or failed? | Filter by status, inspect the step matrix and console output, and link back to the run provenance. |

## Keep the comparison honest

- Check the producer and the units. Some historical image and load measurements labelled kB were divided by 1024. Display those as KiB. Normalize seconds and milliseconds before sorting. Sort absent values last in both directions.
- Use an explicit missing state for an absent measurement. A real zero belongs at zero. Break lines across missing observations. Keep the full score range available when a chart could otherwise clip the worst result.
- Distinguish an observed delta from a failure. Compare equivalent workloads. Check the CPU model, core count, Node version and memory source. Two shards of one run can be on different machines. Overlapping ranges suggest caution. They do not establish statistical equivalence.
- [Datawrapper’s small multiples](https://www.datawrapper.de/blog/small-multiple-line-charts) give overlapping trends separate space. Keep the same run order, name the metric and unit directly, label the endpoints and expose exact values in a table. Mark independent scales. Avoid comparing slopes across different units.
- Use the Scandola tokens in `tooling/dashboards/kit.ts`. Reserve red for failure, amber for risk and green for verified success. Show the state in text too. A large number alone says nothing about severity.

## No backward compatibility

A change to the reports is written for the new format alone: no reader of the old one, no migration, no fallback for a field that older runs lack. Retention replaces the old runs with time, and a view that is incomplete until then is accepted. When the change cannot work beside what is published, reset the reports it concerns and run their workflows again (the report-reset skill): the user has agreed to it once for all.

A dashboard without a report, never published or reset, has a page that names the workflow to run (`missingDashboard` in `tooling/dashboards/index.ts`), so a reset leaves no dead link in the menu. A new dashboard is added to `DASHBOARD_WORKFLOWS` there, and to the menu in the kit.

## Avoid duplicate navigation

Across all seven dashboards, remove buttons and links that only lead to a tab, even when they also set a filter there: the tab and its own filters do that job. The Matrix Diff and Mermaid Flow tabs replaced `Compare differences →` and `Open in Mermaid Flow →`; Load's `Review ≥ 95%` and the Architecture tab's `Interactive dependency graphs` link went the same way. Keep the tabs, KPI links and URL hashes.

The one shortcut kept is a selection the tab cannot make by itself: in Graphs, `Explore files →` opens the selected package via `graphs:pkg`. What such a control carries over must be in sight on arrival, or the reader cannot tell what it did: the explorer's package list scrolls to the package, the list only, never the page. A hidden panel has no height, so place it on `dash:tab`, and check it on a short desktop screen (1280 × 720): a row inside its list can still be under the fold.

## Write for every screen

These rules hold on all seven dashboards and the reports' pages; `tooling/__tests__/dashboards.test.ts` and `reports-index.test.ts` check them on the rendered HTML.

- No em dash (`—`) and no middle dot (`·`), in labels, notes, tooltips and the data the producers write. Write a colon, a comma, a slash or `n/a` for a missing value. Fix the producer rather than the renderer: when its text changes, reset the report branches and run the workflows again (report-reset) instead of parsing the old format.
- No hover on a phone: write `:hover` rules as usual, and `hoverOnly` (kit, also applied by `reports-index.ts`) moves them into `@media (hover:hover) and (pointer:fine)`. It leaves each where it was written: gathered at the end of the stylesheet, they changed the cascade, and a selected item lost its look when hovered. A state that matters is shown without hovering.
- The hero is one block on every screen: the title, then its sentence beneath it, never two columns.
- One gutter, `--gutter` (16px), between the cards of a grid, between a card head and what follows it, and between controls; a grid inside a card uses it too. Cards in a row are as high as the tallest, their bottom parts (a progress bar, a meta line) aligned: push them down with `margin-bottom:auto` on what sits above.
- A chart's y axis names its values: at least its top, middle and bottom lines, in the chart's unit.
- A chart too dense to read point by point opens enlarged in `openZoomDialog` (`tooling/dashboards/zoom-dialog.ts`, shipped as a client helper): its own scale, zoom by buttons and the wheel, every point a focusable button whose value the readout says, since a tooltip would sit under the dialog.
- Nothing widens the page: a grid or flex item holding a `<pre>`, a long command or an open `<details>` gets `min-width:0`, so its content scrolls inside it. Measure `scrollWidth - clientWidth` of the document at 360px with every accordion open: 0.
- State labels (passed, failed, partial) are capitalized the same way, share one width and one inset, the card's own label included, so they line up on one vertical axis.
- A run's date carries its zone, `2026-12-21 02:48 (UTC)` (`runDate`, shared with the reports' pages). On a phone, the previous runs are centered cards, the number above the date.
- A chart's legend is illustrated: `rt.legend` draws each item's mark (square, dot, line, dashed line) in its color beside its meaning, chips in a row on a desktop and one per line on a phone. Never a sentence of `Color = meaning`.

## Make the seven dashboards work on a phone

Keep shared behavior in `tooling/dashboards/kit.ts`. Check the family renderer for the content and controls that exercise it.

- Keep **All reports** a plain link at the same font size as the breadcrumb slash. Align the theme control at the top right on that row. On mobile use an icon with an accessible name describing the action.
- Use `MOBILE_QUERY` for narrow screens and touch devices, including landscape. Use `rt.search(label)` and `rt.tip`. Never show a global `/ search` shortcut hint in the footer (tabs such as Roadmap overview have no search field) and omit `(/)` from input placeholders. Place the `.search-info` button inside the search input it describes, on its right, never between two controls. Size the input so its whole placeholder shows. Combine field labels, the desktop shortcut and each field’s `data-help` in the same tooltip on hover and focus. Hide empty results entirely and leave a gap below visible results. On mobile omit the `.search-info` button, slash handler and hover tooltips, including native `title` hints. Make essential values readable without hovering.
- Place hover tooltips above the cursor using their measured `offsetWidth` and `offsetHeight` (falling back below only near the top edge) so they never overlap the hovered dot or neighboring controls.
- Keep tabs and each group of filter buttons on one line. The tab strip must never scroll on either axis. Give its dropdown the full height of its tabs without a vertical scrollbar. Check short landscape viewports too. When space runs out, put the excess buttons in a **+** dropdown. Lock `.more-toggle` to `flex: none; width: 40px; min-width: 40px` so flexbox keeps it the same size across tabs. Scroll `.tabs` back to the top (`scrollIntoView({ block: 'start' })`) on tab switches (click, keyboard, KPI, `dash:goto`), not on initial hash load. Keep the active choice visible when it fits. Reuse `initDashboardRows`, which collects direct buttons in `.tabs`, `.controls`, `.layer-bar`, `.legend-row` and `.risk-strip` after mounting. Move the original buttons so listeners and selection state survive.
- Restore the full row with **+** hidden before checking overflow. Compare `scrollWidth` with `clientWidth` on that row so button widths, gaps and padding use the same units. The toggle can change the width of its container. Check that switching from Overview to Flame Graphs settles at 80% and 90% zoom. Recalculate when a hidden panel opens and when the width changes. Defer layout writes from `ResizeObserver` to an animation frame and skip unchanged widths.
- Give table headers and cells enough width to stay on one line on desktop and mobile. Let the keyboard-focusable `.table-wrap` scroll horizontally. Keep the page itself within the viewport.
- Scope the `<style>` of an SVG drawn in the page to that SVG (`.project-tree text`, never `text`): inline, its rules reach every other SVG there.
- A name with no space breaks (`overflow-wrap: anywhere`) and never widens its card: once the head of a Scaffolding scenario stopped wrapping, a long scenario or step name overflowed its box. Try one of 60 characters at 360px.

### Cases that expose regressions

- **Scaffolding** — Use `.ctl-btn` and `aria-pressed` for manager and status filters. Keep the buttons mounted while results change so focus and the overflow menu survive. Leave 24px between the filters and the results. A scenario's generated project tree comes from the ASCII in its report, where a directory ends in `/` (`tooling/project-tree.ts`). `tooling/dashboards/tree-views.ts` reads that tree back once and builds the Mermaid source, the SVG and the JSON from it, so the four downloads cannot disagree. Mermaid renders only when its item is first opened, with tight spacing. Until then, or when the CDN is blocked, its canvas shows the SVG. A left-to-right tree puts its root halfway down a drawing thousands of pixels tall, so the canvas opens scrolled to the root.
- **Roadmap** — Use a long title and a multi-sentence summary. Show the full summary in Board and Table without a disclosure. In Almost Done let the title wrap while the percentage and open count stay together beside it.
- **Lighthouse** — For equal scores draw one dot split vertically, desktop on the left and mobile on the right, using the legend colors. Stagger nearby scores vertically so both markers remain readable at their true horizontal positions. Use the same full metric names for filters and averages, including **Best Practices**. Check the compact Page column in both Vitals Matrix and Images. Group Findings by device within each audit. Fit Trends to its card with readable labels and strokes. Thin the run labels while preserving endpoints and every data point.
- **Graphs** — Tap a node, then blank canvas to clear selection. Check that the node tap itself survives event bubbling. Size all Coupling Matrix columns to the widest label. Use **Architecture** for the tab and retain `architecture.md` for the file. Exercise full-path search (disambiguating duplicate basenames like `routes.ts` and `index.ts` with keyboard arrows/Escape), URL deep-linking (`?graph=...&node=...#<tab>` with reload, `popstate`, `Copy link`, and a `role="status"` notice for removed nodes), and the accessible textual adjacency table (announcing `type-only`, `re-export`, `cycle`, and `violation` tags directly from raw graph data).
- **Benchmarks** — Deduplicate identical profile `path` entries, show the distinct profile subpath beneath each card title, and disambiguate duplicate Speedscope titles. Vertically stagger nearby `.whisker-dot` run markers (beeswarm clustering within `2.2%` horizontally inside a `36px` track) with high-contrast accent fill and a `var(--bg)` ring + `var(--fg)` halo so dots stay legible and never pile up.
- **Load** — Exercise both risk and category filters in Budgets. Select an option from **+**, check the filtered results, widen the viewport and confirm the buttons return with the same selection.
- **Lifecycle of client scripts** — A function that runs at each render (a filter, a run picker) adds its listeners with the `signal` of an `AbortController` aborted at the next render: listeners added on `document` or `window` per card piled up by the dozen. A download's object URL is revoked after a delay (`setTimeout(…, 1000)`), never right after `click()`, which can cancel it. A theme change (`dash:theme`) redraws what was drawn with the theme's colors (Mermaid). A scroll decision reads `window.scrollY` before the panels change, and a sticky bar's place from a zero-height mark before it, never from the bar itself.
- **Assembly tests** — A test that assembles the site from a subset of `tooling/` copies every folder the site serves from (`tooling/assets` included): a file added there is otherwise missing only in CI.
- **Security hygiene in dashboard scripts** — Use `crypto.randomUUID()` instead of `Math.random()` for generated SVG/Mermaid IDs, and validate `[data-dash-switch]` targets stay on `window.location.origin` before assigning `window.location.href`.

## Trace the publication

The entry point is `buildFamilyDashboard` in `tooling/dashboards/index.ts`. Check the family renderer and the producer before changing shared code. Client functions are serialized into standalone HTML. Register any browser helper they call and exercise the generated HTML in a real browser. Type checking cannot catch every missing closure.

- `tooling/reports-index.ts` renders family pages and the index. The index reads published metadata. For Graphs, `tooling/dependency-graphs.ts` emits one result for the workspace and all packages together. The same count drives the final gate in `.github/workflows/graphs.yml`. Publish diagnostics first. A job that stops before publication leaves the previous result visible.
- Keep the benchmark workflow at one full run. Read the old archive **before** replacing the family directory. `tooling/dashboards/benchmark-history.ts` retains ten scalar summaries, keyed by run number. A retry replaces a point. Seed the first migration from the previous JSON and metadata. The latest bundle owns all samples, CPU and heap profiles and the Speedscope viewer. Copying an entire run per point multiplies the largest files.
- Test a single run, migration to two, a retry, an eleventh run and missing data. Verify the archive contains no profiles or sample arrays. Confirm the latest profile opens. For other retained dashboards check the older run’s own assets and the link back to the reports index.

## Inspect the rendered result

1. Record each source run and commit. Compare the relevant `reports/<family>` branch with the local fixtures. Use a temporary directory for the rendered site. Reuse identical inputs and viewport sizes for before and after captures. Keep synthetic history clearly labelled.
2. Run `pnpm vitest run --project tooling` and the repository checks for the change. The publication tests in `tooling/__tests__/reports-publish.test.ts` exercise retention and migration.
3. In Playwright, collect all `[role=tab][data-tab]` IDs before switching panels. A visible-only loop skips the closed dropdown. Reacquire each tab by its data-tab value and open **More tabs** when needed. Tap **More options** for hidden filters. Exercise WebKit and Chromium with touch enabled at phone widths such as 320, 375 and 390 CSS pixels. Resize through the tablet breakpoint to a wide desktop and back without reloading. Use a separate desktop context with a fine pointer to verify slash search and hover.
4. In both themes check for page errors, resize loops and document overflow. Compare the tab strip’s scroll and client dimensions on both axes with the menu closed. Inspect the first and last visible button bounds for fractional clipping. Check long table cells, zero-width tracks, sticky headers and chart labels. A contained scrollable chart needs keyboard access.
5. Use arrow keys, Home and End on the tab strip. Activate headline metrics, sort twice, switch devices and change the selected matrix run. Confirm focus survives redraws and all dependent labels update. Run axe on the active panel in each theme. Check contrast and keyboard behavior manually too.
6. For Mermaid, exercise both the pinned script and a blocked CDN. Select nodes with Enter and Space, change direction and theme, fit to width, reset and parse exported SVG as XML. A successful native fallback can conceal broken interaction after the library replaces the SVG.
7. State which checks used real data, which used simulations and which remain unverified. For an authorized publication, verify the run number and result on Pages after the family and site workflows finish. The post-deploy freshness check in `.github/workflows/reports-site.yml` is advisory (`::warning::`) because concurrent Pages deployments can supersede an older run mid-check. Graphs and Roadmap react to dashboard changes on dev. Pages rebuilds the current dashboards from saved inputs when assembling the site. Check the rendered controls as well as the run number. A layout update preserves the underlying run, timestamps and archived pages. Confirm the requested scope before starting expensive benchmark jobs.
