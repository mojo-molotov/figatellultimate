---
name: dead-code-sweep
description: Use this skill whenever sweeping unused exports, files, or dependencies after a restructuring, using knip and repository searches as evidence.
---

# Dead Code Sweep

Remove dead code safely and only with corroborating evidence.

## Rules

1. **Run `pnpm knip` first** and inspect every reported unused file, export, type, or dependency.
2. **Know knip's blind spot:** every test file is an entry point for knip, so a `tooling/` module imported only by its own test looks used. `tooling/__tests__/workspace.test.ts` ("runs every tooling module from somewhere other than its own tests") catches those, and its `PENDING_CALLER` list holds the ones still waiting: it only shrinks. A new script gets its caller (a `package.json` script, a workflow step, a skill command, a configuration) in the same pull request, never later.
3. **Corroborate with a repo-wide search:** remove code only when both `knip` and a search across source, tests, scripts, and configs agree it is unused.
4. **Protect public APIs:** never remove an exported symbol from a public package entry (`packages/*/package.json`) without following the deprecation and SemVer policy in `docs/operations/releases.md`.
5. **Do not hide problems:** avoid broadening `knip.config.ts` ignore rules unless the entry is genuinely invoked externally (document why).
6. **Verify after removal:** re-run `pnpm knip`, typecheck, and the relevant tests before pushing.
