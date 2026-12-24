---
name: single-source
description: Find what figatellultimate says or does in two places - the same rule, default, list, type, text or function written twice, in two packages, in the code and its documentation, in the library and the scaffolder - then decide which place holds the truth and make the others read it, derive from it or be checked against it. Use this skill whenever the user asks about duplicated code, copies, two sources of truth, code to share or factor out, when `pnpm scan:smells` refuses a change, when a fix has to be made in several files, when two parts of the project disagree, or before adding a constant, a helper or a list that may exist already, even if they only say "isn't this already somewhere?".
---

# One source of truth

Two copies agree on the day they are written. Then one is fixed, and the other keeps the fault. The copies that hurt are rarely the ones that look alike: a default written in the code, in its JSDoc, on a page and in the scaffolder has four places and no common line.

## Find them

Start from what a tool sees, go on with what it cannot.

1. **The same code**: `pnpm scan:smells` (Qlty). It refuses a copy in shipped code. It misses a third copy that differs slightly, and copies under its thresholds (`.qlty/qlty.toml`): take the names of what it finds and search for their cousins.

   ```sh
   git grep -nE "isLoaded[A-Za-z]*Entry" -- 'packages/*/src/*'
   ```

2. **The same name**: a function or a constant declared in several packages.

   ```sh
   git grep -hoE "^(export )?(async )?(function|const) [A-Za-z0-9_]+" -- 'packages/*/src/*.ts' 'packages/*/src/*.tsx' ':!*__tests__*' | awk '{print $NF}' | sort | uniq -c | sort -rn | awk '$1 > 1' | head -40
   ```

   Most are homonyms: read the bodies. On macOS, `git grep -E` knows neither `\w` nor `\b`, and finds nothing without saying so.

3. **The same fact.** For each, ask where a person would change it, then search for its value everywhere:

   | Fact | Places it tends to be |
   | --- | --- |
   | a default or a limit | the code, its JSDoc, the documentation in both languages, the scaffolder's templates, the published skill |
   | a list of names (locales, sections, commands, options, components) | a type, an array, a `switch`, the CLI's help, a table of the documentation |
   | a format (a URL, a key, a file name, a date) | who writes it, who reads it back |
   | a version | `package.json`, a Dockerfile, a workflow, the scaffolder |
   | a rule of the project | `CLAUDE.md`, a skill, a module's header, a test |

   Copy out the exact sentence of each place before comparing: a summary of it hides the difference. Look for a contradiction, an old value, the same number under another condition, a list that lacks an item, and a place that says nothing ([marketingskills](https://github.com/coreyhaines31/marketingskills/blob/52e78c716af7/skills/ai-seo/references/fact-consistency.md), MIT).

4. **The same decision taken twice**: two ways to do one thing, such as two error shapes or two ways to read a route. Nothing is copied, yet a user has to learn both.

## Decide

Ask one question: **if this changes, must the other change too?**

- **Yes**: one source, below.
- **No**: they only look alike. Two components that each load a module their own way, the French and English messages, the repeated setup of two tests: leave them, and say so in the report. Sharing them would tie together what has no reason to move together.

Two copies that must stay equal are enough to act. Do not wait for a third.

**Which one holds the truth is asked before the first line, and what the screen shows is often not it.** On another site of the maintainer's, every page of a book turned the wrong way: its order had been read from the menu, sorted newest first for comfort, when the printed edition already went by the date of each chapter. When two places disagree, ask which one decides, or find the third that settled it. Then ask what would have to change elsewhere for the code to break: reading the menu backwards passed all 18 tests, and would have broken the day it was sorted otherwise. The answer goes into the module's header, or the next session makes the same mistake.

## Make one true

From the best to the last resort:

1. **Remove** the copy: it may have no reader.
2. **Share** the code, in the lowest place both may import. `tooling/boundaries/roles.ts` says who may import whom: a helper goes down a layer, never across to a neighbor. Nothing becomes public only to be shared: an export is a promise to the users.
3. **Derive**: a type from the array (`typeof X[number]`), a list from the folder, a table from the code.
4. **Check** that they agree, when a document or another language has to repeat the fact: a test reads both. `tooling/__tests__/repo-skills.test.ts` does it for this very list of skills.
5. **Refuse to share**, when the two packages may not depend on a common one and the copy is short. The header of each says where the other is.

Behavior stays the same: the tests of every caller pass before and after. Two copies that had already drifted are a bug to settle first. Find which one is right, write the test, then share.

## Cases met here

- A loaded entry was recognized by three copies in `next16` (site, sections, blog). Qlty saw two, the third had one condition less. A search for the name found it.
- The warnings for an unused `reserved` and an unused `testOnly` pattern were one function under two names, in two layers of `core`. The higher layer now calls the lower one.
- Whether a listing was opened on a page was read in its address, and also in the page it was built for. A filter moves the address through the History API and leaves the second as it was: the list stayed paginated. What the address says is read there alone.
- Several packages had their own `isRecord`, and not the same one: some accept an array, some refuse it. A shared name hides the difference from whoever moves code between them, so compare the bodies before sharing.
- The Gitflow page foretold what the merge command would ask, from its own copy of the rule. It said "Ready." of a hotfix that the command refuses, since a hotfix names its fix by a commit and not by a pull request. A page that foretells a refusal calls the functions that refuse.
- **A count and the list it counts, with different fallbacks.** The archive's pages were counted from the index's dates, and filled from the posts' `date` when no field was named: 0 against 3. Two readings of one fact share the fallback, or the one that knows less says so.
- **A comparison that tidies one side only.** Line endings were made alike in the file found, not in the one planned: on Windows, a file identical to its plan was a conflict. Both sides go through the same function.
- **A copy that wins over its source, and only some readers know when it is out of date.** What the browser refused to store is kept in memory and read first. Dropping it when another tab writes was left to a helper that two components of four called: the others went on showing the old choice. What creates the copy also listens for what ends it.
- **A break nobody notices in code that seems tested.** The line to add by hand was written twice in the scaffolder; the tests read one copy, and breaking the other (`tooling/break-code.ts`) changed nothing. It had drifted: it did not quote the key, and gave `my-key: 1`. Before adding the missing row, search for the twin of the line.

## Report

For each: the places, with file and line, whether they still agree, the one that holds the truth, what the others become, and the test that keeps it so. Then what looks alike and is left alone, with the reason. Sort by what a drift would cost a user, never by number of lines.
