# Manual GitHub Projects steps

GitHub Projects v2 exposes most item, field, and label operations through its GraphQL API, but **saved view layout** (grouping, sorting, column order, and filter presets) cannot currently be created or updated via `gh` or GraphQL. This checklist lists the steps maintainers still perform once in the GitHub web UI so board setup is reproducible.

Remove an item from this list as soon as the GitHub API or `gh project` CLI gains support for it.

## 1. Create and configure recommended views

Open the repository's project board in GitHub and configure the views below from the **View** menu (`+ New view`).

### Active board (`Now`)

1. Layout: **Board**.
2. Filter: `is:open -label:"tracking"`.
3. Column field (**Group by**): `Horizon` (or `Status` when the board has no `Horizon` field).
4. Sort within columns: `Priority` ascending (`P0` first), then `Milestone` ascending.
5. Save changes (`Save changes` button on the view tab).

### Milestone progress (`By milestone`)

1. Layout: **Table**.
2. Filter: `is:open`.
3. **Group by**: `Milestone`.
4. **Sort by**: `Priority` ascending, then `Title` ascending.
5. Visible fields: `Title`, `Status`, `Priority`, `Labels`, `Assignees`.
6. Save changes.

### Triage queue (`Needs triage`)

1. Layout: **Table**.
2. Filter: `is:open label:"needs-triage"`.
3. **Group by**: `None` (flat list).
4. **Sort by**: `Created` descending (newest first).
5. Visible fields: `Title`, `Labels`, `Milestone`, `Linked pull requests`.
6. Save changes.

### Tracking overview (`Initiatives`)

1. Layout: **Table** (or **Roadmap** when target dates are set).
2. Filter: `is:open label:"tracking"`.
3. **Group by**: `Milestone`.
4. **Sort by**: `Title` ascending.
5. Save changes.

## 2. Project workflows (built-in automations)

Under **Project settings → Workflows**, verify these built-in rules are enabled:

- **Item added to project**: set `Status` to `Todo`.
- **Item closed** / **Pull request merged**: set `Status` to `Done`.
- **Auto-add to project**: optional; restrict to `is:issue is:open` if you want new issues queued automatically.

## 3. Verification checklist

Whenever this guide is edited, check it against the current `gh project --help` subcommands and GitHub Projects GraphQL schema:

- Saved view creation/editing (grouping, sorting, column visibility, filters): **manual UI only**.
- Built-in workflow rules (**Project settings → Workflows**): **manual UI only**.
- Linking a project to the repository (**Settings → Projects**): check `gh project link` availability for your token scope; if unavailable, link it in the UI.
- Creating items, setting labels/milestones, and updating single-select/text fields: **automated** (do not add them here).
