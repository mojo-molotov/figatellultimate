# Architecture Decision Records

Short, immutable records capturing significant architectural and process decisions, their context, and their consequences.

## When an ADR is required

Create a new ADR before merging changes that:

- Introduce a new package or change dependency boundaries enforced by `dependency-cruiser`.
- Alter the public API contract, styling slot/token surface, or release/branching process.
- Choose between competing technical approaches with lasting maintenance cost (for example, Studio architecture).
- Supersede a previously accepted decision.

## Lifecycle

1. Copy [`0000-template.md`](0000-template.md) to `NNNN-<kebab-slug>.md` with the next sequential number.
2. Open a pull request against `dev` with status `Proposed`.
3. Once accepted and merged, treat the record as **immutable**. To change a decision, add a new ADR that marks the earlier one as `Superseded by NNNN`.

Browse the [numbered records](./) for earlier decisions. Check each record’s status before relying on it.
