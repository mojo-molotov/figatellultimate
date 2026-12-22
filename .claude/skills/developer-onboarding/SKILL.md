---
name: developer-onboarding
description: Use this skill whenever onboarding a new developer or contributor to guide them through repository setup, branches, skills, docs, issues, milestones, reports, and checks.
---

# Developer Onboarding

Provide an ordered, self-contained tour of `figatellultimate` without assuming prior knowledge.

## Ordered tour

1. **Setup & rules:** read `CLAUDE.md` (every tool's rules, `AGENTS.md` sends there) and `CONTRIBUTING.md` (English-only on GitHub, gitflow branches, local checks).
2. **Branches & PR flow:** read `.claude/skills/gitflow/SKILL.md` (`dev` default, `feature/*` and `fix/*` squash-merged into a `train/<date>`, reviewed whole before `dev`, `main` stable).
3. **Architecture & boundaries:** inspect `tooling/boundaries/roles.ts` and `.claude/skills/layer-boundaries/SKILL.md`.
4. **Active work:** inspect GitHub Projects (`docs/contributing/projects-manual-steps.md`), open issues, and milestones.
5. **Quality checks & CI:** run `pnpm check` locally; review workflows in `.github/workflows/ci.yml` and published reports (`https://mojo-molotov.github.io/figatellultimate/`).
6. **Skills catalog:** browse the Skills table in `CLAUDE.md` before starting any recurring task.
