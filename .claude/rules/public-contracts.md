---
paths:
  - packages/*/src/**
  - packages/*/package.json
  - packages/cli/**
  - .changeset/**
---

# Public contract safety & change sync

- **SemVer & changesets**: classify changes before editing — pre-1.0, breaking changes (`minor`) include removed exports, new required type members, new union variants switched over by users, or changed meanings; additions and fixes are `patch`. Any change under `packages/` requires a `.changeset/*.md` file (including runtime dependency range bumps).
- **Defaults & config**: test new defaults against sites that already implemented the feature by hand; let explicit config settle conflicts without contradictory flags; list every case an error covers before downgrading or removing it.
- **Verify published surface**: run `pnpm turbo run build --filter='./packages/*' && pnpm package:report` and inspect any `check` items (the compiler alone accepts narrowing breaks like dropped parameters or `any`); verify tarballs with `tooling/release/check-tarballs.mts`, `tooling/release/smoke-consumer.mts`, `publint`, and `attw`.
- **CLI & React contracts**: `--json` prints one JSON document and nothing else on stdout with consistent field meanings/bases; additive helpers (`announceFeeds`) preserve caller keys; wrapper components leave untouched children uncloned; user-supplied plugins/options are tested with documented options and real plugins.
- **The example site shows every feature, in the same PR**: whatever a site can show (an option, a component, a syntax) is used on a real page of `examples/next`, in both languages, and checked by `example:verify`. Its documentation links to that page, so that the reader sees the result and not only the code. What no page can show (an output folder) is said in the PR, with the reason.
- **Synchronize every consumer in the same PR**: search (`git grep`) for old names/flags/paths and readers of moved outputs; update headers, JSDoc, package READMEs, `examples/next/public/skills/use-figatellultimate/`, both `verify.ts` and `browse*.ts`, committed generated outputs, and docs; run `pnpm vitest run --project tooling docs readmes skills`.
