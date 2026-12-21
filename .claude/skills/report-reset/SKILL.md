---
name: report-reset
description: Use this skill whenever resetting, pruning, or rebuilding the published quality reports branch or dashboards without risking main or dev.
---

# Safe Report Reset

Rebuild published reports cleanly while keeping `main` and `dev` completely untouched.

## Rules

1. **Never touch `main` or `dev`:** report resets apply only to report generation branches or generated static outputs.
2. **Confirm before destructive resets:** back up or inspect current `reports/*` state before deleting history or artifacts.
3. **Regenerate via workflows:** rebuild dashboards through their documented GitHub Actions workflows (`.github/workflows/reports-site.yml`, `.github/workflows/graphs.yml`).
4. **Verify after rebuild:** confirm links, freshness, and dashboard rendering match `.claude/skills/report-dashboards/SKILL.md`.
