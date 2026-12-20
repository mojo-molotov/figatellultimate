# Agile planning mode for incremental delivery

How humans and agents work together in small, usable increments without rewriting the whole backlog upfront. Complements [planning horizons](planning.md), milestones, tracking issues, and the GitHub Project board.

## Core loop

1. **Thin end-to-end slices:** deliver the smallest independently verifiable change that gives real value (one PR, green CI, clean merge to `dev`).
2. **Short feedback loops:** check CI, reports, and user feedback right after each increment lands rather than batching large unverified changes.
3. **Just-in-time refinement:** refine an issue right before moving it into `Next` or `Now` (see [just-in-time refinement](jit-refinement.md)).
4. **Re-plan after each increment:** adjust priority, horizon, and the next slice based on what was actually learned.

## Fixed vs. flexible

| Stays fixed | Stays flexible |
| --- | --- |
| Quality rules (`prettier`, `eslint --max-warnings 0`, `typecheck`, tests, CI) | Order of upcoming `Next` / `Later` items |
| Testable **Done when** criteria on every active PR | Scope of speculative `Later` items |
| Review gates and branch rules (`feature/*` / `fix/*` → `dev`) | Splitting or dropping slices when simpler solutions emerge |
| English-only issues, PRs, and comments | Which agent or developer picks the next ready slice |

## Adopting without churn

Existing backlog issues are **not** rewritten to match this mode. Apply incremental slicing and just-in-time refinement as issues are picked, triaged, or promoted.
