---
name: test-integrity
description: Use this skill whenever writing, reviewing, or debugging automated tests to keep them deterministic, isolated, and capable of failing for the right reason.
---

# Test Integrity

`CLAUDE.md` ("Tests") holds the rules: the public contract, no network, seeded data, no fixed pause. This skill adds what a test that follows them can still get wrong.

- **It depends on another test.** Give each its own temporary directory, and restore the mocks and environment variables it changes: it must pass alone and in any order.
- **It bends the code.** Never change production code only to satisfy a brittle test: rewrite the test.
- **It bends around the code.** A test that needs a trick to pass has often met a fault. The one that measures an image again once it changed dated the second write five seconds later, "two writes in a row can share one tick of Windows' clock": a user's two writes share it too, and the site kept the old size. The same fault then failed another test months later, by chance. Before writing the trick, ask who else meets the case, and make it happen every time (`vi.spyOn(fs, 'fstatSync')` freezes a file's times).
- **A double stands where the fault is.** The questions of `npm create figatellultimate` had tests with scripted answers, and refused in a terminal the default they showed: Enter at the third question said "At least one locale.". A port's real adapter has a test of its own, with what a person does: a key pressed, a file on disk.
- **It matches the source's text, not what the code does.** A dashboard's test looked for `addEventListener('dash:tab', placeSidebar)` in the page: renaming the function failed it, and inverting its condition did not. Take the calculation out as a pure function (`listScrollBy`, `tabScrollTarget` in `tooling/dashboards/`), test it on its cases, and keep the match for the wiring alone. The same for a script we generate: the zsh completions held every expected word and printed an error at each Tab, from their first day. Run what is generated in the program that reads it, wherever that program is installed.
- **The part that drives the boundary is tested too**, not only the pure rules beside it. The boarding command had every rule tested and none of its calls to GitHub: two reviews found seven faults there. A fake that keeps a state (open, merged, its target) and fails at each step shows what is left behind.
- **A fake answers what the service answers**, copied from one real call, its empty case included. GitHub sends `"patch": null` for a file it does not show. Ours left the key out, as `JSON.stringify` drops `undefined`: 28 tests passed, and the first release with a lockfile or a long changelog would have stopped on a schema error.
- **A temporary folder one level too high is shared state.** A test of the CLI wrote its site in `src/.tmp`, and `popups.test.ts`, which reads every source, failed on a file removed under it: once in a while, on whichever pull request ran then. `workspace.test.ts` refuses such a folder. When an unrelated update fails, look for the file it names before running the job again.
- **`Object.defineProperty` on `window` outlives its test:** `vi.restoreAllMocks()` does not undo it. A fake `scrollY` set that way answered 21 later tests. Write `vi.spyOn(window, 'scrollY', 'get')`, which it restores.
- **A test that forbids something proves it is forbidden**, run with the whole file. "Works without storage" spied on `Storage.prototype`: happy-dom keeps a method once it has called it, so after the tests before it the spy blocked nothing, and the test passed on a storage that worked, hiding a palette lost at each change of layout. Refuse the property itself (`denyStorage` of `packages/ui/src/__tests__/denied-storage.ts`), and see the test fail on code that needs what it forbids.
- **A loop that waits inside the page has an end.** The table of contents' scenario read positions until the layout changed: had it never changed, the run would have hung with no message. Stop at a deadline, and let the check say what never came.
- **A map between names is tested with names that differ, then with two keys for one value.** The JSON Schema of a frontmatter read `references` backwards (taxonomy, then field) and its test passed: it declared `{ tags: 'tags', series: 'series' }`. With `{ author: 'authors' }`, the preset's own default, the field was missing and refused. And two fields of one taxonomy broke three readers, each written as if there were one: an entry was its own duplicate, a type contradicted its value.
- **A precondition fails for the reason it names.** To prove that a schema refuses an article without content, a test renamed the field to `_text`; the schema refused that name's type, so the check passed whether or not content was required. Remove the thing itself, and expect the exact error.
   - **A case can exist outside the test.** A test put `app/[locale]` and `app/[l]` side by side, which Next refuses to build: it proved nothing about a real site. Build the smallest setup the real tool accepts, and say in a comment which of its rules shapes it.
   - **React shows a commit that `rerender` hides.** It runs the effects before the test reads the page: a list reset by an effect showed the last one's posts for one commit, and every test was green. Record what each commit draws in a `useLayoutEffect`. The remedy is a state reset while rendering, never in an effect.
   - **A condition around a check hides a case that tests nothing.** `total > shown ? scroll() : shown` passed on a filter of two posts, a single page. Assert that the case holds enough (`the check needs several pages`), then check without a condition.
- **Each value of a case is needed by it.** A row "several patterns" gave `drafts/**` and `**/*.old.mdx` with no `.old.mdx` file: it passed with the second pattern removed. Remove each value once, and see the row fail.
   - **And no other rule does its work.** The reading time left out the first line of a code block only, for three weeks: the sample's second line began with `export`, which another rule removes. A page of the site said 24 minutes for 17. Try the function on real content too, and compare it with a second way of counting.
- **A name the user chooses is tried as the language's own.** Generated code wrote `const class = …` for a taxonomy called `class`, and read `url` before it existed for one called `url`. Give the generated name a suffix, and test both names.
- **A filter is tested by the ways around it.** A rule that refuses (a command, a file, a character) holds the examples its author had in mind, and no more. Go through this list for each rule, one row of the table per line that applies:
  - a word or an option in front, or between the two words the rule joins (`timeout 60 …`, `pnpm --silent dlx`);
  - another program that does the same (`gh repo clone` for `git clone`, `pushd` for `cd`), its full path, its scoped name;
  - the same in two steps, the folder entered first, or over two lines;
  - a name with a dot, a dash, another case, without its `https://`;
  - a byte or a character that makes the reader give up, and what the rule then says;
  - the configuration somewhere else (`CODEX_HOME`), another version of the program that runs the rule;
  - the rule itself removed, replaced or switched off;
  - in a list of entries, a harmless one after the bad one: our merge command read the last line of the review's table, and a `proof` written after a merge of `dev` hid a feature nobody had read;
  - then what it must let through, as close as possible to what it refuses;
  - an input made to hold it up: 20,000 lines, one line of 100 KB, each line joined to the next.

  **Then write what the filter promises, and stop there.** Three reviews of train #874 (December 2026) found 46 faults in our guard and its scanner, a dozen each time: a list of forbidden commands never ends, and each fix invited the next spelling. Its header now bounds it. A finding within the promise is fixed for its whole kind; one outside is answered with that sentence, not fixed. **Text with a grammar is read before it is matched**: a fourth review found ten more, nearly all because patterns know nothing of quotes, continued lines or options, so that `grep 'a|npx skills add'` was refused and `--depth 1` after an address let a script through. Reading those first (`textOf`) settled the kind. What must never pass needs a list of what is allowed, as the actions of our workflows have, not a list of what is refused.

- **A list of exceptions is compared whole**, with `toEqual`: a new case fails, and so does one that no longer needs its line, so the list can only shrink. A second list beside it, that nothing compared, let any module through.
- **A check of the repository reads the files git lists** (`git ls-files -z --cached --others --exclude-standard`: tracked, or new and not ignored), never the folders on disk. A local `playground.ts`, then a worktree under `.claude/`, failed `workspace.test.ts` on one machine while CI stayed green.

Where a test goes is in `test-families`; whether it deserves to exist, in `test-upkeep`.
