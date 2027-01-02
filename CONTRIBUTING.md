# Contributing

Thank you for contributing to figatellultimate. This guide takes you from a fresh clone to a merged pull request.

## Setup

Requirements:

- Node.js `>=24`
- `pnpm@12.18.0` (via Corepack or standalone installation)

```sh
git clone https://github.com/mojo-molotov/figatellultimate.git
cd figatellultimate
pnpm install
```

Optional for long-lived clones: `reports/*` are orphan branches force-pushed by CI. Fresh clones stay small, but repeated fetches can accumulate old report snapshots in local Git cruft packs. Skip fetching them by default:

```sh
git config --add remote.origin.fetch '^refs/heads/reports/*'
```

## Main commands

| Command              | What it runs                                                      |
| -------------------- | ----------------------------------------------------------------- |
| `pnpm format:check`  | Prettier formatting check                                         |
| `pnpm lint`          | ESLint checks across packages, tooling, and the example           |
| `pnpm depcruise`     | Package and example boundary checks                               |
| `pnpm knip`          | Unused exports, files, and dependencies check                     |
| `pnpm typecheck`     | TypeScript typecheck across workspace packages                    |
| `pnpm test`          | Unit and integration test suites                                  |
| `pnpm build`         | Build all workspace packages                                      |
| `pnpm lint:packages` | Validate published package manifests and exports (`publint`)      |
| `pnpm test:tooling`  | Tooling and workflow contract tests                               |
| `pnpm check`         | Full local gate (format, example, lint, boundaries, tests, build) |

[`CLAUDE.md`](CLAUDE.md) holds the project's rules, with task guides in `.claude/skills/` and path-scoped rules in `.claude/rules/`. Which package may import which is written in [`tooling/boundaries/roles.ts`](tooling/boundaries/roles.ts). The [published reports](https://mojo-molotov.github.io/figatellultimate/) show the state of `dev`.

## Clean up after local tests

Stop test runners and watchers first. From the repository root, preview the ignored files Git would remove.

```sh
git clean -ndX -- allure-results/ allure-report/ coverage/ tooling/.tmp/
find packages -maxdepth 2 -type d \( -name .tmp -o -name coverage \) -exec git clean -ndX -- {} +
```

- `allure-results/` holds raw results and attachments from CI or runs with `ALLURE=1`. `allure-report/` holds the rendered report. Keep either if you still need that run. The first command leaves `history.jsonl` in place.
- Root `coverage/` holds generated coverage data from workspace scripts (a direct Vitest coverage run inside a package can also create `packages/<name>/coverage/`). Tests under `tooling/` and individual packages create temporary projects in their own `.tmp/` folders. Interrupted runs can leave those projects behind.

Inspect the contents of each listed directory. To remove the listed files, repeat each command with `-fdX` in place of `-ndX`. Omit any path you want to keep. Avoid passing wildcard pathspecs such as `'packages/*/.tmp/'` directly to `git clean -X`, because Git expands them across sibling ignored directories like `node_modules/` and `dist/`.

**Check the root `.tmp/` separately.** It can hold the only copies of task notes and backups (`todo-notes/`, `todo-copies/`), review records, audit evidence and unfinished work. Inspect hidden files too. Copy anything you still need outside the repository and verify the copies. Git cannot restore ignored files. Only when everything left is disposable, preview with `git clean -ndX -- .tmp/` and remove it with `git clean -fdX -- .tmp/`.

## Working with an AI agent

Any tool is welcome, and none is required. The same rules apply to all: [AGENTS.md](AGENTS.md) leads there, and [a table](.claude/skills/agent-code-review/references/tools.md) says what each tool reads by itself.

- You answer for what your agent writes: read it before opening the pull request.
- Keep your hooks, MCP servers and agent settings on your machine. A pull request that adds some is refused.
- Put [the guard](.claude/skills/agent-code-review/references/guard.md) on your machine: it stops your agent before it installs code nobody has read, and gives you [`/afk on`](.claude/skills/agent-code-review/references/guard.md#when-you-are-away) for the moments you leave it working alone. The page has a prompt that does it, for Claude Code, Codex, Grok, Cursor, Gemini and Copilot.
- Before installing a skill, a plugin or an MCP server, review its exact source: `pnpm scan:agents <owner>/<repo>` downloads it apart and reads it without running it.
- Before a script runs on your machine, your agent shows you how to read it, and goes through it with you if you ask ([short-commands](.claude/skills/short-commands/SKILL.md)). If it does not, say no.
- Before checking out someone else's pull request, do the same with `pnpm scan:agents pull/<number>`. In VS Code, keep Restricted Mode for a branch you have not read.

## Choosing, claiming, and finishing an issue

Write issues, pull requests, and **all comments** on them in **English** (even if you discuss the task with a collaborator in another language).

1. Pick an open issue from the [issue tracker](https://github.com/mojo-molotov/figatellultimate/issues) or the [project roadmap](https://github.com/users/mojo-molotov/projects/3) (newcomers can start with [`good first issue`](docs/contributing/good-first-issues.md) candidates).
2. Comment on the issue to say you are working on it (or ask to be assigned) so work is not duplicated.
3. Keep pull requests focused on one logical change. Link the issue with `Closes #<number>` (or `Refs #<number>` when manual verification remains).
4. Before requesting review, make sure the relevant checks pass locally and CI is green on your pull request.

## Gitflow and branches

- `dev` is the integration branch. Branch off `dev` and open pull requests against `dev`.
- `main` holds what is stable, published or not. Do not push directly to `dev` or `main`.
- Name topic branches `feature/<name>` or `fix/<name>` in lowercase letters, digits, and hyphens. From a fork, any name will do, except our own prefixes (`train/`, `wagon/`, `dependabot/`, `batch/`, `release/`, `changeset-release/`, `hotfix/`).
- Once its CI is green, a maintainer retargets a pull request to a `train/<date>` branch and squash-merges it there. The train, one pull request or several, is reviewed whole before it joins `dev`: nothing changes for its author, and nobody merges a pull request into `dev` by its own button. A comment says so on each one once its CI is green. A maintainer reads the pull requests of new contributors, and approves their last commit, before they board: a push after that asks for another reading. [Sign your commits](https://docs.github.com/en/authentication/managing-commit-signature-verification): an unsigned one waits for the same approval, whoever wrote it.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <imperative summary>
```

Common types: `fix`, `feat`, `docs`, `chore`, `ci`, `test`, `refactor`.

From a fork, other titles only give a warning: your commits are squashed under the pull request's title, which a maintainer corrects if needed.

## Changesets

Any pull request that modifies a published package under `packages/*` must include a changeset file under `.changeset/<slug>.md`:

```md
---
'@figatellultimate/<package>': patch
---

Short description of the change.
```

Use `patch` for fixes, `minor` for backwards-compatible features, and `major` for breaking changes (including removing a styling slot or token from a released package).

## Code ownership and reviews

[`.github/CODEOWNERS`](.github/CODEOWNERS) assigns `@mojo-molotov` as owner across every package, workflow, tooling directory, and sensitive release/security file.

- Review ownership whenever a new package is added under `packages/`.
- Sensitive areas (`.github/workflows/`, `SECURITY.md`, `.changeset/`, public package entry points, and `packages/*/package.json`) require owner review before merging.

## Community and support

- Read the [Code of Conduct](CODE_OF_CONDUCT.md) for expected behavior.
- See [SUPPORT.md](SUPPORT.md) for where to ask questions or report issues.
- Report security vulnerabilities privately according to [SECURITY.md](SECURITY.md).
- Internal repository documentation lives under [`docs/`](docs/README.md) (separate from public end-user docs in `examples/next/content/pages/docs/`). Architecture graphs and Markdown are generated by `pnpm graphs`, never hand-edited.
