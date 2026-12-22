---
name: dependency-gate
description: Use this skill whenever adding, upgrading, replacing, or removing a dependency in the workspace, packages, tooling, or generated userland projects.
---

# Dependency Gate

Add a dependency only after checking what the platform and repository already provide.

## Rules

1. **Reuse existing capabilities first:** prefer Node built-ins, existing workspace packages, or already-installed tools before introducing a new package.
2. **Classify the dependency type accurately:** distinguish `dependencies`, `devDependencies`, `peerDependencies`, and optional peers; never ship dev-only tools to consumers.
3. **Check supply chain and licenses:** keep `pnpm.overrides` unused, review build scripts one by one in `pnpm-workspace.yaml`, and verify SPDX compatibility with `tooling/licenses.ts`.
   A package's name and downloads prove nothing: check its repository and its publisher, and that the name is not one letter away from another. pnpm's delay on new versions (`minimumReleaseAge`) and the refusal of install scripts stay as they are. A skill, a plugin or an MCP server goes through [agent-code-review](../agent-code-review/SKILL.md) instead.
4. **Keep changes inspectable:** verify affected manifests, `pnpm-lock.yaml`, built exports, and packed tarballs (`tooling/release/check-tarballs.mts`, `tooling/release/smoke-consumer.mts`) when packages or generated projects change.

## Related skills

- Read `secrets-hygiene` (`.claude/skills/secrets-hygiene/SKILL.md`) for artifact and package inspection checks.
- Read `npm-release` (`.claude/skills/npm-release/SKILL.md`) when publishing changes to npm.
