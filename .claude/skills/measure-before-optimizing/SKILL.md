---
name: measure-before-optimizing
description: Use this skill whenever proposing or implementing a performance optimization, so every change is backed by before/after measurements and explicit cost trade-offs.
---

# Measure Before Optimizing

Never optimize on intuition alone. Record evidence before changing code and compare equivalent workloads afterward.

## Workflow

1. **Measure first:** run the relevant benchmark or profiler (`tooling/benchmarks.ts`, `pnpm bundle:size`, or Lighthouse) and record the baseline numbers, OS, Node.js version, and workload.
2. **Form a bounded hypothesis:** state the suspected bottleneck, the expected gain, and acceptable trade-offs in complexity, memory, and bundle size.
3. **Make one focused change:** isolate the optimization so its effect can be attributed cleanly.
4. **Re-measure the equivalent workload:** compare before/after numbers side by side. Keep the change only when the measured gain justifies the added complexity.
5. **Preserve regressions checks:** add or update a test or budget only where the measurement is stable and reproducible.
