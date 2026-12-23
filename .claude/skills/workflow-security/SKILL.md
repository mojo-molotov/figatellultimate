---
name: workflow-security
description: Review the security of figatellultimate's GitHub Actions workflows the way an attacker reads them - what someone without write access can reach (a pull request from a fork, a branch name, a title, a poisoned cache or artifact, a compromised dependency or action), with a full attack path for each finding and none reported without one - and write or change a workflow that holds. Use this skill whenever you add or edit a file of `.github/workflows/` or `.github/actions/`, give a job a permission, a secret or an environment, add a third-party action or a trigger, change how npm publishing or the reports are deployed, triage a zizmor or CodeQL finding on a workflow, or when the user asks whether the CI is safe, even if they only say "check the workflows".
---

# The security of the workflows

The scanners already run: zizmor at every push (`pnpm scan:workflows`), CodeQL weekly, and `tooling/__tests__/github-actions.test.ts` for the rules of `CLAUDE.md`. They read patterns. This review follows paths: what an outsider controls, where it goes, what it can do there.

## Who attacks

Someone with a GitHub account and no write access. They open a pull request from a fork, choose its title, its branch's name and every file in it, and write comments. They may also have compromised a package or an action the workflows use.

They cannot push to the repository, dispatch a workflow or run a scheduled one. What needs write access is no finding: an input of `workflow_dispatch` typed by a maintainer, for instance. It is still passed through `env`, because the test asks for it everywhere.

## What there is to take

| Asset | Where | What guards it |
| --- | --- | --- |
| Publishing to npm (`id-token: write`) | one job of `release.yml` | started by hand, from `main`, on tarballs another job verified; no npm token is stored |
| Writing to the repository (`contents: write`) | the job of each workflow that publishes its report | runs on `dev` only, never for a pull request |
| Comments and statuses (`pull-requests: write`, `statuses: write`) | `train-notice.yml` | runs `dev`'s script after CI, on a commit's SHA alone; a fork's branch gets the comment, never the status, whatever its name |
| The reports' site (`pages: write`, `id-token: write`) | `reports-site.yml` | its `if` refuses a run a pull request started; the `github-pages` environment lists the branches allowed to deploy |
| Turborepo's remote cache (`id-token: write`) | two jobs of `ci.yml` | a Vercel policy that gives this repository's runs a short token, for the cache alone; `main` and `dev` write it and never read it, pull requests read it, a release never touches it |
| Posting in Discussions as the repository (`discussions: write`) | the `announce` job of `release.yml` | started by hand, from `main`, once npm serves the release; its dependencies are installed without their scripts |
| Code scanning alerts (`security-events`) | `security.yml` | weekly or by hand |
| Docker Hub's read-only token | the `scan` job of `ci.yml` and `conformance.yml` | public pulls only, a pinned login action; skipped where GitHub provides no secret |

Update this table in the same change as the workflow: a new line in it deserves a second look.

## Method

1. **List the doors**: the triggers of each workflow changed. Here, only `pull_request` (`ci.yml`, `example-pr.yml`) runs an outsider's code, with a read-only token and no secret. `workflow_run` (`reports-site.yml`, `train-notice.yml`) is the door to watch: it runs with the repository's rights after a run an outsider may have started.
2. **Follow what comes in**, from the door to where it is used:
   - an expression in a `run:`: a title, a branch's name or a comment becomes shell code. It goes through `env`, then is quoted (`"$HEAD_REF"`);
   - code checked out from a pull request: its `package.json` scripts, its local actions (`./.github/actions/…`), its configuration files all run. Nothing that holds a right may run after such a checkout;
   - a cache: a pull request reads `dev`'s, and must never write one that `dev` restores. The jobs that publish to npm restore none;
   - an artifact: whoever made the run chose its content. Download it from the same run, and never execute one that comes from another;
   - lines written to `$GITHUB_ENV`, `$GITHUB_PATH` or `$GITHUB_OUTPUT`: a value with a line break in it adds a variable of its own.
3. **Weigh the rights** (a workflow the documentation gives readers to copy included): `permissions` at the top of the file is read-only or empty, and the one job that writes asks for what it needs. `persist-credentials: false` on every checkout.
4. **Weigh the supply**: actions pinned by commit and images by digest (checked), dependency scripts refused unless listed in `allowBuilds`, and an install in a job with rights only when it cannot be avoided.
5. **Write the attack**, or drop the finding. Five lines: the door, what the attacker sends, why it runs, what they gain, the steps. A missing line makes it a question to verify, and is said as such.

## Cases met here

- Socket's firewall came after a `pnpm <script>`, which had installed every package by itself: the step was green and had seen nothing. A check that can pass without checking has to prove that it had something to check.

- What an agent obeys is a door too, though no workflow opens it: a fork's branch can carry a hook or a skill that runs on the machine of the maintainer who checks it out. The [agent-code-review](../agent-code-review/SKILL.md) skill covers it.

## A step that tells the truth

A workflow that lies about its result is no attack, and costs as much:

- **A pipe hides the status of what is before it.** `node … --post | tee` stayed green when the announcement was refused, and the list of open security alerts read as empty when GitHub refused the call. Give the step `shell: bash`, or `set -o pipefail` first (checked by `github-actions.test.ts`). `a && b` hides it as well inside a loop, where only the last turn counts: one CodeQL result that `jq` could not reduce would have been published whole, the places of its alerts included. Put `b` on its own line, and never leave the raw file where the next step uploads it.
- **Retry only what waiting can fix**, and never sleep after the last attempt: a version that will never match was polled for five minutes, then failed all the same.
- **A job that reads, then writes, has a `concurrency` group** on what it writes to: two runs of the same commit each found no comment, and posted two.
- **A job under `always()` is read as if the one before had failed**, step by step. CI's report job asked for the coverage by its name, which a failed test leaves unwritten: the step would have stopped, and the only run without a report would have been the red one. `pattern:` with `merge-multiple: true` goes on without a match.
- **A job is named for what it proves**: "as a user installs it" only compared version numbers.

## Not findings

- An expression in `if:`, `with:` or `env:`: the shell never reads it. A number, a commit's SHA or the repository's name cannot carry code.
- `actions/checkout` of a fork under `pull_request`, with no right and no secret: the job is made for that.
- A missing hardening with no path behind it. Propose it apart, as an improvement.

## Pinning

Any action not from GitHub's `actions/` is pinned to the full commit SHA of its latest stable release at the time it is written, its version in a comment (`uses: pnpm/action-setup@<40-hex sha> # v6.1.1`), never to a tag or a branch, which can be moved. Resolve the SHA of the release's commit: an annotated tag points to a tag object, not to the commit. A container image is pinned by its digest (`image:tag@sha256:…`); Playwright's, which runs the browser jobs, is the release of the repository's `playwright`, so that its browsers match.

## Never

- An agent or a model in a workflow, to review, triage, label, fix or write anything: an outsider writes what it reads, and would steer it with the workflow's rights. CI runs programs whose every step is written here; agents work on a person's machine, under their eyes. `pnpm scan:agents` is such a program: it searches files for patterns, and despite its name starts no agent. No exception, not even read-only or on `dev` alone. A new action joins the list of `tooling/__tests__/github-actions.test.ts` only once it is known to call none.
- `pull_request_target`, and a `workflow_run` that checks out or executes what the first run brought.
- A self-hosted runner: the repository is public, and an outsider's code would stay on the machine.
- A long-lived secret where a short-lived identity exists (npm's trusted publishing, GitHub's own token).
- Widening an environment's branches or a token's rights to make a run pass, without the user's agreement.

## Report

Each finding with its file and line, its five lines and its fix; then what is left to verify; then the workflows read and found sound. No finding is a valid result, and is said plainly. A rule that can be checked becomes a line of an existing test of `tooling/__tests__/github-actions.test.ts` (the test-upkeep skill first).

## Sources

- Sentry's `gha-security-review` skill (Apache-2.0), whose threat model and refusal of theoretical findings this one follows. https://github.com/getsentry/skills
- GitHub Security Lab, "Keeping your GitHub Actions and workflows secure". https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/
- GitHub, "Secure use reference". https://docs.github.com/en/actions/reference/security/secure-use
