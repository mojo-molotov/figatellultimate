# Contributor documentation

For help using figatellultimate, start with the [site documentation](../examples/next/content/pages/docs/).

- [Plan work](contributing/planning.md), [triage issues](contributing/triage.md), [configure Projects views manually](contributing/projects-manual-steps.md) or [prepare a first issue](contributing/good-first-issues.md).
- [Coordinate agent work](contributing/agent-workflows.md) and [record user feedback](contributing/documentation-feedback.md).
- Review the [parallel work sample](contributing/parallel-review.md) and [local search experiment](guides/local-search-context.md).
- [Evaluate editorial sources](guides/editorial-sources.md) and [review search guidance](guides/search-guidance.md).
- [Propose an architecture decision](adr/README.md) or [inspect the dependency graphs](https://mojo-molotov.github.io/figatellultimate/arch-graphs/). Run `pnpm graphs` to regenerate the architecture locally.
- [Check the no-telemetry policy](guides/telemetry.md).
- [Review the accessibility statement](guides/accessibility.md).
- [Maintain the repository](operations/) or [prepare a release](operations/releases.md).
- [Adopt figatellultimate in an existing Next.js app](guides/adopt-existing-nextjs.md).

## Inspect dependencies

In **Workspace Map** or **Package Explorer**, select a node by clicking, tapping or pressing Enter or Space. The inspector shows its path, source and direct relationships in both directions. Dashed arrows and the **type-only** label identify type imports. Enable **Transitive** to include indirect relationships with their distance in hops. **Isolate** limits the graph to the selected node, these relationships and any traced path. Select another item in either list to follow a chain. Tap blank canvas to clear the selection.
