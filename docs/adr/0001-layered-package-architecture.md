# 0001. Layered package architecture

- **Status:** Accepted
- **Date:** 2026-12-20

## Context

figatellultimate ships 19 workspace packages covering pure domain logic, filesystem adapters, content compilation, search indexing, site assembly, React UI, themes, Next.js integration, and CLI/scaffolding tools. Without explicit boundaries, runtime globals (`process`, `node:*`) and framework imports leak into pure packages and create circular dependencies.

## Decision

Organize packages into strict directional layers enforced automatically in CI by `pnpm depcruise` (`.dependency-cruiser.mjs` for `packages` and `tooling`, `.dependency-cruiser.example.mjs` for `examples/next`):

- Pure core and utilities (`core`, `messages`, `toc`, `facets`, `dismiss`) avoid Node.js globals (including `globalThis.process`).
- Node/tooling adapters (`fs-node`, `content-collections`, `pagefind`, `codegen`, `cli`, `scaffold`, `create-figatellultimate`) sit above the pure layer.
- Presentation and framework integration (`ui`, `themes`, `visual-effects`, `search`, `use-intl`, `site`, `next16`) compose the lower layers without introducing upward or cyclic imports.

## Consequences

- Pure packages remain testable and portable across runtimes and bundlers.
- Any boundary violation fails `pnpm depcruise` in CI before merge.
- Adding a new package requires updating `.dependency-cruiser.mjs` rules and `.github/CODEOWNERS` as needed.
