---
name: test-integrity
description: Use this skill whenever writing, reviewing, or debugging automated tests to keep them deterministic, isolated, and capable of failing for the right reason.
---

# Test Integrity

`CLAUDE.md` ("Tests") holds the rules: the public contract, no network, seeded data, no fixed pause. This skill adds what a test that follows them can still get wrong. Where a test goes is in `test-families`; whether it deserves to exist, in `test-upkeep`.

## It passes alone and in any order

- Give each test its own temporary directory, outside the sources: one written in `src/.tmp` failed another test that reads every source, once in a while, on whichever pull request ran then (`workspace.test.ts` refuses such a folder).
- Restore what it changes. `vi.restoreAllMocks()` does not undo `Object.defineProperty` on `window`: write `vi.spyOn(window, 'scrollY', 'get')`.
- A loop that waits inside the page stops at a deadline, and the check says what never came.
- A check of the repository reads the files git lists (`git ls-files -z --cached --others --exclude-standard`), never the folders on disk: a local `playground.ts` failed one machine while CI stayed green.

## It can fail

- **What a test does not look at is written beside it.** Twenty-three cases of a page turn passed on another site while every page turned the wrong way: each saw that a turn played and ended on the right page. "Does not check the direction", in the header's limitations, would have shown the hole. Then shuffle what must not matter (the order of the menu) and see that nothing changes.
- **A 200 proves that something answered, not that the file is there.** On another site, a published picture came back `200 image/webp` with 0 bytes. Read the size, then the first bytes, which say the format whatever the name and the header claim: beside it, `.webp` files had the exact size of their PNG. They showed, and had never been converted.
- **A build is checked from where CI starts**: without what the last one left. The same empty picture never showed on its author's machine, whose generated folder was already full. Remove the generated files, and those alone, then build and look.
- **A silence of the type checker is not a check.** Where the type expected holds an `any`, a wrong value goes in without a word; the same value given a name first is refused. For a rule that matters, write the mistake on purpose under `// @ts-expect-error`, which fails the day nothing is refused any more.
- **Each value of a case is needed by it, and no other rule does its work.** Remove each value once, and see the row fail. The reading time ignored code after its first line for three weeks: the sample's second line began with `export`, which another rule removes. Try the function on real content too. Verify each must-pass row actually reaches the rule it guards rather than being skipped by an earlier filter: nine rows in `tooling/__tests__/slop-scan.test.ts` passed without hitting their pattern.
- **A test that forbids something proves it is forbidden**, run with the whole file. A spy on `Storage.prototype` blocked nothing once happy-dom had called the method: refuse the property itself (`denyStorage` of `packages/ui/src/__tests__/denied-storage.ts`).
- **A precondition fails for the reason it names.** To prove that a schema wants a content, remove the content and expect the exact error; renaming the field failed on the new name's type.
- **No condition around a check.** `total > shown ? scroll() : shown` passed on a filter with a single page: assert that the case holds enough, then check.
- **A map between names is tested with names that differ, then with two keys for one value**: `{ tags: 'tags' }` hid a map read backwards.
- **A name the user chooses is tried as the language's own**: a taxonomy called `class` gave `const class = …`. Give the generated name a suffix, and test both names.
- **React shows a commit that `rerender` hides**: it runs the effects first. Record what each commit draws in a `useLayoutEffect`. The remedy is a state reset while rendering, never in an effect.
- **A deduplication key keeps legitimate repeats apart.** Non-Latin scripts must not collapse to an empty key, and repeats across days or minutes apart stay distinct requests rather than being merged as copies.
- **A visual measurement marks an element done only once seen whole on both vertical and horizontal axes**, never on a partial view.
- **The state a test sets still holds when it measures.** The code's contrast "in the dark" wrote `data-theme` on the page, and the site put it back to light at once: the dark colors went unmeasured, and an exception for one theme hid it. Set a state the way a visitor does (`emulateMedia`), wait for it, and check it again after the measure.
- **A test of speed holds a time.** One was named "in a time that follows its length" and compared the text alone: the slow version would have passed it, under the suite's five minutes. Then six others allowed one second of the clock for what takes ten milliseconds, and one took 1,035 on a loaded macOS runner: the code was right, and the batch to `main` waited for it. Comparing a long text with a short one failed too, on Ubuntu and Windows, for a pause falls on the long one. So **count the processor's time, never the clock's** (`processorTime`, in `packages/core/src/content/__tests__/processor-time.ts`), and try the test with several times more busy processes than cores. Where only a wait can be measured, set the limit where no slow machine goes: half of an interval of a minute. Then try each repeated character the reader knows, not only the one reported: the same reader was as slow on `>` as on a backquote.

## It meets the real thing

- **It neither bends the code nor bends around it.** Never change production code for a brittle test. A test that needs a trick to pass has often met a fault: one dated a second write five seconds later because "two writes can share one tick of Windows' clock", and so could a user's. Ask who else meets the case, and make it happen every time.
- **A port's real adapter has a test of its own**, with what a person does: `npm create figatellultimate` passed with scripted answers, and refused in a terminal the default it showed.
- **Run what is generated in the program that reads it.** The zsh completions held every expected word and printed an error at each Tab. For a page's script, take the calculation out as a pure function (`tooling/dashboards/`), test its cases, and match the text for the wiring alone.
- **The part that drives the boundary is tested too**: the boarding command had every rule tested, none of its calls to GitHub, and seven faults there. A fake keeps a state, fails at each step, and answers what the service answers, copied from one real call, its empty case included (`"patch": null`, where ours left the key out).
- **A fixture holds only what its producer can write**, in a setup the real tool accepts: `app/[locale]` beside `app/[l]`, which Next refuses, proved nothing.
- **What we hand to another program is checked as that program reads it**, not for the one word we care about. The agents' guard answered `"deny"` to both of Claude Code's events, and its test looked for `"deny"`: the answer named the first event each time, so Claude Code ignored it for the second, and the command it refused would have run. Compare the whole answer, once per event.
- **A trial by hand has a control that must come out the other way.** Twice a guard was fed commands from a shell and answered nothing, which read as "fast", then as "let through": it was not being asked in the way it expects. Beside the case in doubt, run one whose answer is known, and believe neither until that one is right.

## A filter is tested by the ways around it

A rule that refuses (a command, a file, a character) holds the examples its author had in mind, and no more. One row of the table per line that applies:

- a word or an option in front, or between the two words the rule joins (`timeout 60 …`, `pnpm --silent dlx`);
- another program that does the same (`gh repo clone`, `pushd`), its full path, its scoped name;
- the same in two steps, the folder entered first, or over two lines;
- a name with a dot, a dash, another case, without its `https://`;
- a byte or a character that makes the reader give up, and what the rule then says;
- the thing kept in another place (a plugin's skills are not in the folder of the skills), the repository beside this one;
- the configuration somewhere else (`CODEX_HOME`), another version of the program that runs the rule;
- the rule itself removed, replaced or switched off;
- in a list of entries, a harmless one after the bad one;
- what it must let through, as close as possible to what it refuses;
- an input made to hold it up: 20,000 lines, one line of 100 KB, each line joined to the next.

**Then write what the filter promises, and stop there.** A list of forbidden commands never ends: three reviews of one train found 46 faults in our guard, each fix inviting the next spelling. A finding within the promise is fixed for its whole kind; one outside is answered with that sentence. Text with a grammar is read before it is matched (quotes, continued lines, options: `textOf`). What must never pass needs a list of what is allowed.

**A list of exceptions is compared whole**, with `toEqual`: a new case fails, and so does one that no longer needs its line, so the list can only shrink.
