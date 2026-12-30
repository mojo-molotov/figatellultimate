---
name: gitflow
description: Use this skill whenever branching, committing, triaging PRs, boarding trains (`tooling/train.ts`), merging trains/batches, or cleaning dead branches.
---

# Gitflow

`main` holds what is stable and well tested, published or not; `dev`, the default branch, what comes next. Both only move by pull request: the `pre-push` hook refuses a direct push, and CI checks where each branch goes (`tooling/gitflow.ts`).

| Branch | Starts from | Joins | Merge method |
| --- | --- | --- | --- |
| `feature/<name>` | `dev` | `dev`, on a train | squash |
| `fix/<name>` | `dev` | `dev`, on a train | squash |
| `dependabot/…` | `dev` | `dev`, on a train of its own kind, `train/dependabot-<date>` (the dependabot skill) | squash |
| `wagon/<name>` | `train/<date>` | that train, and nothing else | squash |
| `train/<date>` | `dev` | `dev`, carrying one or more pull requests, reviewed together | merge commit |
| `batch/<date>` | `dev` | `main` | merge commit |
| `release/<version>` | `main` | `main`, then `main` back into `dev` | merge commit |
| `hotfix/<name>` | `main` | `main`, then `main` back into `dev` | merge commit |
| `main` (back-merge) | `main` | `dev` | merge commit |

Short-lived work (`feature/<name>`, `fix/<name>`, `wagon/<name>` and `dependabot/…`) is **squashed** into a train, which joins `dev`: one clean commit per pull request. Promotion and synchronization (`batch/<date>`, `release/<version>`, `hotfix/<name>`, and `main` back into `dev`) use **merge commits** so `main` and `dev` share a real Git history without false conflicts; a `train/<date>` does too, to keep one commit per pull request it carries.

`<name>` is lowercase letters, digits and hyphens: `feature/series-panel`. Use `fix/<name>` for a correction that can join `dev`; reserve `hotfix/<name>` for a fault of `main` that cannot wait for the next batch, and `wagon/<name>` for work on a train already open (its review's findings, a failure of its CI): it starts from the train and holds its passengers' commits, so CI refuses it anywhere else. A batch has no branch of the kind: a fault found there is fixed in `dev`, and the batch starts again.

## A feature or a fix

1. Start from an up-to-date `dev`:

   ```sh
   git fetch origin && git switch -c feature/<name> --no-track origin/dev
   ```

   The prefix is `feature/` or `fix/`, never `feat/` or `docs/`: `tooling/gitflow.ts` refuses any other in CI, a fork's branch aside. Name the branch right before pushing, since renaming it on GitHub closes its open pull request, and a new one has to be opened.

2. Commit by subject ([references/commits.md](references/commits.md)), run `pnpm check`, then push and open the pull request as a draft assigned to yourself:

   ```sh
   git push -u origin feature/<name>
   gh pr create --base dev --draft --assignee @me --title "<the squashed commit's header>"
   ```

   The title becomes the commit on `dev`: a Conventional Commits header. Mark it ready (`gh pr ready`) once CI is green and it is ready to board a train. On same-repo PRs, `tooling/pr-labels.ts` defaults missing assignees by branch class without overriding manual choices (never via `pull_request_target`). Because local sessions share `@mojo-molotov` with `CODEOWNERS`, GitHub skips self-review requests; see [assignment and Draft/Ready semantics](../../../docs/contributing/triage.md#assignment-and-draftready-semantics).

3. Wait for CI (the ci-triage skill).
4. Reread the diff against the rules of the skills its files fall under (docs-writing for a page or the published skill, report-dashboards for a dashboard, test-families for a test): a fault a skill already names is not the train's review's to find.
5. Give each thing a comment asks for a checkbox, and tick it once finished ([Boxes in comments](../issue-delivery/SKILL.md#boxes-in-comments)): an open box holds the pull request back.
6. Once every check is green and no box is open, it boards a train (below), the only way into `dev` for a feature or a fix, alone or with others. A pull request gets no `/code-review` of its own: its CI and its reconciled boxes are enough to board, and the train is reviewed whole before it reaches `dev`. A comment tells its author so (`tooling/train-notice.ts`).

A green pull request held on purpose says so in one comment: why, what ends the wait, and the date. The one who holds it reads it again that day.

One subject per branch. Two subjects in the working tree are two branches: stage one, commit it, and start the other from `dev`. When `dev` moved meanwhile, rebase the feature on it (`git rebase origin/dev`, then `git push --force-with-lease`): never force a branch someone else works on.

## A train

Pull requests ready together join `dev` on a `train/<YYYY-MM-DD>` branch (Dependabot updates take `train/dependabot-<date>`), batched 3–5 non-urgent PRs up to 40 files; what a person waits for leaves solo.
Board green PRs with `node tooling/train.ts <n> train/<date>`, open the train PR as a draft, fix CI failures via `wagon/<name>`, and merge only with `node tooling/train-merge.ts <n>` after an answered independent review ([REVIEW.md](../../../REVIEW.md)) with immutable `review-record/v1` comments.
Two review passes at most (prose-only fixes proved by a command); batch lessons in lots when 5+ reviews are coming, and dispatch needed report workflows once after arrival.
Commit formatting and PR queue triage live in [references/commits.md](references/commits.md) and [references/pr-triage.md](references/pr-triage.md).
**Read [references/train.md](references/train.md) whole** for every step, command, conflict rule, `## Review` table format, and review-level rule.

## What joins `main`

A batch (`dev` as it is), a release or a hotfix, always with the user's agreement for that one, and merged by `node tooling/main-merge.ts <n> <head read>`, never by hand. **Read [references/main.md](references/main.md) whole first**: what a batch waits for, how a release starts, the review a hotfix needs, `main` brought back into `dev`, and the deployments, which are counted: only `main` and `batch/…` get one.

## No dead branch

An older branch brings its older tools: `pnpm install` in a worktree that lacks `tooling/git-hooks.ts` gave `core.hooksPath` back to a folder of husky, for the whole repository. Merge `dev` into such a branch before installing there, and read `git config core.hooksPath` after.

A merged branch is deleted at once, always: on GitHub, where the repository does it and `--delete-branch` makes sure of it, and on the machine, its worktree included. A branch whose pull request is closed without being merged goes too, once the user has agreed to drop its work.

Look after each merge, and from time to time even when nothing was merged, since a branch can die unnoticed (a pull request closed on GitHub, one Dependabot replaced, a trial left on the machine): when starting a feature, before each batch, and when the user asks where things stand. Say what was deleted, or that nothing was dead.

```sh
pnpm branches --fetch --worktrees --check-hooks            # refreshes refs, inspects dead branches, worktrees and core.hooksPath
pnpm branches --fetch --worktrees --check-hooks --delete   # deletes dead branches and clean merged linked worktrees
```

- **Dead** means that a merged pull request holds the branch's last commit. A squash leaves nothing else to compare: `git branch -d` refuses such a branch, and its name proves nothing.
- **To look at**: a commit made after the merge, a pull request closed without being merged, a branch never published, or one checked out in a worktree (remove the worktree first, once `git status` is clean there). Say what it holds, open its pull request when it is work to keep, and ask before dropping any.
- Stay: `main`, `dev`, the branches of open work, and `reports/*`, which hold the published reports.

## When a commit is on the wrong branch

Nothing is pushed yet (the hook refused): name the work, then put the local branch back where the remote is.

```sh
git switch -c feature/<name>
git branch --force dev origin/dev
```

## Guardrails

- Never push to `main` or `dev`, never force either, and never push with `--no-verify`, but for the one case below.
- Never merge with a failing or pending check, never with `--admin`.
- Never merge a train into `dev` without an answered review of its diff at the head being merged (or, for prose, at the head before a fix proved by a command). A pull request boards on green checks with no box left open in its comments, and never joins `dev` without a train. Dependabot's are read one by one, by the dependabot skill, before they board. A batch, a version pull request and a back-merge carry commits already reviewed into `dev`, or the versions changesets wrote: their review is the user's agreement on the head whose checks were read, which `tooling/main-merge.ts` takes as an argument (a back-merge goes through `tooling/train-merge.ts`). A hotfix brings new code: it gets `/code-review` like a train.
- While a `batch/*` pull request to `main` is open, merge nothing into `dev`: the batch tests one revision. Open other pull requests meanwhile, and merge them after the batch.
- Never merge into `main` without the user's agreement for that batch, release or hotfix.
- Never squash `batch/*`, `release/*`, `changeset-release/*`, `hotfix/*` or `main` back-merges: those use `--merge` to keep `main` and `dev` linked. Nor `train/*`: its passengers would become one commit, their messages lost and none of them revertible alone.
- Never push to a train once it exists: what it carries was tested because it boarded by pull request (the `pre-push` hook refuses it). One exception, for both rules: the merge of `dev` into a train that conflicts with it ("A train", step 3).
- Push finished work, with its pull request, and merge its train without asking each time. A batch, a release and a hotfix wait for the user's word.
- GitHub's settings (default branch, protections, merge methods) are the user's: say what is missing and give the exact steps, one at a time; never change one, even with their agreement.
