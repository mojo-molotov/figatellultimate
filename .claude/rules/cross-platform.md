---
paths:
  - packages/cli/src/**
  - packages/create-figatellultimate/src/**
  - packages/fs-node/src/**
  - packages/scaffold/src/**
  - packages/core/src/**
  - tooling/**/*.ts
  - tooling/**/*.mts
  - .claude/skills/*/scripts/*.mts
---

# Cross-platform portability

- **Git invocations**: pass every option parsing relies on (`--root` on `git log`), always request paths with `-z` and split on `\0` without trimming (never rely on default quoting of accented/quoted paths), pass `--no-renames` to `git diff --name-only` when classifying changed paths so moved files report both old and new paths, and set generous `maxBuffer` on repo-sized output.
- **Paths & Windows**: normalize separators on ingress (`resolve(path).replaceAll(sep, '/')`), strip trailing separators, compare case-insensitively on Windows where paths match, use `core.protectNTFS=false` when tests need special characters, and set `receive.unpackLimit=1` for concurrent local pushes.
- **User files**: read and preserve existing line endings (CRLF vs LF) and JSON indentation when modifying userland files; replay tests against both styles.
- **Processes & cleanup**: spawn long-lived subprocesses `detached` and terminate the whole process group (`process.kill(-pid)` / `taskkill /T` on Windows); undo temporary file mutations synchronously in `process.on('exit')` and handle `process.stdout.on('error')` for closed pipes (`| head -1`).
- **Shell completions & dates**: delegate file completion to the shell (`-o default`, `_files`) and verify in a real PTY (including macOS bash 3.2); compare contributor calendar dates against UTC+14 (`latestToday()`).
- **Single-OS failures are real**: never dismiss a Windows- or macOS-only failure as noise.
