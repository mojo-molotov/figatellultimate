---
name: issue-pickup
description: Use this skill whenever selecting, triaging, claiming, or preparing to start work on a GitHub issue so readiness, overlaps, and branch setup are verified first.
---

# Issue Pickup

Verify readiness and avoid duplicate work before writing a single line of code.

## Steps

1. **Check the issue:** confirm scope, testable `## Done when` criteria, milestone, and absence of `state:blocked` or `tracking` labels (`tooling/issue-readiness.ts`).
2. **Check active claims:** search open PRs and branches to ensure no developer or agent is already editing the same issue or files.
3. **Route through skills:** consult the Skills table in `CLAUDE.md` and read every relevant skill before editing.
4. **Create an isolated branch from `dev`:** follow `.claude/skills/gitflow/SKILL.md` (`feature/<name>` or `fix/<name>`).
5. **Check autonomy boundaries:** confirm the planned operations are permitted before making privileged or irreversible changes.
