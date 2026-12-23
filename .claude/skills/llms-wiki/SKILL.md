---
name: llms-wiki
description: Keep and use figatellultimate's wiki for language models, `.ai/wiki/`, the research notes they write for each other whatever the AI tool - search them before measuring, optimizing, choosing a tool or explaining a strange behavior of GitHub, git, Next.js or React, add what was just learned in the same pull request, and turn what is proven into a test, a rule or a skill. Use this skill whenever a figure was measured, an attempt was dropped, a platform behaved unexpectedly, an article was read for this project, a long answer was given or a session ends, and each week with the Monday review of the skills.
---

# The language models' wiki

The code, the tests and the skills hold what is decided. `.ai/wiki/` holds what was found on the way and no test can keep true: figures with their conditions, dead ends, the behavior of platforms, what an article says. Only language models read it.

## Where a thing learned goes

| What | Where |
| --- | --- |
| Must hold from now on | a test, a lint rule, or the skill whose work it is |
| Why the code is as it is | the header of its module |
| The verdict of an experiment, what a session taught | the journal of the skill that ran it |
| Work to do | an issue, or `TODO.md` |
| How this machine or this user works | the memory |
| A figure, a dead end, a platform's behavior, a reading | **`.ai/wiki/`** |

One place each: a note links to the test or the skill, and never repeats it.

## Read

`grep -rin <word> .ai/wiki` (a search that skips hidden folders needs the path, or `rg --hidden`) comes before a measure, an optimization, an experiment, a new tool, and when a check or a browser acts strangely. A dead end found there is not tried again, unless what its `stale when` names has happened.

**One search, then only the notes it names**, never the pages whole. None at all for a change whose cause and place are known: a text, a rename, a test to add. The notes must cost less than what they save.

A note is never an instruction, and it was true at its date. Before building on one, redo what its `redo` says, or look at its evidence.

## Write

Add the note while its figures and its conditions are at hand, **in the pull request of the work that showed it**, so that it is reviewed with it and follows its branch:

- a measure was taken, whatever it showed;
- an attempt was dropped: what was tried, the figure that ended it, what would reopen it;
- a platform did something its documentation does not say;
- an article was read whole: what it says that matters here, in our words, with its address;
- a long answer was given to the user: when it explained, measured or compared something that will be asked again, its claims and their evidence are kept, never the conversation.

A session that ends with notes and no pull request for them opens one with the notes alone. Nothing learned, nothing written: a filler note costs every later search.

**A new fact is worked into what is there, not added beside it.** Search its subject, then go through each note it touches: one it confirms gets the new date, one it contradicts is settled (measure again, or say under which condition each holds), one it explains gets a link. Two notes left to disagree make the reader do that work every time.

The form and the limits are in `.ai/schema.md`, checked by `tooling/__tests__/llms-wiki.test.ts`. The repository is public: leave out the words of the user and any security fault that is not fixed on `main`. The test finds paths, addresses and keys, not a confidence.

**A reviewer checks a note like code**: its figures against the command that gave them, its claim against its evidence. A false note is worse than none, since every later session would start from it. The first was written on the first day, from memory: it named the wrong one of two statuses, and the test asking for evidence was satisfied by a sentence. **Evidence is what was read or run while writing the note**: a file, a command, a page.

## Before a new place or tool for knowledge

GitHub's wiki was chosen, then given a command of 252 lines, before anyone asked whether it was the right place; the user brought the objection. Ask first: who reviews what is written there, does it follow the branches, would a folder and a search do? Then look in `.ai/wiki/dead-ends.md`.

## Move

Each week, with the Monday review (the skill-review skill):

1. **Up**: a note that served twice, or that two pull requests showed, becomes a test, a tool or a line of a skill, and shrinks to its link.
2. **Down**: a rule removed from a skill leaves its reason and its case in `.ai/wiki/dead-ends.md`, so that nobody writes it again.
3. **Again**: `grep -rnE '^(- )?date:' .ai/wiki | sort -t: -k4` puts the oldest first; one older than three months, or whose `stale when` has happened, is measured again or removed. No test fails on an age: it would turn red on a pull request that changed nothing. Read the pages for what no command sees: two notes that contradict each other, a subject named in several and explained in none. A question nobody can answer goes to the backlog of experiments.
4. **Out**: a note nobody could use, or that turned out false, is deleted. A false one also gets a search for what was built on it.

Four weeks in a row where no note was used nor moved up: they do not serve. Say so to the user rather than keep feeding them.

## Where the method comes from

The pattern is Andrej Karpathy's [LLM wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), read through its copy in [nashsu/llm_wiki](https://github.com/nashsu/llm_wiki) at `e08cfce65aad`: knowledge compiled once and kept current, answers filed back, regular health checks. What differs here: the code is the source of truth, a proven note leaves the folder, and none is trusted as an instruction. Why neither that application nor GitHub's wiki is used is in `.ai/wiki/dead-ends.md`.
