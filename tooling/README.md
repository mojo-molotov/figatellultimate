# Repository checks

Run `pnpm check` from the repository root to verify a change. For a narrower check, choose a script in [package.json](../package.json).

When a check fails, read the rule in the script’s header and the cases in [its tests](__tests__/). For an import violation, first check the [package roles and allowed dependencies](boundaries/roles.ts).
