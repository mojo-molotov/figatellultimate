---
name: measure-before-optimizing
description: Use this skill whenever proposing or implementing a performance optimization, so every change is backed by before/after measurements and explicit cost trade-offs.
---

# Measure Before Optimizing

Never optimize on intuition alone. Record evidence before changing code and compare equivalent workloads afterward.

## Count before measuring

Some costs are read in the code, no benchmark needed: what is done for everything before a limit keeps a few, and what is computed again for each item. A feed loaded every matching post to return twenty, and each post's preview filtered the whole index, so that the build grew with the square of the posts. Our example is too small to show either. Say how many times the work runs on a blog of ten thousand posts, apply the limit first, and keep what does not change from one item to the next.

## Workflow

Search the wiki first (the research-wiki skill): the figure may be there, or the attempt already dropped. Add yours at the end, the failures too.

1. **Measure first:** run the relevant benchmark or profiler (`tooling/benchmarks.ts`, `pnpm bundle:size`, or Lighthouse) and record the baseline numbers, OS, Node.js version, and workload.
2. **Form a bounded hypothesis:** state the suspected bottleneck, the expected gain, and acceptable trade-offs in complexity, memory, and bundle size.
3. **Make one focused change:** isolate the optimization so its effect can be attributed cleanly.
4. **Re-measure the equivalent workload:** compare before/after numbers side by side. Keep the change only when the measured gain justifies the added complexity.
5. **Preserve regressions checks:** add or update a test or budget only where the measurement is stable and reproducible.
