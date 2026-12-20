# Measuring incremental build and content cache performance

Plan for benchmarking cold vs. warm builds and content-cache hit rates before making performance optimizations.

## Scenarios to measure

1. **Cold build:** clean cache and build output, measure total time and per-stage duration.
2. **No-op warm build:** rerun immediately with zero edits to measure cache overhead.
3. **Single-file edit:** change one Markdown/MDX file body (no frontmatter schema change) and measure rebuild time.
4. **Taxonomy / schema edit:** change a tag or frontmatter field affecting multiple pages and measure invalidation scope.

## Rules

- Record the machine, Node.js version, content size (file count), and median of multiple runs.
- Use existing benchmark workflows (`.github/workflows/benchmarks.yml`) and published reports (`https://mojo-molotov.github.io/figatellultimate/benchmarks/`) to track regressions over time.
- Measure before optimizing: change code only when a scenario shows a concrete bottleneck.
