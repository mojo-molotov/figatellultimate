# Branch protection and required checks

Both `dev` (what comes next) and `main` (what is stable, published or not) share the same GitHub branch protection rules, versioned as JSON snapshots under [`.github/branch-protection/`](../../.github/branch-protection/).

## Protected branches

- **`dev`**: accepts pull requests from `feature/<name>` and `fix/<name>` branches (lowercase letters, digits, hyphens) once a `train/<date>` carries them (a fix made on the train itself is a `wagon/<name>`, which joins that train alone), from Dependabot on a `train/dependabot-<date>` of its own, or back-merges from `main`.
- **`main`**: accepts `batch/<date>`, `release/<version>`, `changeset-release/*` and `hotfix/<name>`, never `dev` itself.

Direct pushes, force pushes, and branch deletions are disabled on both branches, including for administrators (`enforce_admins: true`).

## Required status checks

| Check                                           | Reason                                                                                                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Checks (lint, boundaries, dead code, packages)` | Enforces ESLint, `dependency-cruiser` layer boundaries, `knip`, TypeScript typecheck/coverage, build, `publint` + `attw`, and changesets.         |
| `Security scan (code, workflows, packages)`     | Runs security scans across code, GitHub Actions workflows, and dependencies before merge.                                                         |
| `Test (ubuntu-latest, Node 24)`                 | Verifies unit, integration, and tooling suites on Linux with Node 24.                                                                             |
| `Test (ubuntu-latest, Node 26)`                 | Verifies unit, integration, and tooling suites on Linux with Node 26.                                                                             |
| `Test (windows-latest, Node 24)`                | Verifies cross-platform behavior on Windows with Node 24.                                                                                         |
| `Test (windows-latest, Node 26)`                | Verifies cross-platform behavior on Windows with Node 26.                                                                                         |
| `Gitflow (branch rules)`                        | Enforces branch naming (`feature/*` / `fix/*` / `wagon/*`) and target branch rules (`dev` / `train/*` / `main`) on pull requests (skipped on direct post-merge pushes).   |

`dev` requires two statuses more. They are given only to what may join it, so that GitHub holds any other merge there, in yellow:

- `Joins dev on a train`, by `tooling/train-notice.ts` once CI is green, to trains and to the back-merge of `main`.
- `Review answered`, by `tooling/train-merge.ts` just before it merges.

`main` will require one more, `Ready for main`, once a first batch has received it: `tooling/main-merge.ts` gives it just before it merges, to a batch that brings `dev` alone and whose workflows are green, to a hotfix whose review is answered, to a version pull request that changes nothing else. Required before that, it would hold every batch: GitHub offers a status only after receiving it.

## Snapshots

- [`.github/branch-protection/dev.json`](../../.github/branch-protection/dev.json)
- [`.github/branch-protection/main.json`](../../.github/branch-protection/main.json)

Note: `required_status_checks.strict` is `false` so independent pull requests can run in parallel without constant rebasing; CI also runs again on `dev` after each merge.

## Changing or restoring rules

1. Update the relevant workflow job name in `.github/workflows/ci.yml` if a check is added, renamed, or removed.
2. Update `.github/branch-protection/dev.json` and `.github/branch-protection/main.json` and this document in the same pull request.
3. A maintainer applies the change, by hand, in **Settings → Branches**, once the pull request is merged. An agent never does: it reads the live state, says which page to open and what to click, then checks the result with step 4. The rules of both branches were once set through the API by an agent, and the maintainer found out a week later.

   A status can be selected there only after GitHub has received it once: `Review answered` waits for the first train merged by its command.

   To restore a whole snapshot, the maintainer runs:

```sh
gh api --method PUT repos/mojo-molotov/figatellultimate/branches/dev/protection \
  --input .github/branch-protection/dev.json

gh api --method PUT repos/mojo-molotov/figatellultimate/branches/main/protection \
  --input .github/branch-protection/main.json
```

4. Verify the live state matches the versioned snapshot:

```sh
gh api repos/mojo-molotov/figatellultimate/branches/dev/protection \
  --jq '{strict:.required_status_checks.strict, contexts:(.required_status_checks.contexts | sort), enforce_admins:.enforce_admins.enabled, allow_force_pushes:.allow_force_pushes.enabled, allow_deletions:.allow_deletions.enabled}'
```
