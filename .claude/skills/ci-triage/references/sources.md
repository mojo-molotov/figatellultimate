# Sources

- nub's `ci-triage` skill: judge jobs and check runs, never a run's rolled-up conclusion; a later green run on the same commit supersedes a red one. https://raw.githubusercontent.com/nubjs/nub/main/.claude/skills/ci-triage/SKILL.md
- "CI Health Check, a CI skill for Claude Code" (GBTI Network): logs through the jobs API since `--log-failed` often returns nothing; three buckets (broken by commit, provisioning gap, flaky or external) with a single re-run for the last; never weaken an assertion to pass. https://dev.to/gbti-network/ci-health-check-a-ci-skill-for-claude-code-2njg
- bkircher's `gh-run-failure` skill: never print whole logs, name the failing test and the command that runs it locally. https://skills.sh/bkircher/skills/gh-run-failure
- GitHub Docs, "About GitHub-hosted runners" and the runner images' retirement notices: which `macos-*` labels exist, which need billing.
