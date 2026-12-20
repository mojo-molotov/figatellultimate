# Canary release channel design

Guidelines for publishing opt-in prerelease builds (`@canary`) alongside stable releases without disrupting downstream users.

## Principles

- **Never overwrite `latest`:** canary releases publish exclusively under the `canary` npm dist-tag.
- **Explicit versioning:** use prerelease identifiers (`<version>-canary.<sha>` or Changesets snapshot versions) so version ordering stays unambiguous.
- **Same security and CI gates:** canary builds pass the same formatting, lint, typecheck, test, build, and `publint` checks as stable releases, and keep npm provenance enabled.
- **Clear deprecation / expiry:** document that canary tags are short-lived testing snapshots and receive no backported security fixes (see [SECURITY.md](../../SECURITY.md)).

## Follow-up implementation

Before enabling automated publishing, wire a dedicated workflow trigger (`workflow_dispatch` or scheduled on `dev`) into the release pipeline and verify `npm install @figatellultimate/<pkg>@canary` in a disposable project.
