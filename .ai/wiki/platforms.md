# Platform facts

## A GitHub Actions retry can repeat an old success with a new job ID
- date: 2026-12-29
- evidence: in macOS run 51435742295, the Node 24 success had job IDs 158939959350 and 158952461886 on attempts 1 and 2. Both completed at 2026-12-23T21:11:59Z. Node 26 failed on attempt 6 after five zero-step cancellations.
- redo: gh api --paginate 'repos/{owner}/{repo}/actions/runs/51435742295/jobs?filter=all&per_page=10' --jq '.jobs[] | [.id,.name,.run_attempt,.conclusion,.completed_at]'
- consequence: a higher job ID alone cannot establish that the job passed after a failure.
- stale when: GitHub changes how the jobs endpoint reports retries.

## GitHub: a pull request in conflict gets no CI run
- date: 2026-12
- evidence: met on this repository's own pull requests, checks back once the conflict was resolved.
- consequence: "no checks" can mean "conflict". Read `mergeable` before waiting.
- stale when: GitHub runs checks on a conflicted pull request.

## GitHub: a wiki has no git repository until its first page is saved
- date: 2026-12-23
- evidence: with the wiki enabled and empty, `git ls-remote <repo>.wiki.git` answers "Repository not found".
- consequence: the first page is made in the browser. Its branch is `master`.
- stale when: GitHub creates the repository with the setting.

## GitHub: a required status from "any source" can be set by anyone with write access
- date: 2026-12
- evidence: `tooling/main-merge.ts` sets `Ready for main` from a maintainer's machine. `Joins dev on a train` comes from GitHub Actions (`train-notice.yml`, once CI is green), so its source can be pinned.
- consequence: it guards against forgetting, not against a person. A job of GitHub Actions can be pinned to its source.
- stale when: branch protection can pin a source for a status set by hand.

## GitHub: a macOS job can fail without having started
- date: 2026-12-23
- evidence: no runner acquired, "capacity constraints" in the run's annotations.
- consequence: read the annotations before the code, then run it again.
- stale when: the annotations of a run no longer name the cause.

## gh: the logs endpoint of a job can answer nothing
- date: 2026-12-23
- evidence: an empty body for two failed jobs of one run.
- consequence: `gh run view --job <id> --log` gave the log when `gh api …/jobs/<id>/logs` was empty.
- stale when: that endpoint gives the log of a failed job, tried twice.

## git: `log --name-only` quotes names that are not ASCII
- date: 2026-12-23
- evidence: git's `core.quotePath`, on by default.
- consequence: pass `-z` and split on NUL. With it, `content/été.mdx` comes back as written.
- stale when: git changes the default of `core.quotePath`.

## Next.js: Cache Components keeps the page just left in the document, hidden
- date: 2026-12-23
- evidence: a browser test clicked the breadcrumb of the previous page and waited for ever.
- evidence: on 2027-01-01 at 6226a40f1 with Cache Components, Scandola’s visible home main linked only to installation and anchors at five widths. The hidden installation main retained its docs links. The TV stayed connected after navigation but its container stopped being visible. From that point playback continued for 976 ms, slowed to 0.265 and stopped. The disconnect-based observation missed it.
- consequence: every locator asks for what is visible (Playwright: `.filter({ visible: true })`).
- stale when: Next.js is upgraded to a new major, or the site drops Cache Components.

## GitHub: changing the base of a pull request starts no run
- date: 2026-12-24
- evidence: a check read the base from its event and failed. `gh pr edit --base` started nothing. Closing then reopening the pull request gave a run with the new base.
- consequence: running the failed job again would keep the event, and so the former base.
- stale when: a workflow here listens to `edited`.

## git: `fast-export` gives the inner tag of a tag of a tag the outer's name
- date: 2026-12-24
- evidence: git 2.54, `--mark-tags --signed-tags=verbatim`: the two tags come out as `v1-again`, so the outer one changes its SHA on import. Without `--mark-tags` the export stops.
- consequence: a history with such a tag is never rebuilt SHA for SHA.
- stale when: git upgrades `fast-export`.

## git: a hook of the working tree runs at the checkout that brings it
- date: 2026-12-24
- evidence: with `core.hooksPath` inside the working tree, as husky sets it (`.husky/_`), a branch that commits `.husky/_/post-checkout` has it run by `git switch`, its `.gitignore` notwithstanding (`git add -f`).
- consequence: only a folder inside `.git` is out of a branch's reach (`tooling/git-hooks.ts`).
- stale when: git refuses a hook that a branch tracks.

## Files: the first bytes do not tell a font from a script
- date: 2026-12-24
- evidence: `wOF2=/*…*/0;run()` starts as a WOFF2 and runs in Node. `wOFF`, `OTTO`, `true`, `ttcf`, `RIFF`, `GIF89a` are plain letters too, and a comment holds any byte, NUL included.
- consequence: `tooling/agent-code.ts` also asks whether the whole file parses as JavaScript.
- stale when: never for these formats.

## Cursor: a hook's question is not enforced
- date: 2026-12-24
- evidence: [its page on hooks](https://cursor.com/docs/agent/hooks): `ask` is accepted for `preToolUse` and not enforced. It also reads the hooks written for Claude Code. Read, not tried in the tool.
- consequence: only a refusal protects there. Codex and Gemini do not know the question either.
- stale when: that page changes.

## Node: `process.cpuUsage()` leaves a loaded machine out of a measure
- date: 2026-12-24
- evidence: under four times the load, a linear parser's long run took up to 18 times its short one by the clock, and under 80 ms of processor time for 400,000 characters.
- consequence: a test of speed that reads the clock, or a ratio of two clocks, fails on a busy runner for no fault of the code.
- stale when: tests run on a machine of their own.

## Windows: `Add-Type` in Windows PowerShell 5.1 stalls for 45+ seconds under load
- date: 2026-12-25
- evidence: on GitHub Actions `windows-latest`, `tooling/__tests__/agent-guard.test.ts` hit 90 s `ETIMEDOUT` with `0/24` packages cached (run `51728478757`: `90,167 ms` Node 24, `90,230 ms` Node 26). Per-phase timing (run `51730727761`) measured `292–327 ms` launch, `46,401–48,732 ms` `Add-Type -AssemblyName` (`System.Runtime.WindowsRuntime` + `System.Windows.Forms`), `134–152 ms` WinRT types, `64–65 ms` `QueryInterface` (`hr=0`), and `137–154 ms` `CheckAvailabilityAsync()` (`DeviceNotPresent`). Using `Assembly::Load`, `foreach`, and `Thread::Sleep(25)` dropped it to `1,070 ms` (Node 24) and `1,078 ms` (Node 26) (run `51731416899`).
- consequence: `tooling/agent-guard.ts` avoids `Add-Type` and `Microsoft.PowerShell.Utility` cmdlet auto-loading before the interactive prompt; `Add-Type -TypeDefinition` runs only once availability returns `'Available'` and mode is `'ask'`.
- stale when: GitHub `windows-latest` runners load `Add-Type -AssemblyName` in under 1 s under parallel Vitest load.

## Chromium can report network idle before a frame of the page reached by Back
- date: 2026-12-29
- evidence: at 311e1f4fd, the footer link from / to /docs in examples/next/scripts/browse.ts at 390 × 844 recorded no returning / frame in 3 of 5 local Chromium trials, also 3 of 5 at 6× CPU slowdown. All ten final positions matched. The Ubuntu failure in run 52485771887 lacked the observed position, so its cause remains uncertain.
- redo: log backFrames from the forward and Back scenario on a production build. With the return URL and settled scroll checked before stopping the recorder, 15 of 15 local returns across all three links captured the starting path.
- stale when: Chromium history traversal, Playwright load states or the example router changes.

## The departure position can change between measuring the page bottom and tapping a link
- date: 2027-01-01
- evidence: in Windows job 162402755152 the home footer trace went from 7353 to 7227 before /docs and Back restored 7227. In local Chromium at 390 × 480 the next article link was above the viewport. The page moved from 3979 to 3514 before pointerdown and returned to 3514.
- evidence: [Ubuntu Chromium with Cache Components](https://github.com/mojo-molotov/figatellultimate/actions/runs/53132225032/job/164531146408) at `700401754` sampled 5574 before the tap. The click at (166, 835) in 390 × 844 recorded 5447 of 5574. Back returned to 5447 of 5574. This explains the 127 px discrepancy in this run. The older WebKit failures lack a click sample.
- redo: compare forwardFrames with the captured pointerdown position in the short viewport of examples/next/scripts/browse.ts.
- stale when: Playwright changes how tap brings a link into view or the example navigation layout changes.

## Parallel worktree installs can collide in Git’s shared hooks directory
- date: 2026-12-29
- evidence: at 4812ade80 one of three concurrent frozen installs failed with ENOENT writing commit-msg. The same install alone succeeded. [Earlier observation](https://github.com/mojo-molotov/figatellultimate/issues/1230) saw ENOTEMPTY during removal.
- consequence: tooling/git-hooks.ts removes and recreates the same directory in each prepare step, even for separate worktrees.
- stale when: hook installation is serialized or stops rebuilding the shared directory.

## Vercel: one crawl of every `srcset` can use most of a month of image conversions
- date: 2026-12-29
- evidence: 3,133 conversions counted on 2026-12-23. The prerendered pages offered 3,336 distinct picture and width pairs at 14 widths, 1,892 at 7. Vercel bills each cache MISS and STALE, a new deployment leaves the cache as it is, the free plan gives 5,000 a month ([pricing](https://vercel.com/docs/image-optimization/limits-and-pricing)). Past it a new conversion answers 402.
- consequence: who made the requests was not seen. The near match of the two counts suggests a crawler, not a deployment. examples/next/scripts/verify.ts holds the total under 2,500.
- redo: count the distinct `/_next/image` addresses of the prerendered HTML.
- stale when: Vercel changes what it bills or the size of the free plan.

## npm create can reuse a previous scaffolder with the same version
- date: 2026-12-30
- evidence: with packages packed at 2ededb82e and the local registry in `tooling/release/local-registry.mts`, `npm create figatellultimate@latest site -- --yes --sections blog,landing --locales fr,en` wrote 55 files. The old description without a cover matched a cached npx copy even though the installed scaffold contained the current text. A separate npm cache and registry port produced 61 files including the cover from `packages/scaffold/src/catalog/llms.ts`.
- stale when: npm changes how it reuses npx installs or the two scaffolders have different versions.

## Chromium can give two clamped card descriptions different fractional heights
- date: 2026-12-30
- evidence: in Scandola at 390px, the first descriptions on the generated /blog/news and example /blog/academy/linting measured 46.59375 and 46.625px with the same 23.312px line height. Matching the copy removed that difference. At 1280px a third card stretched the row by 0.046875px. Matching both the copy and the two-item grid in `tooling/site-parity.ts` gave equal boxes at 390, 768 and 1280px.
- stale when: Chromium changes line rounding or the listing changes its clamping or grid.

## Green train checks can miss Windows example failures
- date: 2027-01-01
- evidence: [ten train heads](https://github.com/mojo-molotov/figatellultimate/issues/1621#issuecomment-8286126037) passed Ubuntu and Windows tests. Eight ran the Ubuntu PR example. After CI run 53135789463, both Windows jobs in full example run 53136225342 timed out in Ocarina on dev. Both Ubuntu jobs passed.
- stale when: the train adds the Windows example or changes its browser coverage.
