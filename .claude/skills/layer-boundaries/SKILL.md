---
name: layer-boundaries
description: Use this skill whenever adding an import across packages, fixing a dependency-cruiser or ESLint boundary error, or tightening architectural layer rules.
---

# Layer Boundaries

Treat a forbidden import as an architecture problem, never as a lint error to silence.

## Reading and extending dependency-cruiser rules

- Entry configs live at `.dependency-cruiser.mjs` (workspace packages and tooling) and `.dependency-cruiser.example.mjs` (the example app). Both delegate to `tooling/boundaries/depcruise.ts`, which derives its rules from `tooling/boundaries/roles.ts` (`discoverPackages`, `forbiddenPackagesFor`, `UNIVERSAL_ROLES`).
- `tooling/boundaries/depcruise.ts` enforces:
  - `no-circular`: zero import cycles across packages, `tooling/`, and `examples/next`.
  - `no-tests-in-shipped-code`: shipped code never imports from `__tests__`.
  - `role-boundary`: packages may only import roles permitted by `roles.ts`.
  - `universal-no-node-builtins`: universal packages cannot import Node builtins.
  - `core-layers`: lower layers in `core` (`shared`, `declarations`, `paths`, `messages`, `content`) never import upper layers, `config.ts`, or `index.ts`.
- To add or tighten a rule, update `tooling/boundaries/roles.ts` or `tooling/boundaries/depcruise.ts` and add a failing/passing fixture test under `tooling/boundaries/__tests__/`.

## Fixing a violation instead of adding an exception

1. **Move code down:** extract shared pure types or helpers into the lowest layer allowed for all callers.
2. **Introduce an interface (port):** declare the narrow contract the lower layer needs and pass the concrete implementation from the higher layer.
3. **Invert the dependency:** keep orchestration in the adapter or app layer and inject callbacks or providers into reusable runtime code.
4. **Keep scaffold parity:** when a rule guards userland apps as well as this repository, mirror the same constraint in the generated project config so drift fails in both places.

## Related skills

- Read `architecture-review` (`.claude/skills/architecture-review/SKILL.md`) for broader structural reviews.
- Read `abstraction-placement` (`.claude/skills/abstraction-placement/SKILL.md`) when deciding which package or module owns a new helper.
- Use `single-source` (`.claude/skills/single-source/SKILL.md`) when consolidating duplicated helpers into one owning layer.
