---
paths:
  - .github/workflows/**
  - .github/actions/**
  - tooling/release/**
---

# Workflow security & secrets hygiene

## GitHub Actions security

- **Never run an agent or LLM in CI**: no coding agent, model call, `claude -p`, or AI review in any workflow, whatever its trigger or permissions (`tooling/__tests__/github-actions.test.ts`).
- **Checked statically** (`tooling/__tests__/github-actions.test.ts` and `tooling/__tests__/agent-file-rules.test.ts`): no `pull_request_target`, no `self-hosted` runners, pinned 40-char Action SHAs (`# vX.Y.Z`) and `@sha256:` images, explicit read-only top-level `permissions:`, `persist-credentials: false` on checkouts, no `${{ ... }}` interpolation inside `run:` (pass through `env:` and quote `"$VAR"`), `shell: bash`/`pipefail` on piped steps, `concurrency` groups, `pattern:` on `always()` downloads, and `test ! -e node_modules` before `sfw`.
- **Privilege & cache boundaries**: never use long-lived secrets where OIDC exists; never run privileged steps on PR checkouts or untrusted artifacts; PR runs may read `dev` caches but never poison them; avoid `a && b` inside shell loops.
- **Verify**: run `pnpm scan:workflows` (zizmor) and `pnpm vitest run --project tooling github-actions agent-file-rules`.

## Secrets hygiene

- **Zero secret leaks**: never print raw environment maps, tokens, keys, or private host paths into logs, artifacts, reports, fixtures, or commits.
- **Private file permissions**: `chmodSync(file, 0o600)` after `{ mode: 0o600 }` writes is checked by `tooling/__tests__/repeated-mistakes.test.ts`.
- **Pre-publication & synthetic-marker check**: inspect tarballs (`tooling/release/check-tarballs.mts`), licenses (`tooling/licenses.ts`), and SBOM (`tooling/release/sbom.mts`); when exporting session/report data, seed a synthetic path and token and confirm neither leaks outside disposable input.
