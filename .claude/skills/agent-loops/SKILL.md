---
name: agent-loops
description: Use this skill whenever work repeats until something is true - taking issues one after the other, following a train or a red CI to green, sweeping many files or issues for one question, writing a `/goal`, a `/loop` or a dynamic workflow - to choose the loop, its proof, its stop and its cap before starting it.
---

# Agent loops

A loop is an agent repeating a cycle of work until a stop condition is met. Choose the simplest that does the job: most tasks are one turn, a good check and no loop.

## Which one

| What starts the next cycle | Use | Here |
| --- | --- | --- |
| Nothing, the task ends | one turn | a fix, a page, a question |
| The work is not proved done | `/goal`, set by the user | the open issues, a batch of dashboards |
| A command finishes | a background command, which wakes the session | `pnpm check`, a pull request's checks |
| Something outside changes, and nothing says so | `/loop` with an interval that matches it | rarely: GitHub's checks have a command that waits |
| The same question asked of many items | a dynamic workflow, or a few subagents | reading all the open issues, all the skills |

Fixed steps are a script, not a loop of prompts: waiting for checks, boarding a train, labeling. A script costs nothing to repeat and does not skip a step.

## Before starting

Write four things, in the prompt or on the issue:

1. **The end**, as something a command shows: "`gh issue view` says closed for these five", never "the issues are handled". The judge of a `/goal` reads the conversation and runs nothing: print the proof.
2. **The check of each cycle**, by something other than the one who did the work: a test that failed before, the train's review.
3. **The cap**: cycles, items or time. A goal like "always keep taking issues" is never met: it runs until the credits end, so cut it into batches that finish.
4. **What stops it early**: two cycles without progress, the same failure twice, a decision that is the user's. Then say what is left (**session-handoff**).

## The project's loops

```text
issue:   pick up ──> test that fails ──> fix ──> pnpm check ──> pull request ──> CI ──┬─ green ──> waits for a train
                                          ^                                           │
                                          └────────────── ci-triage <─────────── red ─┘

train:   board ──> CI and review ──┬─ nothing left ──> dev ──> evidence, issues closed ──> next train
                         ^         │
                         └─ fix <──┴─ findings ──> a skill or a test, when it could come back

skills:  a fault seen ──> a rule with its case ──> monthly review ──> kept, shortened or removed

research: an idea ──> a prediction ──> a small trial ──> a verdict ──> a lesson ──> new ideas (the experiments skill)
```

- The arrow back is what makes it a loop: a review that only fixes its findings teaches nothing.
- **When a remark comes back, change one thing, and the right one**: a page turn took three models. Its shape was wrong, then its tool; each time the rest was kept, and the person looked before any figure decided. Tuning the first model four times had brought nothing.
- **Once the look is approved, stop filming.** A script that prints a line per case ("forward, the cover shows, ends on the right page") says as much, for far less.
- **Build and try in a worktree**: a build in the user's folder upsets the server they have running. Before the commit, the version tried is the one committed.
- While one loop waits, advance another: a branch to write during a train's CI. Never two on the same branch.
- The issue loop ends when the issue is closed with its evidence on `dev`, not when its pull request is open. Pull requests that pile up are cycles left unfinished: land them before opening more.

## Many agents at once

A dynamic workflow is a script that runs subagents and keeps their results out of the conversation. What some call "graphs" is this: Anthropic's documentation has no feature of that name.

- It is worth it for independent items read against one question, with a second agent trying to refute each finding. It is not for changes that share files.
- It costs far more than one session: try it on five items, look at the usage, then decide. The user starts it, or has asked for it.
- Agents read, one session writes: on GitHub and in the repository, the findings are verified first.

## Sources

Read on 22 December 2026: [Getting started with loops](https://claude.com/resources/articles/getting-started-with-loops), [Keep Claude working toward a goal](https://code.claude.com/docs/en/goal), [Dynamic workflows](https://code.claude.com/docs/en/workflows).
