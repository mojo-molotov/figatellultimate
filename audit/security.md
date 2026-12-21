# Security & Supply Chain Audit

## Summary

No critical, high, or medium-severity vulnerabilities were identified. The repository demonstrates strong defensive engineering: isolated V8 evaluation of MDX expressions via `isolated-vm`, atomic filesystem writes with traversal guards, SHA-pinned GitHub Actions, Socket Firewall in CI, offline Dockerized security scanners (Semgrep, zizmor, Qlty), and weekly CodeQL (`security-extended`).

## Findings

### [Low] Windows `cmd.exe` Quoting Edge Cases in `spawn(..., { shell: true })`

- **Location:**
  - `packages/cli/src/main.ts` (`windowsCommandLine`, line ~704 & `runDev`, line ~726)
  - `packages/create-figatellultimate/src/install.ts` (`runProcess`, line ~94)
- **Detail:**
  - In `packages/cli/src/main.ts`, `windowsCommandLine` leaves arguments matching `/^[\w@%+=:,./-]+$/` unquoted. On Windows `cmd.exe`, `%` triggers environment-variable expansion (e.g., `%COMSPEC%`), and `arg.replaceAll('"', '""')` does not reliably escape double-quotes or neutralize `%VAR%` / `!VAR!` inside `cmd.exe`.
  - In `packages/create-figatellultimate/src/install.ts`, `spawn(command, args, { shell: process.platform === 'win32' })` is used so `.cmd` shims (`npm.cmd`, `pnpm.cmd`, `yarn.cmd`) resolve on Windows.
- **Risk:** Self-invoked local CLI context (not a remote attack surface), so severity is Low.
- **Recommendation:**
  - Remove `%` from the unquoted character class in `windowsCommandLine` and escape `%` / `cmd.exe` metacharacters carefully, or resolve the target binary directly without `shell: true` where possible.
  - Keep `runProcess` inputs strictly validated (package manager name already validated via `isPackageManager` allowlist).

### [Low] Defense-in-Depth: `writeBundles` Trusts `file.path` and `bundle.locale`

- **Location:** `packages/pagefind/src/index.ts` (`writeBundles`, lines ~218–235)
- **Detail:** `writeBundles` stages files with `join(staging, bundle.locale)` and `join(localeDirectory, file.path)` without explicitly asserting that the resolved destination stays inside `localeDirectory` / `staging`.
- **Context:** `bundle.locale` comes from validated config and `file.path` comes from Pagefind's own `getFiles()` API, so current risk is very low.
- **Recommendation:** Mirror the explicit containment check used in `packages/fs-node/src/file-writer.ts` (`assertInsideOutput`) or compare `resolve()` prefixes before calling `mkdir`/`writeFile`.

### [Low] Defense-in-Depth: Null-Byte Check and `recordFrom` Prototype Safety

- **Locations:**
  - `packages/fs-node/src/file-writer.ts` (`assertInsideOutput`) — checks leading `/`, `\`, and `..` / `.` / `''` segments, but does not explicitly reject `\0`. (Node's `fs` rejects null bytes with `ERR_INVALID_ARG_VALUE`, which is caught and returned as `err({ reason })`.)
  - `packages/core/src/shared/records.ts` (`recordFrom`) — assigns `record[key] = value(key)` on a plain `{}` object rather than `Object.defineProperty`, which would trigger the `Object.prototype.__proto__` setter if `keys` ever contained `'__proto__'`. (Keys in `core` are validated identifiers.)

### [Info] `isolated-vm` Sandboxing of MDX Expressions

- **Location:** `packages/content-collections/src/mdx-literals.ts`
- **What looks great:**
  - Evaluates expressions in a fresh V8 isolate with no `process`, `require`, filesystem, or network access.
  - Enforces memory limit (default 32 MiB) and CPU-starvation-aware timeout (default 100 ms, up to 5 retry attempts = 3.1 s max wall time if the host thread is starved).
  - `isJson` checks `Object.getPrototypeOf(value) === Object.prototype`, and `mdxValueSource` wraps objects in `JSON.parse(...)` to preserve own `"__proto__"` keys safely.
- **Trade-off note:** Creating and disposing an `ivm.Isolate` per expression maximizes isolation but may add CPU overhead on content-heavy sites with many static MDX expressions.

### [Info] URL & XML/CSS Escaping

- **Location:** `packages/site/src/shared.ts`
- `absoluteOn` permits only `http://` and `https://` URLs to pass through unchanged; protocol-relative (`//evil.com`) and non-HTTP schemes (`javascript:`, `data:`) are bound to `site.origin`.
- `xmlText` strips XML 1.0 forbidden control characters and lone surrogates before escaping `&`, `<`, `>`, `"`, `'`.
- `cssString` escapes `"`, `\`, line breaks / `\0`, and `<` (`\3C `).

### [Info] Supply Chain & CI/CD Security Highlights

- All GitHub Actions are **pinned by commit SHA** with version comments (`.github/workflows/*.yml`).
- Checkouts use `persist-credentials: false`.
- `.github/workflows/release.yml` uses top-level `permissions: {}`, npm Trusted Publishing (OIDC, no stored npm token), and `pnpm install --frozen-lockfile --ignore-scripts` in the `publish` job.
- `.github/workflows/ci.yml` installs dependencies through **Socket's firewall** (`sfw pnpm install --frozen-lockfile`) and runs **Semgrep**, **zizmor**, and **Qlty** in offline Docker containers (`--network none`).
- `.github/dependabot.yml` sets a 7-day `cooldown` on updates, pins Docker images by digest, and blocks `@types/node` major bumps to keep types aligned with `engines.node: ">=24"`.
