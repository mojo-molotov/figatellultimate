# Custom reports audit and navigation evaluation

Baseline audit of custom generated report pages (`tooling/reports-index.ts`, `tooling/lighthouse-history.ts`, `tooling/roadmap.ts`, `tooling/report-theme.ts`, `tooling/dependency-graphs.ts`). The raw root reports index (`renderIndex`) is explicitly excluded and kept as a bare directory listing (`#204`).

## 1. Content and information hierarchy (`#200`)

- **Top bar:** every custom report now opens with `../ Parent Directory` and the explicit theme toggle (`#203`) before the `<h1>` title.
- **Standalone links:** consecutive single-link bullets render as action cards (`.report-actions`) with clear primary emphasis (for example `Raw graphs (JSON)` and `Architecture overview (Markdown)` on `graphs`).
- **Progressive disclosure:** heavy sections (Lighthouse downloaded-image tables, Example app acceptance suites, Lighthouse history charts, and per-chart data tables) use native `<details>` disclosures so readers can scan high-level outcomes first.
- **Roadmap:** simplified `# Roadmap` heading (no `#n` run prefix), columns ordered `Milestone | Summary | Progress | Remaining`, Unicode progress bars, pinned `Total` row, sort bar, and per-row `… (view more)` toggles on `Summary`.

## 2. Views and tabs evaluation (`#202`)

| Report family          | Recommended navigation                                   | Rationale                                                                                                   |
| ---------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `arch-graphs`               | Single scrolling page + linked raw artifacts (`SVG`/`JSON`/`MD`) | Readers jump from the workspace big picture to coupling, cycles, violations, and package SVGs cleanly. |
| `lighthouse`           | Native `<details>` per mode (Desktop/Mobile) + History chart/table | Comparing current vs historical runs on one page avoids hiding regressions behind tabs.             |
| `roadmap`              | Single sortable table + expandable summaries             | All milestones fit in one scannable table; tabs would split progress visibility unnecessarily.              |
| `benchmarks` / `load`  | Overview page + linked previous runs (`runs/<n>/`)       | Historical runs already have immutable per-run URLs; tabs would add client-side state with no SEO/link gain. |

**Recommendation:** keep URL-addressable pages and native `<details>` disclosures instead of introducing client-side tab frameworks. This preserves direct links, print/copy behavior, and tight HTML/JS weight budgets (`#220`).

## 3. Accessibility audit (`#218`)

### Verified / resolved

- **Chart alternatives (`#219`):** every Lighthouse SVG chart includes a `<details class="history-data"><summary>Data table</summary>...</details>` table with exact formatted values (`—` for missing audits) without hover or color dependency.
- **Non-color encoding (`#241`, `#242`):** dependency cycles and boundary violations use bold edges + text labels (`cycle`, `violation`) and severity prefixes (`[error]`, `[warn]`) in Markdown tables, not color alone.
- **Explicit theme toggle (`#203`):** native `<button type="button">` with `aria-label`, `aria-pressed`, keyboard focus ring, and `localStorage` persistence.
- **Keyboard disclosures:** all collapsible tables and history sections use native `<details>` / `<summary>`.
- **Roadmap controls:** sort buttons expose `aria-pressed` and summary toggles expose `aria-expanded`.

### Remaining follow-ups

- Add automated `axe-core` checks across generated sample HTML fixtures in CI (currently covered on UI components, not yet on `reports-index.ts` output).
- Verify focus return when closing the full-screen image viewer dialog (`tooling/image-viewer.ts`) on real mobile Safari/VoiceOver.

### Comparing graph revisions

Open **Compare** in the published Graphs dashboard. **Base** and **Target** show the run, commit prefix and publication date. Choose the workspace or a package present in both revisions. Only the selected two raw snapshots are fetched when the tab opens. The dashboard needs two retained runs and an HTTP server that serves the adjacent files.

**Changes only** keeps unchanged endpoints of changed arrows. Turn it off to see the rest of the graph. Paths identify nodes, so a rename appears as a removal and an addition. A change between type-only and runtime imports appears once, with its direction. A missing package graph cannot be compared because the producer omits graphs with fewer than two nodes.
