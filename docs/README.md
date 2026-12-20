# Internal repository documentation

This folder holds **internal documentation for contributors and maintainers** (governance, architecture decisions, operations, and triage).

> **Public user documentation** (installation, configuration, API reference, and tutorials published on Vercel) lives in [`examples/next/content/pages/docs/`](../examples/next/content/pages/docs/), not here.

## Architecture (generated — never hand-edited)

Architecture tables and the Mermaid dependency flow diagram are **generated automatically** from `packages/*/package.json` and `dependency-cruiser` by `tooling/dependency-graphs.ts` (`pnpm graphs`) and published on every push to `dev`:

- [Live dependency graphs & generated architecture](https://mojo-molotov.github.io/figatellultimate/graphs/)
- [Generated `architecture.md`](https://mojo-molotov.github.io/figatellultimate/graphs/files/architecture.md)
- [Raw `graphs.json`](https://mojo-molotov.github.io/figatellultimate/graphs/files/graphs.json)

## Contents

### Architecture decisions (`adr/`)

- [`adr/README.md`](adr/README.md) — when an ADR is required, lifecycle, and index
- [`adr/0000-template.md`](adr/0000-template.md) — ADR template
- [`adr/0001-layered-package-architecture.md`](adr/0001-layered-package-architecture.md) — layered package architecture
- [`adr/0002-gitflow-and-changesets.md`](adr/0002-gitflow-and-changesets.md) — gitflow, Conventional Commits, Changesets
- [`adr/0003-studio-architecture.md`](adr/0003-studio-architecture.md) — figatellultimate Studio architecture (`Proposed`)

### Contributing (`contributing/`)

- [`contributing/agent-workflows.md`](contributing/agent-workflows.md) — rules for agent runs, handoffs, backlog-only mode, and skill authoring
- [`contributing/good-first-issues.md`](contributing/good-first-issues.md) — selection and preparation rules for `good first issue`
- [`contributing/planning.md`](contributing/planning.md) — milestones, tracking issues, waves, priorities (`P0`–`P3`), evidence levels, and backlog limits
- [`contributing/triage.md`](contributing/triage.md) — triage routine, labels, and reversible stale policy

### Operations (`operations/`)

- [`operations/branch-protection.md`](operations/branch-protection.md) — required CI checks and versioned GitHub API snapshots
- [`operations/dependencies.md`](operations/dependencies.md) — Dependabot cadence, cooldown, major checklist, and security path
- [`operations/releases.md`](operations/releases.md) — SemVer/deprecation policy, rollback, and partial-publication recovery
- [`operations/reports-audit.md`](operations/reports-audit.md) — custom reports hierarchy, navigation/tabs evaluation, and accessibility audit

### Guides (`guides/`)

- [`guides/adopt-existing-nextjs.md`](guides/adopt-existing-nextjs.md) — integrating or removing figatellultimate in an existing Next.js 16 app
