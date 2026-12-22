# 0002. Gitflow, Conventional Commits, and Changesets

- **Status:** Accepted
- **Date:** 2026-12-20

## Context

The repository publishes multiple npm packages from a monorepo while continuously validating CI, browser behavior, scaffolding, and conformance. Direct pushes or unversioned package edits risk breaking consumers and losing release traceability.

## Decision

- Use `dev` as the integration branch and `main` as the released branch. Contributors open pull requests from topic branches (`feature/*` or `fix/*`, in lowercase letters, digits, and hyphens) targeting `dev`, squash-merged into a `train/<date>` branch, which is reviewed whole and joins `dev` by merge commit.
- Require Conventional Commits so history stays readable and release automation can classify changes.
- Require a Changeset (`.changeset/<slug>.md`) whenever a pull request modifies a published package under `packages/*`, enforced by CI.
- Guard released styling APIs (`data-slot` attributes and CSS tokens) with `tooling/styling-breaks.ts` so removals require a breaking changeset.

## Consequences

- `main` always reflects released versions; `dev` stays releasable and continuously checked.
- Pull requests touching `packages/*` must carry version-bump intent alongside the code change.
- Automated gitflow checks in CI reject non-conforming branch targets.
