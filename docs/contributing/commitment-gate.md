# Commitment gate for large initiatives

A short readiness check required before committing to a multi-issue initiative (`effort:L` or a new tracking epic). The goal is to confirm demand, define a small first slice, and surface key risks early—not to stall work that already has clear user demand.

## Checklist (record on the tracking issue)

1. **Demand evidence:** link the user request, audit finding, benchmark, or bug reports showing why this initiative matters (see [evidence levels](planning.md#evidence-levels-418)).
2. **Smallest useful first slice:** name one independently shippable PR or milestone increment that delivers real value before tackling the full scope.
3. **Main risks & unknowns:** list the top technical, UX, or maintenance risks. When the main risk is unknown, open a small **research or prototype** issue before committing to implementation.
4. **Stop / pivot conditions:** state explicitly what evidence would cause the team to pause, shrink, or stop the initiative.
5. **Horizon decision:** move only the first slice into `Now` (or `Next`); leave speculative follow-ups in `Later`.

## Recording the decision

Post the completed 5-line check as an English comment on the tracking issue before moving its implementation sub-issues to **In Progress**.
