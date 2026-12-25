---
name: exercises
description: Cut a run of work, or a plan, into a series of exercises, do them, correct them, and put what they taught into the skills. Use this skill whenever several tasks follow one another - going through a TODO, a backlog, a train of pull requests, a list of remarks, work left to do while the user is away, a plan to carry out - and whenever the user speaks of exercises, practice, training or getting better at something. Not for a single small fix, nor for a question only a trial can answer.
---

# Work as exercises

The work is what was already due; the exercise is how it is done: say beforehand where it will go wrong, do it, compare. Without the first, every result looks expected and nothing is learned.

## A plan, or an exercise

An exercise is smaller than a plan and never stands in for one.

- **A plan** settles what will be done and why: several parts that hold together, a choice hard to undo, a result to agree on. When the user asks for one, or the work needs one, write it as usual, in its usual place and form, and wait for their agreement where it is due. Nothing of this skill goes into it.
- **An exercise** is one piece of work with one proof. A list of tasks that do not depend on a common choice needs no plan: set the series at once.
- **A plan is then cut into exercises**, whether it was written here or handed over: each step that has a proof of its own becomes one, in the plan's order, three to five at a time. The rest waits for the next series, which knows what the first one taught.
- When an exercise shows that the plan is wrong, stop and correct the plan first. An exercise does not change it on the quiet.

## 1. Set the series

Three to five exercises, from the plan, or from the work that waits in `TODO.md` and the issues. Never invent one: an exercise that delivers nothing the user asked for is a pastime. First what others wait on, then what trains a known weakness. How a piece of work repeats, and when it stops, is chosen with the **agent-loops** skill.

Write each in the notebook, `.tmp/exercises/<date>.md` (ignored by git), **before starting it**:

| Line | What it says |
| --- | --- |
| **Statement** | The result, as the user would see it |
| **Trains** | One skill, and the weakness it has shown, with its case |
| **Trap** | Where I expect to fail, precisely enough to be wrong about it |
| **Proof** | What will show it done: a command, a page opened, a picture looked at |
| **Cap** | Tries or time, after which I stop and say so |

"Be careful" is no trap. This one was: "Windows' git refuses the file's name when the test writes it, and I repair the test only; the command would refuse it too". The command did ask git for the same thing, and the red test alone did not say so.

At least one exercise takes up a lesson of the last series: a lesson is learned the day it prevents something, not the day it is written.

## 2. Do them

- Read the skill named under **Trains** first, whole.
- One at a time. While a machine works, start the next; never two on the same branch.
- The statement does not move to fit the result. When it was wrong, write that it was: that is a finding.
- The user's message comes before the series. It joins it, or replaces an exercise.
- An exercise gives no right: what waits for the user's word still waits.

## 3. Correct each one, at once

Four lines under the exercise, from the proof and not from memory:

- **Result**: done, not done, or done and not tried, with the figure. What was deduced is not said as seen.
- **Tries**: how many before the proof passed. One is said as plainly as five.
- **Trap**: met, avoided, or beside the point. What went wrong that I had not foreseen? That is where the lesson is.
- **Cause**: why, one level below the slip. "A typo" is a slip; "the text was replaced without being read again" is a cause.

No praise and no grade: neither changes the next exercise.

## 4. Draw the lessons, at the end of the series

1. Read the corrections together. What came back in two exercises comes first; what happened once, and could not again, is left in the notebook.
2. Find where each lesson belongs: the skill whose work would have avoided it, or another part of the way of working (a script, a template, the order of the steps). A test or a hook is better than a sentence whenever one can catch it.
3. Open that skill and look for the rule already there. It exists and did not help: rewrite it. It is contradicted: correct it. It is missing: add it, one or two sentences, with its case.
4. Remove as much as was added when the skill grows long.
5. Say to the user: what was delivered, what was learned, which files changed. A series that taught nothing says so, and the next one takes harder work.

The lessons of a series go in one pull request, on a branch of their own, which cites the notebook's cases in its text: the notebook itself stays on the machine.

## The next series

It opens with the lessons just written, as traps. One that prevented nothing twice was badly put, or is not the real cause: rewrite it, or remove it.
