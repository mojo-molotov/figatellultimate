# Evaluating mutation testing on pure packages

Notes on piloting mutation testing (for example, StrykerJS) on figatellultimate's framework-free packages without slowing down every pull request.

## Best pilot candidates

Focus on pure, deterministic packages with fast unit suites and high invariant density:

- **`@figatellultimate/site`** — URL/canonical rules, XML/JSON-LD escaping, sitemap splitting, CSP/header validation, manifest validation.
- **`@figatellultimate/facets`** — filter state, pagination math, URL serialization.
- **`@figatellultimate/toc`** — heading extraction and nesting invariants.
- **`@figatellultimate/search`** — tokenization and scoring logic.

Avoid starting with CLI, Next.js adapter, or browser e2e suites where process startup and I/O dominate runtime.

## Proposed rollout

1. **Pilot locally on one package** (`@figatellultimate/site`) with a small scope and report-only output.
2. **Review surviving mutants** to distinguish real missing assertions from equivalent mutants (for example, defensive `Object.freeze` wrappers).
3. **Gate on signal, not vanity score:** run mutation checks on a weekly schedule rather than blocking every PR if runtime exceeds a few minutes.

## Exit criteria

Stop or defer if surviving mutants consistently map to equivalent mutations or runtime outweighs the defects discovered.
