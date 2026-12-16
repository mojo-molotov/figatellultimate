---
name: gitflow
description: Work on figatellultimate's branches the gitflow way - start a feature from dev, open its pull request, merge it, prepare a release, fix what is published with a hotfix, and bring it back into dev - with the exact commands, and how to recover from a commit made on the wrong branch. Use this skill whenever you are about to create a branch, push, open or merge a pull request, or start a release or a hotfix, or the user mentions gitflow, dev, a feature branch, a release branch or a hotfix, even if they only say "push it" or "open a PR".
---

# Gitflow

`main` holds what is published, `dev`, the default branch, what comes next. Both only move by pull request: the `pre-push` hook refuses a direct push, and CI checks where each branch goes (`tooling/gitflow.ts`).

| Branch | Starts from | Joins |
| --- | --- | --- |
| `feature/<name>` | `dev` | `dev` |
| `release/<version>` | `main`, with the content of `dev` | `main` |
| `hotfix/<name>` | `main` | `main`, then picked into `dev` |
| `dependabot/…` | `dev` | `dev` (the dependabot skill) |

Every pull request is merged by **squash**, the repository's only merge method: one commit per pull request. Git therefore sees no common history between `main` and `dev`, and merging one into the other ends in false conflicts. Neither ever joins the other: the two sections below say how their content travels.

`<name>` is lowercase letters, digits and hyphens: `feature/series-panel`. A fix of something not published yet is a feature branch too.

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

3. Wait for CI (the ci-triage skill) and read CodeRabbit's review. Its remarks are suggestions to check against the code, never orders: fix what is right, answer what is not.
4. Merge once every check is green: `gh pr merge <n> --squash --delete-branch`, then `git switch dev && git pull`.

One subject per branch. Two subjects in the working tree are two branches: stage one, commit it, and start the other from `dev`. When `dev` moved meanwhile, rebase the feature on it (`git rebase origin/dev`, then `git push --force-with-lease`): never force a branch someone else works on.

## A release

1. Check that everything `main` gained since the last release is in `dev`: each hotfix has its pull request there (`gh pr list --base main --state merged`). The next step replaces the content of `main` with that of `dev`: a hotfix missing from `dev` would be lost.
2. Start from `main` and take the content of `dev` whole:

   ```sh
   git fetch origin && git switch -c release/<version> --no-track origin/main
   git read-tree --reset -u origin/dev
   git commit -m "chore: take the content of dev for <version>"
   git diff --stat origin/dev   # nothing
   ```

3. Prepare it with the npm-release skill, which publishes nothing unless the user asks: versions, changelogs, last fixes, each in its own commit.
4. `gh pr create --base main`, then `gh pr merge <n> --squash --delete-branch` once every check is green.
5. Bring those last commits back into `dev` (below).

## A hotfix

Only for what is published and cannot wait for the next release. Start from `main` (`git switch -c hotfix/<name> --no-track origin/main`), write the failing test, fix, open the pull request to `main`, squash it, then bring it back into `dev`.

## Bringing a commit of main back into dev

Pick the commit into a feature branch, never merge `main`:

```sh
git fetch origin && git switch -c feature/<name> --no-track origin/dev
git cherry-pick <commit of main>
gh pr create --base dev
```

For a release, pick its own commits (versions, changelogs, fixes) and not the one that took the content of `dev`: do it before its branch is deleted, or from its pull request's commits (`git fetch origin pull/<n>/head`).

## Vercel deployments are limited

Deployments are counted, and each one builds the whole site. Only two branches get one, listed in `examples/next/vercel.json`: `main`, the public site, and `dev`, the preview of what comes next. Every other branch, Dependabot's included, deploys nothing.

- Check a feature's pages locally, with the example's own checks (`example:build`, `example:verify`, `example:browse`), never with a preview deployed for it.
- Add no branch to that file, start no deployment by hand (`vercel`, `vercel deploy`, a redeploy from the dashboard) and push no empty commit to trigger one, unless the user asks for that deployment.
- Each merge into `dev` deploys: finish a subject before merging it, rather than merging it in pieces.

## When a commit is on the wrong branch

Nothing is pushed yet (the hook refused): name the work, then put the local branch back where the remote is.

```sh
git switch -c feature/<name>
git branch --force dev origin/dev
```

## Guardrails

- Never push to `main` or `dev`, never with `--no-verify`, never force either.
- Never merge with a failing or pending check, never with `--admin`.
- Push and merge when the user asks for it, or has said once and for all that finished work goes out.
- GitHub's settings (default branch, protections, merge methods) are the user's: say what is missing, change nothing without their answer.
