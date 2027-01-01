---
name: dependabot
disable-model-invocation: true
description: Use this skill whenever auditing or merging Dependabot PRs on `train/dependabot-<date>` and cleaning leftover branches.
---

# Merging Dependabot pull requests

Dependabot checks weekly for the npm packages (through the root lockfile), `examples/next/ocarina` (`uv`), the GitHub Actions (pinned by SHA), and the Docker images (pinned by digest). It groups root npm development `minor`/`patch` updates (excluding `playwright`), root npm production `patch` updates, and `minor`/`patch` GitHub Actions. Updates for the npm helper in `/.github/actions/wait-pages-artifact` stay individual. Runtime `minor` updates, `major` updates, `playwright`, `docker`, `uv`, and security updates stay in individual pull requests. Merging them is routine, and asked for once and for all: it needs no separate confirmation. What needs care is that an update can be green and still wrong, and that each merge leaves a branch on GitHub unless it is deleted.

## Method

Updates join `dev`, security updates included: it is the repository's default branch.

1. **List what is waiting**, pull requests and branches both:

   ```sh
   gh pr list --author app/dependabot --state open --json number,title,headRefName,mergeStateStatus
   git ls-remote --heads origin 'dependabot/*'
   ```

   A dependabot branch with no open pull request is a leftover: step 7.

2. **Read each update against the repository's rules**, before its checks. This reading is the pull request's review (the gitflow skill leaves it to this one): note the full SHA of the head you read (`gh pr view <n> --json headRefOid --jq .headRefOid`) before reading it.

   - `@types/node` follows the lowest Node of `engines`, never beyond its major: newer types let the code call APIs the oldest supported runtime lacks. `.github/dependabot.yml` ignores its majors; one that is still proposed is not merged: propose to close it, and wait for the answer (below).
   - A version `.github/dependabot.yml` ignores for a known bug (with its reason in a comment) must not come back through another path, such as a group or a manual bump.
   - Packages released together move together. `@commitlint/config-conventional` bumped alone once added a rule that `@commitlint/cli`, left behind, did not know, and every commit failed its lint. Bump the sibling in the same pass, in its own commit.
   - pnpm's supply-chain policy stays as it is. A version too recent for pnpm to install waits for the next weekly run. Never add a `minimumReleaseAgeExclude` or any other exception to let it in, and never add `pnpm.overrides` to force transitive versions or silence advisories: wait for upstream releases and Dependabot pull requests instead.
   - A version is a week old at least, a security update excepted: it boards as soon as it is read and green, unless a comment says why it waits (below). Dependabot waits by itself (`cooldown`), but cannot read the date of some images, and says so at the top of its pull request ("Cooldown could not be applied"). Look for the release's date then: qlty 0.682.1 was proposed after four days, and waited for the next run.
   - **An update that waits says so on its pull request**, at once, in one comment: why it waits, what waiting costs (the flaw it fixes and whether it reaches us), what was read of it, and what ends the wait, with a date. Without it, a green pull request looks forgotten. A security update may wait too, when it is days old, no scan knows it yet and its flaw does not reach us.
   - The version is not written elsewhere. `git grep` the old one: Semgrep's was also in the script that replaces its image without Docker, whose tests stayed green on the wrong version.
   - A major version that needs code changes is not merged here: hand it back (below).

3. **Check each one**: `gh pr checks <n>` all green (the Security scan downloads every package through Socket's firewall, which refuses the malicious ones, then asks SafeDep about the new ones, whose warnings are read in that job's log; no other review reads them), `gh pr view <n> --json mergeable,mergeStateStatus` mergeable. A check still running is waited for, never bypassed.

4. **Give them a train of their own**, `train/dependabot-<YYYY-MM-DD>` (`-2` for a second one that day). It carries every update that is ready, and nothing of ours: an update that breaks something then holds up no feature, and a fault met on `dev` is known to come from an update or from our code. CI and the boarding command refuse the mix, both ways. It may be open beside a train of our work, never beside another of updates: whichever arrives second is brought up to date first (the gitflow skill, "A train").

   ```sh
   git fetch origin && git push origin origin/dev:refs/heads/train/dependabot-<date>
   node tooling/train.ts <n> train/dependabot-<date> <sha read in step 2>
   ```

   The command squashes the pull request and deletes its branch. Never merge by hand with `gh pr merge`: a Dependabot pull request targets `dev`, and would land there. If Dependabot rebased it since it was read, the command refuses the SHA: go back to step 2, read the update again and note its new head, never just fetch the new SHA.

   A security update that boards does not wait for the others: it takes a Dependabot train at once, alone if need be.

   Then look for the Vercel deployments of that pull request alone, and delete them:

   ```sh
   pnpm vercel:leftovers <n>            # what it would delete
   pnpm vercel:leftovers <n> --delete
   ```

   **Never delete the production deployment, nor the project's latest one.** The script refuses both, as it refuses any branch but the pull request's own: delete through it, never by hand with `vercel rm`. Dependabot's branches deploy nothing any more (`examples/next/vercel.json`), so it usually finds nothing; a preview it does find after that file was in place means the rule drifted.

5. **Take the train to `dev`** as the gitflow skill says ("A train", from step 3), titled `chore: train of Dependabot updates <YYYY-MM-DD> 🚂`, one line per update with its versions. Its CI is the first to test the updates together. When it fails, find the update at fault and revert it by a `wagon/<name>` pull request, so that the others arrive; a sibling package to bump goes in a wagon too. Its review checks that the diff holds only versions, digests and the lockfile, and that no rule of step 2 was missed: that reading is a pass of its "## Review" table, which the merge command asks for as of any train.

6. **Rebase what conflicts.** Updates share the lockfile, so some conflict once others are aboard. Leave them for the next Dependabot train: Dependabot rebases on `dev`, so asking before this one arrives changes nothing. Then comment `@dependabot rebase` (`gh pr comment <n> --body '@dependabot rebase'`), wait until its head has changed and its checks pass again, and go back to step 2. Never resolve the lockfile by hand on Dependabot's branch.

7. **Remove the leftovers.** For each remaining `dependabot/*` branch, find its pull request (`gh pr list --state all --head <branch>`). If it is merged or closed, and `dev` has the version it brought or a later one, delete it:

   ```sh
   git push origin --delete <branch>…
   git fetch --prune
   ```

   Only `dependabot/*` branches are touched. `reports/*` branches hold the reports and stay.

8. **Check dev**: `git switch dev && git pull`, `pnpm install`, `pnpm check`. When a release follows, its tarballs are built from this state.

9. **Report** each pull request (merged, rebased then merged, closed, or handed back, with the reason) and the branches deleted. Mention the security alerts GitHub prints on push (`git push` shows their count) when there are any: Dependabot's security updates fix them through the same pull requests.

## When a pull request cannot be merged

Stop there and hand back to the user. Name the pull request, say why, and say what they can do:

- a failing check: the job and its first error, and whether the fix belongs in the code (adapt to the new version) or in the update (pin or skip it);
- an update the repository should never take: close it and add an `ignore` entry to `.github/dependabot.yml` with its reason;
- one update of a group: name it and its first error, and propose to add it to that group's `exclude-patterns` with its reason. Once that reaches `dev`, comment `@dependabot recreate`: the others board, and the excluded one gets its own pull request;
- a major version: migrate on its own branch first, or postpone it with an `ignore` limited to `version-update:semver-major`.

Close no pull request, change no Dependabot config and migrate no code without their answer.

## Guardrails

- Never merge with failing or pending checks, never with `--admin`.
- Never push to a Dependabot branch: `@dependabot rebase` or `@dependabot recreate` instead.
- A commit made by hand next to the updates (a sibling bump, an `ignore` entry) follows `gitflow/references/commits.md`: `build(deps): …` or `ci(dependabot): …`.
