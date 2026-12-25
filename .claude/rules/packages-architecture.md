---
paths:
  - packages/*/src/**
  - tooling/boundaries/**
  - .dependency-cruiser*.mjs
---

# Packages architecture & boundaries

- **DX layer, ports & adapters**: delegate generic content processing behind replaceable ports; core never imports adapters, does no I/O, and never reads `process` (`tooling/boundaries/roles.ts`, ESLint, `pnpm depcruise`).
- **Composition, validation & silence**: compose pure functions rather than subclassing; validate and freeze config in `define*` builders; expose test seams as explicit documented parameters; libraries return `Result` values (`packages/core/src/shared/result.ts`: `andThen`, `combine`) and never print to console (CLI only, enforced by `no-console`); throw only on programming errors or invalid config (`@throws`).
- **UI vs decorative effects**: `@figatellultimate/ui` holds minimal `data-slot` primitives styled by `--fig-*` tokens; decorative mechanics live in `@figatellultimate/visual-effects`; themes and apps control appearance.
- **Fix boundary violations structurally**: never silence dependency-cruiser or ESLint boundary errors with exceptions — move pure code down, introduce a narrow port interface, or invert the dependency, and mirror userland rules in scaffold configs.
- **Dead-code blind spot**: `pnpm knip` treats test files as entry points, so `tooling/__tests__/workspace.test.ts` enforces that every `tooling/` module has an external caller in the same PR.
- **Next.js**: before changing Next.js integration (`packages/next16`, `examples/next`), read the installed guides in `examples/next/node_modules/next/dist/docs/`.

See `.claude/skills/code-comments/SKILL.md` for headers/JSDoc, `.claude/skills/honest-errors/SKILL.md` for diagnostics, and `.claude/skills/architecture-review/SKILL.md` for structural reviews.
