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

## Move a card

`gh project item-edit` wants ids, not names. Set the project's number, the issue's and the status (`Todo`, `In Progress`, `Done`):

```sh
p=3; n=828; status='In Progress'; owner=mojo-molotov
project=$(gh project view $p --owner $owner --format json --jq .id)
field=$(gh project field-list $p --owner $owner --format json --jq '.fields[] | select(.name=="Status") | .id')
option=$(gh project field-list $p --owner $owner --format json --jq ".fields[] | select(.name==\"Status\") | .options[] | select(.name==\"$status\") | .id")
item=$(gh project item-list $p --owner $owner --limit 1000 --format json --jq ".items[] | select(.content.number==$n) | .id")
gh project item-edit --id "$item" --project-id "$project" --field-id "$field" --single-select-option-id "$option"
```

`item-list` returns 30 cards unless `--limit` says more: an empty `item` can mean a card further down, not a missing one.

## Reference

- Workflow conventions: `docs/contributing/projects-workflow.md`.
