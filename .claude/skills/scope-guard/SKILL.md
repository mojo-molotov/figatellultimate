---
name: scope-guard
description: Use this skill whenever planning or reviewing a change to keep the diff centered on the user's request and make any additional modification explicit.
---

# Scope Guard

Keep every change minimal, reviewable, and anchored to the requested outcome.

## Rules

1. **Stay on target:** include only edits required to satisfy the requested issue or task.
2. **Separate Boy Scout improvements:** if you clean up a neighboring defect or wording tweak, call it out explicitly in the PR summary (or split it into its own commit/PR when non-trivial).
3. **File issues for unrelated discoveries:** do not silently fix unrelated bugs, refactors, or warnings in the same diff; open a focused GitHub issue instead.
4. **Never touch pre-existing local work:** leave unrelated modified or untracked files untouched in the working tree.
