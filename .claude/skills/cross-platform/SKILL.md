---
name: cross-platform
description: Use this skill whenever writing CLI commands, file-system helpers, child-process invocations, path handling, scripts, or tests expected to run on Windows, macOS, and Linux.
---

# Cross-Platform by Default

Design for Windows, macOS, and Linux during implementation rather than discovering failures in late CI jobs.

## Rules

1. **Use portable Node APIs:** prefer `node:path` (`join`, `resolve`), `pathToFileURL`, and `execFileSync` with argument arrays instead of shell strings, hard-coded `/` or `\` separators, or POSIX-only binaries.
   - **Set `maxBuffer` when the output grows with the repository.** Node keeps 1 MiB by default, then kills the command. The build's `git log` reached 822 KB here, its error was caught as "no git", and every modification date would have gone without a word.
2. **Handle line endings explicitly:** avoid assuming `\n`-only output when parsing tool stdout or text fixtures (`/\r?\n/`).
   - **A tool's output depends on its user's configuration.** With `log.showRoot=false` in a machine's git configuration, `git log` lists no file for a root commit, and the shallow clone warning stayed silent. Pass every option the parsing relies on (`--root`), and have the test's fake answer only when it is passed.
3. **Avoid implicit shell assumptions:** never rely on Bash-only syntax in scripts invoked from Node or cross-platform CI jobs.
4. **Investigate platform-specific warnings:** treat Windows or macOS differences as real signals, not noise to ignore.
5. **Confirm via CI matrices:** rely on the Linux/Windows matrix in `.github/workflows/ci.yml` and weekly macOS checks in `.github/workflows/macos.yml`.
