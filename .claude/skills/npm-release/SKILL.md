---
name: npm-release
description: Release JavaScript/TypeScript libraries to npm the way the ecosystem does it today — tokenless trusted publishing (OIDC) from CI with provenance, optional staged publishing behind a human 2FA approval, changesets for monorepos, and verification of the exact tarballs that will ship (publint, attw, a clean install from a local registry) before anything reaches the registry. Use this skill whenever the user wants to publish, release or version an npm package or a monorepo of packages, set up or fix a release/publish workflow (GitHub Actions, changesets/action, release-please, semantic-release), move off NPM_TOKEN, configure npm trusted publishers or provenance, prepare a first public release, check that packages are publish-ready, cut a prerelease or beta, or recover from a bad publish — even when they just say "ship it to npm", "bump the version" or "why didn't my package publish".
---

# Releasing libraries to npm

The goal of a release is that what users install is exactly what was built and verified from a known commit, by a pipeline nobody can borrow, with a human able to stop it. Everything below serves one of those three properties:

1. **Verified artifact**: check the packed tarball, not the source tree. A workspace hides missing files, undeclared dependencies and `workspace:` ranges; only the tarball tells the truth.
2. **Tokenless, least-privilege publishing**: npm trusted publishing (OIDC) from a cloud-hosted CI runner; only the publish job may mint the OIDC token; no long-lived npm token anywhere.
3. **A human gate**: a version PR reviewed before release, and optionally a GitHub environment with required reviewers or npm staged publishing (2FA approval) before a version goes live.

Facts in this skill are dated **December 2026**. The npm registry changes its rules often (2025–2026 brought trusted publishing, staged publishing, stage-only tokens, the end of 2FA-bypass tokens for publishing). Before configuring anything version-sensitive, re-check the official pages listed in `references/sources.md`; if they disagree with this skill, they win — and say so to the user.

## How to work

Releases are outward-facing and hard to reverse (a published version can only be deprecated, and unpublishing is restricted). So:

- **Inspect first, change second.** Start with the inventory below and report what you found before editing anything.
- **Never publish, tag, push or approve a staged version unless the user explicitly asks for that step**, even mid-workflow. Preparing the pipeline and running dry runs is your job; pressing the button is theirs.
- **Prefer the project's existing tools** (its package manager, its release tool, its CI conventions such as SHA-pinned actions) over introducing new ones. Bring in a new tool only when it closes a real gap, and say why.
- **Explain registry-side steps you cannot do** (npmjs.com settings, 2FA approvals) as a precise checklist for the user.

## Step 1 — Inventory

Establish, and report in a short table:

| What | How to find it |
|---|---|
| Single package or monorepo | `workspaces` in package.json, `pnpm-workspace.yaml`, `lerna.json`, `nx.json` |
| Package manager and version | `packageManager` field, lockfile; `npm -v` must be ≥ 11.5.1 for OIDC (≥ 11.15.0 for staged publishing) and Node ≥ 22.14 |
| Release tool | `.changeset/`, `release-please-config.json`, `.releaserc*`, `release-it` config, scripts |
| Public packages | every package.json without `"private": true`; their `name`, `version`, `publishConfig` |
| Already on npm? | `npm view <name> version` (404 = never published: needs the first-publish path, Step 8) |
| Repository URL | `repository.url` must exactly match the GitHub repo or trusted publishing fails |
| CI | `.github/workflows/*.yml`: existing release workflow, token secrets (`NPM_TOKEN`), `registry-url` in setup-node, permissions |
| Existing package checks | publint, `@arethetypeswrong/cli` (attw), knip, size-limit, type tests |

Then pick the path: **monorepo → changesets** (the de facto standard; `references/ci-workflows.md` has the v2 multi-job workflow); **single package →** keep the project's tool if it has one, otherwise changesets works for one package too. Don't migrate a working release tool just because another exists.

## Step 2 — Package hygiene (per public package)

Check, and fix with the user's agreement:

- `name`, `version`, `description`, `license`, `repository` (with `directory` in a monorepo), `homepage`, `bugs`, `keywords`, `engines`.
- `exports` as the single source of entry points (with `types` conditions first in each entry), `type: "module"` for ESM, `sideEffects` when true.
- `files` (an allowlist, usually `["dist"]`). npm always adds `package.json`, `README*`, `LICENSE*` from the package's own folder. In a monorepo, **pnpm** copies the workspace root's LICENSE into a package that has none; **npm and Yarn don't**, so a root-only LICENSE ships in no tarball there, which breaks the MIT/Apache requirement to include the notice. Check the packed tarball rather than assuming.
- A README per package: what it does, install, one example — it is the npm page. Its shape and checks are the readme-writing skill's (Step 4).
- Workspace-only conditions (e.g. a `source` export condition) must be replaced at pack time (`publishConfig.exports` with pnpm) or removed.
- No dependency on a private workspace package (pnpm refuses: `ERR_PNPM_PRIVATE_WORKSPACE_DEPENDENCY`); bundle it or publish it.

Run the static checkers on each package: `publint`, `attw --pack .` (or `--profile esm-only` for ESM-only packages), and knip for unlisted dependencies. Wire them into CI if they aren't.

## Step 3 — Dependabot pull requests (before every release)

Every release of this repository ships with the dependencies Dependabot has proposed since the last one: merging them is part of the release, and asked for once and for all, so it needs no separate confirmation.

1. List them: `gh pr list --author app/dependabot --state open`, then, for each, `gh pr view <n> --json mergeable,mergeStateStatus` and `gh pr checks <n>`.
2. Before merging, read what each one changes against the repository's rules. An update can be green and still wrong: a major `@types/node` beyond the lowest Node of `engines` lets the code call APIs the oldest supported runtime lacks (types promising more than the runtime), and a version the Dependabot config already excludes for a known bug must not slip back in. Packages released together move together: Dependabot bumped `@commitlint/config-conventional` to a version whose rule `@commitlint/cli`, left behind, did not know, and every commit failed its lint; bump the sibling in the same release.
3. Merge each acceptable one with the repository's only merge method (`gh pr merge <n> --squash`), one at a time. A later one that conflicts on the lockfile after an earlier merge gets `@dependabot rebase` as a comment, and is merged once its checks pass again.
4. Pull `main`, reinstall (`pnpm install`) and run `pnpm check` before going on: the tarballs of Step 5 must be built with the merged dependencies.

**If a pull request cannot be merged** (checks failing, a conflict a rebase does not fix, an update that breaks a rule of the repository, a major version needing code changes), stop the release there and hand back to the user. Say which pull request, why, and what they can do, for example:

- a failing check: the job and its first error, and whether the fix is in the code (adapt to the new version) or in the update (pin or skip it);
- an update the repository should never take: close it and add an `ignore` entry to `.github/dependabot.yml` with its reason, as the config already does for a broken version;
- a major version: migrate in its own branch first, or postpone it with an `ignore` limited to `version-update:semver-major`.

Do not close a pull request, change the Dependabot config or migrate code without their answer; resume the release once they have decided.

## Step 4 — Comments and READMEs (before every release)

Every release of this repository starts with a pass of the two documentation skills, on every package the release changes: what ships is read by users, and it drifts between releases. The JSDoc becomes their editor's tooltips, and the README becomes the npm page, frozen until the next version.

1. **code-comments**: run its scanner over the changed packages (`node .claude/skills/code-comments/scripts/comment-scan.mjs packages/<name> --summary`), then its judgment passes on the modules changed since the last release (`git diff --stat <last-tag>..HEAD`; every module at the first release). The JSDoc of every export must match what the code does now.
2. **readme-writing**: check every published package's README and `description` against its manifest and its code, then compile the examples (`node .claude/skills/readme-writing/scripts/readme-examples.mjs`). `tooling/__tests__/readmes.test.ts` must pass.
3. Commit the fixes before the version PR, so that the tarballs verified in Step 5 hold them.

A release does not start with this pass skipped: if it finds nothing, say so in the summary to the user.

## Step 5 — Verify the tarballs

This is where most "published but broken" releases are caught. Pack every public package the way the release will (same package manager: `pnpm pack`/`npm pack` rewrite `workspace:` ranges and apply `publishConfig`), into a directory outside the repo, then:

1. **Inspect them**: `node <skill>/scripts/check-tarballs.mjs <dir-of-tgz>` checks each tarball's manifest and contents — no `workspace:`/`catalog:`/`link:`/`file:` ranges left, no `private`, every `exports`/`main`/`types`/`bin` target present in the tarball, a LICENSE and README inside, nothing that looks like sources, tests, maps-only output or secrets (`.env`, `.npmrc`), and the size of each. Read its output; it exits non-zero on errors.
2. **Install them like a user would**: `node <skill>/scripts/local-registry.mjs <dir> -- node <skill>/scripts/smoke-consumer.mjs <dir> --bins` publishes the tarballs to a throwaway Verdaccio (so inter-package dependencies resolve the way the real registry will — `file:` tarball installs don't), then, in a fresh consumer outside the repo, imports every public entry in Node, typechecks an import of each under `moduleResolution: "bundler"` and `"node16"` with the shipped `.d.ts` checked, and runs each bin with `--help`. `--with <pkg>` adds what a real consumer has (`@types/react`, an optional peer an entry needs), `--skip <regex>` leaves out browser-only entries; a single package can skip the registry with `--tarballs`. If the repo has an example app, building it against the installed packages is the strongest check of all (`references/verification.md`).
3. For pull requests, consider **pkg.pr.new** (`pkg-pr-new publish`) so reviewers can install a PR's build without touching npm.

Make this repeatable: the release workflow's `verify` job runs both on every OS × Node major the packages support, and `publish` depends on it. Before the first release, rehearse the whole path locally without uploading (`references/ci-workflows.md`, section 7).

## Step 6 — Versions and changelogs

With changesets (`@changesets/cli` 3, Node `^22.11 || ^24 || >=26`):

- A changeset per user-visible change (`pnpm changeset`); CI runs `changeset status --since=origin/main` on PRs.
- **Semver before 1.0**: a breaking change bumps the minor (`0.3.x → 0.4.0`), a feature or fix the patch. Choose a first version deliberately: `0.1.0` (API may still move) or `1.0.0` (stable promise).
- `fixed`/`linked` groups if packages must share versions; `ignore` for apps and private packages (CLI 3 no longer versions private packages by default).
- Prereleases: `changeset pre enter next` → versions like `1.2.0-next.0`, published under the `next` dist-tag; `changeset pre exit` before the stable release. Never let a prerelease land on `latest`.
- Changelogs are generated per package from the changesets; write changesets for users ("Adds `foo()`", "Fixes …"), not commit noise. `@changesets/changelog-github` links each entry to its PR and author (needs `GITHUB_TOKEN` in the version job); the GitHub release of each package reuses that changelog.

## Step 7 — The CI release workflow

Use `references/ci-workflows.md`. The state of the art with changesets/action v2:

- `select-mode` decides between opening/updating the **Version Packages PR** and **publishing**;
- `version` job: `contents: write`, `pull-requests: write`;
- `pack` job: builds and packs, read-only;
- `verify` job: downloads the pack artifact and checks it (tarball checker, publint, clean install and smoke test) on an OS × Node matrix — `publish` needs it;
- `publish` job: the only one with `id-token: write`, in a GitHub **environment** (e.g. `npm`, optionally with required reviewers), installing with lifecycle scripts disabled so no dependency code runs next to the OIDC token, publishing the packed artifact and creating GitHub releases/tags.

Rules that matter:

- `permissions: {}` at the top, then per job. `persist-credentials: false` on checkout. Pin **every** action, `actions/*` included, to a full commit SHA with the version in a comment (resolve the tag to its commit, not the annotated tag object); Dependabot keeps the pins current.
- **No dependency cache in the release workflow**: a poisoned cache entry would flow into the published build.
- **Audit the workflows on PRs** with zizmor (security) and actionlint (correctness).
- **No `registry-url` on `actions/setup-node`** in the publish job: it writes an `_authToken` line that takes precedence over OIDC. No `NPM_TOKEN` secret.
- Node 24 on the runner (bundles npm 11); upgrade npm if the image's is older than needed.
- `concurrency` on the release workflow so two publishes never race; don't put `[skip ci]` in version commits.
- Repository setting "Allow GitHub Actions to create and approve pull requests" for the version PR; a GitHub App token if that PR must trigger CI.
- Provenance is automatic with trusted publishing from a **public repo, public package, cloud-hosted runner**; private repos get none. If the package manager's native publish path is in doubt (some pnpm 12 releases were reported publishing without an attestation), verify after the first publish (Step 9) and fall back to `npm publish` of the packed tarballs if needed.

## Step 8 — npm registry setup (the user does these; give them the exact list)

Read `references/npm-setup.md` and turn it into a checklist for the user. In short:

- **First publish of a package that doesn't exist yet**: `npm trust` requires the package to exist. Either (a) the maintainer publishes the verified tarballs once from their machine with 2FA (`npm publish <file>.tgz --access public`), or (b) uses staged publishing, which can create a new package (a public `0.0.0-stage` placeholder appears until approval). Then configure trust.
- **Trusted publisher per package**: on npmjs.com or `npm trust github <pkg> --file <workflow>.yml --repo <owner/repo> [--env <environment>] --allow-publish` (or `--allow-stage-publish` only). Since 2026-09-03 new configurations allow only `npm stage publish` unless direct publish is ticked. A new configuration must see its first successful publish within 2 days or it expires. npm doesn't validate it on save: errors appear at publish time (workflow filename and environment must match exactly).
- **Lock down**: package setting "Require two-factor authentication and disallow tokens"; revoke old automation tokens; 2FA on every maintainer account. 2FA-bypass tokens lose direct publishing (planned around January 2027) — anything still using one must move to OIDC or stage-only.
- **Staged publishing** (`npm stage publish`, approval with 2FA via `npm stage approve <id>` or the website, batch approval up to 100) is the strongest human gate. changesets has `changeset publish --stage` (CLI 3.1) but its own guide still says staged publishing doesn't work with it in CI — check the current state before relying on it; a GitHub environment with required reviewers is the dependable gate meanwhile.

## Step 9 — Release day and after

Before: the Dependabot pull requests of Step 3 merged; the comment and README pass of Step 4 done and committed; `pnpm check`-equivalent green on the release commit; tarball verification green; `changeset status` shows the expected bumps; the user has done Step 8.

After the publish job:

- `npm view <pkg>@<version> dist.attestations --json` (or the npmjs.com page) shows provenance for each package; `npm audit signatures` in a fresh consumer passes.
- Install from the real registry into a clean directory and run the same smoke import as Step 5.
- Git tags and GitHub releases exist for each package; dormant checks that depended on "first release" (e.g. breaking-change gates keyed on `0.0.0`) are now active — tell the user.

## When something goes wrong

- **Bad version published**: don't unpublish (allowed only within 72 h and only if nothing depends on it, and the version number is burned forever). Publish a fixed patch and `npm deprecate <pkg>@<version> "<why, what to use>"`; move `latest` with `npm dist-tag add` if needed.
- **OIDC publish falls back to a token or fails with 404/403**: check `id-token: write` on the job (and on caller and callee for reusable workflows), the workflow filename and environment in the trusted publisher, `repository.url`, a stray `registry-url`/`.npmrc` token, npm ≥ 11.5.1, cloud-hosted runner. pnpm logs the fallback reason with `--loglevel=debug`.
- **Version PR not created**: the "allow GitHub Actions to create pull requests" setting, `pull-requests: write`, or no pending changesets (`changeset version` exits 1 with none in CLI 3).

## Reference files

- `references/ci-workflows.md` — complete workflows (SHA-pinned): changesets/action v2 with a verify job and trusted publishing; the rules behind it; single package; prereleases; PR checks including workflow audits; rehearsing a release.
- `references/verification.md` — packing, the tarball checker, the Verdaccio clean-install smoke test, pkg.pr.new.
- `references/npm-setup.md` — trusted publishers, first publish, staged publishing, hardening, the 2026 timeline.
- `references/sources.md` — the official pages to re-check, with what each one is authoritative for.
- `scripts/check-tarballs.mjs` — static checks of packed tarballs (Node ≥ 20, no dependencies).
- `scripts/local-registry.mjs` — a throwaway Verdaccio holding the tarballs; with `-- <command>` it runs the command against it and stops (Node ≥ 24).
- `scripts/smoke-consumer.mjs` — install, import, typecheck and run bins from a clean consumer.
