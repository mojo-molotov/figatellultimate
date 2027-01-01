# Regression First

Never declare a bug fixed without reproducing it and guarding the behavior against recurrence.

## Reproduce, then prove

1. **Reproduce before changing code.** Confirm the exact failing behavior, and separate proven causes from hypotheses.
2. **See the test fail on the old code**, then pass on the new. It exercises what the user hit, the public contract or the whole flow, not an internal detail.
3. **Never hide a failure** behind a longer timeout, a retry or a weaker assertion. A check that stops the work wrongly is understood before it is touched: one refused a release twice, for a missing library, then for spaces at the start of a line. Nothing went out meanwhile, and both causes were real.
4. **For a fix already merged, revert the fix, not the test**, one fix at a time: only its source lines (`git apply -R` with `--exclude='**/__tests__/**'`), then restore only those files. Never `git checkout` a folder: `packages/<name>/src` holds `__tests__` too, and the new test is silently undone.
5. **A test that passes with the fix reverted proves nothing about it.** Look for why: another guard holds the behavior, a path makes the line redundant, or the API cannot show it. Keep it only if it locks something worth keeping, and say in the pull request which fix it does not prove.
6. **A result counts for the code it ran on.** An edit script stopped at its first step, and "270 passed" was about the previous version: end an edit with `|| exit 1`, and look at the diff before reading the result.
7. **What a test cannot reach is said**: a real phone, an external service. Give the steps to reproduce and what was tried by hand. A race that only one system ends the expected way is tested on that one, with the reason in a comment, once its log was read (Windows gives `EPERM` where POSIX gives `ENOENT`).
8. **Two fixes that fail the same check: attack the premise they share**, before writing a third. Write in one sentence what each of them assumed. Find an observation that would come out differently if that sentence were false, and run it: look at how the failures are spread (which inputs, systems, moments), not only at how many there are. When it contradicts the premise, look for what the failures have in common that the premise did not predict. No new fix starts until the sentence is written and tested.

## Before calling the fix done

1. **Look for the opposite fault.** A check that missed a case is easily fixed into one that sees it where it is not: to find `/tags` under a language folder of any name, a fix took `app/[city]/tags` for it. Write the row that must stay silent beside the one that must speak. A guard has its mirror too: zoom out, zoom in.
2. **A fix that accepts more gives back what it was given.** Match on the reduced value, keep and write the original: `migrate` matched `/Docs/` with `/docs`, then wrote the loose form, and `/docs#install` lost its fragment.
3. **Two faults in one function: the model is wrong.** Stop adding cases. Write the table of what can happen and how it ends, run it on the present code (for renamed files, it showed six wrong rows where the review had seen two), then look for the one rule that gives it whole. The table stays, as an `it.each`.
4. **A pattern that stands in for a parser is compared with that parser**, in a throwaway script, on thousands of seeded texts: one in five differed for a reading of code blocks corrected twice by hand. Keep a row per family found. At the third correction, use the parser. Better, before writing one, look at where the text goes next: a page's file trees were searched for one line before `llmsMarkdownOf` parsed that page, and an option handed to that parser took ten lines, with no case of its own. The pieces hold every character the format gives a meaning to, and each text is drawn again with prose and a link after it: without a backslash, then without what follows, two comparisons let whole families through. **A pattern changed for its speed alone goes through the same**: 73 differences called malformed links hid an image no longer reported.
5. **A fact is reported by the code that sees it**, not guessed from what is absent or from another field. Search every place that builds the value (`git grep "'route-shadowed'"`), and carry the fact in it.
6. **The changeset says what the test did, no more.** Put side by side the moment the sentence names and the line where the test acts. To act in the middle of a step, take a hook that step calls: a collection's own `parser` runs during the scan, on every machine.
7. **Try the fix on the neighbors of the input that failed.** A search was slow on one file name written many times: once that one was settled, many names written once were as slow. For what a guard refuses, write the nearest forms on both sides.
8. **The same mistake often has a twin.** "Table of content", without its _s_, was in a script and in a site's settings: search for the fault itself, its words or its shape, in the whole repository, before closing.
9. **A copy left behind is the next model.** Whoever comes after, an agent above all, imitates what the tree shows: em dashes were forbidden in `CLAUDE.md` while 75 lines of the skills, the rules and the guides still held some. After a fault that came back, delete the bad form from comments, fixtures, docs and examples too, or say in the pull request why a copy stays (a test that must hold it, a quotation, a dated report). Keep a comment that explains a real invariant. From the root, only exit code 1 means no match. A match or a search error fails the check.

   ```sh
   grep_status=0
   git grep -nF -e '<the bad form>' -- . ':!<a file that must hold it>' || grep_status=$?
   test "$grep_status" -eq 1
   ```

   A shape that a word search cannot tell apart takes a parser or a lint rule. The pull request gives the command, the copies it found, and its empty run after.

## Related skills

- Read `test-families` (`.claude/skills/test-families/SKILL.md`) to place the regression test in the right layer.
- Read `upkeep.md` (`.claude/skills/test-families/references/upkeep.md`) to avoid duplicating or weakening existing tests.
