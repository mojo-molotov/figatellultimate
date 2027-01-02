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

Before running anything, write the exact claim to test, including the metric and workload. Read the script to see what it times, counts and leaves out. Record the OS, Node.js version, baseline and machine load (`uptime` and `nproc`, or `sysctl -n hw.ncpu` on macOS). If busy, disclose the load and interleave runs so both sides see it.

## Seven questions for the evidence

1. **What limits the gain?** Check whether the load generator saturates first. Find the bottleneck in a separate profiling run. Exclude its timings from the comparison.
2. **How does production run?** Match release builds, flags, batching, environment, versions, data and cache warmth. Tune both sides as deployed and change one thing.
3. **Is the gain possible?** Check CPU, disk and network limits. By Amdahl’s law, removing a tenth of the time entirely gives at most a 1.11× speedup. Investigate caches or skipped work if the numbers exceed the bound.
4. **What failed?** Count errors, timeouts and unsuccessful responses. Check the actual results against expected values.
5. **Does it repeat?** Alternate A and B at least five times each. Report each median and range. A gap smaller than run-to-run variation shows no measurable difference.
6. **What does the user gain?** Time the whole user journey and report the fraction spent in the microbenchmark’s operation.
7. **Did the work run inside the timer?** Consume lazy results, await completion and check a result the optimizer cannot discard. Verify timeouts did not cut the work short.

Only for a requested rough estimate, label a single run as such and still answer 4 and 7. Never choose between options from that estimate.

## Verdict

Lead with `faster`, `slower`, `no measurable difference` or `inconclusive`. Use `inconclusive` if either side ran untuned, errors or execution went unchecked, or a claimed difference lacks an identified limiter. Before acting, name the limiter, give the error count and show the target work ran. Weigh any gain against complexity, memory and bundle size.

**Keep a guard.** Add or update a test or a budget only where the measurement is stable and reproducible.

**A budget is raised last**, and only for the page that earns it. First name what grew (`pnpm why`, a build before and after) and what every page loads that few readers open: that can load on demand, as the search and the language menu do. If nothing is left to move, show the figures with Lighthouse on a phone, and let the user decide.

## References

- **Published benchmarks & V8 profiles**: [references/benchmarks.md](references/benchmarks.md) (`scripts/benchmark-report.mts`, `scripts/watch-heap.mts`).
- **Lighthouse audits & Core Web Vitals**: [references/lighthouse.md](references/lighthouse.md) (`tooling/lighthouse-run.mts`).
