# Platform facts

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

## Windows: `UserConsentVerifier.CheckAvailabilityAsync()` stalls on headless CI runners
- date: 2026-12-25
- evidence: on GitHub Actions `windows-latest`, `tooling/__tests__/agent-guard.test.ts` took 64–89.6 s (passing) or hit 90 s `ETIMEDOUT` when `CheckAvailabilityAsync()` shared the 60 s human-prompt wait (runs `51596517693`, `51605801895`, `51724088175`), and dropped to 41.0–47.6 s once bounded to 5 s with STA message pumping (run `51726045649`).
- consequence: `tooling/agent-guard.ts` bounds the availability probe to 5 s (leaving 60 s for the interactive consent prompt) and pumps Win32 messages via `PeekMessage` in STA, while `powershell.exe` + `Add-Type` alone can still take 36–43 s under parallel Vitest load.
- stale when: GitHub `windows-latest` runners complete `CheckAvailabilityAsync()` immediately without waiting out the probe bound, or PowerShell startup and `Add-Type` drop well below 30 s.
