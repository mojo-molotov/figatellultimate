---
name: change-sync
description: Use this skill whenever changing behavior, CLI flags, exports, or policies so code, tests, comments, READMEs, examples, skills, and docs stay aligned in the same change.
---

# Change Synchronization

Whenever behavior changes, update every artifact describing the old behavior in the same pull request.

## Checklist

1. Search the repository for every reference to the changed behavior, flag, export, slot, or file path.
   Search for the old way of doing it too, not only for its name: when a command replaced boarding by hand, two skills still gave the steps by hand, or its old arguments.
2. Update or remove stale comments, JSDoc, `README.md` entries, skills under `.claude/skills/`, and `examples/next/public/skills/`.
3. Update or add tests matching the new contract (including `tooling/__tests__/repo-skills.test.ts`, `tooling/__tests__/skills.test.ts`, `tooling/__tests__/readmes.test.ts`, and `tooling/__tests__/docs.test.ts` when applicable).
4. Include a changeset under `.changeset/` whenever any file under `packages/*` changes (empty changeset for test-only changes).
5. Run the relevant verification commands locally before pushing.
