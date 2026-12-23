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

- **Each value of a case is needed by it, and no other rule does its work.** Remove each value once, and see the row fail. The reading time ignored code after its first line for three weeks: the sample's second line began with `export`, which another rule removes. Try the function on real content too.
- **A test that forbids something proves it is forbidden**, run with the whole file. A spy on `Storage.prototype` blocked nothing once happy-dom had called the method: refuse the property itself (`denyStorage` of `packages/ui/src/__tests__/denied-storage.ts`).
- **A precondition fails for the reason it names.** To prove that a schema wants a content, remove the content and expect the exact error; renaming the field failed on the new name's type.
- **No condition around a check.** `total > shown ? scroll() : shown` passed on a filter with a single page: assert that the case holds enough, then check.
- **A map between names is tested with names that differ, then with two keys for one value**: `{ tags: 'tags' }` hid a map read backwards.
- **A name the user chooses is tried as the language's own**: a taxonomy called `class` gave `const class = …`.
- **React shows a commit that `rerender` hides**: it runs the effects first. Record what each commit draws in a `useLayoutEffect`. The remedy is a state reset while rendering, never in an effect.

## It meets the real thing

- **It neither bends the code nor bends around it.** Never change production code for a brittle test. A test that needs a trick to pass has often met a fault: one dated a second write five seconds later because "two writes can share one tick of Windows' clock", and so could a user's. Ask who else meets the case, and make it happen every time.
- **A port's real adapter has a test of its own**, with what a person does: `npm create figatellultimate` passed with scripted answers, and refused in a terminal the default it showed.
- **Run what is generated in the program that reads it.** The zsh completions held every expected word and printed an error at each Tab. For a page's script, take the calculation out as a pure function (`tooling/dashboards/`), test its cases, and match the text for the wiring alone.
- **The part that drives the boundary is tested too**: the boarding command had every rule tested, none of its calls to GitHub, and seven faults there. A fake keeps a state, fails at each step, and answers what the service answers, copied from one real call, its empty case included (`"patch": null`, where ours left the key out).
- **A fixture holds only what its producer can write**, in a setup the real tool accepts: `app/[locale]` beside `app/[l]`, which Next refuses, proved nothing.

## A filter is tested by the ways around it

A rule that refuses (a command, a file, a character) holds the examples its author had in mind, and no more. One row of the table per line that applies:

- a word or an option in front, or between the two words the rule joins (`timeout 60 …`, `pnpm --silent dlx`);
- another program that does the same (`gh repo clone`, `pushd`), its full path, its scoped name;
- the same in two steps, the folder entered first, or over two lines;
- a name with a dot, a dash, another case, without its `https://`;
- a byte or a character that makes the reader give up, and what the rule then says;
- the configuration somewhere else (`CODEX_HOME`), another version of the program that runs the rule;
- the rule itself removed, replaced or switched off;
- in a list of entries, a harmless one after the bad one;
- what it must let through, as close as possible to what it refuses;
- an input made to hold it up: 20,000 lines, one line of 100 KB, each line joined to the next.

**Then write what the filter promises, and stop there.** A list of forbidden commands never ends: three reviews of one train found 46 faults in our guard, each fix inviting the next spelling. A finding within the promise is fixed for its whole kind; one outside is answered with that sentence. Text with a grammar is read before it is matched (quotes, continued lines, options: `textOf`). What must never pass needs a list of what is allowed.

**A list of exceptions is compared whole**, with `toEqual`: a new case fails, and so does one that no longer needs its line, so the list can only shrink.
