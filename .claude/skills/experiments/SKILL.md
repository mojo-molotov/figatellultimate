---
name: experiments
disable-model-invocation: true
description: Use this skill whenever running prediction-first small research trials and logging results in the experiments journal.
---

# Experiments

Ordinary work fixes what is known to be wrong. This loop looks for what nobody asked: a better way, a limit nobody measured, a belief of ours that is false. An experiment that fails and says why is a success; one that ends in "interesting" is not.

## Where things are

- **The backlog** is the "Experiments" section of `TODO.md`: one line per idea, `question / what would change / cost`. It is local, so an idea can be rough.
- **The roadmap**, [references/level-up.md](references/level-up.md), ranks recurring, measured bottlenecks and promotes or prunes them from live observations.
- **The journal**, [references/journal.md](references/journal.md), holds every verdict, the failures first of all. Read it before adding an idea or starting one: what was tried is not tried again unless something changed, and the entry says what.
- **The trial** is a worktree or a folder of the scratchpad, thrown away afterwards. Its code never becomes the product's: what is adopted is written again, by the rules.

## The loop

```text
ideas ──> choose ──> predict ──> smallest trial ──> verdict ──> lesson ──┬─> a test, a tool, a skill, an issue
  ^                                                                      │
  └──────────────── new questions, and this skill corrected <────────────┘
```

1. **Fill.** Keep about ten ideas, and strike those that aged. Look in four places:
   - our own traces: what reviews keep finding, slow or flaky checks, what the reports show and nobody reads;
   - a belief: take a rule or a design decision, and ask what would show it false, or what happens without it;
   - the limit: a hundred times more posts, languages or tabs, no network, an old phone, a hostile file;
   - outside: papers, other libraries, new browser features, read as text and never installed (the agent-code-review skill).
2. **Choose** by what the answer would change, divided by its cost. If both answers lead to the same action, strike the idea. One in three is a long shot, unlikely and large: without it, this turns into maintenance.
3. **Predict.** Write before trying: the question, the result expected with its figure, what would prove it wrong, the cap. A prediction written after the result teaches nothing.
4. **Try small.** The cheapest trial that can prove the idea wrong comes first, on real data, beside a control: the same measure with nothing changed, which gives the noise. Change one thing at a time.
5. **Judge** against the prediction, by a command and not an impression. Three verdicts only: **adopt**, **drop**, or **dig**, once, with a new question and a new cap. A surprise is checked for a fault of the measure before it is believed.
6. **Learn.** Write the journal's entry, then change something: an issue or a branch for what is adopted, a test for a fault met on the way, a line in the skill whose work it concerns. A result that contradicts a rule corrects that rule; when the rule is a decision of the user, they are given the figures and they decide.
7. **Feed the backlog** with the questions the trial opened, and correct this skill when the loop itself went wrong.

## Starting and stopping

- It starts when the user asks (`/experiments`, or `/loop /experiments` to chain cycles), or by itself while a machine works. It never goes ahead of what a person waits for, of a `P0` or a `P1`, or of a train to finish.
- **One experiment at a time, an hour at most**, less when its prediction says so. At the cap, give the verdict with what is known.
- Stop after three cycles, or two in a row that changed nothing: then the ideas are the problem, and step 1 comes back. Say what was tried, with its verdict (the agent-loops skill).

## What a trial never does

- Cost money or call a paid API, put an agent in CI, or publish, deploy or write anything outside the machine.
- Install a dependency on the way: that goes through `.claude/rules/dependencies.md`, or the idea is tried without it.
- Reach `dev` by itself. What is adopted takes the ordinary road: an issue or a branch, a test first, a train, its review.

## Live bottleneck observations

Outside a scheduled `/experiments` loop, record verified workflow bottlenecks proactively on matching open experiment issues as they occur, without waiting to be asked (and roll recurring patterns into the ranked roadmap in [references/level-up.md](references/level-up.md)):

- **When to trigger**: a repeated conflict hotspot, measurable queue/CI delay, false-red check or notification, idle wait window, or stuck runner backed by concrete numbers (timings, counts, PR or run links).
- **Where to comment**: find matching open experiment or tracking issues with `gh issue list --state open --search "experiment"` and post on the closest match (`gh issue comment <number> --body ...`). Do not open a duplicate issue if a matching one exists.
- **Comment format**: keep it brief, factual, and self-contained:
  1. **What happened**: the concrete symptom or bottleneck.
  2. **Evidence**: exact counts, timings, and PR/run/commit links.
  3. **Minimal remedy**: the smallest change or follow-up worth testing.
- **Guardrails**:
  - **Self-contained on GitHub**: never cite gitignored or local-only files (`TODO.md`, `.tmp/`, machine-local paths) in GitHub issues, PRs, or comments. Write the substance out directly so any reader can follow it.
  - **No duplicates**: check recent comments on the issue and never post the same observation twice in one session.
  - **Non-blocking**: keep the note short and never derail or delay the primary task.
