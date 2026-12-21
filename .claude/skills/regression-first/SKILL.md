---
name: regression-first
description: Use this skill whenever investigating or fixing a bug to ensure the failure is reproduced and locked down with a meaningful regression test.
---

# Regression First

Never declare a bug fixed without reproducing it and guarding the behavior against recurrence.

## Rules

1. **Reproduce before changing code:** confirm the exact failing behavior and separate proven causes from hypotheses.
2. **Show the test catches the bug:** verify the regression test fails against the old behavior and passes after the fix.
3. **Exercise the real scenario:** test the observable contract or end-to-end flow the user hit, not an unrelated internal detail.
4. **Never hide failures:** do not fix bugs by inflating timeouts, adding retries, or weakening assertions.
5. **Document unverifiable cases honestly:** if a bug depends on physical hardware or an external system, record exact reproduction steps and manual verification status instead of claiming automation covers it.

## Related skills

- Read `test-families` (`.claude/skills/test-families/SKILL.md`) to place the regression test in the right layer.
- Read `test-upkeep` (`.claude/skills/test-upkeep/SKILL.md`) to avoid duplicating or weakening existing tests.
