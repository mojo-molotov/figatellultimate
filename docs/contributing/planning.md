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

## Backlog limits and icebox (`#420`)

- **Now:** keep small and focused (target **≤ 10** active items per lane).
- **Next:** queued, well-scoped items ready to pull (target **≤ 25** items).
- **Icebox:** valid ideas that are not active move out of `Now`/`Next` into an icebox horizon (or `Later`) so the active backlog stays readable without losing context.
- Exceeding a limit triggers a brief pruning review before adding new work.
