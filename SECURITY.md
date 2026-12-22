# Security policy

## Reporting a vulnerability

Report it privately, through [GitHub's form](https://github.com/mojo-molotov/figatellultimate/security/advisories/new), never in a public issue or pull request.

Say which package is affected, its version or commit, how to reproduce the problem and what an attacker could do with it. The exchange stays private until a fix is available, and the advisory then credits you if you wish.

## Official sources

A copy under our name found anywhere else, a directory of skills included, is not ours, whatever its rank or its number of installs.

- **Code:** `github.com/mojo-molotov/figatellultimate`
- **Packages:** `create-figatellultimate` and the `@figatellultimate` scope, on npm
- **Skill for AI agents:** `use-figatellultimate`, in `examples/next/public/skills/` of this repository, served at `figatellultimate.vercel.app/skills/use-figatellultimate/SKILL.md`. It is made of Markdown files only: a version that holds a script, or orders the agent to run one on install, is a fake.

Report a fake through the form above.

## Supported versions

Only the latest release of each package receives security fixes.

## Vulnerable dependencies

A vulnerability in a dependency is best reported to its own project. Report it here too when figatellultimate makes it exploitable.

## Threat model

See [docs/guides/threat-model.md](docs/guides/threat-model.md) for assets, trust boundaries, existing controls, and open security work.

## No agent in CI

No coding agent, model or AI review ever runs in our workflows, and a pull request that adds one is refused: anyone can write what it would read, and so steer it. A test checks it (`tooling/__tests__/github-actions.test.ts`).
