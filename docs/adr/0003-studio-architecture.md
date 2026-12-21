# 0003. figatellultimate Studio architecture

- **Status:** Proposed
- **Date:** 2026-12-20

## Context

Issue [#388](https://github.com/mojo-molotov/figatellultimate/issues/388) tracks a graphical interface ("figatellultimate Studio") built on top of figatellultimate. Its foundation items (`#271`–`#276`) precede higher-level features such as multi-project support (`#384`), first-run tour (`#385`), multi-language/theme preview (`#386`), and content health dashboard (`#387`).

## Decision

Studio will be implemented incrementally on top of existing workspace packages rather than duplicating content loading, schema validation, diagnostics, or preview rendering logic. Final runtime packaging and process-model choices remain pending resolution of the foundation issues (`#271`–`#276`).

## Consequences

- Studio inherits existing diagnostics, content assembly, and preview guarantees from the library packages.
- Once foundation issues `#271`–`#276` settle the transport and packaging model, this record should be superseded by an `Accepted` ADR recording that concrete choice and its trade-offs.
