# Journal of the experiments

The newest first. An entry holds the question, the prediction as written before the trial, the result with its figures and the command that gives them, the verdict, and what changed because of it. Ten lines at most.

## 2027-01-02: does blocking train merges on unsettled boxes stop dishonest closes?

- **Predicted** (`exp-honest-close`, #1591): when `tooling/train-merge.ts` refuses any train whose closing issues hold open or refused `Done when` boxes, no issue closes with an unsettled box and settling them takes under 5 minutes per train. Cap: 15 trains that close an issue or 2027-03-31, whichever comes first. Disproved if more than 1 in 5 trains waits over 15 minutes for this alone, or half of moved follow-up issues close as not planned.
- **Baseline** (2026-12-30, #1205): 72 of 415 closed issues held 302 open boxes (275 met and unticked, 11 moved with their issue, 16 unmet: 10 moved to #1592 to #1598 and 6 declined).
- **Verdict**: pending (0 of 15 closing trains observed since the block landed; update to `adopt`, `drop`, or `dig` at the cap).

## 2027-01-01: do sampled links reveal faults the browser scenarios miss?

- **Predicted** [at least one reproducible reader fault](https://github.com/mojo-molotov/figatellultimate/issues/1622#issuecomment-8285951658) within 20 minutes or 120 draws on the production build at `cd7d9f870`.
- **Control**. From the repository root, `pnpm --filter figatellultimate-example-next example:browse` passed [1082 assertions across 97 criteria](https://github.com/mojo-molotov/figatellultimate/issues/1622#issuecomment-8286157684) in Chromium.
- **Measured**. [Seed 1622](https://github.com/mojo-molotov/figatellultimate/issues/1622#issuecomment-8286134293) gave 105 direct successes, two empty draws and 13 timeouts in 171 seconds. All 13 destinations worked twice using keyboard focus, opening the menu or waiting for the archive to finish loading.
- **Drop** generic link sampling. No additional reader fault survived replay. Keep the scripted journeys.

## 2027-01-01: which reader and maintainer journeys escape the example report?

- **Predicted**: at least one of seven journeys lacks direct evidence or stays green under a fault.
- **Measured**: [the seven journeys](https://github.com/mojo-molotov/figatellultimate/issues/1220#issuecomment-8275446114) include an existing consumer upgrading in place. The release smoke check creates a new site. Both filtered author trials reached page 3 with 12 cards, after the URL had already changed.
- **Control**: `pnpm vitest run --project site --project fs-node sitemap.test.ts file-writer.test.ts` passed 24 tests. A stale primary location and a skipped deletion each failed two in isolation. Restoring both gave 24 passes.
- **Keep** the gap list. Prioritize a preserved consumer upgrade fixture and a browser assertion on the final cards. The trial did not run an upgrade or establish which versions to support.

## 2026-12-28: can one reproduction explain several failures?

- **Predicted**: grouping by revision, environment, error and frame would save at least a quarter of investigations without combining unrelated causes.
- **Measured**: [the latest 20 failures](https://github.com/mojo-molotov/figatellultimate/issues/1218#issuecomment-8155163028) across 11 full names all had a trace, OS and Node version. None identified its revision. Both approaches left 20 separate investigations and no confirmed cause.
- **Control**: the six synthetic rows in the replay shared an error and frame. Only two with matching revision, platform, runtime and confirmed cause grouped together. Removing revision left six singletons.
- **Drop the pilot**: preserve each outcome. Reconsider with a revision manifest for each run and two confirmed causes among at least eight real failures.

## 2026-12-28: can the same check distinguish a known fault from its fix?

- **Predicted**: at least four of five checks would fail for the intended reason before the fix and pass afterwards, including the reserved image case.
- **Measured**: [all five revision pairs](https://github.com/mojo-molotov/figatellultimate/issues/1219#issuecomment-8148303967) met the prediction with no false alarms. Three initial archive errors were excluded. Restoring the matching core sources let all three checks run.
- **Repeat**: running `vitest run packages/core/src/content/__tests__/images.test.ts -t "keeps paired parentheses"` with the test from `f610980b6` reproduced both truncated paths at `d6f60e725` and passed at the fix twice. The unrelated contrast patch left the fault intact.
- **Keep**: use these five pairs for offline comparisons. Selecting fixes with known regression tests cannot tell us how often the suite catches new faults.

## 2026-12-28: can shared names point reviewers to a repeated fault?

- **Predicted**: with three suggestions per starting path, shared names would recover at least two more companions than directory proximity without more unrelated suggestions.
- **Measured**: [five frozen cases](https://github.com/mojo-molotov/figatellultimate/issues/1208#issuecomment-8155242333) yielded five of seven companions and ten other suggestions, against zero and fifteen by directory. Including matching names added 5,116 bytes.
- **Control**: extract changed tokens with `git diff --no-renames -U0` between each base and pre-fix revision. Reversing the paths preserved all five rankings. A name shared by nine files contributed nothing.
- **Keep for follow-up**: blind the starting path and limit displayed names. Prose contributed noise and the trial measured no review time.

## 2026-12-28: can a short sequence expose a lost pending rebuild?

- **Predicted**: six events or fewer would expose a dropped update in three of three watch-lab replays.
- **Measured**: [two-path enumeration and replay protocol](https://github.com/mojo-molotov/figatellultimate/issues/1225#issuecomment-8146780990) at `90a78c468`. The original queue matched the final file map on 1,720 traces. Dropping the pending flag caused 1,373 mismatches. A shortest case was delete, recreate, drain.
- **Control**: `pnpm test:lab packages/cli/src/__tests__/watch.lab.test.ts` passed 11 ordinary scenarios in 39.46 s. With the disposable overlap fixture described in the protocol, the same command compared four pairs against fresh builds three times. The original queue matched 12/12 and the mutant differed 12/12. Each four-pair run took 11.58–11.86 s.
- **Keep for follow-up**: hold the first rebuild until the second trigger arrives. This pins the event order the burst tests leave to timing. It checks accepted triggers only. A queue model cannot establish filesystem notification delivery.

## 2026-12-28: does the first failure explain what went wrong?

- **Predicted**: three of four focused checks would name the case, location, expectation and observation on both runs.
- **Measured**: [eight clean and eight faulty runs](https://github.com/mojo-molotov/figatellultimate/issues/1221#issuecomment-8148376002) all returned the right exit status. Only the two Vitest checks supplied all four details. The static check omitted the observed language. The Chromium anchor check omitted the URL and scroll offset.
- **Control**: `vitest run images.test.ts -t "keeps paired parentheses"` identified truncated paths after 233 and 224 ms. The anchor message arrived after 480 and 490 ms on fixture HTML. The full log added no location.
- **Revise**: the anchor message blamed a second scroll even on a page too short to scroll. Report the URL, expected positive offset and observed position before inferring a cause.

## 2026-12-28: which abandoned task merits a retry?

- **Predicted**: changing one prerequisite would reproducibly pass an original check in at least one of three cases.
- **Measured**: [two captures](https://github.com/mojo-molotov/figatellultimate/issues/1239#issuecomment-8155316563) from `rtk proxy git diff 71c1631f9 092bfafd9` matched all 1,329,522 bytes from Git’s file output. Compact output retained 850 of 24,277 lines. The historical diff was unavailable.
- **Controls**: an isolated lazy select still added a reveal script and grew from 81 to 623 gzip bytes. A separate wiki still lacks the source branch’s review path.
- **Keep raw capture**: verify completeness before reviewing. Better input does not establish review coverage. Defer the other two ideas until the rendering or ownership cost changes.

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

## 2026-12-27: when can an interrupted review resume?

- **Predicted**: matching the review inputs would reject every stale checkpoint and preserve all three clean resumes.
- **Measured**: [three train diffs](https://github.com/mojo-molotov/figatellultimate/issues/1210#issuecomment-8114118164) yielded twelve stale acceptances when checking the head alone. Comparing both commits, selected paths and patch, unstaged changes and rules rejected all twelve. Each clean resume retained one finished file and no unfinished work.
- **Confirmation**: [the local replay](https://github.com/mojo-molotov/figatellultimate/issues/1210#issuecomment-8147679577) selected two paths per merge with `git diff --no-renames --name-only -z` between its parents. After each branch moved, `git diff --binary` on the pinned commits still returned the original patch. A new selection saw the moved head.
- **Keep for a prototype**: reuse only completed work on identical inputs. Browser evidence also needs a build identity check. Every independent review still starts fresh.

## 2026-12-27: did interrupted navigation reveal stale results?

- **Predicted**: an interrupted journey would expose stale state on three consecutive runs while settled controls passed.
- **Measured**: [four Chromium journeys](https://github.com/mojo-molotov/figatellultimate/issues/1228#issuecomment-8114105012) covered rapid navigation, author query changes, Back and a resize during pagination. All twelve interruptions overlapped a pending response. All twelve settled and twelve interrupted runs reached the expected state. No overlap was blocked.
- **Control**: releasing an older response after a newer one overwrote the new value in all three synthetic runs. `gh api repos/{owner}/{repo}/issues/comments/8114105012 --jq .body` retrieves per-journey timings and outcomes. The disposable Playwright command was not preserved.
- **Drop these additional cases**: no product failure reproduced. The trial used full document navigation and left in-place filter updates untested.

## 2026-12-27: do seeded facet actions explore more states than fixed sequences?

- **Predicted**: at least twice as many states in the same time, with all ten selected traces reproducible in Chromium.
- **Measured**: [100 eight-step traces](https://github.com/mojo-molotov/figatellultimate/issues/1227#issuecomment-8109715675) with seed `27122026` on the 12-post fixture at `64e7ca2ee` reached 44 states in 8.94 ms. Repeating four fixed sequences reached seven in 8.98 ms. Chromium matched all 160 steps across two runs of ten traces. The search action used a URL filter. Full-text search was outside the trial.
- **Control**: page two followed by ascending date order should show posts 00–04 on page one. The deliberately faulty URL adapter retained page two, detected at step two of trace zero. Run `pnpm vitest run --project facets transitions.test.ts` to check the reset rule alone.
- **Keep for this fixture**: the sample exceeded the threshold against the four fixed sequences. No unseeded mismatch surfaced. Both paths shared an engine, so retain the independent reset expectation.

## 2026-12-27: can the generated index reveal a missing author post?

- **Predicted**: source IDs fixed before generation would expose an omission shared by a listing and its expected answer.
- **Measured**: [the 18-post fixture](https://github.com/mojo-molotov/figatellultimate/issues/1222#issuecomment-8109714535) kept French Igor on page two in every case. The static slice caught the skipped first card alone. Literal IDs also caught the missing coauthor post and the wrong locale, with no clean alarm.
- **Confirmation**: [a separate selection check](https://github.com/mojo-molotov/figatellultimate/issues/1222#issuecomment-8147781791) used `pageItems(ids, 2, 12)` and compared the result with F13, F14, F15 and F16 in that order. The three faults still disagreed with the literal list.
- **Keep**: check those four ordered IDs on this fixture. The trial establishes no defect on the live site.

## 2026-12-27: does a checklist help reviewers spot weakened tests?

- **Predicted**: the checklist would catch at least five of six harmful changes, flag at most one benign change and outperform ordinary review.
- **Measured**: [two independent readers](https://github.com/mojo-molotov/figatellultimate/issues/1224#issuecomment-8109715146) reviewed the same twelve unlabeled excerpts. Both caught all six harmful changes with zero false alarms. Ordinary review took four seconds and the checklist took six.
- **Evidence**: `gh api repos/{owner}/{repo}/issues/comments/8109715146 --jq .body` retrieves the scores and witnesses. The disposable fixture command was not preserved.
- **Drop the extra checklist**: it caught no additional faults. One reader per method and ten synthetic excerpts limit any conclusion about review speed.

## 2026-12-27: which companion properties catch otherwise missed faults?

- **Predicted**: a second property would catch a surviving fault in at least two of three cases.
- **Measured**: [100 runs per property with seed 27122026](https://github.com/mojo-molotov/figatellultimate/issues/1223#issuecomment-8109714863) caught all three seeded faults with companions. Existing examples already caught incorrect tie ranks and page packing. Only preserving the caller’s positions added coverage across the test file. Its median rose from 0.174 to 0.192 ms over eleven alternating runs.
- **Follow-up**: `pnpm vitest run --project facets index-strategy.test.ts` passed all ten tests even with a temporary numeric in-place sort at the start of `chunksOf`. Comparing the argument with an untouched copy caught the mutation at positions `[1, 0]` and size 1 with seed 20261117. All ten passed after restoring the function.
- **Keep the input check**: preserve the generated values for shrinking as well as comparison. The focused run confirms this case alone. No mutation gate was added.

## 2026-12-27: can a recorded observation expose a false success claim?

- **Predicted**: checking the cited observation would identify all six invalid successes and preserve both valid ones.
- **Measured**: [the checklist alone](https://github.com/mojo-molotov/figatellultimate/issues/1211#issuecomment-8109714202) accepted all eight claims. Requiring a well-formed ID and one successful record for the named check and revision rejected all six invalid claims. Human judgments, screenshots and expected failures stayed pending.
- **Confirmation**: [a compact fixture](https://github.com/mojo-molotov/figatellultimate/issues/1211#issuecomment-8147683262) reproduced the decisions. Measuring the change with `Buffer.byteLength(JSON.stringify(row))` gave 32–34 extra bytes per valid claim plus 93–95 per observation. The original fixture used 35–36 and 107–108 respectively.
- **Keep for consideration**: matching a citation cannot establish record authenticity or whether a test proves the criterion. No evidence gate changed.

## 2026-12-27: how much work waits when implementation speeds up?

- **Predicted**: ten times the arrivals would grow a downstream queue across two successive batch intervals.
- **Measured**: [the local replay](https://github.com/mojo-molotov/figatellultimate/issues/1238#issuecomment-8109700663) held 20 trains fixed. The baseline matched both batches, 37 and 13 changes reaching main with none waiting. At ten times the arrivals, 234 then 351 waited to board. Validated deliveries were unknown.
- **Confirmation**: [reconstructing the queue](https://github.com/mojo-molotov/figatellultimate/issues/1238#issuecomment-8148260059) from the opening and merge times in `git show 79213508e:gitflow/files/gitflow.json` reproduced every count. Serving the newest first cut the median wait among those served from 1,149.2 to 5.5 minutes at ten times the arrivals. The same number still waited.
- **Keep as a stress test**: report unfinished work alongside waiting time. Check eligible passengers and spare capacity on two ordinary trains before changing limits.

## 2026-12-23: what does a second review pass of a train bring?

- **Predicted**: about 30% of what the first finds, and something in at least 6 trains out of 10. Wrong if above half, or in fewer than 3 out of 10.
- **Measured**, on the "## Review" tables of the merged trains (`gh pr list --state merged --base dev --json number,body`): 16 trains with two passes, 157 findings at the first, 48 at the second (31%), something in 14 of them, never more than the first.
- **Limits**: counts, not severity; the first pass also reports nits, the second does not. 23 older trains have no table that can be read.
- **On the way**: the second pass found half as much as the first, or more, in four trains (#874, #916, #940, #955). The two whose concerns were looked at, a guard on commands and a comparison of public types, read or compare text.
- **Verdict: adopt**, the rule as it is, now with its figure in the gitflow skill. New question in the backlog: do generated inputs, tried before the first pass, empty the second for that kind of code?
