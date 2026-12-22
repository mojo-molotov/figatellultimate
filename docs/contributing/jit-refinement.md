# Just-in-time issue refinement

Issues stay lightweight while they live in `Later` and receive full specification only when they approach `Now`. Existing detailed issues are **not** shortened—they remain valid proposals for future refinement.

## Requirements by horizon

| Horizon | Required detail |
| --- | --- |
| **Later** | Title, one sentence describing intent, and evidence/link if available. |
| **Next** | Full issue template with clear scope, milestone, effort label, and testable **Done when** items. |
| **Now** | Validated against current code, tests, reports, and user feedback (see [premise validation](triage.md#premise-validation-before-committing-419)) with no unresolved blocker. |

## Promotion rule

- Do not move an item from **Later → Next** until its **Done when** items are concrete and checkable.
- Do not move an item from **Next → Now** until its premise has been verified once against the current `dev` branch and recorded on the issue in English.

## Check an issue before pickup

Run this read-only check from a checkout with dependencies installed. Replace the number with the issue under review.

```sh
gh api repos/{owner}/{repo}/issues/312 | node tooling/issue-readiness.ts
```

- **Exit 0, review.** Confirm the premise on current `dev`, the planning horizon and availability. For each bullet identify an observable result and a test or manual check. Review comments for blockers outside GitHub's dependency links. A structurally complete issue can still require clarification.
- **Exit 1, triage.** Return all reasons to [triage](triage.md). Correct the issue and repeat the check before claiming it.
- **Exit 2, input unavailable.** Check access, issue state and the REST response. A missing dependency summary leaves blocker status unknown. Defer pickup.

An open work item needs a title, a concrete **Scope**, testable **Done when** bullets, an assigned milestone and exactly one confirmed effort label (`effort:XS`, `effort:S`, `effort:M`, `effort:L` or `effort:XL`). Resolve open blocking dependencies and the `state:blocked` or `needs-triage` labels. For a tracking issue, pick an actionable child.

The checker accepts Markdown sections and GitHub form headings. The forms ask for no effort: a maintainer sets the `effort:*` label during triage. Bug reports can arrive without acceptance criteria. Refine them during triage. Lightweight Later proposals can wait until promotion.
