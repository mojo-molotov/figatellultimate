---
name: backlog-authoring
description: Use this skill whenever drafting or editing GitHub issues so scope, testable Done when criteria, milestones, labels, and effort estimates follow repository conventions.
---

# Backlog Authoring

Write clear, English-only issues that both humans and agents can execute without guessing.

## Rules

1. **Read repository state first:** check existing milestones, labels, and recent issues before writing anything.
2. **Use English and standard sections:** include `## Scope`, `## Done when`, and `## Notes` (plus `## Rules to encode` for skills).
3. **Reuse existing milestones and labels:** create a new milestone or label only when none fits.
4. **Write testable `Done when` items:** describe observable outcomes a reviewer can verify, never internal process steps.
   When a request is too large or its solution too heavy, shape it with [Say no](../../../docs/contributing/triage.md#say-no): keep the need, and cut the first part that is useful by itself.
5. **Estimate effort** with existing `effort:*` labels (`effort:XS`, `effort:S`, `effort:M`, `effort:L`, `effort:XL`).
6. **Verify readiness:** review drafts against the [pickup criteria](../../../docs/contributing/triage.md#check-an-issue-before-pickup). Run the check on the filed issue before handoff.
7. **Several at once:** search closed issues and the limitations written in module headers for what is already known, hold each one against the [objections of the triage guide](../../../docs/contributing/triage.md#say-no), show the user the short list, then check the drafts with `tooling/bulk-issues-cli.ts` before creating any.
