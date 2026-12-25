# GitHub Projects Management

Set up and maintain GitHub Projects idempotently through documented interfaces.

## Rules

1. **Always link every project to the repository:** verify linkage with `tooling/project-link-check.ts` so no project floats disconnected from `mojo-molotov/figatellultimate`.
2. **Use GraphQL thoughtfully and keep runs idempotent:** check schema capabilities before assuming a field/view operation is impossible, and batch mutations with aliases where appropriate.
3. **Document every project:** maintain a clear description and README for each board.
4. **Plan before mutating:** use `tooling/project-audit.ts` in read-only mode before applying changes.
5. **Respect known API limits:** view grouping and sorting cannot be configured via the GraphQL interface and must be set manually in the GitHub UI.

## Move a card

Use the deterministic wrapper to resolve every linked project's ID, `Status` field option, and item ID (with `--limit 1000` built in) and update all boards atomically:

```sh
pnpm project:move <issue-number> --status "In Progress" [--project <n>] [--assign-me] [--dry-run]
```

Pass `--project <n>` only when targeting a single board; omitting it updates every linked project holding the issue.

## Reconcile and close a milestone

Read-only, with the milestone's number instead of 12: its issues, then the open ones that have none.

```sh
gh api --paginate 'repos/{owner}/{repo}/issues?milestone=12&state=all&per_page=100' --jq '.[] | select(.pull_request == null) | [.number,.state,.title] | @tsv'
gh api --paginate 'repos/{owner}/{repo}/issues?milestone=none&state=open&per_page=100' --jq '.[] | select(.pull_request == null) | [.number,.title] | @tsv'
```

- Compare them with the tracking issue's list and the project's cards before changing any of the three.
- For each unfinished issue, propose to keep it, move it, split it or drop it, with the reason. Move the issue itself, so that its history follows.
- A milestone emptied by moving its issues has delivered nothing: close it on the evidence of what shipped, once the maintainer agrees.

## Reference

- Labels, milestones and tracking issues drive the derived fields (`tooling/project-fields.ts`); a field set by hand, such as `Priority`, is never overwritten silently.
- Views and built-in workflows, set by hand in GitHub: `docs/contributing/projects-manual-steps.md`.
