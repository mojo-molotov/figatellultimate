---
name: gitflow
description: Work on figatellultimate's branches the gitflow way - start a feature or fix from dev, open its pull request, merge it by squash or, several at once, on a train, feed main with a batch of stable work by merge commit, prepare a release, fix main with a hotfix, and merge main back into dev - with the exact commands, and how to recover from a commit made on the wrong branch. Use this skill whenever you are about to create a branch, push, open or merge a pull request, or start a train, a batch, a release, a fix or a hotfix, or the user mentions gitflow, dev, a feature branch, a train, a batch, a release branch or a hotfix, or asks whether dev can go to main, even if they only say "push it", "open a PR" or "put it on main".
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

   The prefix is `feature/` or `fix/`, never `feat/` or `docs/`: `tooling/gitflow.ts` refuses any other in CI. Name the branch right before pushing, since renaming it on GitHub closes its open pull request, and a new one has to be opened.

2. Commit by subject (the commits skill), run `pnpm check`, then push and open the pull request:

   ```sh
   git push -u origin feature/<name>
   gh pr create --base dev --title "<the squashed commit's header>"
   ```

   The title becomes the commit on `dev`: a Conventional Commits header.

3. Wait for CI (the ci-triage skill).
4. Reread the diff against the rules of the skills its files fall under (docs-writing for a page or the published skill, report-dashboards for a dashboard, test-families for a test): a fault a skill already names is not the train's review's to find.
5. Once every check is green, it boards a train (below), the only way into `dev` for a feature or a fix, alone or with others. A pull request gets no `/code-review` of its own: its CI is enough to board, and the train is reviewed whole before it reaches `dev`. A comment tells its author so (`tooling/train-notice.ts`).

One subject per branch. Two subjects in the working tree are two branches: stage one, commit it, and start the other from `dev`. When `dev` moved meanwhile, rebase the feature on it (`git rebase origin/dev`, then `git push --force-with-lease`): never force a branch someone else works on.

## A train

Every merge into `dev` starts its CI, the graphs, the roadmap and the reports' site: twenty merges in two days started some 180 runs. Pull requests ready together join `dev` as one, reviewed as one: a review of each cost as many passes as there were pull requests, and none saw them together. One that is ready alone takes a train of its own, since merged directly it would reach `dev` unread; a train never waits for a pull request that is not ready. Vercel deploys nothing for it (`examples/next/vercel.json`): only a batch has a preview.

Dependabot's updates never share a train with our work: they take `train/dependabot-<date>` (the dependabot skill), which follows the same steps. CI refuses the mix, both ways.

**What a person waits for leaves first, alone.** The user could make a setting only once a command had run (#903). Its own tests were green, and it still waited 25 minutes more: it shared its train with other changes, whose review findings and test runs held it. Ask of each pull request whether someone's next step depends on it; if so, it takes the next train by itself, and the others the one after.

One train of each kind may be open at once, never two of the same: updates change versions and the lockfile, which our work rarely touches, and neither has to wait for the other's review. Nothing else merges into `dev` meanwhile: a pull request boards or waits, and a back-merge of `main` goes in before the trains start.

The train that arrives second was tested on a `dev` that no longer exists. Bring it up to date with `gh pr update-branch <n>`, which merges `dev` into it on GitHub, and wait for its checks again. Its review stands when that merge had no conflict; a conflict is resolved as step 3 says, and read.

1. Start it from `dev` (`-2` for a second one that day):

   ```sh
   git fetch origin && git push origin origin/dev:refs/heads/train/<YYYY-MM-DD>
   ```

2. Board each pull request once its checks are green:

   ```sh
   node tooling/train.ts <n> train/<date>
   ```

   It decides before it changes anything, so a refusal starts no workflow. It refuses a branch that may not board, a check that is red, running or missing, and a train that is full: five pull requests or 40 files, wagons aside. It pins the merge to the head it checked, and gives a refused pull request back the target it had. Never board by hand with `gh pr merge`: GitHub requires nothing of a train. A pull request read before it boards (Dependabot's) takes the full SHA that was read as a third argument.

   A full train closes: review it and merge it, and what is ready meanwhile takes the next one of its kind, once this one is on `dev`. Do not wait for it to fill: small trains are read better and hold up nobody.

   A feature or a fix that conflicts is rebased on `origin/train/<date>`, and its new head checked again. Its pull request targets the train before that head is pushed (`gh pr edit <n> --base train/<date>`, then the push): against `dev`, commitlint would also read the train's squashed commits, whose lines can pass its limit and which nobody can rewrite.

   **A merge without conflict wrote the same thing twice.** `dev` had received a function a branch also added, a few lines apart: git kept both, and nothing here said so before the CI, `eslint` passing on it. After `dev` is merged into a branch, read `git diff origin/dev` whole, and run the types of each folder it touches, the example's included (`pnpm --filter figatellultimate-example-next exec tsc --noEmit`).
3. Once nothing more boards, open the train's pull request to `dev` (opened sooner, its CI starts again at each boarding), titled `chore: train <YYYY-MM-DD> 🚂` (` (2) 🚂` for the second of a day), one line per pull request carried, and `Closes #<n>` for each issue: GitHub ignores the keywords of a pull request that does not target `dev`.
   When `dev` moved all the same and the two conflict, merge `origin/dev` into the train on the machine, and push it with `git push --no-verify origin HEAD:train/<date>`: the one push the hook is bypassed for, and its resolution is reviewed with the rest.
4. Its CI tests them together, which merging one by one never does before `dev`. When it fails, fix it, or revert the passenger at fault, by a `wagon/<name>` pull request. Start it from the train, and give it the train as its target from the start, so that its CI runs there:

   ```sh
   git fetch origin && git switch -c wagon/<name> --no-track origin/train/<date>
   git push -u origin wagon/<name> && gh pr create --base train/<date>
   ```

   It boards with the command of step 2, on a full train too. After the train arrives, check the issue of a reverted passenger: a `Closes` in one of its commits closes it all the same.
5. Check that the train holds only its passengers, on the head to merge:

   ```sh
   git fetch origin && git rev-parse origin/train/<date> && git log --oneline origin/dev..origin/train/<date>
   ```

   One commit per pull request boarded, and the merge of `dev` when there was one.
6. Review it, once nothing more boards (below).
7. Merge with `node tooling/train-merge.ts <n>`, never by hand: it refuses while its review is not answered, a commit is aboard that no pass read, a lesson is missing or a check is not green, and says why. It marks the head `Review answered`, then merges it. Then `git switch dev && git pull`, and check that no dead branch is left (below).
8. Dispatch once the report workflows its passengers need.

### The train's review

The command reads this table under "## Review" in the train's description, a line per pass:

```md
| Pass | Head read | Findings | Concerns | Fixed by | Lesson |
| --- | --- | --- | --- | --- | --- |
| 1 | `46e49cba7aef` | 18 | #865, #859 | #876 | test-integrity |
| 2 | `38025c309535` | 1 | #865 | #879 | none: a slip in one sentence |
```

- **Fixed by**: the wagon, or `answered: <why it stays>`.
- **Lesson**: the skill changed, `none: <why it cannot come back>`, or `later: <the lesson, in a few words>`. A lesson that did not prevent a repeat is rewritten, not added to.
- **Learn in lots when many reviews are coming, as they come when there are few.** Count them before the first: a train has two, so three trains to leave are six. From five on, work in lots:
  1. Keep the findings of each review whole, as it gave them, in `.tmp/reviews/<train>-<pass>.json`, and write `later:` in its line. Its faults are fixed at once all the same: only the lesson waits.
  2. Once some five reviews are there, or after the last, read them all side by side. Group the findings by the kind of fault, whichever train they come from: what comes back shows there, and nowhere in a single review.
  3. Write one rule for each kind in the skill whose work would have avoided it, or correct the one that did not prevent it, and a test or a lint rule where one can catch it. One pull request for the lot.

  With fewer, and for a hotfix, the lesson is written at once. The batch to `main` is only the net under this: it is refused until each lesson kept as `later:` has its line under `## Lessons`, two for a train that kept two (`- #1057: honest-errors, test-integrity`).
- **After the last pass, only its own fixes board**: the command compares the head it read with the head to merge, and refuses any commit that its "Fixed by" does not name. After a single pass that found something, it asks for the second.
- **What a command proves** is a line too, a fix of prose or `dev` merged in without conflict (`gh pr update-branch <n>`): `proof` as its pass, the new head, 0, the command under Concerns, and under "Fixed by" the fix it proves. It stands for that fix and the merge of `dev` alone: anything else that boarded still has to be read.

Get an independent review of the train's whole diff: the author's own reading and a green CI do not replace it. Note the head it reads, and write in the train's pull request, under "## Review", each pass with that SHA, its findings, and the pull request each one concerns. Fix or answer every finding; a fix is a `wagon/<name>` pull request (step 4), proved by its tests and a green CI.

**Two passes at most, one that finds and one that confirms; about one train in five, drawn at random, has a third.** Over 16 trains, the second found something in 14, a third as much as the first (the experiments skill's journal). Never another, whatever the last one found: fix it, let CI prove it, and merge. The lesson goes into a skill, and the next audit reads the code again. Train #874 had four passes, each on the fixes of the one before, and held two finished pull requests back for hours.

What a finding is worth here is in the architecture-review skill ("Reviewing a change"): read it before sorting them. How deep depends on what the diff touches. Always write the level: without one, `/code-review` takes the last one typed.

- **Code, a test, a script, a workflow or the published skill** in any passenger: `/code-review medium --max-findings all --include-nits <n>`, then a confirming pass on the fixed head, without the nits. A broken rule of CLAUDE.md is ranked as a nit, which the review leaves out unless asked.
- **Prose only** (CLAUDE.md, a skill's text, `docs/`, a changeset): one pass, with the same command: `low` does not check the rules of CLAUDE.md, which is what prose breaks. A fix is then proved by a command that would show the fault anywhere in the repository, its output and the new head's SHA noted in the review section, in place of a confirming pass. Four `medium` passes on nine lines of prose, at about 87,000 tokens each, each found one more path missing from a list written by hand: the command that compared the list with the whole repository settled it at once.

**A large train can have the cloud review instead**, `/code-review ultra <n>` (formerly `/ultrareview`), as its first pass, while the user has free ones left. Only the user can start it and see how many remain: when the train is worth it, give them the command in one line of an answer, as information, never as a question (`AskUserQuestion` stops the work until it is answered). It is worth it with code in several packages, or more than about a thousand changed lines without counting the lockfile and generated files. On a small train it is wasted: do not suggest it. When none is free, or the user has not started it by the time the train's checks are green, run the review above without waiting.

What made reviews run longer, with its remedy:

- **The review reports only its top findings.** Run the first pass with `--max-findings all`, so that every finding comes at once instead of one batch per pass.
- **A fix mended the instance, not its kind.** Before pushing a fix, look for the same fault in the rest of the diff: after the way exports were read was fixed, the way names were matched in the text, the same question of how precise a match is, was the next pass's finding.

The third pass, when the draw gives one (`node -p "Math.random() < 0.2"`, once, before the first pass), is at the `high` level: a probe, not a gate. What it finds that no skill names goes into a skill under "After a review", and the review section says it was a probe. The probe is what keeps feeding the skills once two passes have become the rule.

## A batch

`main` is fed regularly, each time `dev` holds a good amount of finished work. Merging a batch publishes nothing to npm, but it deploys the public site: propose it when it is ready, and merge it once the user agrees.

A batch is ready when, on the very commit of `dev` it takes:

- every test added or changed since the last batch, up to that commit, has been reviewed (`git diff --stat origin/main...origin/dev -- '*__tests__*' examples/next/scripts tooling 'vitest*.config.ts'` lists their files, and more: checks also live outside `__tests__`, in the example's scripts and all over `tooling/`, so whole folders are listed and what checks nothing is skipped by eye), with the test-upkeep skill (tests that run the same behavior merged or removed) and the test-integrity skill (flaky waits, mocks of our own code). Do it first: its fixes reach `dev` by pull request, which moves the commit and makes older workflow runs stale; tests merged after it are reviewed too. What could come back goes into those two skills (CLAUDE.md, "After a review"), so that each review starts from the last one's lessons. Say what it gave in the batch's description, under `## Tests reviewed`. A hotfix does not wait for this: only the tests it touches are reviewed;
- the lessons its trains kept are in the skills, a line for each under `## Lessons`;
- CI is green;
- on a Mac with Xcode, `pnpm iphone:check` passes on the example built from that commit; elsewhere, the batch's pull request says it was not run;
- the workflows a pull request does not run are green too: `browsers.yml`, `example.yml`, `macos.yml`, `security.yml` and `conformance.yml`. A report older than that commit proves nothing: start them again (`gh workflow run <file> --ref dev`, then the ci-triage skill);
- no subject is half merged, its other half waiting in an open pull request.

Read the [Gitflow report](https://mojo-molotov.github.io/figatellultimate/gitflow/) first, or `pnpm gitflow:report` for the figures of the moment: what waits on `dev`, what each open pull request lacks, what stands out.

Meanwhile, merge nothing into `dev`: the content tested would no longer be the content taken.

When the user asks to merge before all this is done, name each workflow that is not green (red, running or queued) and what it checks, and merge once they agree knowing it, each with its line under `## Not green` in the description: `` - `macos.yml`: <why it does not hold the batch> ``. Then follow those runs to their end, and fix what they find first. Batch #886 was merged with Security red, Example app running and macOS queued, and only the first was said.

1. Check that everything `main` gained since the last batch is in `dev`: each hotfix and each release has been merged back into `dev` (`gh pr list --base main --state merged`).
2. Start from `dev` on a `batch/<YYYY-MM-DD>` branch (a second batch of the same day ends in `-2`):

   ```sh
   git fetch origin && git switch -c batch/<YYYY-MM-DD> --no-track origin/dev
   git push -u origin batch/<YYYY-MM-DD>
   ```

   If `origin/main` is not yet an ancestor of `origin/dev` because a release or hotfix landed on `main`, merge `main` back into `dev` first (below) before cutting the batch.

3. Open the pull request to `main`, listing what the batch brings by subject (`git log --no-merges --oneline origin/main..origin/dev`, which shows the passengers of a train too):

   ```sh
   gh pr create --base main --title "chore: batch <YYYY-MM-DD> 📦"
   ```

   The 🚂 of a train and the 📦 of a batch, at the end, tell them apart in a list of pull requests. They are the only two emojis in our titles, no other pull request nor commit has one.

   Vercel deploys a preview of the `batch/*` branch: check the pages the batch changes there.

4. Note the head whose checks and pages you read, at the time you read them (`gh pr view <n> --json headRefOid --jq .headRefOid`). Once the user agrees, merge that one with `node tooling/main-merge.ts <n> <head read>`, never by hand: it refuses a head pushed since, a commit that `dev` does not hold, a lesson that one of its trains kept and no line under `## Lessons` answers, a workflow not green on that very commit, and says why. It marks the head `Ready for main`, then merges it by **merge commit**. It asks for no review of the code: each commit was read on its train.

   Then delete its branch, and check that `git diff origin/main origin/dev` is empty, and, once the commit status of `main` says that the deployment is complete, that the public site answers.

A batch carries no change of its own: a fault found on the way is fixed in `dev`, and the batch starts again.

## A release

Publishing is the user's decision, never the consequence of a merge: `release.yml` starts by hand only (checked by `tooling/__tests__/github-actions.test.ts`). It publishes what `main` already holds, so a batch comes first when `dev` has more to publish.

1. With changesets waiting, run `release.yml` on `main` in `release` mode. Its `version` job opens or updates the version pull request from `changeset-release/main`. Note its head, review its versions and changelogs, then `node tooling/main-merge.ts <n> <head read>`, which refuses any other change, a manifest's included.
   For a manual preparation instead, `git switch -c release/<version> --no-track origin/main`, prepare versions and changelogs with the npm-release skill, then open and merge its pull request the same way.
2. With no changeset waiting, run `release.yml` on `main` again to pack, verify and publish. The default `rehearse` mode stops before publication.
3. Merge `main` back into `dev` (below), before the next batch.

## A hotfix

Only for a fault of `main` that cannot wait for the next batch. Start from `main` (`git switch -c hotfix/<name> --no-track origin/main`), write the failing test, fix, review the tests it adds or touches (the test-upkeep and test-integrity skills), open the pull request to `main`, run `/code-review medium --max-findings all --include-nits <n>` and answer it, merge it with `node tooling/main-merge.ts <n> <head read>`, then merge `main` back into `dev` (below).

It is the riskiest way to `main`: no train, no other passenger's review, a hurry. So its review is a train's, whole, in the same table under "## Review" ("The train's review"), and the command refuses it otherwise. Its fixes are commits of its own branch: "Fixed by" takes their SHA, 12 characters at least, where a train's takes `#<n>`.

## Bringing main back into dev

After a release or a hotfix lands on `main`, merge `main` back into `dev` by pull request with a **merge commit** (never pass `--delete-branch` on `main`):

```sh
gh pr create --base dev --head main --title "chore: merge main back into dev"
node tooling/train-merge.ts <n>
```

A batch needs no back-merge: its commit already has `dev`'s tip as a parent, so the next batch merges cleanly from that shared ancestor.

## Vercel deployments are limited

Deployments are counted, and each one builds the whole site. Only `main`, the public site, and the `batch/…` branches, a preview before it changes, get one (`examples/next/vercel.json`). Every other branch deploys nothing, `dev` and Dependabot's included.

- Check a feature's pages locally, with the example's own checks (`example:build`, `example:verify`, `example:browse`), never with a preview deployed for it.
- Add no branch to that file, start no deployment by hand (`vercel`, `vercel deploy`, a redeploy from the dashboard) and push no empty commit to trigger one, unless the user asks for that deployment.
- The public site lives in its production deployment: once that one is deleted, every address answers 404 (`DEPLOYMENT_NOT_FOUND`) until the next one is built. Never delete it, nor the latest. When the site answers 404, read the project's events on Vercel before looking in the code.
- Each push to a batch deploys: push it once, whole.

## No dead branch

An older branch brings its older tools: `pnpm install` in a worktree that lacks `tooling/git-hooks.ts` gave `core.hooksPath` back to a folder of husky, for the whole repository. Merge `dev` into such a branch before installing there, and read `git config core.hooksPath` after.

A merged branch is deleted at once, always: on GitHub, where the repository does it and `--delete-branch` makes sure of it, and on the machine, its worktree included. A branch whose pull request is closed without being merged goes too, once the user has agreed to drop its work.

Look after each merge, and from time to time even when nothing was merged, since a branch can die unnoticed (a pull request closed on GitHub, one Dependabot replaced, a trial left on the machine): when starting a feature, before each batch, and when the user asks where things stand. Say what was deleted, or that nothing was dead.

```sh
git fetch --prune
pnpm branches            # what is dead, what is to look at, on the machine and on GitHub
pnpm branches --delete   # deletes the dead ones alone
git worktree list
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
- Never merge a train into `dev` without an answered review of its diff at the head being merged (or, for prose, at the head before a fix proved by a command). A pull request boards on green checks alone, and never joins `dev` without a train. Dependabot's are read one by one, by the dependabot skill, before they board. A batch, a version pull request and a back-merge carry commits already reviewed into `dev`, or the versions changesets wrote: their review is the user's agreement on the head whose checks were read, which `tooling/main-merge.ts` takes as an argument (a back-merge goes through `tooling/train-merge.ts`). A hotfix brings new code: it gets `/code-review` like a train.
- While a `batch/*` pull request to `main` is open, merge nothing into `dev`: the batch tests one revision. Open other pull requests meanwhile, and merge them after the batch.
- Never merge into `main` without the user's agreement for that batch, release or hotfix.
- Never squash `batch/*`, `release/*`, `changeset-release/*`, `hotfix/*` or `main` back-merges: those use `--merge` to keep `main` and `dev` linked. Nor `train/*`: its passengers would become one commit, their messages lost and none of them revertible alone.
- Never push to a train once it exists: what it carries was tested because it boarded by pull request (the `pre-push` hook refuses it). One exception, for both rules: the merge of `dev` into a train that conflicts with it ("A train", step 3).
- Push finished work, with its pull request, and merge its train without asking each time. A batch, a release and a hotfix wait for the user's word.
- GitHub's settings (default branch, protections, merge methods) are the user's: say what is missing and give the exact steps, one at a time; never change one, even with their agreement.
