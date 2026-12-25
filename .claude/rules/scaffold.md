---
paths:
  - packages/scaffold/**
  - packages/create-figatellultimate/**
  - packages/cli/src/main.ts
---

# Scaffolder bricks & starter catalog

- **One catalog for both commands**: `npm create figatellultimate` and `figatellultimate add` share `packages/scaffold/src/catalog/`. Each feature is data (`defineFeature`), registered in `registry.ts` and `CatalogFeature`, with `files`, `edits`, and `detect`.
- **Parity with the example app**: generated files and wirings (`catalog/base.ts`) must match `examples/next`. Dependencies are referenced by name only (versions come from `tooling/scaffold-versions.ts`, checked by `versions.test.ts`).
- **Composable edits & locales**: modify shared files via structured edits (never patches) so features combine in any order; provide French and English interface texts (`catalog/texts.ts`) using `localePrefix`/`localeFolder` and French typography; keep demo content paths in English.
- **CLI & tests**: expose boolean flags with `--no-<flag>` in `create-figatellultimate/src/args.ts` and `questions.ts`; never prompt outside a TTY; update `catalog.test.ts`, `apply/__tests__`, CLI tests, `.github/workflows/scaffold.yml` pairwise matrix (`scaffold-workflow.test.ts`), and `examples/next/content/pages/docs/cli.mdx` (FR + EN).
- **Real run**: before pushing a large brick, verify with `node tooling/release/local-registry.mts <dir of .tgz> -- npm create figatellultimate@latest site -- --yes` or `gh workflow run scaffold.yml`.
