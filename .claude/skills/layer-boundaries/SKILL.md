---
name: layer-boundaries
description: Use this skill whenever adding an import across packages, fixing a dependency-cruiser or ESLint boundary error, or tightening architectural layer rules.
---

# Layer Boundaries

Treat a forbidden import as an architecture problem, never as a lint error to silence.

## Rules

1. **Read the rule before changing code:** package roles and allowed dependencies live in `tooling/boundaries/roles.ts`, enforced by ESLint and dependency-cruiser.
2. **Fix the dependency direction, not the config:** move shared pure logic down to the appropriate layer, pass an explicit interface/port parameter, or invert the dependency instead of adding an exception.
3. **Never introduce import cycles:** cycles are forbidden between packages, in `tooling/`, and in `examples/next`.
4. **Tighten conventions into checks:** when a boundary is only stated in prose, add or strengthen a rule and test it so drift fails automatically.
5. **Keep scaffold parity:** when a rule protects userland apps as well as this repository, keep both aligned.

## Related skills

- Read `architecture-review` (`.claude/skills/architecture-review/SKILL.md`) for broader structural reviews.
- Use `single-source` (`.claude/skills/single-source/SKILL.md`) when moving duplicated helpers to a single owning layer.
