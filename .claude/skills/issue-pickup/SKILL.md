---
name: issue-pickup
description: Use this skill whenever selecting, triaging, claiming, or preparing to start work on a GitHub issue so readiness, overlaps, and branch setup are verified first.
---

# Issue Pickup

Verify readiness and avoid duplicate work before writing a single line of code.

## Steps

1. **Check the issue.** Run the [read-only readiness check](../../../docs/contributing/jit-refinement.md#check-an-issue-before-pickup) against the current GitHub issue. On a nonzero exit, stop pickup and return all reasons to triage. On success, verify the expected outcome and evidence for each bullet, confirm no blocker remains in comments, and check the planning horizon. Return ambiguous cases to triage before branching.
2. **Check active claims:** search open PRs and branches to ensure no developer or agent is already editing the same issue or files.
3. **Route through skills:** consult the Skills table in `CLAUDE.md` and read every relevant skill before editing.
4. **Create an isolated branch from `dev`:** follow `.claude/skills/gitflow/SKILL.md` (`feature/<name>` or `fix/<name>`).
5. **Check autonomy boundaries:** confirm the planned operations are permitted before making privileged or irreversible changes.
