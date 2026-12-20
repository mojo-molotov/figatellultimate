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

## Trace the publication

The entry point is `buildFamilyDashboard` in `tooling/dashboards/index.ts`. Check the family renderer and the producer before changing shared code. Client functions are serialized into standalone HTML. Register any browser helper they call and exercise the generated HTML in a real browser. Type checking cannot catch every missing closure.

- `tooling/reports-index.ts` renders family pages and the index. The index reads published metadata. For Graphs, `tooling/dependency-graphs.ts` emits one result for the workspace and all packages together. The same count drives the final gate in `.github/workflows/graphs.yml`. Publish diagnostics first. A job that stops before publication leaves the previous result visible.
- Keep the benchmark workflow at one full run. Read the old archive **before** replacing the family directory. `tooling/dashboards/benchmark-history.ts` retains ten scalar summaries, keyed by run number. A retry replaces a point. Seed the first migration from the previous JSON and metadata. The latest bundle owns all samples, CPU and heap profiles and the Speedscope viewer. Copying an entire run per point multiplies the largest files.
- Test a single run, migration to two, a retry, an eleventh run and missing data. Verify the archive contains no profiles or sample arrays. Confirm the latest profile opens. For other retained dashboards check the older run’s own assets and the link back to the reports index.

## Inspect the rendered result

1. Record each source run and commit. Compare the relevant `reports/<family>` branch with the local fixtures. Use a temporary directory for the rendered site. Reuse identical inputs and viewport sizes for before and after captures. Keep synthetic history clearly labelled.
2. Run `pnpm vitest run --project tooling` and the repository checks for the change. The publication tests in `tooling/__tests__/reports-publish.test.ts` exercise retention and migration.
3. In Playwright, iterate over every visible `[role=tab]`. Include a narrow phone, tablet breakpoint and wide desktop. Test light and dark modes. Check for page errors and document overflow, then inspect clipped labels, oversized controls, zero-width tracks and sticky headers. A contained scrollable chart needs keyboard access. A clean page width alone missed a collapsed stacked chart during review.
4. Use arrow keys, Home and End on the tab strip. Activate headline metrics, sort twice, switch devices and change the selected matrix run. Confirm focus survives redraws and all dependent labels update. Run axe on the active panel in each theme. Check contrast and keyboard behavior manually too.
5. For Mermaid, exercise both the pinned script and a blocked CDN. Select nodes with Enter and Space, change direction and theme, fit to width, reset and parse exported SVG as XML. A successful native fallback can conceal broken interaction after the library replaces the SVG.
6. State which checks used real data, which used simulations and which remain unverified. For an authorized publication, verify the run number and result on Pages after the family and site workflows finish. Graphs and Roadmap react to dashboard changes on dev. The other families refresh on their own workflows. Confirm the requested scope before starting expensive benchmark jobs.
