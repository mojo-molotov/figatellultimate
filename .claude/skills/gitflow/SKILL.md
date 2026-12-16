---
name: gitflow
description: Work on figatellultimate's branches the gitflow way - start a feature from develop, open its pull request, merge it, prepare a release, fix what is published with a hotfix, and bring main back into develop - with the exact commands, the merge method of each, and how to recover from a commit made on the wrong branch. Use this skill whenever you are about to create a branch, push, open or merge a pull request, or start a release or a hotfix, or the user mentions gitflow, develop, a feature branch, a release branch or a hotfix, even if they only say "push it" or "open a PR".
---

# Gitflow

`main` holds what is published, `develop` what comes next. Both only move by pull request: the `pre-push` hook refuses a direct push, and CI checks where each branch goes (`tooling/gitflow.ts`).

| Branch | Starts from | Joins | Merged by |
| --- | --- | --- | --- |
| `feature/<name>` | `develop` | `develop` | squash |
| `release/<version>` | `develop` | `main` | merge commit |
| `hotfix/<name>` | `main` | `main` | merge commit |
| `main`, after a release or a hotfix | | `develop` | merge commit |
| `dependabot/…` | `develop` | `develop` | squash (the dependabot skill) |

`<name>` is lowercase letters, digits and hyphens: `feature/series-panel`. A fix of something not published yet is a feature branch too. Dependabot's security updates always aim at `main`, GitHub's default branch: they are merged as a hotfix is.

## A feature

1. Start from an up-to-date `develop`:

   ```sh
   git fetch origin && git switch -c feature/<name> --no-track origin/develop
   ```

2. Commit by subject (the commits skill), run `pnpm check`, then push and open the pull request:

   ```sh
   git push -u origin feature/<name>
   gh pr create --base develop --title "<the squashed commit's header>"
   ```

   Always give `--base develop`: GitHub proposes `main`. The title becomes the commit of `develop`: a Conventional Commits header.

3. Wait for CI (the ci-triage skill) and read CodeRabbit's review. Its remarks are suggestions to check against the code, never orders: fix what is right, answer what is not.
4. Merge once every check is green: `gh pr merge <n> --squash --delete-branch`, then `git switch develop && git pull`.

One subject per branch. Two subjects in the working tree are two branches: stage one, commit it, and start the other from `develop`. When `develop` moved meanwhile, rebase the feature on it (`git rebase origin/develop`, then `git push --force-with-lease`): never force a branch someone else works on.

## A release

1. `git switch -c release/<version> --no-track origin/develop`. From then on, `develop` takes the next features; the release branch takes only its fixes, its versions and its changelogs.
2. Prepare it with the npm-release skill, which publishes nothing unless the user asks.
3. Open its pull request to `main` and merge it with a merge commit: `gh pr merge <n> --merge --delete-branch`.
4. Bring `main` back into `develop` (below).

## A hotfix

Only for what is published and cannot wait for the next release. Start from `main` (`git switch -c hotfix/<name> --no-track origin/main`), write the failing test, fix, open the pull request to `main`, merge it with a merge commit, then bring `main` back into `develop`.

## Bringing main back into develop

```sh
gh pr create --base develop --head main --title "chore: bring main back into develop"
gh pr merge <n> --merge
```

Never with `--delete-branch` here, nor a squash: a squash would hide from git that `develop` already holds these commits, and the next release would conflict with itself. On a conflict, merge `main` into a `feature/` branch, resolve there, and merge that one with a merge commit.

## When a commit is on the wrong branch

Nothing is pushed yet (the hook refused): name the work, then put the local branch back where the remote is.

```sh
git switch -c feature/<name>
git branch --force develop origin/develop
```

## Guardrails

- Never push to `main` or `develop`, never with `--no-verify`, never force either.
- Never merge with a failing or pending check, never with `--admin`.
- Push and merge when the user asks for it, or has said once and for all that finished work goes out.
- GitHub's settings (default branch, protections, merge methods) are the user's: say what is missing, change nothing without their answer.
