---
paths:
  - CLAUDE.md
  - AGENTS.md
  - REVIEW.md
  - .claude/rules/*.md
  - .claude/skills/*/SKILL.md
  - tooling/__tests__/repeated-mistakes.test.ts
---

# Rule-to-enforcement map

Any mistake class occurring twice (including a correction for an unenforced prose rule) is encoded at the highest level that works and proven to fail on a real past occurrence before merging:

1. **Architecture**: one owner, hidden internals, generated single source of truth, delete old copies agents could imitate.
2. **Types**: make invalid states unrepresentable (`strictTypeChecked`, no type assertions).
3. **Lint or CI check**: error message names the replacement; ratchet if common; any inline exception carries reason, expiry date, and human approval.
4. **Behavior test**: regression or repository invariant test running identically locally and in CI.
5. **Docs / agent rules**: last resort, for judgment calls, commands, and maintainer policy only.

## Remaining rules and their enforcement

| Rule (from `CLAUDE.md` and `.claude/rules/`) | Level | Enforcing check or reason it stays prose |
| --- | --- | --- |
| No agent, LLM, or model API in CI; pinned Actions SHAs and Docker digests | CI / Test | `tooling/__tests__/github-actions.test.ts`, `pnpm scan:workflows` |
| No direct push to `main` or `dev`, no `--force`, branch prefixes, merge-train flow | Hook / CI | `tooling/git-hooks.ts`, `tooling/gitflow.ts`, `tooling/train-merge.ts`, `tooling/main-merge.ts` |
| Zero-execution repo (no hooks, MCP servers, or agent settings) | CI / Test | `tooling/agent-code.ts` (`pnpm scan:agents`), `tooling/__tests__/agent-code.test.ts` |
| No `pnpm.overrides`; `allowBuilds` pinned to reviewed allowlist; typed tooling/skill scripts | CI / Test | `tooling/__tests__/workspace.test.ts` |
| Package role boundaries, no cycles, no `process` in universal code, no `console` in libraries, no DOM queries in React, own handler composition, no Node imports in browser tests, no type assertions | Architecture / Lint | `tooling/boundaries/roles.ts`, `tooling/boundaries/eslint.ts`, `tooling/boundaries/depcruise.ts`, `tooling/boundaries/own-handlers.ts`, `tooling/boundaries/browser-tests.ts` |
| No em dashes (U+2014) in agent Markdown docs or tooling/skill scripts | CI / Test | `tooling/__tests__/repo-skills.test.ts`, `tooling/__tests__/repeated-mistakes.test.ts`, `.claude/skills/docs-writing/scripts/slop-scan.mts` |
| American spelling in identifiers and test titles | CI / Test | `tooling/__tests__/american-spelling.test.ts` |
| No embedded issue/PR IDs in code comments, changesets, or package metadata | CI / Test | `tooling/__tests__/docs.test.ts`, `tooling/__tests__/repeated-mistakes.test.ts` |
| Shared test timeouts; no per-test/hook timeouts or short waits; no temp dirs under `src/` | CI / Test | `tooling/__tests__/timeouts.test.ts`, `tooling/__tests__/workspace.test.ts` |
| Every `tooling/` module called outside its own tests; single-skill scripts under `.claude/skills/` | CI / Test | `tooling/__tests__/workspace.test.ts` |
| `CLAUDE.md` length cap, `.claude/rules/` parity, valid links, `gh search --repo`, `git worktree` hook notice, no manual `gh pr merge`, no local-only paths on GitHub | CI / Test | `tooling/__tests__/repo-skills.test.ts` |
| Git path listings use `-z` (`diff --name-only` also uses `--no-renames`), repo-wide git uses `maxBuffer`, trailer parsing uses `-c trailer.separators=:#`, `{ mode: 0o600 }` paired with `chmodSync`, `--import` uses `file:` URLs | CI / Test | `tooling/__tests__/repeated-mistakes.test.ts` |
| Package `exports`/`publishConfig`, `tsconfig`, ESM/MIT/sideEffects, public API docs and skill sync | CI / Test | `tooling/__tests__/workspace.test.ts`, `tooling/__tests__/docs.test.ts`, `tooling/__tests__/skills.test.ts`, `tooling/__tests__/readmes.test.ts` |
| Never disable or weaken `/afk`; show `READ IT FIRST` before external scripts; never apply Anthropic guidance without asking; never merge to `main` or publish to npm without user approval | Guard / Prose (policy) | Guarded in `tooling/agent-guard.ts` and `tooling/__tests__/repo-skills.test.ts`; approval gates are human maintainer decisions |
| Answer user in English on first line; short copyable commands; write repo in English except French example content | Prose (judgment) | Conversational and multilingual editorial judgment; static checks cannot verify user-intent alignment |
| Feature = code + docs + `examples/next` demonstration (or reason why none fits) | CI / Test + Prose (judgment) | Public options are enforced by `tooling/example-public-options.ts` and `tooling/__tests__/example-docs.test.ts` (which also checks named APIs); non-option behavioral features still rely on review judgment |
| Delete leftover bad-pattern copies after recurring fixes; log measurable workflow bottlenecks on experiment issues; update local `TODO.md` | Prose (judgment) | Deciding which patterns are equivalent copies, which bottlenecks are measurable, and local task ordering require contextual judgment |
| Review findings rank by site impact (`REVIEW.md`); fix boundary issues structurally; test public contracts from outside | Prose (judgment) | Architectural and severity trade-offs cannot be reduced to a static rule without false positives |
