---
name: issue-delivery
description: Use this skill whenever finishing an issue, preparing a pull request, verifying Done when criteria with evidence, capturing lessons, or cleaning up after merge.
---

# Issue Delivery

Close an issue only when every criterion is backed by verified evidence and CI is green.

## Steps

1. **Verify locally:** run `prettier --write` before `eslint --fix --max-warnings 0`, then run relevant tests, `knip`, and typecheck/build when packages are touched.
2. **Include changesets** for any change under `packages/`.
3. **Check `Done when` evidence:** confirm every criterion has concrete proof and keep PR text in English.
4. **Propose skill lessons** when a review or failure uncovered a repeatable pitfall (linking the motivating PR/issue evidence).
5. **Clean up after merge:** remove temporary worktrees and delete merged local/remote branches following `.claude/skills/gitflow/SKILL.md`.
