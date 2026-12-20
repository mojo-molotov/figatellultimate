# UI component catalog plan

Plan for documenting and visually reviewing `@figatellultimate/ui` components across themes and states (`#377`).

## Goals

- **Live states:** show default, hover, focus-visible, disabled, empty, and error states for every exported component.
- **Theme & viewport coverage:** inspect components across shipped themes (`maquis`, `calanque`, `scandola`), light/dark modes, and narrow mobile widths.
- **Zero extra runtime cost for consumers:** keep the catalog strictly inside developer tooling or the example app, never inside the published `@figatellultimate/ui` bundle.
- **Single source of truth:** reuse the real exported components and tokens rather than duplicated mockups.
