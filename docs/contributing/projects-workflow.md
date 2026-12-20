# GitHub Projects workflow notes

Operational rules for managing the roadmap project alongside issues, milestones, and pull requests (`#401`).

## Key rules

- **Source of truth:** repository labels, milestones, and tracking issues drive derived fields (see `tooling/project-fields.ts`); manual fields such as `Priority` and `Horizon` are never overwritten silently.
- **Health checks first:** run read-only drift checks (see `tooling/project-health.ts`) before bulk updates.
- **Manual UI steps documented:** view creation, field layout, and iteration configuration that cannot be automated via API stay documented in [projects-manual-steps.md](projects-manual-steps.md).
- **English only:** titles, notes, and comments on project items and linked issues stay in English.
