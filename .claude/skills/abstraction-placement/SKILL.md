---
name: abstraction-placement
description: Use this skill whenever auditing where shared behavior should live, especially when example components repeatedly compose low-level primitives, adapters work around a missing policy, or a proposed helper would cross package boundaries.
---

# Place abstractions by tracing callers

Start in `examples/next`. Pick one user-visible behavior and trace it from each caller to the lowest primitive that implements it. Record the paths, inputs, defaults, side effects and tests. Use **architecture-review** for a broader survey and **layer-boundaries** for disputed imports.

## Find the repeated decision

Look for several callers assembling the same sequence of primitives, repeating a fallback, undoing a default, or translating several flags into the same policy. Search for the inputs and observable result as well as the helper name. Check the history for fixes that had to land in several callers together.

Read the code in both directions. Does a low-level function know about one page, router or mascot? Does each caller still have to understand all the low-level mechanics? Separate the generic operation from the decision the consumer makes. List each variation that must survive the move.

## Start with the example site

```sh
rg -n 'walkerHeight|walkerTop|useReducedMotion' examples/next/components packages/ui/src
git log --oneline -- examples/next/components/strollers.ts examples/next/components/corsicamon-walk.tsx
```

- **Reuse an existing policy.** Both `examples/next/components/castagna-stroll.tsx` and `examples/next/components/corsicamon-parade.tsx` call `useReducedMotion`. The shared hydration behavior belongs in `packages/ui/src/use-reduced-motion.ts`. If a third component starts recreating the media query and initial value, compare its requirements and reuse the hook when they match.
- **Consider an example-local extraction.** Those two callers assemble viewport dimensions with `walkerHeight` before calling `walkerTop`. If the same resize bug requires editing both, consider one example helper for the common measurements. Preserve the layout viewport, the timing of the reads and the distinction between an empty path and a parade with walkers already on screen.
- **Keep a specialized decision local.** `examples/next/components/strollers.ts` chooses characters and handles overlap using supplied randomness. Keep that pure calculation free of DOM reads. Character eligibility, group timing and direction belong to the example even if several components need them.

## Decide and verify

For each candidate report **keep**, **reuse** or **move**, with the callers, shared invariant, owner and rejected alternative. Move only a stable rule with demonstrated reuse to the nearest layer that owns it. A single caller, similar syntax with different semantics, or a proposed API full of per-caller switches favors keeping the implementations local.

Before an authorized move, confirm the import direction in `tooling/boundaries/roles.ts`, check existing exports with **public-contract-safety**, and run the relevant behavior tests before and after the edit. Keep existing exports, defaults, error behavior and server/client boundaries intact. Migrate one caller at a time and remove the old helper only after checking remaining uses. Run `pnpm depcruise` and the affected browser checks. For the example above, start with `tooling/__tests__/strollers.test.ts` and `packages/ui/src/__tests__/use-reduced-motion.test.tsx`, then exercise reduced motion and resizing in the example.
