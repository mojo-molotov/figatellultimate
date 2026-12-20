# Multi-agent delegation and long-running harness patterns

When to keep work in a single agent session, when to use a deterministic script/workflow, and when to delegate to subagents—plus the durable handoff format for tasks spanning multiple sessions.

## Choosing the execution pattern

| Pattern | Use when | Avoid when | Cost & risk |
| --- | --- | --- | --- |
| **Single agent** | Small, cohesive change (one file or package, clear scope, quick verification). | Research or edits span many independent areas that would bloat context. | Lowest overhead; easiest to verify. |
| **Deterministic script / workflow** | Steps are fixed and repeatable (formatting, CI polling, report generation, batch checks). | Decisions depend on open-ended reading or design trade-offs. | Predictable, cheap, zero coordination drift. |
| **Orchestrator + subagents** | Genuinely parallel, independent slices (auditing separate packages, isolated worktrees) or independent builder/verifier passes on UI/app work. | Tasks share mutable files or require tight turn-by-turn back-and-forth. | Higher token and merge-coordination cost. |

Before delegating to any subagent, record four things in the brief:

1. **Ownership:** exact files, worktree/branch, or read-only research scope.
2. **Permitted tools:** read-only research vs. write/command execution.
3. **Budget & stop conditions:** time/turn limit and when to stop and report back instead of guessing.
4. **Acceptance criteria:** exact checks (`eslint`, `typecheck`, `vitest`, CI runs) that define done.

## Durable state for long-running tasks

Separate **durable task state** (committed branches, PR descriptions, issue comments) from the **replaceable execution environment** (chat context or temporary worktree). A fresh worker restarting after a pause must be able to recover:

- **Base revision:** branch name, base SHA (`origin/dev`), and active PR URLs.
- **Verified changes:** what is already committed, tested, and green (with exact command outcomes).
- **Pending checks:** running CI run IDs, unresolved merge conflicts, or open review comments.
- **Stop conditions & constraints:** PRs explicitly held for human review, untouched local edits, and out-of-scope paths.

Keep each increment small and independently verifiable before moving to the next.

## Builder / verifier separation

For user-facing UI, dashboard, or application changes, separate the **builder** pass from an **independent verifier** pass when warranted:

- The builder implements and runs local unit/type checks.
- The verifier inspects the rendered output, checks edge cases (mobile viewport, empty states, keyboard navigation), and runs browser/e2e checks without relying on the builder's assumptions.
