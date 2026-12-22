---
name: github-projects
description: Use this skill whenever creating, linking, auditing, or synchronizing GitHub Projects fields, items, and views through the GitHub CLI or GraphQL API.
---

# GitHub Projects Management

Set up and maintain GitHub Projects idempotently through documented interfaces.

## Rules

1. **Always link every project to the repository:** verify linkage with `tooling/project-link-check.ts` so no project floats disconnected from `mojo-molotov/figatellultimate`.
2. **Use GraphQL thoughtfully and keep runs idempotent:** check schema capabilities before assuming a field/view operation is impossible, and batch mutations with aliases where appropriate.
3. **Document every project:** maintain a clear description and README for each board.
4. **Plan before mutating:** use `tooling/project-audit.ts` in read-only mode before applying changes.
5. **Respect known API limits:** view grouping and sorting cannot be configured via the GraphQL interface and must be set manually in the GitHub UI.

## Reference

- Labels, milestones and tracking issues drive the derived fields (`tooling/project-fields.ts`); a field set by hand, such as `Priority`, is never overwritten silently.
- Views and built-in workflows, set by hand in GitHub: `docs/contributing/projects-manual-steps.md`.
