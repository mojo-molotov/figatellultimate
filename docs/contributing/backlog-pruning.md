# Backlog pruning review routine

A lightweight, **read-only-first** routine for reviewing the backlog periodically so issues stay accurate, small, and actionable without silently closing valid work.

## What the review flags

Run the review against open issues and pull requests and collect items that are:

- **Old / inactive:** untouched beyond the triage window (see [stale issue policy](triage.md)).
- **Assumed:** still carrying `evidence: assumed` without validation against code, tests, or user feedback.
- **Duplicate / already done:** overlapping another open issue or already satisfied on `dev`.
- **Blocked:** waiting on an external dependency, prerequisite PR, or unanswered decision.
- **Unowned:** active in `Now` without an assignee, active branch, or linked PR.

## Report format and confirmation gate

Produce a short Markdown summary grouped by proposed action. **Apply no mutations automatically** without confirmation:

| Issue | Milestone | Horizon | Finding | Proposed action | Evidence |
| --- | --- | --- | --- | --- | --- |
| `#123` | `Example` | `Next` | Implemented in `#456` | Close as completed | Commit / file link |

Allowed proposed actions:

- **Keep** (optionally update `Priority` or `Horizon`).
- **Rewrite** (narrow scope or update "Done when").
- **Merge / close as duplicate** (link the canonical issue).
- **Ice** (move from `Now`/`Next` to `Later` — see [planning horizons](planning.md)).
- **Close as completed** (link the merged PR or commit).

Never auto-close security reports or `tracking` umbrella issues.

## After confirmation

1. Apply the approved closes, rewrites, and comments.
2. Refresh each touched issue's **Horizon** (`Now` / `Next` / `Later`) and **Priority** (`P0`–`P3`).
3. Confirm `Now` and `Next` stay within the limits defined in [planning.md](planning.md).
