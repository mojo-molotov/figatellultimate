---
name: measure-before-optimizing
description: Use this skill whenever optimizing performance, reading benchmarks/profiles (`benchmark-report.mts`), or running Lighthouse audits.
---

# Measure Before Optimizing

Never optimize on intuition alone. Record evidence before changing code and compare equivalent workloads afterward.

## Count before measuring

Some costs are read in the code, no benchmark needed: what is done for everything before a limit keeps a few, and what is computed again for each item. A feed loaded every matching post to return twenty, and each post's preview filtered the whole index, so that the build grew with the square of the posts. Our example is too small to show either. Say how many times the work runs on a blog of ten thousand posts, apply the limit first, and keep what does not change from one item to the next.

## Workflow

Search `.ai/wiki/` first (`.claude/rules/ai-wiki.md`): the figure may be there, or the attempt already dropped. Add yours at the end, the failures too.

1. **Measure first:** run the relevant benchmark or profiler (`tooling/benchmarks.ts`, `pnpm bundle:size`, or Lighthouse) and record the baseline numbers, OS, Node.js version, and workload.
2. **Change one thing, then measure the same workload again**, several runs of each. A difference smaller than the one between two runs of the same code is no result. Keep the change only when the measured gain justifies what it costs in complexity, memory and bundle size.
3. **Keep a guard:** add or update a test or a budget only where the measurement is stable and reproducible.
   **A budget is raised last**, and only for the page that earns it. First name what grew (`pnpm why`, a build before and after) and what every page loads that few readers open: that can load on demand, as the search and the language menu do. If nothing is left to move, show the figures with Lighthouse on a phone, and let the user decide.

## References

- **Published benchmarks & V8 profiles**: [references/benchmarks.md](references/benchmarks.md) (`scripts/benchmark-report.mts`, `scripts/watch-heap.mts`).
- **Lighthouse audits & Core Web Vitals**: [references/lighthouse.md](references/lighthouse.md) (`tooling/lighthouse-run.mts`).
