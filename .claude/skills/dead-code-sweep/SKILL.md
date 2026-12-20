---
name: dead-code-sweep
description: Use this skill whenever sweeping unused exports, files, or dependencies after a restructuring, using knip and repository searches as evidence.
---

# Dead Code Sweep

Remove dead code safely and only with corroborating evidence.

## Rules

1. **Run `pnpm knip` first** and inspect every reported unused file, export, type, or dependency.
2. **Corroborate with a repo-wide search:** remove code only when both `knip` and a search across source, tests, scripts, and configs agree it is unused.
3. **Protect public APIs:** never remove an exported symbol from a public package entry (`packages/*/package.json`) without following the deprecation and SemVer policy in `docs/operations/releases.md`.
4. **Do not hide problems:** avoid broadening `knip.config.ts` ignore rules unless the entry is genuinely invoked externally (document why).
5. **Verify after removal:** re-run `pnpm knip`, typecheck, and the relevant tests before pushing.
