# Short iterations and review routine

A lightweight cadence for planning, delivering, and reviewing small batches from `Now` on the roadmap project (see [planning horizons](planning.md) and [agile planning mode](agile-planning.md)).

## Iteration cycle

1. **Plan (5–10 min):** write a one-sentence iteration goal and select a small set of ready items from `Now`.
2. **Deliver:** ship thin, independently verified PRs to `dev` (one logical change per PR, green CI before squash merge, PRs ready together on one `train/<date>`).
3. **Review (5–10 min):** record what shipped, what surprised the team, and what should change in the next slice.
4. **Reset unfinished work:** unfinished items **return to planning** rather than automatically rolling into the next iteration—confirm they are still the highest-value slice first.

## Iteration review template (English)

```md
### Iteration <label> review
- **Goal:** <one sentence>
- **Delivered:** #<pr> (<summary>), ...
- **Returned to planning:** #<issue> (<reason>), ...
- **Learned:** <short notes>
```
