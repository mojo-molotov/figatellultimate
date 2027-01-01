---
name: ci-triage
description: Use this skill whenever triaging red or cancelled GitHub Actions runs, running `ci-report.mts`, or checking workflow status.
---

# Triaging CI

A red run has one of four causes, and each has its own fix. A GitHub outage is fixed by waiting or re-running. A regression is fixed in the code, test first. A test that is right in one environment and wrong in another is fixed in the test. A broken workflow is fixed in its YAML. Most of the time lost on CI goes into applying the fix of one cause to another: re-running a real failure, or changing code for a runner that never came.

## The workflows

| Workflow | File | Runs on | Covers | Reproduce locally |
|---|---|---|---|---|
| CI | `ci.yml` | push, pull request, dispatch | format, lint, boundaries, knip, typecheck, build, publint/attw; Semgrep, zizmor, Socket's firewall, SafeDep on new packages (`tooling/new-packages.ts`) and Qlty's duplicated code (`pnpm scan:smells`); tests on Linux and Windows, Node 24 and 26 | `pnpm check` |
| Browsers | `browsers.yml` | weekly, dispatch | component tests in Chromium, Firefox, WebKit | `pnpm test:browser <file>` |
| Example app on a pull request | `example-pr.yml` | pull request, when packages, the example or the lockfile change | the example's `next build` and its verification | `pnpm --filter figatellultimate-example-next example:build`, then `example:verify` |
| Example app | `example.yml` | weekly, dispatch | the example's `next build`, its verification, its navigation in Chromium, its looks and screens with Ocarina, on two operating systems | `pnpm --filter figatellultimate-example-next example:build`, then `example:verify`, `example:browse`, `example:ocarina` |
| Lighthouse | `lighthouse.yml` | weekly, dispatch | Lighthouse on the production deployment, scores informational | the measure-before-optimizing (references/lighthouse.md) skill |
| Load test | `load.yml` | weekly, dispatch | 2,500 posts per locale against budgets | the job's own steps, rarely worth it locally |
| macOS | `macos.yml` | weekly, dispatch | package and CLI tests on macOS with Node 24 and 26 | `pnpm macos:local-proof --sha <sha> --run <id>` on macOS (or `pnpm test`, `pnpm build`, `pnpm test:cli`) |
| Conformance | `conformance.yml` | weekly, dispatch | the example's feed and sitemap read by FreshRSS, the W3C's validator, the official schema and a crawler, in containers | `pnpm test:conformance`, Docker running |
| Security | `security.yml` | weekly, dispatch | CodeQL on the code and the workflows, the tests of hostile input; an alert's place is in the Security tab only | `pnpm test:security` |
| Graphs | `graphs.yml` | push to dev changing a package's `src/` or the generator, dispatch on dev | who imports whom, drawn for the reports' site | `pnpm graphs` |
| Packages | `packages.yml` | push to dev changing a package, a changeset or the generator, dispatch on dev | exports, weight and changesets against the version on npm; informs, never fails on what it finds | `pnpm build`, then `pnpm package:report` |
| Gitflow | `gitflow.yml` | started by `train-merge.ts` and `main-merge.ts`, daily, push to dev changing the generator, dispatch on dev | what each train and batch carried and what is on its way, read from GitHub and git | `pnpm gitflow:report` |
| Roadmap | `roadmap.yml` | daily, push to dev changing the generator, dispatch on dev | public roadmap generated from GitHub milestones | `pnpm roadmap` |
| Train notice | `train-notice.yml` | the end of a pull request's CI, when green | the comment that says a pull request arrives on a train; the status `Joins dev on a train`, for trains and the back-merge of `main` | `node tooling/train-notice.ts <sha>`, which writes on GitHub |
| Review answered | `review-answered.yml` | pull request to `dev` (`opened`, `edited`, `synchronize`, `reopened`) and `pull_request_review` | deterministic verification of a train's `## Review` table, SHA-pinned `review-record/v1` comments, and `later:` debt cap | `node tooling/train-merge.ts --check <pr>` |
| Scaffolding | `scaffold.yml` | weekly, dispatch | `npm create figatellultimate` from a local registry, then `add` | "A real run" of the `.claude/rules/scaffold.md` skill: pack, serve from a local registry, create a site |
| Watch lab | `watch-lab.yml` | weekly, dispatch | the watch under bursts of changes | `pnpm test:lab` |
| Benchmarks | `benchmarks.yml` | dispatch only | build steps timed with hyperfine, memory, V8 profiles; no budget | the job's own steps, on Linux; read its report with the measure-before-optimizing (references/benchmarks.md) skill |
| Release | `release.yml` | dispatch only | the packages packed, then installed from a local registry on Linux and Windows; published to npm in `release` mode only, which the user starts | the npm-release skill, Step 5 |
| Reports site | `reports-site.yml` | after each workflow above, dispatch | the reports' branches assembled and deployed to GitHub Pages | none: read its log |

"Trigger everything" means `gh workflow run <file>` for each weekly workflow on the commit just pushed. CI runs from the push itself, and Reports site follows each of them. Benchmarks is long and runs only when it is asked for by name. Lighthouse audits the deployed site, so it says nothing of a commit Vercel has not deployed yet.

A red Reports site while the tests are green loses no result: every report waits on its own branch (`reports/*`), and the next deployment takes them all.

Before a batch of `dev` goes to `main`, Browsers, Example app, macOS, Security and Conformance must be green on the commit the batch takes (the gitflow skill): compare each run's commit with `git rev-parse origin/dev`.

## Method

1. **Get the report.** After a push, or given run ids:

   ```sh
   node .claude/skills/ci-triage/scripts/ci-report.mts                 # the runs of HEAD, latest per workflow
   node .claude/skills/ci-triage/scripts/ci-report.mts --wait          # the same, once every run has completed
   node .claude/skills/ci-triage/scripts/ci-report.mts --runs 123,456 --lines 50
   ```

   Run `--wait` in the background: it polls each minute and replaces a hand-written loop. **Never end a turn claiming to wait for CI without an active background waiter** (`ci-report.mts --wait`, `gh event listen`, or a timer): saying "waiting for CI" with no running task leaves nothing to wake the session up, as happened after a push to a pull request stalled idle. The script exits 1 when a job failed for a reason other than infrastructure. It reads logs through the jobs API, because `gh run view --log-failed` returns nothing for some runs; when its error lines are not enough, read the log whole with `gh api --allow-escape-sequences repos/{owner}/{repo}/actions/jobs/<job id>/logs`, filtered with `grep`, never pasted whole.

2. **Judge the jobs, not the run.** A run's conclusion hides its jobs: a run marked `cancelled` can hold a job that failed. The report lists every job that did not pass.

3. **Sort each failed job into one bucket** (the report already marks `infra`):

   | Bucket | Signs | Fix |
   |---|---|---|
   | Infra | annotation "not acquired by Runner", "capacity constraints"; cancelled before any step; a network error fetching a third-party tool that a re-run fetches | re-run the failed jobs once (`gh run rerun <id> --failed`); for a batch blocked by a zero-step `macos.yml` runner-acquisition timeout, run `pnpm macos:local-proof --sha <head> --run <id>` on a clean Mac (Policy A2: local Node 26 covers Node 26; add a separate `` `macos-node-24`: <why> `` line under `## Not green` if Node 24 also stalled); otherwise leave it to the next weekly run and say so. Never a code change, never a `timeout-minutes`: it counts running time, not queueing |
   | Regression | the last green run of that workflow on dev is older than a commit that touches what failed | reproduce with the table's command, write the failing test first, fix |
   | Environment | the same test passes locally or in another job of the matrix (happy-dom vs a browser, Linux vs macOS, a shell) | fix the test or the code so that both environments are right; `references/known-failures.md` |
   | Workflow | the job fails before its tests: a setup step, an install, a registry, an action | fix the YAML; its rules are checked by `tooling/__tests__/github-actions.test.ts` |

4. **Compare with the last green run** the report prints. If it ran on a commit before the failing one, `git log <green>..<red> -- <paths of what failed>` names the suspects. A weekly workflow's failure may come from any commit of the week, not the last.

5. **Fix, test first.** A regression test for every bug found. Never weaken an assertion, skip a test, give one test its own timeout or add a pause to get green: the rules of `CLAUDE.md` forbid each, and a test made to pass that way hides the bug it found. One commit per cause.

6. **Check locally, push, re-trigger only what failed.** `pnpm check` before the commit; then `gh workflow run` for the weekly workflows that failed (CI runs from the push), and the report with `--wait` on the new runs.

7. **Report** per workflow: its conclusion on the last commit, the cause of each failure in one sentence, its fix and its commit, and what stays open (an infra job left to the weekly run, a browser that could not be checked locally).

## Guardrails

- Re-run a job only for the infra bucket, and only once. A second identical failure is not infra.
- **A script that only reads GitHub asks again on a 5xx.** The Gitflow report's first run died of one 502, and its page would have waited a day. `askingAgain` (`tooling/gitflow-report.ts`) is for reads alone: a merge or a status asked twice could be done twice. Time the call before blaming its weight: that page took one second.
- **A new workflow is run for real once merged**, and its page opened: its tests never met GitHub.
- A run of main or dev is never cancelled by a newer one (`cancel-in-progress` only for pull requests): if one was, the workflow drifted.
- A workflow file in a fix follows its rules: actions outside `actions/` pinned to a full commit SHA with the version in a comment, `fail-fast: false` on every matrix.
- Never print a whole log into the conversation: the report, `grep`, then a few lines around a match.

## References

- `references/known-failures.md`: the causes already met in this repository, with their sign and their fix. Add one each time a new cause is found.
- `references/sources.md`: the skills and articles this method draws on.
