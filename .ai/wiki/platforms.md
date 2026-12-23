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
