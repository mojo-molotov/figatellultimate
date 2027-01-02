---
paths:
  - "**/package.json"
  - pnpm-workspace.yaml
  - .github/dependabot.yml
---

# Dependency gate & supply chain

`@figatellultimate/core` stays dependency-free (`tooling/__tests__/agent-file-rules.test.ts`); adding any dependency elsewhere requires a measured reason.

- **No `pnpm.overrides`**, nor any equivalent to silence advisories or pin transitive versions; wait for upstream and Dependabot.
- **Reviewed `allowBuilds` only**: `pnpm-workspace.yaml` allows only `isolated-vm` to run build scripts (`workspace.test.ts` enforces this). Never enable a build script to make an install pass. Before any build script runs on a contributor's machine, show it with the `READ IT FIRST` notice of [short-commands](../skills/short-commands/SKILL.md) and wait for confirmation.
- **Third-party agent code**: skills, plugins, hooks, and MCP servers go through [agent-code-review](../skills/agent-code-review/SKILL.md) before installing or running.
- **Verification**: check licenses with `node tooling/licenses.ts`, tarball contents with `node tooling/release/check-tarballs.mts`, and clean installs with `node tooling/release/smoke-consumer.mts`. Inspect build plugins for unawaited async work and resolve plugin dependencies via `createRequire` under pnpm.
- **Supply-chain provenance**: verify repository and publisher identity (not download count); `minimumReleaseAge` and default script blocking are checked by `tooling/__tests__/agent-file-rules.test.ts`.
