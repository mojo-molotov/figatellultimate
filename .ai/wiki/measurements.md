# Measurements

Sizes are gzip, in kB, of a production build of `examples/next`. Compare only figures of one machine and one build mode.

## CI measures the example's pages heavier than a local build
- date: 2026-12-23
- evidence: same commit, `/blog` scripts 243.77 local and 244.44 CI; `/docs` scripts 226.11 and 226.70; `/docs` HTML 13.88 and 14.02.
- consequence: keep about 0.7 of margin on scripts and 0.15 on HTML before trusting a local figure against a budget of the load test.
- redo: `pnpm example:load` locally, then the Load test workflow on the same commit.

## Radix 1.8.2 to 1.8.4 adds about 0.56 of script to every page
- date: 2026-12-23
- evidence: two builds compared module by module.
- stale when: Radix is upgraded again.

## Loading the pagination's menus on demand saves 0.9 of script on the blog's listings
- date: 2026-12-23
- evidence: `/blog` scripts 243.77 before, 242.89 after; `/docs` HTML 13.88 before, 13.29 after, from dropping `Suspense` (see [Dead-ends](dead-ends.md)).

## Pairing runs of backquotes in one pass makes long hostile Markdown cheap
- date: 2026-12-23
- evidence: 1,000 runs of growing length left open (503,497 characters) read in 5.3 ms, 2,000 runs in 44.8 ms. The single expression it replaces took over 2 s on input of that kind.
- consequence: on 1,896 Markdown files of the repository, both readings were identical.

## The slowest check of `dev` is the example's, about a quarter of an hour
- date: 2026-12-23
- evidence: minutes per workflow over the last runs: example 14-17, macos 7-13, load 8, security 3-8, ci 2-5, conformance 3-4, browsers 3-4.
- consequence: started together, they are read once, after about 17 minutes. A macOS run can also wait for a machine.

## All the quick checks fit in 80 seconds when run side by side
- date: 2026-12-23
- evidence: types, lint of the changed files, format, knip, dependency-cruiser, the agent scan and 5,228 unit tests: 78 s on a laptop, 338 s of processor time.
- consequence: run them all before each push. Choosing which tests a change concerns failed twice in one day, on a check of the whole repository each time.

## What these notes save is not measured yet
- date: 2026-12-23
- evidence: 23 notes on the first day, no session has started from them. The savings in tokens that such wikis announce were read, never measured here.
- redo: give a fresh session one question a note answers, with and without `.ai/wiki`, by hand; compare the answer first, then the tokens.
- stale when: that trial is done, or four weeks pass without a note used.
