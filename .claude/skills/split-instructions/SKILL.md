---
name: split-instructions
description: Split a CLAUDE.md that has grown too long - measure it, list its rules, decide which stay and which move into the skill of their work, move them, prove that none was lost, and leave a test that calls for the next split. Use this skill whenever the user asks to split, cut, shorten or reorganize CLAUDE.md, the test on its size fails, it nears 200 lines or repeats a skill, its rules are not followed, or a rule is about to be added to it, even if they only say "CLAUDE.md is too long" or "split it again".
---

# Splitting CLAUDE.md

It is loaded whole at every session, whatever the task, and by every tool `AGENTS.md` sends to it. [Anthropic's guidance](https://code.claude.com/docs/en/memory) is to stay under 200 lines: past that, it costs context and its rules are followed less. In December 2026 it held 213 lines and 32,000 characters, half of them procedures that most tasks never use: the layout of the todolist, the week's search for skills, the branches told twice. Split this way, it came down to under 160 lines and 18,000 characters.

To add one rule, read "What stays" and step 4 alone. To split the file, do every step, on a branch of its own.

## What stays

Ask what goes wrong when someone who has read only this file starts a task:

| The rule… | Its place |
| --- | --- |
| applies whatever the task: the language, no ids, no type assertion, what a test may be | here, in one or two sentences |
| **starts** something nobody would think of: a review due by date, notes to normalize, a lesson to write | here, the trigger alone; how it is done goes to the skill |
| is broken by someone who would not open the skill: no agent in CI, nothing pushed to `main` | here, with its reason in a sentence; its details in the skill |
| says how one kind of work is done | the skill of that work |
| is told whole by a module's header or a test's | there; here, a line that names it, or nothing |
| explains, gives a list of values, tells a past case | the skill, or the header |

A decision of the user stays a rule wherever it goes: it may move, never weaken.

## The split

1. **Measure, and keep a copy** outside the repository: the proof reads it.

   ```sh
   wc -l -m CLAUDE.md && command cp -f CLAUDE.md <scratchpad>/claude-old.md
   awk '/^#/ {title = $0} {size[title] += length} END {for (t in size) print size[t], t}' CLAUDE.md | sort -rn
   ```

   The second command gives the characters of each section: start with the heaviest.
2. **List every rule**, one a line, before cutting anything. A sentence often carries two, and the second is the one that gets lost ("never committed, **and always updated before the conversation is compacted**").
3. **Give each one a place** with the table above, and look for it there first. Many are there already, sometimes in better words: delete, do not merge. When the two differ, find which is true today, in the code or in the user's last word.
4. **Write the others in their skill, at the step where they are done**, then cut them here. Three reviews said that the tests of a hotfix had to be reviewed "with the steps of the gitflow skill": its section on hotfixes did not have the step. A subject no skill covers gets a new one only when it is a kind of work; otherwise the rule stays.
5. **Give each skill's description its new trigger**: the description is all an agent sees before opening it. A new skill has its row in the table of `CLAUDE.md` and its line in the repo-audit skill's `references/resources.md`.
6. **Correct what names a section that is gone.** `tooling/__tests__/repo-skills.test.ts` refuses a text that quotes the title of one. It reads quoted titles only: search for the subject too, in `AGENTS.md`, `docs/`, the skills and the tests' headers.
7. **Prove that nothing was lost** (below).
8. **Leave the limits lower than before.** The same test limits lines and characters, since a limit on lines alone is met by joining lines. Set the second a little above the new size.
9. **Deliver it** in a pull request of its own (the gitflow skill), which gives both sizes, the number of rules, how many stayed, moved or were already told elsewhere, and each one dropped on purpose with its reason.

## Proving that nothing was lost

Write the list as a file, one rule a line: its place, a tab, words that are found there and nowhere by chance. Then let a command read it:

```sh
while IFS=$'\t' read -r place words || [ -n "$place" ]; do
  grep -qF -- "$words" "$place" || echo "LOST: $words ($place)"
done < rules.tsv
```

Put a line that must fail in it, to see it fail. Then read the old file beside the list, paragraph by paragraph: the command proves that the words are there, only reading proves that the list is whole. The first time, 212 lines passed at once; the reading found two rules missing from the list, and a line that looked for the word "they".
