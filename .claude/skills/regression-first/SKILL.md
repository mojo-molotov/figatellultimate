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
5. **Revert the fix, not the test, to prove it:** for a fix already merged, revert only its source lines (`git apply -R` of its diff with `--exclude='**/__tests__/**'`, or by hand once the code has moved), run the test, then restore only those files. Never `git checkout` a folder to restore: `packages/<name>/src` holds `__tests__` too, and the new test is silently undone, so a later "passes with the fix reverted" proves nothing. Revert each fix of a pull request on its own: one assertion failing hides whether the next one would.
6. **Say when a test cannot catch the fix:** when a test still passes with the fix reverted, look for why before keeping it. Another guard may already hold the behavior: `pixelsOf` refused a size of zero before the zoom's own check did. A path may make the fixed line redundant: a pagination mounting again resets its page anyway. Or the behavior may not be observable from the API at all: a cache bound. Keep the test only if it locks a behavior worth keeping, and write in the pull request which fix it does not prove.
7. **A race that only one platform ends the expected way:** a test of concurrent file operations can fail on Windows with an error the fix does not cover (`EPERM` where POSIX gives `ENOENT`). Read the Windows job's log before calling it flaky, then restrict the test to the platforms where the fixed error occurs, with the reason in a comment.
8. **Document unverifiable cases honestly:** if a bug depends on physical hardware or an external system, record exact reproduction steps and manual verification status instead of claiming automation covers it.
9. **Look for the opposite fault before calling a fix done:** a check that missed a case is easily fixed into one that sees it where it is not. To find a `/tags` page under a language folder of any name, a first fix took `app/[city]/tags`, the tags of a city, for that page. Write the row that must stay silent beside the row that must speak, then ask what the changed lines protected until now: the error they replaced also held a 404. A guard has its mirror too: zooming out of a graph fitted to a narrow screen enlarged it, and was guarded; zooming in from one fitted to a wide screen shrank it, and was not. Both ends go in the same table.
10. **A fix that accepts more must give back what it was given:** seven faults of one review were new, and four came from fixes that made a reading more tolerant.
    - What is compared loosely is not what is written. `migrate` learned to match `/Docs/` with `/docs`, then wrote the table back from the loose form: `/docs#install` lost its fragment, and two rules for one address became one. Match on the reduced value, keep and write the original, and leave what is wrong in it for the check that reports it.
    - **Two faults in one function: the model is wrong, stop adding cases to it.** The code that follows renamed files (`packages/fs-node/src/renames.ts`) was fixed for a deletion taken back, then two more faults came from that fix. Write the table instead, before any code: a row per combination of what can happen (deleted, renamed, rewritten, on one branch or on both) and of how it ends, with what each must give. Run it on the present code: it showed six wrong rows where the review had seen two. Then look for the one rule that gives the whole table ("a path keeps its old names until another file takes it"), which is shorter than the cases. The table stays, as an `it.each`.
    - A cause guessed from what is absent has two readings. A walk on the iPhone that stopped blamed the options it had not reached; the fix, which counted only up to the last one found, then hid one that was missing. The reader knew all along and said nothing: have the code that sees a fact report it, and the count is not needed.
    - One code has several emitters. A shadowed page was named as a taxonomy's from a field that only one of the two places set. Search who builds the value (`git grep "'route-shadowed'"`), and carry the fact in it rather than guess it from another field.
    - **A pattern that stands in for a parser is compared with that parser, not with the rows you thought of.** Reading an issue's code blocks was corrected in two reviews of the same train, each fix with its rows, and each left whole families wrong: a block that ends with its list item, a backquote paired across a heading. Forty thousand texts drawn from a dozen line starts and a dozen contents, read by both `remark-parse` and our function, showed in five seconds that one in five differed, and 41 after the rewrite. Do it in a throwaway script in the package that has the parser, with a seeded generator that does not repeat itself; correct the measure first when the two disagree on something simple; then keep a row per family found. If the pattern needs a third correction, drop it for the parser or for the function that already reads the format.
11. **A result only counts for the code it ran on:** an edit script stopped at its first step, the tests after it ran all the same, and "270 passed" was about the previous version. End the edit with `|| exit 1`, and look at the diff before reading the result.

## Related skills

- Read `test-families` (`.claude/skills/test-families/SKILL.md`) to place the regression test in the right layer.
- Read `test-upkeep` (`.claude/skills/test-upkeep/SKILL.md`) to avoid duplicating or weakening existing tests.
