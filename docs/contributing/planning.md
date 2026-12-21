# Planning, priorities, and backlog hygiene

How milestones, tracking issues, waves, projects, priorities, evidence levels, and backlog limits work together.

## Planning tools (`#417`)

- **Milestones:** group issues by theme (e.g. `Developer experience`, `Test reliability`).
- **Tracking issues (`tracking` label):** order related work and link sub-issues without duplicating details.
- **Waves:** sequence a tracking issue into small, shippable batches.
- **Projects:** provide the cross-cutting board view, horizon (`Now`, `Next`, `Later`), and audit fields. See [manual GitHub Projects steps](projects-manual-steps.md) for view setup that cannot be automated.

## Priority policy (`#404`)

Every proposed priority states its reason. Review priorities whenever milestones are triaged.

| Level | Definition                                                                       | Example                                                      |
| ----- | -------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `P0`  | Security vulnerability, data loss, or broken main/dev build blocking all work.   | HTML injection in published reports; broken `dev` CI.        |
| `P1`  | User-facing regression, release blocker, or reliability issue hurting delivery.  | Unstable watcher test; broken navigation on mobile.          |
| `P2`  | Concrete DX, tooling, or documentation improvement with clear near-term value.   | CLI completions, bundle-size report, generated roadmap.      |
| `P3`  | Speculative ideas, polish, or long-horizon research with no current blocker.     | Exploratory refactors, future Studio polish items.           |

## Evidence levels (`#418`)

Record why an issue exists in its notes (with a link to the report, file, or user feedback):

- **observed:** seen directly during use, testing, or audit (e.g. mobile pager height mismatch).
- **requested:** explicitly asked for by a user or maintainer.
- **measured:** backed by a benchmark, Lighthouse score, coverage report, or scanner finding.
- **assumed:** hypothesis to validate before committing to large implementation effort.

## Planning horizons: Now, Next and Later (`#416`)

**Priority** answers *how important* an issue is (`P0`–`P3`). **Horizon** answers *when* the team commits to working on it (`Now`, `Next`, `Later`). The two fields stay separate: a `P2` quick win may sit in `Now`, while an important `P1` initiative waiting on a prerequisite may stay in `Next`.

| Horizon | Purpose | Maximum size | Entry criteria | Exit criteria |
| --- | --- | --- | --- | --- |
| **Now** | Active commitments being executed in the current batch. | **≤ 10** items per lane | Clear scope, concrete "Done when", no unresolved blocker, and aligned with an active milestone or user need. | Merged to `dev`, closed as already done, or explicitly moved back to `Next`/`Later` with a note. |
| **Next** | Well-scoped work queued to pull once a `Now` slot opens. | **≤ 25** items | Validated problem statement, clear milestone, and estimated effort (`effort:S` or `effort:M`). | Pulled into `Now`, consolidated into a smaller/larger issue, or demoted to `Later`. |
| **Later** | Valid ideas, long-horizon research, and icebox items. | Uncapped | Worth remembering, but not committed to right now. | Re-evaluated during milestone triage and promoted to `Next` before work begins. |

Issues in **Later** are **not** worked on without a deliberate review moving them to `Next` or `Now`.

## Backlog limits and icebox (`#420`)

- Exceeding the **Now** or **Next** limit triggers a brief pruning review before adding new work.
- Valid items that are no longer active move into **Later** (icebox) so the active backlog stays readable without losing context.

## Milestone lifecycle

### Define the outcome

Review [open and closed milestones](https://github.com/mojo-molotov/figatellultimate/milestones) before proposing a new one. Group work that shares an outcome and a completion decision. Use a short name in the vocabulary of the project, such as **Dependency graph insights**. Reuse an existing milestone when its description already covers the outcome. Use a tracking issue to order dependent changes within it.

A creation proposal includes the name, intended users, outcome, exclusions, tracking issue, owner for the review, and a way to verify completion. Set a due date only for a real commitment, with the reason and time zone recorded in the description. Otherwise choose a review date in the planning routine and leave the due date empty. After approval, create the milestone in the repository, verify its number and link it from the tracking issue.

### Reconcile the plan

At each [iteration review](iterations.md), and before changing a due date or closing a milestone, compare the live issue list with the tracker's plan, sub-issues and project cards. These read-only commands use the current repository. Replace 12 with the milestone number.

```sh
gh api --paginate 'repos/{owner}/{repo}/milestones?state=all&per_page=100' --jq '.[] | [.number,.title,.state,.due_on,.open_issues,.closed_issues] | @tsv'
gh api --paginate 'repos/{owner}/{repo}/issues?milestone=12&state=all&per_page=100' --jq '.[] | select(.pull_request == null) | [.number,.state,.title,.html_url] | @tsv'
gh api --paginate 'repos/{owner}/{repo}/issues?milestone=none&state=open&per_page=100' --jq '.[] | select(.pull_request == null) | [.number,.title,.html_url] | @tsv'
```

- Report completed and remaining outcomes separately. Total the current effort labels of actionable issues using the [triage scale](triage.md). Exclude parent trackers and PRs from the estimate. List missing or ambiguous estimates separately.
- For each orphan, compare its scope with the milestone descriptions. Propose the closest fit or leave it in triage with a reason. Check for issues still assigned to a closed milestone, including reopened issues.
- Investigate differences before editing. A linked sub-issue can belong to a different milestone. Record the dependency and owner. If new work changes the promised outcome, present the scope and date trade-off before adding it.

### Roll over or close

For each unfinished item, propose keeping it, moving it to a named destination, splitting the remaining outcome, or dropping it with a reason. Include the effect on both milestones and any dependent work. On approval, move the existing issue to preserve its history. Record the source milestone, destination, reason, remaining checks and next review. Update the tracker and project and verify both lists again.

For example, if the graph inspector ships but revision comparison still needs retained data, keep the comparison and its prerequisite visible together. An empty issue list after moving both tasks does not demonstrate that comparison shipped.

Before closing, link the delivered evidence, document any agreed exclusions or rollover, and reconcile every tracker checkbox. Confirm no unresolved work remains assigned. Close the milestone after approval and verify its state, issue counts and roadmap view. Retain the closed milestone for history. Reopen it only when the original commitment is active again.
