---
name: boy-scout-rule
description: Use this skill whenever implementing features, fixing bugs, or reviewing code to make small, safe quality improvements within the nearby blast radius without expanding task scope.
---

# Boy Scout Rule

> "Leave the campground cleaner than you found it."

Make incremental, low-risk improvements in the files you already touch while keeping the user's primary change central.

## What to Improve

- Remove dead code (commented blocks, unused functions) and unused imports/variables
- Fix linting and formatting issues in files you touch
- Improve unclear naming (`x`, `temp`, `data` -> descriptive names)
- Add missing explicit type annotations (required by `isolatedDeclarations` in `packages/*`)
- Extract magic numbers into named constants
- Simplify complex logic and update outdated comments
- Consolidate local duplication within the blast radius

## What NOT to Do

- Massive unrelated refactors or fixing an entire file outside the touched region
- Behavior changes without tests
- Breaking changes without tests
- Premature optimization
- Touching pre-existing unrelated local modifications

## Process

1. **Before changes:** read the file and note obvious nearby defects.
2. **Make primary changes:** implement the requested feature/fix and tests.
3. **Apply bounded improvements:** clean up only what sits near your diff.
4. **Run repository verification:** `pnpm exec prettier --write <files>`, `pnpm exec eslint --max-warnings 0 <files>`, relevant `pnpm exec vitest run <tests>`, `pnpm exec knip` (or `pnpm check` for broader changes).
5. **Disclose in the commit message:** list boy-scout cleanups explicitly under a short section (following `.claude/skills/commits/SKILL.md`).

## Example Commit Message

```text
fix(search): tighten radius filter validation

- Validate positive radius input before filtering
- Add regression test for zero and negative radii

Boy Scout improvements:
- Extract DEFAULT_RADIUS constant
- Remove unused import in search helper
```

## Critical Rules

- Stay inside the nearby blast radius and pair with `.claude/skills/scope-guard/SKILL.md`.
- Prioritize readability over cleverness.
- Never silently mix unrelated behavioral changes into a cleanup commit.
- Ask for review before attempting larger refactors.

## Checklist

- [ ] Removed dead code and unused imports in touched lines
- [ ] Fixed formatting and lint warnings in touched files
- [ ] Improved unclear names and extracted magic numbers nearby
- [ ] Updated outdated comments
- [ ] Relevant tests, lint, and type checks pass
- [ ] Disclosed cleanups in the commit message
