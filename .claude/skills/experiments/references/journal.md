# Journal of the experiments

The newest first. An entry holds the question, the prediction as written before the trial, the result with its figures and the command that gives them, the verdict, and what changed because of it. Ten lines at most.

## 2026-12-28: can the browser suite tell which build answered?

- **Predicted**: checking the build identity would catch a false success or explain a generic failure.
- **Measured**: [two Chromium replays](https://github.com/mojo-molotov/figatellultimate/issues/1226#issuecomment-8109715419) used builds of `64e7ca2ee` and `808e0383a`. Both correct servers passed. The baseline accepted a stale build and a persistent swap during two visits. Comparing the served build ID with the expected one caught the stale server before the first visit and the swap after the last. The occupied port gave a build mismatch and its listener stayed responsive.
- **Limits**: a swap back before the final probe escaped both checks. A missing ID also looks like a mismatch. The relay exercised two visits with adjusted webpack builds and message warnings. It does not establish a false pass in the full suite.
- **Keep for follow-up**: reuse `wrongServer` for persistent mismatches. Run `pnpm vitest run --project tooling iphone.test.ts` for the diagnostic alone. Detecting transient swaps would require checking each document. No browser gate changed.

## 2026-12-28: can a reviewer tell when a file is missing?

- **Predicted**: catch all five missing files with zero false alarms on five intact train diffs.
- **Measured**: [five pinned pairs](https://github.com/mojo-molotov/figatellultimate/issues/1207#issuecomment-8140148071) with the same head and zero simulated findings per pair. Comparing `git diff --no-renames --name-status -z` with `git apply --numstat -z` on the supplied patch caught all five final-file omissions with zero false alarms. The inventory added 65–407 bytes per review.
- **Controls**: removing a deletion or either side of a rename yielded partial coverage. A generated report alone was skipped. Removing an interior hunk or replacing one byte preserved the paths. Comparing the regenerated patch byte for byte caught both changes.
- **Keep for follow-up**: distinguish file coverage, patch integrity and evidence of user behavior. No review gate changed.

## 2026-12-27: do seeded facet actions explore more states than fixed sequences?

- **Predicted**: at least twice as many states in the same time, with all ten selected traces reproducible in Chromium.
- **Measured**: [100 eight-step traces](https://github.com/mojo-molotov/figatellultimate/issues/1227#issuecomment-8109715675) with seed `27122026` on the 12-post fixture at `64e7ca2ee` reached 44 states in 8.94 ms. Repeating four fixed sequences reached seven in 8.98 ms. Chromium matched all 160 steps across two runs of ten traces. The search action used a URL filter. Full-text search was outside the trial.
- **Control**: page two followed by ascending date order should show posts 00–04 on page one. The deliberately faulty URL adapter retained page two, detected at step two of trace zero. Run `pnpm vitest run --project facets transitions.test.ts` to check the reset rule alone.
- **Keep for this fixture**: the sample exceeded the threshold against the four fixed sequences. No unseeded mismatch surfaced. Both paths shared an engine, so retain the independent reset expectation.

## 2026-12-23: what does a second review pass of a train bring?

- **Predicted**: about 30% of what the first finds, and something in at least 6 trains out of 10. Wrong if above half, or in fewer than 3 out of 10.
- **Measured**, on the "## Review" tables of the merged trains (`gh pr list --state merged --base dev --json number,body`): 16 trains with two passes, 157 findings at the first, 48 at the second (31%), something in 14 of them, never more than the first.
- **Limits**: counts, not severity; the first pass also reports nits, the second does not. 23 older trains have no table that can be read.
- **On the way**: the second pass found half as much as the first, or more, in four trains (#874, #916, #940, #955). The two whose concerns were looked at, a guard on commands and a comparison of public types, read or compare text.
- **Verdict: adopt**, the rule as it is, now with its figure in the gitflow skill. New question in the backlog: do generated inputs, tried before the first pass, empty the second for that kind of code?
