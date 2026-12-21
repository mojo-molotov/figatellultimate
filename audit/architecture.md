# Architecture & Maintainability Audit

## 1. Repository Inventory

Source vs. test footprint (excluding `node_modules`, `dist`, `.next`, `.turbo`, `.tmp`, `coverage`, `allure-results`, `.content-collections`, `.figatellultimate`):

| Area | Source Files | Source Lines | Test Files | Test Lines |
| --- | ---: | ---: | ---: | ---: |
| `packages/cli` | 25 | 5,704 | 24 | 4,389 |
| `packages/codegen` | 20 | 4,083 | 12 | 3,001 |
| `packages/content-collections` | 23 | 3,887 | 18 | 2,452 |
| `packages/core` | 46 | 9,314 | 32 | 5,936 |
| `packages/create-figatellultimate` | 8 | 966 | 7 | 607 |
| `packages/dismiss` | 4 | 267 | 1 | 47 |
| `packages/facets` | 41 | 6,250 | 20 | 4,640 |
| `packages/fs-node` | 6 | 497 | 3 | 303 |
| `packages/messages` | 8 | 886 | 3 | 465 |
| `packages/next16` | 49 | 9,950 | 22 | 4,462 |
| `packages/pagefind` | 3 | 496 | 4 | 619 |
| `packages/scaffold` | 28 | 4,387 | 15 | 2,001 |
| `packages/search` | 12 | 2,776 | 15 | 2,906 |
| `packages/site` | 15 | 4,022 | 16 | 2,738 |
| `packages/themes` | 22 | 4,476 | 1 | 837 |
| `packages/toc` | 2 | 450 | 1 | 402 |
| `packages/ui` | 51 | 9,909 | 45 | 7,136 |
| `packages/use-intl` | 6 | 623 | 6 | 296 |
| `packages/visual-effects` | 15 | 1,905 | 16 | 1,540 |
| `examples/next` | 90 | 18,733 | 0 | 0 |
| `tooling` | 46 | 9,553 | 56 | 6,628 |
| `.github` | 23 | 2,417 | 0 | 0 |

## 2. Package Roles & Manifest Summary

Every package under `packages/` declares a `figatellultimate.role` enforced by both `tooling/boundaries/eslint.ts` and `tooling/boundaries/depcruise.ts` (derived from `tooling/boundaries/roles.ts`):

| Package | Version | Visibility | Role | `dependencies` | `peerDependencies` |
| --- | --- | --- | --- | ---: | ---: |
| `@figatellultimate/core` | `0.1.0` | public | `core` | 0 | 0 |
| `@figatellultimate/dismiss` | `0.0.0` | private | `runtime` | 0 | 1 |
| `@figatellultimate/facets` | `0.1.0` | public | `runtime` | 2 | 2 |
| `@figatellultimate/search` | `0.1.0` | public | `runtime` | 4 | 2 |
| `@figatellultimate/site` | `0.1.0` | public | `runtime` | 2 | 0 |
| `@figatellultimate/toc` | `0.1.0` | public | `runtime` | 0 | 0 |
| `@figatellultimate/content-collections` | `0.1.0` | public | `adapter` | 11 | 3 |
| `@figatellultimate/fs-node` | `0.1.0` | public | `adapter` | 1 | 0 |
| `@figatellultimate/pagefind` | `0.1.0` | public | `adapter` | 2 | 0 |
| `@figatellultimate/themes` | `0.1.0` | public | `adapter` | 0 | 0 |
| `@figatellultimate/ui` | `0.1.0` | public | `adapter` | 5 | 2 |
| `@figatellultimate/use-intl` | `0.1.0` | public | `adapter` | 0 | 3 |
| `@figatellultimate/visual-effects` | `0.1.0` | public | `adapter` | 1 | 2 |
| `@figatellultimate/next16` | `0.1.0` | public | `kit` | 11 | 4 |
| `@figatellultimate/cli` | `0.1.0` | public | `tooling` | 9 | 0 |
| `@figatellultimate/codegen` | `0.1.0` | public | `tooling` | 3 | 0 |
| `@figatellultimate/messages` | `0.1.0` | public | `tooling` | 2 | 0 |
| `@figatellultimate/scaffold` | `0.1.0` | public | `tooling` | 3 | 0 |
| `create-figatellultimate` | `0.1.0` | public | `tooling` | 3 | 0 |

### Strengths

- **Ports & adapters purity:** `@figatellultimate/core` has zero runtime dependencies and zero peer dependencies, with strict internal layering (`shared -> declarations -> paths -> messages -> content -> config.ts, index.ts`).
- **Dual enforcement:** Rules live in one source of truth (`tooling/boundaries/roles.ts`) and run in both ESLint and `dependency-cruiser`, backed by negative fixtures in `tooling/boundaries/__tests__/fixtures/`.
- **Clean publishing contracts:** Packages use `"type": "module"`, `"sideEffects": false`, `"engines": { "node": ">=24" }`, strip internal `@figatellultimate/source` conditions via `publishConfig.exports`, and verify tarballs with `publint --strict && attw --pack . --profile esm-only`.
- **Zero circular dependencies and zero dead code** across all 19 packages (verified live with `depcruise` and `knip`).

## 3. Maintainability Findings

### [Low] Large Monolith Files (> 1,000 lines)

Several files are notably large and combine multiple responsibilities, which increases review and merge-conflict cost:

**Shipped packages (`packages/`):**

| Lines | File |
| ---: | --- |
| 1,393 | `packages/site/src/index.ts` |
| 1,381 | `packages/search/src/react/search-box.tsx` |
| 1,011 | `packages/next16/src/kit/routes.ts` |
| 982 | `packages/core/src/content/assemble.ts` |
| 917 | `packages/core/src/declarations/collection.ts` |
| 892 | `packages/site/src/blog.ts` |
| 885 | `packages/cli/src/main.ts` |
| 863 | `packages/ui/src/navbar.tsx` |
| 846 | `packages/core/src/config.ts` |

**Example app & tooling (`examples/next/`, `tooling/`):**

| Lines | File |
| ---: | --- |
| 5,066 | `examples/next/scripts/browse.ts` |
| 2,249 | `examples/next/scripts/verify.ts` |
| 1,803 | `tooling/benchmarks/report.ts` |
| 1,306 | `tooling/reports-index.ts` |

**Recommendation:** Prioritize splitting `examples/next/scripts/browse.ts` (already partially modularized into `browse-*.ts`) and `examples/next/scripts/verify.ts`, followed by `packages/site/src/index.ts` and `packages/search/src/react/search-box.tsx` when touched for feature work.

### [Low] Known Boundary-Rule Bypass: `globalThis.process`

Documented directly in `tooling/boundaries/roles.ts`: ESLint's `no-restricted-globals` catches bare `process` in universal (`core`/`runtime`) packages, but does **not** catch `globalThis.process`. A quick repository-wide grep found **zero** current occurrences of `globalThis.process` in `packages/`, `examples/next/`, or `tooling/`.

**Recommendation:** Add a `no-restricted-syntax` or `no-restricted-properties` rule matching `globalThis.process` in `tooling/boundaries/eslint.ts` to close the gap permanently.

### [Info] Build-Script Supply Chain Allowlist

`pnpm-workspace.yaml` explicitly blocks install scripts for `esbuild`, `@parcel/watcher`, and `@swc/core`, allowing only `isolated-vm: true` (required to compile its native addon for isolated MDX expression evaluation). That same rationale is mirrored in `packages/create-figatellultimate/src/install.ts`.
