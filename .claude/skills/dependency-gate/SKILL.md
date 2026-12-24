---
name: dependency-gate
description: What a dependency of figatellultimate must pass before it is added, replaced or removed, and the commands that check it. Use this skill whenever adding, upgrading, replacing or removing a dependency in the workspace, a package, the tooling or the projects the scaffolder generates.
---

# Dependency gate

A published package's dependency reaches every user of the library, and `@figatellultimate/core` has none: adding one there needs a measured reason.

- **No `pnpm.overrides`**, nor any equivalent, to silence an advisory or force a transitive version: wait for upstream and Dependabot.
- **Build scripts are reviewed one by one:** `allowBuilds` in `pnpm-workspace.yaml` lists each with its reason, and only `isolated-vm` may run. A new one is never allowed to make an install pass. Before it runs on anyone's machine, show the script with the notice of [short-commands](../short-commands/SKILL.md) and wait for a yes.
- **License:** `tooling/licenses.ts`.
- **What ships:** `tooling/release/check-tarballs.mts` and `tooling/release/smoke-consumer.mts`, when a package's or a generated project's dependencies change.
- **Versions** are Dependabot's to raise (the dependabot skill).
- **What it writes during a build, it waits for.** Read the code of a build plugin for work that is queued and never awaited: a race, even when it usually wins. One copied a PNG under a `.webp` name, queued the conversion and let the build go on, which could copy the file half written (deduced from its code on another site, not reproduced). The remedy there was to convert again in a hook that the build awaits (`buildEnd`), checked on a local build, not on the published site. Name the tool and the folder before copying it: in Rollup and Vite, `buildEnd` runs before the output is written, so a file of the output folder is converted in `writeBundle` or `closeBundle`, also awaited, once it exists. Under pnpm, a dependency of the plugin is resolved from the plugin (`createRequire`): it is not in reach of the site.
- **Who publishes it:** a package's name and downloads prove nothing: check its repository and its publisher, and that the name is not one letter away from another. pnpm's delay on new versions (`minimumReleaseAge`) and the refusal of install scripts stay as they are. A skill, a plugin or an MCP server goes through [agent-code-review](../agent-code-review/SKILL.md) instead.
