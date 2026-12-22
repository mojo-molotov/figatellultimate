---
name: test-integrity
description: Use this skill whenever writing, reviewing, or debugging automated tests to keep them deterministic, isolated, and capable of failing for the right reason.
---

# Test Integrity

`CLAUDE.md` ("Tests") holds the rules: the public contract, no network, seeded data, no fixed pause. This skill adds what a test that follows them can still get wrong.

- **It depends on another test.** Give each its own temporary directory, and restore the mocks and environment variables it changes: it must pass alone and in any order.
- **It bends the code.** Never change production code only to satisfy a brittle test: rewrite the test.
- **It matches the source's text, not what the code does.** A dashboard's test looked for `addEventListener('dash:tab', placeSidebar)` in the page: renaming the function failed it, and inverting its condition did not. Take the calculation out as a pure function (`listScrollBy`, `tabScrollTarget` in `tooling/dashboards/`), test it on its cases, and keep the match for the wiring alone.

Where a test goes is in `test-families`; whether it deserves to exist, in `test-upkeep`.
