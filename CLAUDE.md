# figatellultimate

Typed MDX content-management monorepo (`packages/`, `examples/next`, `tooling/`; pnpm, Turborepo, Node >=24).
Task procedures live in `.claude/skills/<name>/SKILL.md`; file-scoped rules live in `.claude/rules/*.md`.

## Hard invariants (never bypass)

1. **No agent in CI, no API billing**: never run a coding agent, LLM, `claude -p`, or model API in any workflow or script (budget: interactive subscriptions `< €50/mo`). Pin Actions to 40-char SHAs and Docker images to `@sha256:` digests.
2. **Branch & release protection**: never push directly to `main` or `dev`, never `--force` (`--force-with-lease` on own branch only), never merge to `main` or publish to npm without explicit user approval.
3. **Zero-execution repo & `/afk` guard**: never commit hooks, MCP servers, or agent settings (deny-only `.claude/settings.json` excepted); keep `pnpm scan:agents` clean. Never disable, weaken, or work around `/afk` (`tooling/agent-guard*`).
4. **External scripts**: show a `READ IT FIRST` notice (`cat <file>` + offer to review together) before the user runs any downloaded or generated script (`short-commands` skill).
5. **Supply chain**: no `pnpm.overrides` and no new `allowBuilds` entries in `pnpm-workspace.yaml` without review (`.claude/rules/dependencies.md`).
6. **Anthropic guidance**: never apply Anthropic recommendations without asking. Always propose them first with their exact source (`skill-review` skill).

## Language & interaction

- Do not use em dashes (U+2014) in user replies, GitHub comments, issues, PR descriptions, commit messages or written prose. Use commas, parentheses or separate sentences.
- **Always answer the user in English**, whatever language they write in.
- **Write everything in the repo in English** (code, comments, commits, issues, PRs, PR comments), except French content/messages in `examples/next` and reader comments inside multilingual code snippets.
- **American spelling** in identifiers and test titles; **typographic apostrophe `’`** and French no-break spaces in example content.
- Answer a user question on the **first line** of your reply before doing other work.
- Commands or text for the user to copy are **short, alone, and end the turn** (`short-commands` skill).

## Workflow

- **Branching**: branch `feature/<name>` or `fix/<name>` from `dev`; merge trains via `tooling/train-merge.ts` and batches to `main` via `tooling/main-merge.ts` (`gitflow` skill).
- **Milestones**: at the start of each roadmap cycle and after closing issues, close every milestone that reaches 100% ([issue delivery](.claude/skills/issue-delivery/SKILL.md#close-completed-milestones)).
- **Claims**: `pnpm claim <n>` before working on an issue or taking over a pull request or a train; exit 1 means it is not free, read why (`issue-delivery` skill).
- **A feature is three things in one PR**: its code, its documentation, and its demonstration on a page of `examples/next` that the documentation links to, or the reason why no page can show it (`.claude/rules/public-contracts.md`).
- **Ship**: **commit and push finished work without asking**, on its own branch, with a PR targeting `dev`.
- **Mistakes & audits**: for any recurring fault found by a review or the user, fix every instance, remove copies from comments, fixtures, docs and examples (justify any necessary copy in the PR), and encode twice-repeated classes at the highest level that works (`.claude/rules/rule-enforcement.md`; skill rules last). Never embed issue/PR IDs in code, tests, changesets, or package metadata.
- **Experiment notes**: when you observe a measurable workflow bottleneck (repeated conflict hotspot, queue/CI delay, false-red check, idle wait, or stuck runner), post a brief, self-contained comment on the matching open experiment issue. Never cite local-only files (`TODO.md`, `.tmp/`, machine paths); format and guardrails in `.claude/skills/experiments/SKILL.md`.
- **Local state**: if `TODO.md` (gitignored, shared with `/afk`) is active, update it as tasks move and before compaction; print it in the terminal **only when asked** (`session-handoff` skill).

## Essential commands & pointers

- Iterate on one package: `pnpm vitest run --project <name>`
- Auto-fix formatting & lint: `pnpm exec eslint . --fix`
- Full pre-push gate (run once at the end): `pnpm check`
- Security scan of agent-readable files: `pnpm scan:agents`
- Search research notes before optimizing or diagnosing tool quirks: `grep -rin <word> .ai/wiki` (`.claude/rules/ai-wiki.md`).
- Write repo and skill scripts in `.ts`/`.mts` (`.mjs` only where a tool requires it).

## Path-scoped rules

Claude Code auto-loads `.claude/rules/*.md` by `paths:`; other tools check matching rule files before editing:
`tests.md`, `ui-a11y.md`, `cross-platform.md`, `packages-architecture.md`, `public-contracts.md`, `package-entries.md`, `scaffold.md`, `dependencies.md`, `workflows-and-secrets.md`, `internal-docs.md`, `ai-wiki.md`, `rule-enforcement.md`.
