---
name: backlog-brainstorming
description: Use this skill whenever identifying new backlog candidates systematically across product, quality, security, deployment, content, and developer-experience angles.
---

# Backlog Brainstorming

Discover worthwhile backlog items systematically rather than by ad-hoc free association.

## Angles to cover

1. **Contributors & onboarding** (setup friction, docs, conventions)
2. **Quality & testing** (reliability, flakiness, missing coverage)
3. **Security & supply chain** (secrets, permissions, dependencies, SBOM)
4. **Deployment & compatibility** (hosting targets, Node/OS matrices)
5. **Content & authoring** (MDX, i18n, SEO, accessibility)
6. **Developer experience** (diagnostics, API surface, build speed)
7. **Product surfaces** (CLI, scaffold, example app, reports)

## Rules

1. **Deduplicate before proposing:** search open and closed GitHub issues first so duplicates are never suggested.
2. **Apply a relevance test:** each candidate must solve a real, verifiable gap — stop once suggestions become speculative. Hold each one against the [objections of the triage guide](../../../docs/contributing/triage.md#say-no) before showing it: an idea that falls to one is reshaped or dropped here, not filed and declined later.
3. **Record coverage on tracking issues**, not in ad-hoc local files.
4. **Confirm before bulk creation:** present shortlisted candidates and validate them with `tooling/bulk-issues-cli.ts` before creating issues.
