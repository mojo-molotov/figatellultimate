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
