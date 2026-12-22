---
name: scope-guard
description: Use this skill whenever planning or reviewing a change to keep the diff centered on the user's request, decide whether a clean-up near it belongs there, and make any additional modification explicit.
---

# Scope Guard

Keep every change minimal, reviewable, and anchored to the requested outcome.

## Rules

1. **Stay on target:** include only edits required to satisfy the requested issue or task.
2. **Disclose a clean-up:** a small defect in the lines you already touch (a dead import, a stale comment) can go with the change, named in the commit's body and the pull request. Anything larger, or that changes behavior, is a pull request of its own.
3. **File issues for unrelated discoveries:** do not silently fix unrelated bugs, refactors, or warnings in the same diff; open a focused GitHub issue instead.
4. **Never touch pre-existing local work:** leave unrelated modified or untracked files untouched in the working tree.
