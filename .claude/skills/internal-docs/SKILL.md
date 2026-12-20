---
name: internal-docs
description: Use this skill whenever organizing, writing, or maintaining internal repository documentation under docs/ without duplicating public site docs or hand-maintaining generated architecture files.
---

# Internal documentation (`docs/`)

Use this skill whenever adding, moving, or updating repository documentation for contributors and maintainers.

## Where documentation belongs

- **End-user / public site docs** (published on Vercel): `examples/next/content/pages/docs/`.
- **Internal repository docs** (contributors, maintainers, operations): `docs/`.
- **Package-level API & usage**: `packages/<name>/README.md` (checked by `tooling/__tests__/readmes.test.ts`).

## Folder layout under `docs/`

```text
docs/
  README.md          # Index and boundary between internal docs/ and public site docs
  adr/               # Immutable Architecture Decision Records (0000-template + numbered records)
  contributing/      # Contributor workflows (good-first-issues, triage)
  operations/        # CI, branch protection, dependencies, releases & runbooks
  guides/            # Internal or staging guides not yet published on the docs site
```

## Architecture documentation rule (never stale)

Do **not** create or hand-edit a static `docs/architecture.md`.

Architecture tables and the Mermaid dependency flow diagram are generated from live `packages/*/package.json` manifests and `dependency-cruiser` output by `tooling/dependency-graphs.ts` (`pnpm graphs`):

- `files/architecture.md` — Markdown package table + dynamic Mermaid `flowchart LR`
- `files/graphs.json` — raw graph data
- `files/*.svg` — interactive workspace and per-package SVG graphs

Whenever package roles, manifests, or boundaries change, run `pnpm graphs` (CI publishes automatically via `.github/workflows/graphs.yml`).

## Checklist before merging doc changes

1. Place new internal docs in the matching subdirectory and link them from `docs/README.md`.
2. Verify all relative Markdown links after any move (`CONTRIBUTING.md`, `docs/**`).
3. Keep files formatted with Prettier and verify `tooling/__tests__/skills.test.ts`, `tooling/__tests__/readmes.test.ts`, and `tooling/__tests__/dependency-graphs.test.ts` pass if touched.
