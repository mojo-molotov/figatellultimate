---
name: public-contract-safety
description: Use this skill whenever changing public package exports, configuration options, schemas, frontmatter fields, CLI flags/output, or generated artifacts consumed by users or agents.
---

# Public Contract Safety

Protect both npm consumers and generated userland projects from accidental breaking changes.

## Rules

1. **Classify by SemVer before editing:** decide whether the change is `patch` (bug fix), `minor` (backward-compatible addition), or `major` (breaking contract change) before writing code. This applies equally to exported npm package APIs, configuration options, schemas, frontmatter fields, CLI flags/output, and scaffolded userland files.
2. **Document migrations and deprecations:** when deprecating or renaming an option, export, or generated artifact field, keep a clear transition path or deprecation notice where consumers encounter it. Add or update compatibility fixtures for both npm consumers and generated userland projects before dropping old shapes.
3. **Verify the real published surface:** check built exports, declarations, and tarballs with `tooling/release/check-tarballs.mts` and `tooling/release/smoke-consumer.mts` (plus `publint` and `attw` in CI).
4. **Include an accurate changeset:** any change under `packages/` (including contract-facing changes) carries a matching `.changeset/*.md` file describing what users see, and feeds the release note.
5. **Version machine-readable agent contracts alongside packages and config:** use `tooling/agent-contract.ts` (`AGENT_CONTRACT_SCHEMA_VERSION`, `buildAgentContract`, `checkAgentContract`) to stamp generated agent contracts with an explicit SemVer `schemaVersion` and deterministic SHA-256 `configHash`. Bump the contract major version whenever a package or config change breaks what an agent reads so `checkAgentContract` returns `'unsupported-version'` or `'stale'` instead of letting tools guess.

## Related skills

- Read `package-entry` (`.claude/skills/package-entry/SKILL.md`) when adding or changing an entry point.
- Read `npm-release` (`.claude/skills/npm-release/SKILL.md`) for release and publication procedures.
