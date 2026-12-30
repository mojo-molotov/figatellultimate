# Branch protection and required checks

Both `dev` (what comes next) and `main` (what is stable, published or not) are protected by active GitHub Repository Rulesets, versioned as normalized JSON snapshots under [`.github/branch-protection/`](../../.github/branch-protection/).

## Protected branches

- **`dev`**: accepts pull requests from `feature/<name>` and `fix/<name>` branches (lowercase letters, digits, hyphens) once a `train/<date>` carries them (a fix made on the train itself is a `wagon/<name>`, which joins that train alone), from Dependabot on a `train/dependabot-<date>` of its own, or back-merges from `main`. A fork's branch keeps its own name, unless it takes one reserved here.
- **`main`**: accepts `batch/<date>`, `release/<version>`, `changeset-release/*` and `hotfix/<name>`, never `dev` itself.

Direct pushes (`non_fast_forward`), force pushes, and branch deletions (`deletion`) are disabled on both branches, with no bypass actors (`bypass_actors: []`), including for administrators. `required_linear_history` is intentionally **not** enabled because `train/*`, `batch/*`, and `main` back-merges use merge commits.

## Required status checks

| Check                                           | Reason                                                                                                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Checks (lint, boundaries, dead code, packages)` | Enforces ESLint, `dependency-cruiser` layer boundaries, `knip`, TypeScript typecheck/coverage, build, `publint` + `attw`, and changesets.         |
| `Security scan (code, workflows, packages)`     | Runs security scans across code, GitHub Actions workflows, and dependencies before merge.                                                         |
| `Test (ubuntu-latest, Node 24)`                 | Verifies unit, integration, and tooling suites on Linux with Node 24.                                                                             |
| `Test (ubuntu-latest, Node 26)`                 | Verifies unit, integration, and tooling suites on Linux with Node 26.                                                                             |
| `Test (windows-latest, Node 24)`                | Verifies cross-platform behavior on Windows with Node 24.                                                                                         |
| `Test (windows-latest, Node 26)`                | Verifies cross-platform behavior on Windows with Node 26.                                                                                         |
| `Gitflow (branch rules)`                        | Enforces branch naming (`feature/*` / `fix/*` / `wagon/*`, a fork's branch aside) and target branch rules (`dev` / `train/*` / `main`) on pull requests (skipped on direct post-merge pushes).   |

`dev` requires two statuses more. They are given only to what may join it, so that GitHub holds any other merge there, in yellow:

- `Joins dev on a train`, by `tooling/train-notice.ts` once CI is green, to trains and to the back-merge of `main`.
- `Review answered`, by `.github/workflows/review-answered.yml` (pinned GitHub Actions `integration_id: 15368`, running `node tooling/train-merge.ts --check`), verifying each train's `## Review` table, SHA-pinned `review-record/v1` comments, and `later:` lesson debt.

`main` requires one more, `Ready for main`: `tooling/main-merge.ts` gives it just before it merges, to a batch that brings `dev` alone and whose workflows are green, to a hotfix whose review is answered, to a version pull request that changes nothing else. Because it is posted via the `gh` CLI rather than a GitHub Actions workflow, `Ready for main` must stay on *Any source* (`integration_id: null`).

## Snapshots

- [`.github/branch-protection/dev.json`](../../.github/branch-protection/dev.json)
- [`.github/branch-protection/main.json`](../../.github/branch-protection/main.json)

Note: `strict_required_status_checks_policy` is `true` on `dev` (preventing stale trains from landing without re-checking against `dev`) and `false` on `main`.

## Changing or restoring rules

1. Update the relevant workflow job name in `.github/workflows/ci.yml` if a check is added, renamed, or removed.
2. Update `.github/branch-protection/dev.json` and `.github/branch-protection/main.json` and this document in the same pull request.
3. A maintainer applies the change, by hand, in **Settings → Rules → Rulesets**, once the pull request is merged. An agent never does: it reads the live state, says which page to open and what to click, then checks the result with step 4. The rules of both branches were once set through the API by an agent, and the maintainer found out a week later.

   A status can be selected there only after GitHub has received it once: `Review answered` waited for the first `.github/workflows/review-answered.yml` run on a train PR, and `Ready for main` waited for the first merge made by `tooling/main-merge.ts`.

   To create a ruleset from a snapshot on a fresh repository, the maintainer runs:

```sh
gh api --method POST repos/mojo-molotov/figatellultimate/rulesets \
  --input .github/branch-protection/dev.json

gh api --method POST repos/mojo-molotov/figatellultimate/rulesets \
  --input .github/branch-protection/main.json
```

   To update an existing ruleset, pass its numeric `<id>` with `PUT` (never `POST`, which only creates a duplicate):

```sh
gh api --method PUT repos/mojo-molotov/figatellultimate/rulesets/<id> \
  --input .github/branch-protection/dev.json
```

4. Verify the live state matches the versioned snapshots (read-only drift check):

```sh
pnpm rulesets:check
```
