# Dependency update policy

How dependencies and GitHub Actions are kept up to date, tested, and merged in figatellultimate. Configuration lives in [`.github/dependabot.yml`](../../.github/dependabot.yml) and is verified by `tooling/__tests__/github-actions.test.ts`.

## Cadence and grouping

- **Schedule:** weekly Dependabot checks targeting `dev`.
- **Cooldown:** new npm package releases wait **7 days** before being proposed so compromised releases are usually caught first.
- **Grouping:**
  - Root npm `dev-updates`: development `minor` and `patch` updates share one PR, excluding `playwright` (kept aligned with `examples/next/ocarina` and workflow CI images).
  - Root npm `prod-patch`: production `patch` updates share one PR; production `minor` updates and all `major` updates stay individual.
  - GitHub Actions `actions`: `minor` and `patch` updates share one PR; `major` updates stay individual because they can break workflows.
  - `wait-pages-artifact`, `uv` (`examples/next/ocarina`), and `docker` updates stay ungrouped.
  - Security updates remain outside version-update groups and bypass the 7-day cooldown.
- **Scopes & commit prefixes:**
  - Root npm packages: `build(<scope>)`
  - Action helper packages (`.github/actions/wait-pages-artifact`): `ci(<scope>)`
  - GitHub Actions (pinned by commit SHA with version comment beside it): updated together so the SHA and comment never drift.
- **Pinned exceptions:** `@types/node` major updates are ignored until `engines.node` (currently `>=24`) is raised, preventing code from using APIs absent from the minimum supported Node version.

## Required checks before merge

Every dependency pull request must pass the same required checks documented in [`docs/operations/branch-protection.md`](branch-protection.md):

- `Checks (lint, boundaries, dead code, packages)`
- `Security scan (code, workflows, packages)`
- `Test (ubuntu-latest, Node 24 & 26)`
- `Test (windows-latest, Node 24 & 26)`
- `Gitflow (branch rules)`

## Major update checklist

Before merging a major dependency bump:

1. Read the upstream migration guide and breaking changes list.
2. Confirm compatibility with `engines.node` (`>=24`) and Next.js 16 / React peer constraints.
3. Verify affected public packages build cleanly and pass `pnpm lint:packages` (`publint` + `attw`).
4. Check whether the bump affects any published package's runtime or types; if so, include a changeset under `.changeset/`.
5. Check bundle sizes with `pnpm bundle:size` if the package ships in browser bundles.

## Security updates (expedited path)

GitHub security updates **bypass the 7-day cooldown**. A security update may still wait when the version is only days old, scanners have no data on it yet and the vulnerability does not affect this project. Record the reason, exposure, checks performed and date for reconsideration on the pull request, as the [Dependabot procedure](../../.claude/skills/dependabot/SKILL.md) requires. When a high or critical advisory affects a runtime dependency:

1. Prioritize reviewing and merging the security update pull request as soon as required CI checks pass.
2. Follow [`SECURITY.md`](../../SECURITY.md) for privately reported vulnerabilities and [`docs/operations/releases.md`](releases.md) if a patched npm release is needed immediately.
