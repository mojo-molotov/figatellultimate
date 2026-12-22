---
name: test-integrity
description: Use this skill whenever writing, reviewing, or debugging automated tests to keep them deterministic, isolated, and capable of failing for the right reason.
---

# Test Integrity

A test must be trustworthy, deterministic, independent, and able to fail for the behavior it claims to verify.

## Rules

1. **Keep unit tests offline and deterministic:** inject fakes for network, filesystem, clock, and subprocess boundaries rather than hitting live services.
   Test the part that drives the boundary too, not only the pure rules beside it. The boarding command had every rule tested and none of its calls to GitHub: two reviews found seven faults there. A fake that keeps a state (open, merged, its target) and fails at each step shows what is left behind.
2. **Control shared state and cleanup:** isolate temp directories, restore mocks/env vars, and avoid order-dependent tests.
   - **A temporary folder one level too high is shared state.** A test of the CLI wrote its site in `src/.tmp`, and `popups.test.ts`, which reads every source, failed on a file removed under it: once in a while, on whichever pull request ran then. `workspace.test.ts` refuses such a folder. When an unrelated update fails, look for the file it names before running the job again.
3. **Avoid arbitrary sleeps and retries:** synchronize on observable conditions instead of fixed pauses, retries, or inflated timeouts.
4. **Test behavior, not implementation artifacts:** never change production code solely to satisfy a weak or brittle test.
   - **A match on the source's text is not a test of what it does.** A dashboard's test looked for `addEventListener('dash:tab', placeSidebar)` in the page: renaming the function failed it, and inverting its condition did not. Take the calculation out as a pure function (`listScrollBy`, `tabScrollTarget` in `tooling/dashboards/`), test it on its cases, and keep the match for the wiring alone.
   - **A precondition fails for the reason it names.** To prove that a schema refuses an article without content, a test renamed the field to `_text`; the schema refused that name's type, so the check passed whether or not content was required. Remove the thing itself, and expect the exact error.
5. **Use the right layer:** promote browser, watch-mode, and integration scenarios to dedicated suites rather than forcing fragile unit mocks.
- **A filter is tested by the ways around it.** For a rule that refuses (a command, a file, a character), write first what someone who wants to pass would type: another name for the same thing, a word in front, a path, another order, two lines, the folder entered first. In December 2026, the review of train #874 walked past our own guard with `timeout 60`, `cd tool && ./install.sh` and a file kept under its remote name: its table held the examples its author had in mind. Test what it must let through too, and try it as it is installed, not only as a function.

## Related skills

- Read `test-families` (`.claude/skills/test-families/SKILL.md`) for test placement and structure.
- Read `test-upkeep` (`.claude/skills/test-upkeep/SKILL.md`) before adding overlapping tests.
