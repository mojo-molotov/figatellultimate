---
name: dependency-gate
description: What a dependency of figatellultimate must pass before it is added, replaced or removed, and the commands that check it. Use this skill whenever adding, upgrading, replacing or removing a dependency in the workspace, a package, the tooling or the projects the scaffolder generates.
---

# Dependency gate

A published package's dependency reaches every user of the library, and `@figatellultimate/core` has none: adding one there needs a measured reason. Beyond `CLAUDE.md` ("Typing and tooling": no overrides, build scripts reviewed one by one):

- **License:** `tooling/licenses.ts`.
- **What ships:** `tooling/release/check-tarballs.mts` and `tooling/release/smoke-consumer.mts`, when a package's or a generated project's dependencies change.
- **Versions** are Dependabot's to raise (the dependabot skill).
