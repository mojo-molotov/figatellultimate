---
name: benchmark-analysis
description: Read figatellultimate's published benchmarks (build times, peak memory, V8 CPU and heap profiles behind the flame graphs) and find leaks, excessive CPU or memory use and bottlenecks worth fixing - with a script that attributes every cost to a package version and to the figatellultimate function it went through, another that measures whether the watch leaks, a method that checks each finding against today's code, and what to do when a dependency's new release is the cause. Use this skill whenever the user asks about performance, RAM, CPU, a slow or heavy build, a memory leak, a flame graph, the benchmarks page or a Benchmarks run, or suspects that a dependency update made something slower or heavier, even if they only say "is this using too much memory" or "read the benchmarks".
---

# Analyzing the benchmarks

The question is never "what is slow" but "what can figatellultimate change". A build spends most of its time and memory in code this repository does not own. What it owns is how often it calls that code, with how much at once, and what it keeps afterwards. It also owns the version it installs.

## What the report holds

`benchmarks.yml` generates 2,500 posts per locale in a copy of the example, on Linux, and publishes to `https://mojo-molotov.github.io/figatellultimate/benchmarks/`:

| Data | Says | Does not say |
|---|---|---|
| `benchmark.json`, steps | median time, spread, peak memory of the whole process tree | which code |
| "What the caches save" | each warm build beside the cold one (nothing changed, a post or a component edited, caches restored in a CI), what each cache weighs and saves alone | why a cache missed |
| "What the workers bring" | the cold build with the worker threads, then with `--no-workers`: time, processor time of every thread, peak memory | a smaller site: under about 2,000 pages no worker starts |
| `next build` and its baseline | the baseline builds without figatellultimate's Next plugin: the difference is ours | what Next spends on its own |
| `*.cpuprofile` | where JavaScript spent its time, one file per process | native code's inside (Turbopack, esbuild) |
| `*.heapprofile` | what JavaScript allocated and still held when the process ended | the peak, native memory, what grows in a long process |

A cold step erases every cache listed in `tooling/benchmarks/caches.ts`. A cache added to the command line is added there too, with a step that takes it away alone; its folder is checked by `benchmarks.test.ts`. Read the runs one by one when a cold step looks fast: a first run slower than the four others means a cache survived.

It takes over 40 minutes and runs on demand only. Read the last one; trigger another only when the user asks, or once at the end of a series of fixes.

## Method

1. **Read the report.**

   ```sh
   node .claude/skills/benchmark-analysis/scripts/benchmark-report.mts
   node .claude/skills/benchmark-analysis/scripts/benchmark-report.mts --top 25 --fresh
   ```

   Files are kept in `.tmp/benchmarks/`; `--fresh` downloads them again after a new run.

2. **Date it.** `gh run list --workflow Benchmarks --json headSha,createdAt,conclusion` gives the commit it measured. `git log --oneline <that commit>..HEAD -- packages pnpm-lock.yaml` lists what changed since. A finding about code changed since is a question, not a finding.

3. **Judge each step before opening a profile.**
   - Compare medians, and only beyond the spread printed beside them. A different processor between two runs explains a change in every step at once: the report's trend says so.
   - Read both peaks. A highest sample far above the mean of the runs is one moment of one run.
   - For `next build`, only the share printed under the steps is ours.

4. **Read the profiles from our side.** "Through figatellultimate" first: it gives a dependency's cost to the function of ours that called it. Then "By package". A large package with no caller of ours is either loaded by a tool (Next, Content Collections) or behind an `await`, where the stack stops: search who imports it before naming a culprit.

5. **Look for what a benchmark cannot see.** Every measured command ends, so a leak in `watch` or `dev` never shows. After `pnpm build`:

   ```sh
   node .claude/skills/benchmark-analysis/scripts/watch-heap.mts
   ```

   It edits one post 60 times, prints the heap after each ten, then what is new in memory and what holds it. A flat line is healthy. A steady slope is a leak, and the group whose count follows the number of edits is its cause. Then read the code for the shapes a short run hides: a module-level `Map` without a bound, an `import()` with a changing query (Node never frees a module), a listener or an observer without its cleanup, a promise kept in a queue with its result.

6. **Prove it in today's code.** Open the function, at `HEAD`. Reproduce the cost alone, with the smallest script that shows it, before and after a trial fix. A profile gives a suspect; only a measure that changes with the fix gives a cause.

7. **Sort each finding.**

   | Kind | Signs | What to do |
   |---|---|---|
   | Ours: grows without limit | the heap follows edits, navigations or runs | fix first, whatever its size |
   | Ours: all at once | memory follows the number of pages; every file read or compiled before the first is used | stream it, or bound how many run together |
   | Ours: a cache that misses too much | a warm row close to the cold one, or the same speed with the cache taken away | narrow what invalidates it; remove it when it saves nothing |
   | Ours: done twice | the same parser or compiler reached through two of our functions; a warm run nearly as long as a cold one | share the result, or cache it by content |
   | A dependency, called by us | large under "Through figatellultimate" | call it less: earlier exit, cache, smaller input. Never patch it |
   | A dependency's new release | a package's share jumped between two reports, its version changed with it | the section below |
   | Not ours | no caller of ours, or as large in the baseline | say so in one line, and leave it |

8. **Write the plan**, in Markdown, outside the repository's tracked files (`.tmp/`): a verdict in two sentences, a table of the steps, then each fix with its cause (file and function), its evidence (a number), the correction, its test, and what it will not solve. Order by gain against risk. Finding nothing to fix is a valid result: say what was checked.

## A release that costs more

1. The report prints each package with its version. Compare with an older one: the shards of a past run are its artifacts (`gh run download <id> --pattern 'benchmark-shard-*'`), and `--dir <a shard's folder>` reads one, `--previous <folder>` puts its steps beside the published ones.
2. `git diff <old commit>..<new commit> -- pnpm-lock.yaml` names every version that moved between the two. Several moved: one at a time.
3. Prove it on one machine: the same small script, each version installed in its own folder of the scratch directory. A difference between two CI runs alone is not a proof.
4. Look upstream for a known issue and a fixed release before deciding.
5. Then choose, in this order: a fixed newer release; staying on the last good one, its manifest pinned and the bad versions listed under `ignore` in `.github/dependabot.yml` with the reason and the issue's link (the dependabot skill); another tool, only for a lasting problem, and as a decision to take with the user.

A transitive dependency is never forced: `pnpm.overrides` is forbidden here. Choose the version of the direct dependency that brings it, or wait for its release.

## Guardrails

- Never optimize a dependency's inside, and never propose a patch of one.
- Never change code for a gain smaller than the spread, or that makes it harder to read without a number to show for it.
- Never loosen a check (a validation, a diagnostic) to save time.
- A fix of a leak has a test that fails without it. Speed has none here: a test never judges it, the load test holds the budgets.

## References

- `references/known-findings.md`: what earlier analyses found, with their evidence, and the false leads. Read it before opening a profile, and add to it after each analysis.
