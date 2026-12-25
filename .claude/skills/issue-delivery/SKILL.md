---
name: issue-delivery
description: Use this skill whenever finishing an issue, preparing a pull request, verifying Done when criteria with evidence, capturing lessons, or cleaning up after merge.
---

# Issue delivery

Keep the issue open while any outcome lacks evidence. Use `Refs #NUMBER` in the PR and commit text while verification is pending, including checks that need a deployment. Check the PR's linked issues before authorizing a merge so GitHub cannot close an unfinished issue automatically.

## Verify the change

Run the focused checks, then `pnpm check`. Include a changeset for changes under `packages/`. Review the actual PR diff, issue and CI for the commit being assessed.

From the repository root, set `issue` and `pr` to the two GitHub numbers. Keep the checklist outside version control.

```sh
review=$(mktemp -d)
node tooling/issue-evidence.ts "$issue" "$pr" > "$review/checklist.json"
```

Each **Done when** bullet starts pending even when its checkbox is ticked. Keep the issue, PR, head SHA and criterion text intact. For each item fill in the following fields.

- Set `kind` to `test`, `command`, `file`, `screenshot` or `human`.
- In `evidence` give a reproducible check and observed result, a file with relevant lines at the commit, or an accessible screenshot and the behavior it demonstrates. For human checks record the outstanding action and environment, then the reviewer's confirmation or a link to it.
- Set `verified` to true only after checking the evidence against that specific criterion. A command name alone or CI passing elsewhere cannot verify the result.

```sh
node tooling/issue-evidence.ts "$issue" "$pr" "$review/checklist.json" > "$review/report.md"
```

Exit 1 produces a partial report with **Human review required**. Leave the issue open and identify who can verify each gap. Exit 2 means invalid input, changed criteria or revision, or unavailable data. Stop and regenerate the checklist after resolving the cause. Exit 0 confirms complete entries. Read each result critically because the checker cannot judge the truth of a claim.

## Record the result

Review the English Markdown for accuracy, sensitive output and unintended mentions. With permission to post, publish the same report to both threads, including pending human checks. Use the existing evidence comment when updating a previous review. If one write fails, retry only the missing destination.

```sh
gh pr comment "$pr" --body-file "$review/report.md"
gh issue comment "$issue" --body-file "$review/report.md"
```

Check both returned links and the current head. After a push or an issue edit, regenerate and verify again. Use a closing keyword only once every criterion has verified evidence on both threads and CI is green. Respect review holds and merge permissions independently. **Every issue resolved shows its pull request**: GitHub makes the link from `Resolves #<n>`, one keyword per issue, in a pull request that targets `dev`, so for work aboard a train it is the train's description that counts. Written after the merge, the keyword still makes the link. A pull request GitHub shows as merged into a `train/<date>` is not on `dev` yet: its issue stays open until the train arrives, whose pull request closes it. After an authorized merge confirm the change on `dev`, verify any required deployment, then check any report that publishes only there. For a completed issue, post `Resolved in #<PR number>` with the evidence, and confirm that it is closed and its project cards are **Done**. Follow **gitflow** for cleanup. Each review finding that could come back goes into a skill, at once or with a lot of reviews (CLAUDE.md, "After a review"; **gitflow** says which, and how the train's review table names it): its rule, and the case that showed it.

## What counts as evidence

- **A test proves a fix only if it fails without it.** Revert the fix locally (keep a copy with `command cp -f`), run the test, see it fail, restore the fix, and say so in the pull request. A test that passes either way is decoration.
- **What a person judges is proven by that person.** A look, a movement, a sound, a wording: tests say that nothing broke, and never that it is right. The criterion is `human`, and stays pending until the one who decides has seen the last version, not the one before. Twenty-seven cases passed on a page turn whose reader saw two faults at once.
- **When a rule changes, list the other cases it governs**, and say which were checked. A page shown twice was repaired for the last one alone, when every turn had the fault, and nobody was told.
- **A failed step leaves the old build in place.** See that the build ended well before reading what it shows.
- **The author's word is not evidence.** "Tests pass" in a summary, a checklist ticked by the author, or CI green on another commit verify nothing; the command, its output and the commit do.
- **Acceptance criteria are amended in the open.** When a criterion cannot be met as written (a tool cannot do what it names), replace its bullet under `## Done when` with the new criterion, since that section is all `tooling/issue-evidence.ts` reads, and add an `## Amended (<date>)` section quoting the original bullets and the reason. Never rewrite a criterion silently to fit the work after the fact.
- **The state of an issue lives on GitHub.** Assignee and project status when starting, a comment when stopping or blocked, saying what exists, the results verified, what remains and the next step. `TODO.md` keeps only the order of the work and the next step (**session-handoff**): the maintainer does not see it, and the state of an issue written there goes stale.

## After the merge

Leave nothing behind: `git fetch --prune`, then `git worktree list` and `pnpm branches`. The worktree and the branch of the merged pull request go at once, checked as the **gitflow** skill says under "No dead branch"; what holds work without a pull request gets one, or a question to the maintainer.

## Working safely in the shell

- One branch at a time in one checkout: commit (even a work-in-progress `chore: wip …` commit, rewritten before pushing: commitlint refuses a `wip:` type) before switching branches. Uncommitted changes follow `git switch` to the next branch. Use a separate worktree for work that must go on in parallel.
- `rm` and `cp` may be interactive aliases on the maintainer's machine: use `command rm -f` and `command cp -f` in scripts and probes.
- Run long commands such as `pnpm check` with the tool's background mode, never with a trailing `&`, and do not change the working tree until they finish.
- A background command's notification reports how its wrapper ended, not the check: write the status into the log (`pnpm check > ../check.log 2>&1; echo "exit $?" >> ../check.log`) and read that last line before calling the check green. A red check was once taken for green from its notification, and CI found it.
