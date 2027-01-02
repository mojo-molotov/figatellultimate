# Releases, versioning, and recovery runbooks

Policies and operational runbooks for versioning, deprecating, rolling back, and recovering npm releases of figatellultimate's 18 public packages (`packages/dismiss` is private and bundled).

## Pre-release audit decision

Before considering or starting a release, the maintainer decides whether to run a repository audit first (`.claude/skills/repo-audit/SKILL.md`). Running `repo-audit` is always a **maintainer decision**, never an automated CI agent job (no coding agent or LLM runs in CI).

| Audit level | When to choose it |
| --- | --- |
| **None (skip)** | Narrow patch release (targeted bug fix, single-area documentation or maintenance change, or routine dependency update) with no breaking changes, no public contract or workflow changes, and green `pnpm check` plus release rehearsal. |
| **Partial (`repo-audit`, selected sides)** | Release touches a few bounded areas (for example public APIs and READMEs, workflows and supply chain, or test and example flows) without a broad cross-cutting refactor; audit only the matching sides from `repo-audit`. |
| **Full (`repo-audit`, all sides)** | First public release (`0.0.0` to `0.1.0` or `1.0.0`), breaking release (`minor` pre-1.0 or `major`), wide cross-cutting changes across multiple packages, CLI, scaffolding, or workflows, or a long gap since the previous audit. |

Record the decision before release in the **Version Packages pull request description** (or the release tracking comment before approving the `npm` environment):

- **None:** state `Pre-release audit: none`, the skip reason, and the candidate commit SHA.
- **Partial or full:** state `Pre-release audit: partial (<sides>)` or `full`, the audited commit SHA, and whether all blocking findings are resolved or tracked. Keep the local `.tmp/audit/<YYYY-MM-DD>.md` report reference in the maintainer's local pre-release summary only; never cite gitignored `.tmp/` paths in GitHub PR descriptions or comments.

## Acceptance testing before publication

Keep using the [release workflow](../../.github/workflows/release.yml) in `rehearse` mode to test packed candidates without publishing. For feedback from testers without npm publishing access, share the reviewed candidate tarballs through an approved channel. Record the version and checksum of each file tested so the maintainer can compare them with the release artifacts.

Before publication, inspect the candidate log in every Verify job. The check installs the scaffolder and a fresh site through the temporary registry, compares installed candidate versions and integrity values with the packed files, then runs the production build. A partial release can use unchanged dependencies from npm. When it leaves the scaffolder out, the new site is moved to the packed versions before it is installed. Packages outside the default starter still have their individual smoke tests.

A failed command or integrity mismatch stops verification immediately. Even on success, the check holds publication for stderr, unexpected install output (including lifecycle scripts), and diagnostic lines from the scaffolder or build. Read the full output for other surprises before approving the `npm` environment. Fix the cause and rehearse again. If a notice is intentional, document why it is safe in a reviewed change that recognizes that specific output, with a test that still rejects a changed notice. Never approve a whole class of warnings. The lines known today, with the reason for each, are in `REVIEWED` of `tooling/release/candidate-site.mts`.

[npm staged publishing](https://docs.npmjs.com/staged-publishing/) is useful when a maintainer needs a final review of the exact upload. After `npm stage publish`, a maintainer with access can inspect the version and tag with `npm stage view <stage-id>` and retrieve the tarball with `npm stage download <stage-id>` for a clean install. Reject a faulty candidate. Approval with two-factor authentication publishes it immediately. Until then, ordinary users cannot install that version from the registry.

The [Changesets automation guide](https://changesets.dev/guide/automating) still warns against relying on staging in CI. Even with CLI staging support, our `changesets/action/publish` job uses trusted publishing behind the `npm` environment gate. The next job expects the versions and tags to be live. Switching to staging would require waiting for approval before registry checks and announcements.

## Semantic versioning and deprecation policy

### Public surface covered by SemVer

Every breaking change to any of the following requires a **`major`** changeset, a **`minor`** one before 1.0 (`missingBumpOf` in `tooling/package-report.ts` asks for it):

- Exported functions, components, hooks, classes, and types from any public entry point in `packages/*/package.json#exports`.
- CLI commands, flags, exit codes, and documented output formats (`@figatellultimate/cli`, `create-figatellultimate`).
- Generated module contracts under `.figatellultimate/` (`@figatellultimate/codegen`).
- Styling APIs: `data-slot` attributes and CSS custom properties checked by `tooling/styling-breaks.ts`.
- Minimum supported runtime (`engines.node`, currently `>=24`).

Backwards-compatible additions use `minor`, `patch` before 1.0, where a `minor` is announced as a change that may break; bug fixes and internal improvements that affect published output use `patch`. Test-only changes under `packages/*` use an empty changeset (`---\n---\n`).

### Deprecation process

1. **Mark & warn:** annotate deprecated APIs with `@deprecated` JSDoc explaining the replacement. The libraries print nothing: only the CLI can warn.
2. **Notice period:** keep deprecated APIs working for at least **one minor release** before removal.
3. **Removal:** remove deprecated APIs only in a `major` release, a `minor` one before 1.0, accompanied by a changeset describing the migration step.

## Choosing a response to a faulty release

| Situation                                             | Action                                         |
| ----------------------------------------------------- | ---------------------------------------------- |
| Defect is minor or fixable in minutes                 | Publish a **fix-forward `patch` release**.     |
| Published version is broken or unsafe for new users   | **Deprecate** it and move `latest` dist-tag.   |
| Only a subset of packages published or CI stalled     | Follow **partial publication recovery**.       |
| Critical regression requires immediate user fallback  | **Roll back `latest` dist-tag**, then fix fwd. |

Never rely on `npm unpublish` to fix a published release.

## Runbook: Roll back a release

1. Identify the last known-good version for each affected package (`npm view <pkg> versions --json`).
2. Point the `latest` dist-tag back to the last known-good version so new installs stop picking up the faulty release:

```sh
npm dist-tag add <pkg>@<good-version> latest
```

3. Deprecate the faulty version with a clear reason and replacement:

```sh
npm deprecate <pkg>@<bad-version> "Regression in <area>. Use <good-version> or upgrade to the next patched release."
```

4. Leave the Git tag and GitHub Release intact as historical record; mark the GitHub Release body with a warning pointing to the fallback version and tracking issue.
5. Prepare the fix on `fix/<slug>` → PR into `dev` with a `patch` changeset, then publish it as the npm-release skill says, which advances `latest`; a fix that cannot wait for `dev` goes on `hotfix/<name>`, from `main`.

## Runbook: Deprecate a bad npm release

1. Deprecate every affected package version without unpublishing:

```sh
npm deprecate <pkg>@<bad-version> "Defective release: <short reason>. Upgrade to <fixed-or-safe-version>."
```

2. If no fixed release is ready yet, repoint `latest` to the previous safe version with `npm dist-tag add <pkg>@<safe-version> latest`.
3. Communicate user guidance on the GitHub Release notes and the tracking issue: affected versions, impact, safe workaround, and target fix version.
4. Ship a fixed `patch` release the same way so `latest` moves cleanly forward.

## Runbook: Recover from a partially published release

When npm accepts only part of a monorepo release or CI stalls mid-publication:

1. **Verify registry state first** (do not blindly re-publish):

```sh
for pkg in $(node -e "const fs=require('fs'); for (const d of fs.readdirSync('packages').sort()) { const p=JSON.parse(fs.readFileSync('packages/'+d+'/package.json','utf8')); if (!p.private) console.log(p.name+'@'+p.version); }"); do
  npm view "$pkg" version 2>/dev/null || echo "MISSING: $pkg"
done
```

2. **Never overwrite an already-published version.** Compare the `MISSING` list with the release commit on `main`.
3. **Retry publication safely** for the remaining unpublished packages (via the Changesets publish workflow rerun or `pnpm exec changeset publish` from the exact release commit, which skips versions already on npm).
4. **Reconcile tags and GitHub Releases:** run `pnpm exec changeset tag` (or verify each missing `<pkg>@<version>` Git tag exists and points to the release commit) and push only missing tags (`git push --tags`). Do not force-push existing tags.
5. **Confirm `latest` dist-tags** match the intended release versions across all 18 public packages and record the recovery note on the GitHub Release.
