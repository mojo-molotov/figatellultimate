# Level-up roadmap

Turns recurring, measured workflow bottlenecks into a ranked, living experiment roadmap. This lives as a reference under `experiments` instead of a standalone skill or a `backlog-authoring` rule: `backlog-authoring` drafts individual issues, `experiments` runs one prediction-first trial, and this reference bridges the gap between live observations and choosing the next trial.

## When to create or refresh

Create or refresh a roadmap issue (or update the existing open one) when the same workflow friction appears more than once with concrete numbers, for example repeated conflict hotspots, CI queue delays, idle wait windows, late file-limit discoveries, false-red check notifications, or flaky runners. Do not open a duplicate roadmap if an open one already covers the pattern; inspect with `gh issue list --state open --search "experiment"`.

## Roadmap structure

Rank entries by **measured time lost** (highest impact first). Each row carries six fields:

| Field | What to record |
| --- | --- |
| **Bottleneck** | The concrete recurring friction (e.g., sequential boarding overhead on conflicting trains). |
| **Baseline evidence** | Exact counts, timings, and reproduction links (PRs, workflow runs, commits). |
| **Hypothesis** | The single change expected to reduce the cost. |
| **Expected gain** | Target figure and how it will be measured against the baseline. |
| **Stop threshold** | Time cap, sample size, or failure signal that ends the trial and triggers pruning. |
| **Next action** | The smallest next step: run a prediction-first trial, gather one more sample, promote, or prune. |

Template:

```markdown
| Rank | Bottleneck | Baseline evidence | Hypothesis | Expected gain | Stop threshold | Next action |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | <symptom> | <counts, timings, PR/run URLs> | <single change> | <target metric> | <cap / miss signal> | <trial / measure / promote / prune> |
```

## Live feeding loop

Reuse the **Live bottleneck observations** procedure in [../SKILL.md](../SKILL.md#live-bottleneck-observations) rather than maintaining a second set of capture rules:

1. **Observe during normal work**: when a measurable bottleneck occurs, post a brief factual comment on the matching open experiment or roadmap issue.
2. **Roll up on refresh**: fold new verified evidence (updated counts, timings, run URLs) into the matching roadmap row and re-rank by time lost.
3. **Keep delivery moving**: never block a `P0`/`P1`, user request, or active train to reorganize the roadmap.

## Promotion and pruning

- **Promote** once baseline + trial evidence clearly beats the stop threshold: open a small, focused PR using the repo’s normal path, and prefer a **test, lint rule, or `.claude/rules/` entry** over prose (add a skill rule only after two PRs or explicit instruction). Record the adopted verdict in [journal.md](journal.md).
- **Prune** when a trial misses its expected gain or hits the stop threshold without moving the metric: remove the row from the active queue, link the result, and record the **drop** verdict in [journal.md](journal.md) so it is not re-tried unless conditions change.
- **Dig once** only when a result is inconclusive due to a concrete measurement flaw, with a revised question and a new cap.

## Guardrails

- **Self-contained on GitHub**: never reference gitignored or local-only files (`TODO.md`, `.tmp/`, scratchpads) or machine-local paths in roadmap issues, PRs, or comments. Inline the relevant numbers and links directly so any reader can verify them.
- **No duplicates**: check existing open roadmap issues and recent comments before adding a new row or observation.
- **Same trial limits**: every trial spun off from the roadmap follows the caps and prohibitions in [../SKILL.md](../SKILL.md#what-a-trial-never-does) (no paid APIs, no agents in CI, no unreviewed dependencies, never merged straight to `dev`).
