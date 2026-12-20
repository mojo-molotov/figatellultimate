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
