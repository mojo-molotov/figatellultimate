---
name: change-sync
description: Use this skill whenever changing behavior, CLI flags, exports, or policies so code, tests, comments, READMEs, examples, skills, and docs stay aligned in the same change.
---

# Change Synchronization

A change updates every text that describes the old behavior, in the same pull request.

1. Search the whole repository (`git grep`) for the old name, option, default, command, slot or path, and for the sentences that describe it without naming it.
2. Update what it finds: module headers and JSDoc, the package's `README.md`, the example's pages in both languages, `examples/next/public/skills/`, `.claude/skills/`, `CLAUDE.md`, `CONTRIBUTING.md` and `docs/`.
3. Run the tests that compare those texts with the code: `pnpm vitest run --project tooling docs readmes skills`. They check names and paths, never whether a sentence is still true: reread those.
