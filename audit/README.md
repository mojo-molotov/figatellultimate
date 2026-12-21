# figatellultimate — Repository Audit Report

- **Date:** 2026-12-20
- **Branch:** `feature/site-workflow-guide` (HEAD `c49fad33c9d4`)
- **Scope:** Full independent audit of the monorepo (`packages/*`, `examples/next`, `tooling/`, `.github/`, and root configuration). Conducted without using any existing skills inside the repository.

## Executive Summary

`figatellultimate` is an exceptionally well-engineered TypeScript monorepo (~105k LOC source across 19 packages, `examples/next`, `tooling`, and `.github`; ~53k LOC tests across 300+ test files). Its architectural discipline, strict TypeScript configuration, dependency-boundary enforcement, and CI supply-chain hardening are well above industry average.

- **Critical / High vulnerabilities found:** **0**
- **Medium findings:** **2** (`release.yml` coupling to `.claude/skills/`, and `examples/next` lint/knip coverage gap)
- **Low / Informational findings:** **7** (Windows shell quoting edge cases, known `globalThis.process` lint limitation, monolith files > 1,000 LOC, defense-in-depth checks in `fs-node`/`pagefind`/`core`, per-expression `isolated-vm` overhead trade-off, and local workspace hygiene)

## Audit Scorecard

| Area | Rating | Summary |
| --- | --- | --- |
| **Architecture & Boundaries** | Strong | Role-based layering enforced by both ESLint and dependency-cruiser; zero cycles; pure `core` with 0 dependencies. |
| **Type Safety & Code Quality** | Strong | `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `isolatedDeclarations`; only 13 `eslint-disable` comments in shipped code; 0 `TODO`/`FIXME`/`HACK` markers. |
| **Security & Supply Chain** | Good | SHA-pinned Actions, Socket firewall, offline Docker scanners (Semgrep, zizmor, Qlty), CodeQL, `isolated-vm` sandboxing. |
| **CI/CD & Release Engineering** | Good | Strong OIDC trusted publishing and matrix testing; notable coupling where `release.yml` runs scripts inside `.claude/skills/npm-release/scripts/`. |
| **Maintainability** | Fair–Good | Very clean small modules overall, with a handful of large files (`browse.ts` 5,066 lines, `verify.ts` 2,249 lines, `site/src/index.ts` 1,393 lines, `search-box.tsx` 1,381 lines). |

## Live Verification Checks Run

All static checks below were executed directly (invoking local binaries from `node_modules/.bin/`) and passed:

| Check | Command | Result |
| --- | --- | --- |
| Dependency boundaries (workspace) | `./node_modules/.bin/depcruise packages tooling --config .dependency-cruiser.mjs` | Pass (0 violations; 729 modules, 2,008 deps) |
| Dependency boundaries (example) | `./node_modules/.bin/depcruise examples/next --config .dependency-cruiser.example.mjs` | Pass (0 violations; 134 modules, 211 deps) |
| Dead code / unused exports | `./node_modules/.bin/knip` | Pass (0 issues across 19 packages + root) |
| Root TypeScript check | `./node_modules/.bin/tsc --noEmit -p tsconfig.check.json` | Pass (0 errors) |
| Formatting | `./node_modules/.bin/prettier --check .` | Pass (all matched files formatted) |

> **Note:** Running `pnpm <script>` inside the sandbox stalled on `~/.npmrc` permission restrictions (`EPERM`), so verification commands were executed directly via `./node_modules/.bin/`. Full `turbo run test`, `pnpm lint`, `pnpm build`, and `pnpm test:cli` were not executed in this sandbox pass.

## Report Index

1. [Architecture & Maintainability](architecture.md) — Repository inventory, role boundaries, package manifest summary, largest files / monolith hotspots.
2. [Security & Supply Chain](security.md) — `isolated-vm` sandboxing, subprocess/shell handling, path traversal & filesystem safety, CI/CD security posture.
3. [Code Quality, CI/CD & Remediation Roadmap](quality-and-ci.md) — Static check coverage gaps, `release.yml` coupling, lint suppressions, local workspace hygiene, and prioritized action items.
