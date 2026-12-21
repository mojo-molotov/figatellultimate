---
name: report-dashboards
description: Design and review the six custom CI dashboards, their data and their publication on GitHub Pages. Use this skill whenever changing a report view, interpreting benchmark trends, checking graph results, adjusting retention or auditing the dashboards on mobile and desktop. For failing jobs start with ci-triage.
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

## Keep the comparison honest

- Check the producer and the units. Some historical image and load measurements labelled kB were divided by 1024. Display those as KiB. Normalize seconds and milliseconds before sorting. Sort absent values last in both directions.
- Use an explicit missing state for an absent measurement. A real zero belongs at zero. Break lines across missing observations. Keep the full score range available when a chart could otherwise clip the worst result.
- Distinguish an observed delta from a failure. Compare equivalent workloads. Check the CPU model, core count, Node version and memory source. Two shards of one run can be on different machines. Overlapping ranges suggest caution. They do not establish statistical equivalence.
- [Datawrapper’s small multiples](https://www.datawrapper.de/blog/small-multiple-line-charts) give overlapping trends separate space. Keep the same run order, name the metric and unit directly, label the endpoints and expose exact values in a table. Mark independent scales. Avoid comparing slopes across different units.
- Use the Scandola tokens in `tooling/dashboards/kit.ts`. Reserve red for failure, amber for risk and green for verified success. Show the state in text too. A large number alone says nothing about severity.

## Make the six dashboards work on a phone

Keep shared behavior in `tooling/dashboards/kit.ts`. Check the family renderer for the content and controls that exercise it.

- Keep **All reports** a plain link at the same font size as the breadcrumb slash. Align the theme control at the top right on that row. On mobile use an icon with an accessible name describing the action.
- Use `MOBILE_QUERY` for narrow screens and touch devices, including landscape. Use `rt.search(label)` and `rt.tip`. On mobile omit the `(/)` hint, footer shortcut, slash handler and hover tooltips, including native `title` hints. Make essential values readable without hovering.
- Keep tabs and each group of filter buttons on one line. The tab strip must never scroll on either axis. When space runs out, put the excess buttons in a **+** dropdown. Keep the active choice visible when it fits. Reuse `initDashboardRows`, which collects direct buttons in `.tabs`, `.controls`, `.layer-bar`, `.legend-row` and `.risk-strip` after mounting. Move the original buttons so listeners and selection state survive.
- Measure actual widths including badges, gaps and padding. Use fractional widths from `getBoundingClientRect()` on both sides of the comparison. Rounding just the container to `clientWidth` left a spurious **+** in WebKit. Reserve space for **+** only after detecting overflow. Recalculate when a hidden panel opens and when the width changes. Defer layout writes from `ResizeObserver` to an animation frame and skip unchanged widths.
- Give table headers and cells enough width to stay on one line on desktop and mobile. Let the keyboard-focusable `.table-wrap` scroll horizontally. Keep the page itself within the viewport.

### Cases that expose regressions

- **Roadmap** — Use a long title and a multi-sentence summary. Show the full summary in Board and Table without a disclosure. In Almost Done let the title wrap while the percentage and open count stay together beside it.
- **Lighthouse** — For equal scores draw one dot split vertically, desktop on the left and mobile on the right, using the legend colors. Spell out **Best Practices**. Check the compact Page column in both Vitals Matrix and Images. Group Findings by device within each audit. Fit Trends to its card with readable labels and strokes. Thin the run labels while preserving endpoints and every data point.
- **Graphs** — Tap a node, then blank canvas to clear selection. Check that the node tap itself survives event bubbling. Size all Coupling Matrix columns to the widest label. Use **Architecture** for the tab and retain `architecture.md` for the file.
- **Load** — Exercise both risk and category filters in Budgets. Select an option from **+**, check the filtered results, widen the viewport and confirm the buttons return with the same selection.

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
7. State which checks used real data, which used simulations and which remain unverified. For an authorized publication, verify the run number and result on Pages after the family and site workflows finish. Graphs and Roadmap react to dashboard changes on dev. The other families refresh on their own workflows. Confirm the requested scope before starting expensive benchmark jobs.
