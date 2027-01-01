# What joins `main`

Read whole before a batch, a release or a hotfix. The branches, the trains and the guardrails are in the skill, [SKILL.md](../SKILL.md).

1. [A batch](#a-batch): `dev`, stable and tested, to the public site
2. [A release](#a-release): what `main` holds, to npm
3. [A hotfix](#a-hotfix): a fault of `main` that cannot wait
4. [Bringing main back into dev](#bringing-main-back-into-dev), after a release or a hotfix
5. [Vercel deployments are limited](#vercel-deployments-are-limited)

## A batch

`main` is fed regularly, each time `dev` holds a good amount of finished work. Merging a batch publishes nothing to npm, but it deploys the public site: propose it when it is ready, and merge it once the user agrees.

A batch is ready when, on the very commit of `dev` it takes:

- every test added or changed since the last batch, up to that commit, has been reviewed (`git diff --stat origin/main...origin/dev -- '*__tests__*' examples/next/scripts tooling 'vitest*.config.ts'` lists their files, and more: checks also live outside `__tests__`, in the example's scripts and all over `tooling/`, so whole folders are listed and what checks nothing is skipped by eye), with `test-families/references/upkeep.md` (tests that run the same behavior merged or removed) and `.claude/rules/tests.md` (flaky waits, mocks of our own code). Do it first: its fixes reach `dev` by pull request, which moves the commit and makes older workflow runs stale; tests merged after it are reviewed too. What could come back goes into a test, rule, or skill (CLAUDE.md, "Workflow"), so that each review starts from the last one's lessons. Say what it gave in the batch's description, under `## Tests reviewed`. A hotfix does not wait for this: only the tests it touches are reviewed;
- the lessons its trains kept are in the skills, a line for each under `## Lessons`;
- CI is green;
- on a Mac with Xcode, `pnpm iphone:check` passes on the example built from that commit; elsewhere, the batch's pull request says it was not run;
- the workflows a pull request does not run are green too: `browsers.yml`, `example.yml`, `macos.yml`, `security.yml` and `conformance.yml`. A report older than that commit proves nothing: start them again (`gh workflow run <file> --ref dev`, then the ci-triage skill);
- no subject is half merged, its other half waiting in an open pull request.

Read the [Gitflow report](https://mojo-molotov.github.io/figatellultimate/gitflow/) first, or run `pnpm batch:preflight` (`--pr-body` to draft the batch description, `--json` for structured output) to check `origin/main` ancestry, all five `BATCH_WORKFLOWS` + `ci.yml` on the exact `origin/dev` SHA, changed test files, open `dev` PRs, and unresolved `later:` train lessons in one read-only command.

Meanwhile, merge nothing into `dev`: the content tested would no longer be the content taken.

When the user asks to merge before all this is done, name each workflow that is not green (red, running or queued) and what it checks, and merge once they agree knowing it, each with its line under `## Not green` in the description: `` - `macos.yml`: <why it does not hold the batch> ``. Then follow those runs to their end, and fix what they find first. Batch #886 was merged with Security red, Example app running and macOS queued, and only the first was said.

For a `macos.yml` runner-acquisition timeout (zero executed/failed steps on GitHub), you may run `pnpm macos:local-proof --sha <40-char-head> --run <run-id>` on a clean macOS checkout of the exact batch commit and paste its sanitized `## Not green` `local-proof` line. `tooling/main-merge.ts` verifies the GitHub API zero-step infra failure and the gitignored `.tmp/macos-local-proof/<sha>.json` receipt under Policy A2: local Node 26 covers the Node 26 leg, and if `macos-node-24` also stalled you must add a separate `` - `macos-node-24`: <why> `` acknowledgment line under `## Not green`. Real test or build failures are always hard-refused.

1. Check that everything `main` gained since the last batch is in `dev`: each hotfix and each release has been merged back into `dev` (`gh pr list --base main --state merged`).
2. Start from `dev` on a `batch/<YYYY-MM-DD>` branch (a second batch of the same day ends in `-2`):

   ```sh
   git fetch origin && git switch -c batch/<YYYY-MM-DD> --no-track origin/dev
   git push -u origin batch/<YYYY-MM-DD>
   ```

   If `origin/main` is not yet an ancestor of `origin/dev` because a release or hotfix landed on `main`, merge `main` back into `dev` first (below) before cutting the batch.

3. Open the pull request to `main` as a draft assigned to the approval gatekeeper (`mojo-molotov`), listing what the batch brings by subject (`git log --no-merges --oneline origin/main..origin/dev`, which shows the passengers of a train too):

   ```sh
   gh pr create --base main --draft --assignee mojo-molotov --title "chore: batch <YYYY-MM-DD> 📦"
   ```

   Mark it ready (`gh pr ready`) once `batch:preflight` and `BATCH_WORKFLOWS` are ready for maintainer approval (`is:pr is:open assignee:mojo-molotov -is:draft`). `release/*`, `changeset-release/main`, and `hotfix/*` PRs follow the same `--assignee mojo-molotov` rule (and `hotfix/*` keeps its independent review in `## Review` + `review-record/v1` comments because GitHub skips self-review requests under the solo `@mojo-molotov` `CODEOWNERS` account).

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

Only for a fault of `main` that cannot wait for the next batch. Start from `main` (`git switch -c hotfix/<name> --no-track origin/main`), write the failing test, fix, review the tests it adds or touches (the `test-families/references/upkeep.md` and `.claude/rules/tests.md` skills), open the pull request to `main`, run `/code-review medium --max-findings all --include-nits <n>` and answer it, merge it with `node tooling/main-merge.ts <n> <head read>`, then merge `main` back into `dev` (below).

It is the riskiest way to `main`: no train, no other passenger's review, a hurry. So its review is a train's, whole, in the same table under "## Review" ("The train's review", in the skill), backed by matching immutable SHA-pinned `review-record/v1` PR comments, and `tooling/main-merge.ts` refuses the merge if any pass lacks a matching record or if any follow-up point posted after the last pass is unanswered (answered with `#<issue>` or a later hotfix commit SHA, as on a train). Its fixes are commits of its own branch: "Fixed by" takes their SHA, 12 characters at least, where a train's takes `#<n>`.

## Bringing main back into dev

After a release or a hotfix lands on `main`, merge `main` back into `dev` by pull request with a **merge commit** (never pass `--delete-branch` on `main`):

```sh
gh pr create --base dev --head main --title "chore: merge main back into dev"
node tooling/train-merge.ts <n>
```

A batch needs no back-merge: its commit already has `dev`'s tip as a parent, so the next batch merges cleanly from that shared ancestor.

## Vercel deployments are limited

Deployments are counted, and each one builds the whole site. Only `main`, the public site, and the `batch/…` branches, a preview before it changes, get one (`examples/next/vercel.json`). Every other branch deploys nothing, `dev` and Dependabot's included.

- Check a feature's pages locally, with the example's own checks (`example:build`, `example:verify`, `example:browse`, `example:ocarina`), never with a preview deployed for it.
- Add no branch to that file, start no deployment by hand (`vercel`, `vercel deploy`, a redeploy from the dashboard) and push no empty commit to trigger one, unless the user asks for that deployment.
- The public site lives in its production deployment: once that one is deleted, every address answers 404 (`DEPLOYMENT_NOT_FOUND`) until the next one is built. Never delete it, nor the latest. When the site answers 404, read the project's events on Vercel before looking in the code.
- Each push to a batch deploys: push it once, whole.
