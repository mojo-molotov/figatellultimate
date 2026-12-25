---
paths:
  - packages/*/package.json
  - packages/*/tsdown.config.ts
  - packages/*/src/index.ts
  - tooling/boundaries/roles.ts
---

# Package entries & workspace manifests

- **Subpath exports**: declare `@figatellultimate/source` first in `exports` (`./src/<entry>.ts` or `.css`), mirror the exact entries without `@figatellultimate/source` in `publishConfig.exports` (`workspace.test.ts`), add the entry in `tsdown.config.ts`, document the header/JSDoc, and update the package README entries table (for multi-entry packages). Stylesheet entries set `sideEffects: ["*.css"]`.
- **New packages**: include `"type": "module"`, `"license": "MIT"`, `"sideEffects"`, `"files": ["dist"]`, `"engines"`, `"figatellultimate": { "role": ... }`, standard scripts (`build`, `typecheck`, `typecheck:coverage`, `test`, `lint:package`), `tsconfig.json` extending `../../tsconfig.base.json`, `BROWSER_PACKAGES` if UI, coverage include if pure, `"workspace:*"` deps, scaffolder versions (`tooling/scaffold-versions.ts`) if scaffolded, package + root README rows, and `examples/next/public/skills/use-figatellultimate/` (`skills.test.ts`).
- **Resolution & cache pitfalls**: import workspace packages by package name (never `../../pkg/src/...`); add `dependsOn: ["<pkg>#build"]` in `turbo.json` when tests load a package natively from `node_modules`; keep `tooling/sources.ts` Vite aliases rather than Vitest `resolve.conditions`.
- **Quick verification**: `pnpm vitest run --project tooling workspace readmes`, `pnpm --filter <pkg> build && pnpm --filter <pkg> lint:package`, `pnpm knip && pnpm depcruise`.
