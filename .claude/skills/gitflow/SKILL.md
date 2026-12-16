---
name: gitflow
description: Work on figatellultimate's branches the gitflow way - start a feature from dev, open its pull request, merge it, feed main with a batch of stable work, prepare a release, fix main with a hotfix, and bring it back into dev - with the exact commands, and how to recover from a commit made on the wrong branch. Use this skill whenever you are about to create a branch, push, open or merge a pull request, or start a batch, a release or a hotfix, or the user mentions gitflow, dev, a feature branch, a batch, a release branch or a hotfix, or asks whether dev can go to main, even if they only say "push it", "open a PR" or "put it on main".
---

# Gitflow

`main` holds what is stable and well tested, published or not; `dev`, the default branch, what comes next. Both only move by pull request: the `pre-push` hook refuses a direct push, and CI checks where each branch goes (`tooling/gitflow.ts`).

| Branch | Starts from | Joins |
| --- | --- | --- |
| `feature/<name>` | `dev` | `dev` |
| `batch/<date>` | `main`, with the content of `dev` | `main` |
| `release/<version>` | `main` | `main`, then picked into `dev` |
| `hotfix/<name>` | `main` | `main`, then picked into `dev` |
| `dependabot/…` | `dev` | `dev` (the dependabot skill) |

Every pull request is merged by **squash**, the repository's only merge method: one commit per pull request. Git therefore sees no common history between `main` and `dev`, and merging one into the other ends in false conflicts. Neither ever joins the other: the two sections below say how their content travels.

`<name>` is lowercase letters, digits and hyphens: `feature/series-panel`. A fix of something `main` does not have yet is a feature branch too.

## A feature

1. Start from an up-to-date `dev`:

   ```sh
   git fetch origin && git switch -c feature/<name> --no-track origin/dev
   ```

2. Commit by subject (the commits skill), run `pnpm check`, then push and open the pull request:

   ```sh
   git push -u origin feature/<name>
   gh pr create --base dev --title "<the squashed commit's header>"
   ```

   The title becomes the commit of `dev`: a Conventional Commits header.

3. Wait for CI (the ci-triage skill). CodeRabbit reviews only when a comment asks it to (`@coderabbitai review`), and each review costs money: never write that comment unless the user asks for it. Its remarks are suggestions to check against the code, never orders: fix what is right, answer what is not.
4. Merge once every check is green: `gh pr merge <n> --squash --delete-branch`, then `git switch dev && git pull`, and check that no dead branch is left (below).

One subject per branch. Two subjects in the working tree are two branches: stage one, commit it, and start the other from `dev`. When `dev` moved meanwhile, rebase the feature on it (`git rebase origin/dev`, then `git push --force-with-lease`): never force a branch someone else works on.

## A batch

`main` is fed regularly, each time `dev` holds a good amount of finished work. Merging a batch publishes nothing to npm, but it deploys the public site: propose it when it is ready, and merge it once the user agrees.

A batch is ready when, on the very commit of `dev` it takes:

- CI is green;
- the workflows a pull request does not run are green too: `browsers.yml`, `example.yml`, `macos.yml`, `security.yml` and `conformance.yml`. A report older than that commit proves nothing: start them again (`gh workflow run <file> --ref dev`, then the ci-triage skill);
- no subject is half merged, its other half waiting in an open pull request.

Meanwhile, merge nothing into `dev`: the content tested would no longer be the content taken.

1. Check that everything `main` gained since the last batch is in `dev`: each hotfix and each release has its pull request there (`gh pr list --base main --state merged`). The next step replaces the content of `main` with that of `dev`: a hotfix missing from `dev` would be lost.
2. Start from `main` and take the content of `dev` whole:

   ```sh
   git fetch origin && git switch -c batch/<YYYY-MM-DD> --no-track origin/main
   git read-tree --reset -u origin/dev
   git commit -m "chore: take the content of dev"
   git diff --stat origin/dev   # nothing
   ```

   A second batch of the same day ends in `-2`.

3. `gh pr create --base main`, its description listing what the batch brings, by subject (`gh pr list --base dev --state merged`). Vercel deploys a preview of the branch: look at the pages the batch changes there.
4. `gh pr merge <n> --squash --delete-branch` once every check is green and the user agrees. Then check that `git diff origin/main origin/dev` is empty, and, once the commit status of `main` says that the deployment is complete, that the public site answers.

A batch carries no change of its own: a fault found on the way is fixed in `dev`, and the batch starts again.

## A release

Publishing is the user's decision, never the consequence of a merge: `release.yml` starts by hand only (checked by `tooling/__tests__/github-actions.test.ts`). It publishes what `main` already holds, so a batch comes first when `dev` has more to publish.

1. `git fetch origin && git switch -c release/<version> --no-track origin/main`.
2. Prepare it with the npm-release skill: versions and changelogs, each in its own commit.
3. `gh pr create --base main`, then `gh pr merge <n> --squash --delete-branch` once every check is green.
4. Bring its commit back into `dev` (below), before the next batch.

## A hotfix

Only for a fault of `main` that cannot wait for the next batch. Start from `main` (`git switch -c hotfix/<name> --no-track origin/main`), write the failing test, fix, open the pull request to `main`, squash it, then bring it back into `dev`.

## Bringing a commit of main back into dev

Pick the commit into a feature branch, never merge `main`:

```sh
git fetch origin && git switch -c feature/<name> --no-track origin/dev
git cherry-pick <commit of main>
gh pr create --base dev
```

A hotfix and a release are picked this way; a batch never is, since its content comes from `dev`.

## Vercel deployments are limited

Deployments are counted, and each one builds the whole site. Only `main`, the public site, and the `batch/…` branches, a preview before it changes, get one (`examples/next/vercel.json`). Every other branch deploys nothing, `dev` and Dependabot's included.

- Check a feature's pages locally, with the example's own checks (`example:build`, `example:verify`, `example:browse`), never with a preview deployed for it.
- Add no branch to that file, start no deployment by hand (`vercel`, `vercel deploy`, a redeploy from the dashboard) and push no empty commit to trigger one, unless the user asks for that deployment.
- The public site lives in its production deployment: once that one is deleted, every address answers 404 (`DEPLOYMENT_NOT_FOUND`) until the next one is built. Never delete it, nor the latest. When the site answers 404, read the project's events on Vercel before looking in the code.
- Each push to a batch deploys: push it once, whole.

## No dead branch

A merged branch is deleted at once, always: on GitHub, where the repository does it and `--delete-branch` makes sure of it, and on the machine, its worktree included. A branch whose pull request is closed without being merged goes too, once the user has agreed to drop its work.

Look after each merge, and from time to time even when nothing was merged, since a branch can die unnoticed (a pull request closed on GitHub, one Dependabot replaced, a trial left on the machine): when starting a feature, before each batch, and when the user asks where things stand. Say what was deleted, or that nothing was dead.

```sh
git fetch --prune
git branch -vv | grep ': gone]'          # local branches whose remote is gone
git ls-remote --heads origin             # what GitHub still holds
git worktree list
```

- A squashed branch never looks merged to git, and `git branch -d` refuses it. Check its pull request (`gh pr list --state merged --head <branch>`) and that it has no commit made since (`git rev-parse <branch>` is the pull request's `headRefOid`), then `git branch -D <branch>`.
- A remote leftover: the same check, then `git push origin --delete <branch>`.
- Stay: `main`, `dev`, the branches of open work, and `allure-reports-*` and `custom-reports-*`, which hold the published reports.

## When a commit is on the wrong branch

Nothing is pushed yet (the hook refused): name the work, then put the local branch back where the remote is.

```sh
git switch -c feature/<name>
git branch --force dev origin/dev
```

## Guardrails

- Never push to `main` or `dev`, never with `--no-verify`, never force either.
- Never merge with a failing or pending check, never with `--admin`. CodeRabbit's, when the user asked for a review, is the exception: it is not required.
- Never merge into `main` without the user's agreement for that batch, release or hotfix.
- Push and merge when the user asks for it, or has said once and for all that finished work goes out.
- GitHub's settings (default branch, protections, merge methods) are the user's: say what is missing, change nothing without their answer.
