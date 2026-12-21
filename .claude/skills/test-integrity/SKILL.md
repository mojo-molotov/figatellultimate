---
name: test-integrity
description: Use this skill whenever writing, reviewing, or debugging automated tests to keep them deterministic, isolated, and capable of failing for the right reason.
---

# Test Integrity

A test must be trustworthy, deterministic, independent, and able to fail for the behavior it claims to verify.

## Rules

1. **Keep unit tests offline and deterministic:** inject fakes for network, filesystem, clock, and subprocess boundaries rather than hitting live services.
2. **Control shared state and cleanup:** isolate temp directories, restore mocks/env vars, and avoid order-dependent tests.
3. **Avoid arbitrary sleeps and retries:** synchronize on observable conditions instead of fixed pauses, retries, or inflated timeouts.
4. **Test behavior, not implementation artifacts:** never change production code solely to satisfy a weak or brittle test.
5. **Use the right layer:** promote browser, watch-mode, and integration scenarios to dedicated suites rather than forcing fragile unit mocks.

## Related skills

- Read `test-families` (`.claude/skills/test-families/SKILL.md`) for test placement and structure.
- Read `test-upkeep` (`.claude/skills/test-upkeep/SKILL.md`) before adding overlapping tests.
