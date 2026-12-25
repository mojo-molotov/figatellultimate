# Safe report resets

Rebuild published reports cleanly while keeping `main` and `dev` completely untouched.

## Rules

1. **Never touch `main` or `dev`:** report resets apply only to report generation branches (`reports/<family>`) or generated static outputs.
2. **Reset when a change needs it, without asking:** the reports keep no backward compatibility, so a format that cannot live beside published runs justifies resetting only the families concerned (say which ones). Any other reset (tidying, saving space) waits for user approval.
3. **Regenerate via workflows:** rebuild dashboards through their GitHub Actions workflows (`.github/workflows/reports-site.yml`, `.github/workflows/graphs.yml`).
4. **A page fix needs a run, not a reset:** each publication redraws a family's kept runs (`tooling/reports-index.ts`), so trigger the affected family's workflow once the fix lands on `dev`, then verify an older run on Pages.
5. **Verify after rebuild:** run `pnpm reports:freshness` and `pnpm reports:links`, and confirm rendering matches `.claude/skills/report-dashboards/SKILL.md`.
