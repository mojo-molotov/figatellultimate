# Agent issue pickup in agile mode

Rules for coding agents selecting and delivering backlog work under [planning horizons](planning.md), [agile planning mode](agile-planning.md), and [short iterations](iterations.md).

## Pickup rules

1. **Pick only from `Now`**, ordered by the current iteration's slice and priority.
2. **Never start `Later` items unprompted:** an agent may propose promoting a `Later` item to `Next` or `Now` with concrete evidence, but waits for approval before editing code.
3. **Validate before editing:** confirm the premise against the current `dev` branch and existing PRs so work is never duplicated (see [premise validation](triage.md#premise-validation-before-committing-419)).
4. **Record discovered work:** file out-of-scope bugs or follow-ups as separate English issues rather than widening the active PR.
5. **Respect held PRs:** never merge PRs explicitly flagged for human review.

## End-of-iteration report

When finishing a batch or iteration, report in a concise summary:

- Merged PRs and commit SHAs on `dev`.
- Open PRs still waiting on CI or human review.
- Discovered issues filed or `Later` items recommended for promotion.
- Key lessons learned or blockers encountered.
