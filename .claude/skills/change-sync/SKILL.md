---
name: change-sync
description: Use this skill whenever changing behavior, CLI flags, exports, or policies so code, tests, comments, READMEs, examples, skills, and docs stay aligned in the same change.
---

# Change Synchronization

Whenever behavior changes, update every artifact describing the old behavior in the same pull request.

## Checklist

1. Search the repository for every reference to the changed behavior, flag, export, slot, or file path.
   Look for what reads the same data as well. Once the content source forgot excluded files, `migrate` renamed every file but those and reported success.
   Search for the old way of doing it too, by each word it was made of, its options included. When a command replaced boarding by hand, two skills still gave the steps by hand. When another replaced the merge, `gh pr merge` was searched, and a skill that named only `--match-head-commit` was missed; the next one missed that same sentence again, this rule read. So once the old way must not come back, a test refuses it in every text, as `tooling/__tests__/repo-skills.test.ts` does for a merge by hand.
   An answer the site gives is checked in two places: `verify.ts` reads the built files at every pull request, `browse*.ts` the running site once a week. The media type of `ard.json` was updated in the first alone, and the weekly run broke on every system.
2. Update or remove stale comments, JSDoc, `README.md` entries, skills under `.claude/skills/`, and `examples/next/public/skills/`.
   An option handed to a tool means what that tool reads in it: `exclude: 'drafts'` is a whole folder to Content Collections, and was one path to our own copy of the rule. Read how the tool's own code applies it, and test the short form, a pattern that names a folder and a hidden file: the first correction covered the short form alone, and the next review found the two others.
3. Update or add tests matching the new contract (including `tooling/__tests__/repo-skills.test.ts`, `tooling/__tests__/skills.test.ts`, `tooling/__tests__/readmes.test.ts`, and `tooling/__tests__/docs.test.ts` when applicable).
4. Include a changeset under `.changeset/` whenever any file under `packages/*` changes (empty changeset for test-only changes).
5. Run the relevant verification commands locally before pushing.
