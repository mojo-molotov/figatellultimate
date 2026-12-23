---
name: report-reset
description: Use this skill whenever resetting, pruning, or rebuilding the published quality reports branch or dashboards without risking main or dev.
---

# Safe Report Reset

Rebuild published reports cleanly while keeping `main` and `dev` completely untouched.

## Rules

1. **Never touch `main` or `dev`:** report resets apply only to report generation branches or generated static outputs.
2. **Reset when a change needs it, without asking:** the reports keep no backward compatibility (the report-dashboards skill), so a format that cannot live beside the published runs is a reason to reset. Look at the `reports/<family>` branches first, reset only the families concerned, and say which ones. Any other reset (tidying, saving space) is asked for.
3. **Regenerate via workflows:** rebuild dashboards through their documented GitHub Actions workflows (`.github/workflows/reports-site.yml`, `.github/workflows/graphs.yml`).
4. **A page's fix needs a run, not a reset.** Each publication draws a family's kept runs again (`tooling/reports-index.ts`), so a family that has not run since the fix still serves the fault: four did, hours after the runs' date and band were fixed. Start the workflow of each family concerned once the fix is in `dev`, then open an older run on the published site before calling it done.
5. **Verify after rebuild:** confirm links, freshness, and dashboard rendering match `.claude/skills/report-dashboards/SKILL.md`.
