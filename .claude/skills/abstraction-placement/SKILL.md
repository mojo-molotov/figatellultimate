---
name: abstraction-placement
description: Use this skill whenever auditing or refactoring where helpers and abstractions live across layers, especially when upper layers work around overly low-level code.
---

# Abstraction Placement

Place shared abstractions at the layer justified by real usage — neither piled too low nor hoisted prematurely.

## Signals of misplaced abstractions

- Upper layers repeatedly combine the same low-level primitives or work around missing options.
- Multiple packages or `examples/next` reimplement the same transformation locally.
- Lower-level helpers import concepts belonging to a higher layer.

## Rules

1. **Start with real callers:** inspect `examples/next` and package consumers before proposing moves.
2. **Hoist only when shared and stable:** leave single-use or speculative abstractions local.
3. **Preserve behavior and public contracts:** keep exports compatible and cover moves with tests.
4. **Respect layer boundaries:** check package roles in `tooling/boundaries/roles.ts` and never introduce cycles.

## Related skills

- Read `architecture-review` (`.claude/skills/architecture-review/SKILL.md`) for broader reviews.
- Read `layer-boundaries` (`.claude/skills/layer-boundaries/SKILL.md`) when fixing forbidden imports.
