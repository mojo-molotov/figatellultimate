# Good first issue program

Guidelines for selecting, preparing, and maintaining issues labeled `good first issue` so newcomers can land a useful pull request cleanly on their first contribution.

## Selection rules

Prefer small, self-contained tasks (`effort:S`) that carry low regression risk:

- **Documentation fixes or additions** (guides, examples, broken links, clarifying edge cases).
- **Focused unit or regression tests** (pure utilities, tooling helpers, CLI edge cases).
- **Small agent skill updates** under `.claude/skills/` or `examples/next/public/skills/`.

If a candidate issue spans multiple packages, requires architectural trade-offs, or cannot be completed in a single focused pull request, **split it first** and label only the small leaf issue.

## Preparation checklist (before applying `good first issue`)

Every labeled issue must include:

1. **Files to touch:** exact paths (or directories) involved.
2. **Commands to run:** exact local verification commands (e.g. `pnpm exec vitest run <path>`, `pnpm exec eslint <path> --max-warnings 0`, `pnpm format:check`).
3. **Expected result:** clear, testable acceptance criteria matching the PR checks (including whether a changeset under `.changeset/` is needed).
4. **Branch rule reminder:** the pull request targets `dev`. From a fork, any branch name will do.

## Kept for people from outside

Give a prepared issue both `good first issue` and `help wanted`. For 7 days from the second label, `pnpm claim` refuses it to our agent sessions, which would otherwise fix it within hours. After that, anyone may take it.

- Never label a security fault, or anything that is broken for users now: it cannot wait 7 days.
- If one becomes urgent meanwhile, a maintainer removes `help wanted`. An agent never does.

## Review cadence

Maintainers review the `good first issue` queue when triaging milestones:

- Remove the label once an issue is claimed, becomes stale/blocked, or grows in scope.
- Keep at least a handful of unblocked, well-specified issues available for new contributors.
- Prioritize fast, welcoming review feedback on first-time pull requests.
