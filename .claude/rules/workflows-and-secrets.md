---
paths:
  - .github/workflows/**
  - .github/actions/**
  - tooling/release/**
---

# Workflow security & secrets hygiene

## GitHub Actions security

- **Never run an agent or LLM in CI**: no coding agent, model call, `claude -p`, or AI review in any workflow, whatever its trigger or permissions (`github-actions.test.ts`). Never use `pull_request_target`, self-hosted runners, or long-lived secrets where OIDC exists.
- **Pin everything**: pin every external Action to a 40-char commit SHA with a `# vX.Y.Z` version comment, and every container image to a `@sha256:` digest.
- **Untrusted inputs & privileges**: pass PR titles, branch names, comments, and dispatch inputs strictly through `env:` and quote them (`"$VAR"`), never interpolate `${{ ... }}` into `run:`; set least-privilege `permissions:` (read-only at workflow level) and `persist-credentials: false` on checkouts; never run privileged steps on PR checkouts or untrusted artifacts; PR runs may read `dev` caches but never poison them.
- **Truthful steps**: set `shell: bash` or `set -o pipefail` on piped commands; avoid `a && b` inside loops; add `concurrency` groups on read-then-write jobs; verify `always()` jobs handle missing upstream artifacts (`pattern:` + `merge-multiple: true`); prove scanners actually scanned (`test ! -e node_modules` before `sfw`).
- **Verify**: run `pnpm scan:workflows` (zizmor) and `pnpm vitest run --project tooling github-actions`.

## Secrets hygiene

- **Zero secret leaks**: never print raw environment maps, tokens, keys, or private host paths into logs, artifacts, reports, fixtures, or commits.
- **Private file permissions**: follow `writeFileSync` with `chmodSync(file, 0o600)` whenever writing files that may hold credentials (since `mode` only applies on initial creation).
- **Pre-publication & synthetic-marker check**: inspect tarballs (`tooling/release/check-tarballs.mts`), licenses (`tooling/licenses.ts`), and SBOM (`tooling/release/sbom.mts`); when exporting session/report data, seed a synthetic path and token and confirm neither leaks outside disposable input.
