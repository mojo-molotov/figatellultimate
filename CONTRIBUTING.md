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

For deeper guidance on repository conventions, see the skills in `.claude/skills/` and the contract documents in the repository.

## Choosing, claiming, and finishing an issue

1. Pick an open issue from the [issue tracker](https://github.com/mojo-molotov/figatellultimate/issues) or the project roadmap (newcomers can start with [`good first issue`](docs/good-first-issues.md) candidates).
2. Comment on the issue to say you are working on it (or ask to be assigned) so work is not duplicated.
3. Keep pull requests focused on one logical change. Link the issue with `Closes #<number>` (or `Refs #<number>` when manual verification remains).
4. Before requesting review, make sure the relevant checks pass locally and CI is green on your pull request.

## Gitflow and branches

- `dev` is the integration branch. Branch off `dev` and open pull requests against `dev`.
- `main` holds released versions only. Do not push directly to `dev` or `main`.
- Name topic branches `feature/<name>` or `fix/<name>` in lowercase letters, digits, and hyphens.
- Pull requests are squash-merged into `dev`.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <imperative summary>
```

Common types: `fix`, `feat`, `docs`, `chore`, `ci`, `test`, `refactor`.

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
