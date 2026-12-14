---
name: test-upkeep
description: Decide whether a figatellultimate test deserves to exist beside those already there - find the tests that run the same behavior, then adjust, widen or merge one of them rather than pile up a new one, prove the result catches the fault, and remove what it makes redundant - with a search method, a decision table and the signs of a piled-up suite. Use this skill whenever you are about to add or keep a test, after fixing a bug, after raising coverage, when a change breaks several tests at once, when a suite grows or slows down, or when the user asks to review, trim or merge tests, even if they only say "add a test for this".
---

# Keeping the tests few and strong

A test costs at every run, every refactoring and every reading. A new one is the last resort: first look for the test that should have caught the fault, and make it catch it. The test-families skill then says where a test goes and how to write it.

## 1. Find what already runs the behavior

Do this before writing, and again before committing a test written in a hurry.

1. Read the titles of the module's test files, and of the files named in its header's invariants:
   `grep -rnE "^\s*(it|describe)(\.|\()" packages/<name>/src --include='*.test.ts*'`
2. Search the other packages and families for the exported name and the diagnostic's code: the CLI's tests, `examples/next/scripts/verify.ts` and the browsers' files often cover it from further out.
3. When the titles do not settle it, break the behavior on purpose, run the package's tests, read which fail, then undo the change. Several failures for one fault are duplicates to look at; none is a real hole.

## 2. Choose the smallest change

| What you found | Do |
|---|---|
| A test of this behavior, whose assertion is too weak | strengthen its assertion |
| A test with the same setup, checking a neighboring fact of the same result | add the fact to it, and widen its title |
| The same steps with other inputs | add a row to its table (`it.each`) |
| An invariant tested on a few hand-picked cases | a property, the cases as its `examples` |
| Another family covers it better | leave it there, write nothing here |
| A test of the old behavior | change it; never leave it beside the new one |
| Nothing runs it, and a user would notice it break | a new test, in the file of the behavior |
| Nothing runs it, and no user would notice | no test; coverage alone is no reason |

Do not merge two behaviors only because they share a setup: when the title needs an "and" between unrelated facts, or a failure would not say which one broke, two tests are right.

## 3. Prove it

- For a bug, see the adjusted test fail on the faulty code, for the reason expected, then pass on the fix.
- For a widened test, check that what it caught before still fails it.
- A test that has never failed has proved nothing: plant the fault once.

## 4. Remove what became redundant

Look at the neighbors of what you changed: a test whose every fault another one now catches goes, in the same commit. Say in the commit's body which behavior it covered and where that is checked now. Never remove a test because it fails or is slow without knowing what it protects; a slow one may belong to the lab.

## Signs of a suite that piled up

- Two tests open with the same ten lines of setup.
- A title says "also", "still" or "again", or names a past bug rather than a behavior.
- One fault turns a dozen tests red.
- A test repeats the source: a stylesheet's declarations, a constant, a template's text.
- A family replays what another one checks from closer to the user.

## An example

A file of the scaffolder's templates was renamed, not its import, and a constant was renamed, not its use: no generated site could build. The first reflex was a new test following relative imports, with the setup of `packages/scaffold/src/catalog/__tests__/catalog.test.ts`'s first test copied. That test already parsed every generated module and kept the syntax errors only. Keeping two more of the compiler's errors, a missing file and an unknown name, caught both faults without one more test; the new one would have missed the second.
