---
paths:
  - packages/*/package.json
  - packages/*/tsdown.config.ts
  - packages/*/src/index.ts
  - tooling/boundaries/roles.ts
---

# Package entries & workspace manifests

Manifest invariants (export condition ordering `@figatellultimate/source` first and `types` first in published non-CSS entries, `publishConfig.exports` parity, ESM/MIT/`sideEffects`/`files`/`engines`/`repository`/standard scripts, `tsconfig.json`, `workspace:*` internal deps, and no cross-package relative source imports) are checked by `tooling/__tests__/workspace.test.ts` and `tooling/__tests__/agent-file-rules.test.ts`.

- **Subpath exports**: add the entry in `tsdown.config.ts`, document the header/JSDoc, and update the package README entries table (for multi-entry packages).
- **New packages**: also wire `"figatellultimate": { "role": ... }`, `BROWSER_PACKAGES` if UI, coverage include if pure, scaffolder versions (`tooling/scaffold-versions.ts`) if scaffolded, package + root README rows (`readmes.test.ts`), and `examples/next/public/skills/use-figatellultimate/` (`skills.test.ts`).
- **Resolution & cache pitfalls**: add `dependsOn: ["<pkg>#build"]` in `turbo.json` when tests load a package natively from `node_modules`; keep `tooling/sources.ts` Vite aliases rather than Vitest `resolve.conditions`.
- **Quick verification**: `pnpm vitest run --project tooling workspace agent-file-rules readmes`, `pnpm --filter <pkg> build && pnpm --filter <pkg> lint:package`, `pnpm knip && pnpm depcruise`.
