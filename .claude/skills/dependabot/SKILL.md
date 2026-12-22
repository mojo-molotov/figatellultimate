---
name: dependabot
description: Merge figatellultimate's Dependabot pull requests cleanly and leave nothing behind - list them, read each update against the repository's rules (the lowest supported Node, versions already ignored for a bug, sibling packages that move together, pnpm's supply-chain policy), merge them by squash with their branch deleted, on a train, rebase the ones a previous merge made conflict, then check main and remove every leftover dependabot branch on GitHub. Use this skill whenever the user mentions Dependabot, dependency bumps, "merge the PRs", "update the deps", security alerts on the default branch, stale or leftover branches on GitHub, or prepares a release (the npm-release skill calls it), even if they only say "clean up the PRs" or "what's waiting on GitHub".
---

# Merging Dependabot pull requests

Dependabot opens one pull request per update, weekly, for the npm packages (through the root lockfile) and the GitHub Actions (pinned by SHA). Merging them is routine, and asked for once and for all: it needs no separate confirmation. What needs care is that an update can be green and still wrong, and that each merge leaves a branch on GitHub unless it is deleted.

## Method

Updates join `dev`, security updates included: it is the repository's default branch.

1. **List what is waiting**, pull requests and branches both:

   ```sh
   gh pr list --author app/dependabot --state open --json number,title,headRefName,mergeStateStatus
   git ls-remote --heads origin 'dependabot/*'
   ```

   A dependabot branch with no open pull request is a leftover: step 6.

2. **Read each update against the repository's rules**, before its checks. This reading is the pull request's review (the gitflow skill asks for one before every merge): note the full SHA of the head you read (`gh pr view <n> --json headRefOid --jq .headRefOid`) before reading it.

   - `@types/node` follows the lowest Node of `engines`, never beyond its major: newer types let the code call APIs the oldest supported runtime lacks. `.github/dependabot.yml` ignores its majors; a pull request that still proposes one is closed.
   - A version `.github/dependabot.yml` ignores for a known bug (with its reason in a comment) must not come back through another path, such as a group or a manual bump.
   - Packages released together move together. `@commitlint/config-conventional` bumped alone once added a rule that `@commitlint/cli`, left behind, did not know, and every commit failed its lint. Bump the sibling in the same pass, in its own commit.
   - pnpm's supply-chain policy stays as it is. A version too recent for pnpm to install waits for the next weekly run. Never add a `minimumReleaseAgeExclude` or any other exception to let it in, and never add `pnpm.overrides` to force transitive versions or silence advisories: wait for upstream releases and Dependabot pull requests instead.
   - A major version that needs code changes is not merged here: hand it back (below).

3. **Check each one**: `gh pr checks <n>` all green (the Security scan downloads every package through Socket's firewall, which refuses the malicious ones; no other review reads them), `gh pr view <n> --json mergeable,mergeStateStatus` mergeable. A check still running is waited for, never bypassed.

4. **Merge each by squash, deleting the branch**; they board a train, alone or several together, and never join `dev` directly (the gitflow skill, "A train"):

   Run the boarding commands of that section, step 2, with the sha noted in step 2 here. A Dependabot pull request targets `dev`: a bare `gh pr merge` would put it there, unreviewed.

   If Dependabot rebased it since, the merge is refused: go back to step 2 for it, read the update again and note its new head, never just fetch the new SHA and merge.

   Dependabot and feature pull requests are merged by squash so each update is one commit on `dev`. `--delete-branch` keeps GitHub clean, with the repository's own setting that deletes a merged branch; a pull request closed without a merge may still leave its branch behind (step 6).

   Then look for the Vercel deployments of that pull request alone, and delete them:

   ```sh
   pnpm vercel:leftovers <n>            # what it would delete
   pnpm vercel:leftovers <n> --delete
   ```

   **Never delete the production deployment, nor the project's latest one.** The script refuses both, as it refuses any branch but the pull request's own: delete through it, never by hand with `vercel rm`. Dependabot's branches deploy nothing any more (`examples/next/vercel.json`), so it usually finds nothing; a preview it does find after that file was in place means the rule drifted.

5. **Rebase what the previous merge made conflict.** An update that conflicts with a train waits until the train is on `dev`: Dependabot rebases on `dev`, so asking sooner changes nothing. Updates share the lockfile, so the next one often conflicts once the first is in. Comment `@dependabot rebase` on it (`gh pr comment <n> --body '@dependabot rebase'`), wait until its head has changed from the conflicting one and its checks pass again, then go back to step 2 for it: read it again, note its new head and merge it as in step 4. Never resolve the lockfile by hand on Dependabot's branch.

6. **Remove the leftovers.** For each remaining `dependabot/*` branch, find its pull request (`gh pr list --state all --head <branch>`). If it is merged or closed, and `dev` has the version it brought or a later one, delete it:

   ```sh
   git push origin --delete <branch>…
   git fetch --prune
   ```

   Only `dependabot/*` branches are touched. `reports/*` branches hold the reports and stay.

7. **Check dev**: `git switch dev && git pull`, `pnpm install`, `pnpm check`. When a release follows, its tarballs are built from this state.

8. **Report** each pull request (merged, rebased then merged, closed, or handed back, with the reason) and the branches deleted. Mention the security alerts GitHub prints on push (`git push` shows their count) when there are any: Dependabot's security updates fix them through the same pull requests.

## When a pull request cannot be merged

Stop there and hand back to the user. Name the pull request, say why, and say what they can do:

- a failing check: the job and its first error, and whether the fix belongs in the code (adapt to the new version) or in the update (pin or skip it);
- an update the repository should never take: close it and add an `ignore` entry to `.github/dependabot.yml` with its reason;
- a major version: migrate on its own branch first, or postpone it with an `ignore` limited to `version-update:semver-major`.

Close no pull request, change no Dependabot config and migrate no code without their answer.

## Guardrails

- Never merge with failing or pending checks, never with `--admin`.
- Never push to a Dependabot branch: `@dependabot rebase` or `@dependabot recreate` instead.
- A commit made by hand next to the updates (a sibling bump, an `ignore` entry) follows the commits skill: `build(deps): …` or `ci(dependabot): …`.
