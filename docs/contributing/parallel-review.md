# Parallel work and review delays

Keep the current worktree and pull request workflow. In eight consecutive merges to `dev` on 20 December 2026, six pairs of PRs were open at the same time. None of those pairs shared a changed path. The longest waits came from different stages, so a faster runner or a source-control migration would address little of the elapsed time in this sample.

## Where the time went

All values are seconds. Links open the CI run for the final commit. The job intervals also include the example app workflow where it ran.

| PR | Open to final run creation | First job wait | Job execution window | Last job to merge | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| [569](https://github.com/mojo-molotov/figatellultimate/actions/runs/50660066829) | 3 | 3 | 201 | 969 | 1176 |
| [570](https://github.com/mojo-molotov/figatellultimate/actions/runs/50661051975) | 3 | 2 | 154 | 22 | 181 |
| [571](https://github.com/mojo-molotov/figatellultimate/actions/runs/50661554363) | 4 | 3 | 213 | 10 | 230 |
| [572](https://github.com/mojo-molotov/figatellultimate/actions/runs/50662514476) | 3 | 2 | 255 | 253 | 513 |
| [573](https://github.com/mojo-molotov/figatellultimate/actions/runs/50662924128) | 4 | 2 | 148 | 12 | 166 |
| [574](https://github.com/mojo-molotov/figatellultimate/actions/runs/50663736758) | 3 | 2 | 136 | 2075 | 2216 |
| [575](https://github.com/mojo-molotov/figatellultimate/actions/runs/50667278064) | 1976 | 2 | 141 | 34 | 2153 |
| [576](https://github.com/mojo-molotov/figatellultimate/actions/runs/50664348519) | 3 | 2 | 355 | 1529 | 1889 |

- **Runner wait.** Across 59 successful jobs the median delay from job creation to start was 6 seconds and the maximum was 22 seconds. This includes scheduling overhead. The table shows the time to the first start, then the wall-clock window through the last completion. Parallel jobs overlap.
- **Branch lifetime.** [PR 575](https://github.com/mojo-molotov/figatellultimate/pull/575/commits) had five commits. The last arrived 10 seconds before the final run was created. Counting the first 1,976 seconds as CI queue time would misclassify ongoing development.
- **Review.** PRs 574 and 576 remained open for 34 minutes 35 seconds and 25 minutes 29 seconds after the last successful job. None of the eight PRs recorded a submitted GitHub review. Time spent reading code, waiting for approval outside GitHub or waiting for the author to merge is unknown. A post-check interval alone cannot establish review overload.
- **Conflicts.** PRs 574, 575 and 576 overlapped across editorial guidance, dashboards and package pages. PR 569 overlapped with 570 and 571, and 572 overlapped with 573. Their final diffs had disjoint paths. This cannot rule out a local conflict resolved before a push or a semantic conflict between files.

## Low-cost follow-ups if the pattern recurs

1. **Record the handoff for ready PRs.** If the long post-check intervals recur, try one line in the existing [handoff](agent-workflows.md) naming the next decision and its owner. Compare ten PRs before and after the trial, separating intentional holds. Drop the line if it adds no information. Preserve all required checks and merge approvals.
2. **Check shared outputs before splitting tasks.** A generated file or shared index can connect otherwise separate tasks. If a collision occurs, attach the two PRs and affected paths to [the coordination issue](https://github.com/mojo-molotov/figatellultimate/issues/319). Try assigning that output to one branch and compare the combined build with the same changes applied sequentially. There is no observed collision here to justify a new lock or queue.

## Repeat the sample

Use `gh pr view NUMBER --json createdAt,mergedAt,headRefOid,reviews,commits,files`. For each head SHA, request `actions/runs?event=pull_request&head_sha=SHA` under the repository API and retrieve `actions/runs/ID/jobs` for each run. Include successful jobs, skip skipped jobs and check for reruns. This sample used first attempts only. Compare the earliest run creation, earliest job start and latest job completion in UTC. For overlapping open-to-merge intervals, intersect the final file lists.

This one-day sample excludes abandoned work and cannot establish long-term capacity. Revisit the decision if repeated contention or queueing appears. The [large-scale source-control case study](https://www.anthropic.com/research/redesigning-source-control) raises a scaling question that these measurements do not show locally.
