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
- **Figures, dead ends and readings that only language models use**: `.ai/wiki/` (the llms-wiki skill).

## What belongs in `docs/`

| Folder | Holds |
| --- | --- |
| `contributing/` | what a contributor or a maintainer does on GitHub |
| `operations/` | runbooks: releases, branch protection, dependencies |
| `guides/` | what exists and is promised or explained to users, not yet on the site |

A plan or a design note goes on its issue, a decision in the header of the module it shapes, a way of working in a skill. In December 2026, 32 of 53 files were plans, general advice or copies of the site: nothing linked to most of them, and several had become false within two days. Before adding a file, name who will open it and from which link.

## Architecture documentation rule (never stale)

Do **not** create or hand-edit a static `docs/architecture.md`.

Architecture tables and the Mermaid dependency flow diagram are generated from live `packages/*/package.json` manifests and `dependency-cruiser` output by `tooling/dependency-graphs.ts` (`pnpm graphs`):

- `files/architecture.md` — Markdown package table + dynamic Mermaid `flowchart LR`
- `files/graphs.json` — raw graph data
- `files/*.svg` — interactive workspace and per-package SVG graphs

Whenever package roles, manifests, or boundaries change, run `pnpm graphs` (CI publishes automatically via `.github/workflows/graphs.yml`).

## Checklist before merging doc changes

1. Place new internal docs in the matching subdirectory and link them from `docs/README.md` (`tooling/__tests__/docs.test.ts` checks the folders and the links).
2. Verify all relative Markdown links after any move (`CONTRIBUTING.md`, `docs/**`).
3. Keep files formatted with Prettier and verify `tooling/__tests__/skills.test.ts`, `tooling/__tests__/readmes.test.ts`, and `tooling/__tests__/dependency-graphs.test.ts` pass if touched.
