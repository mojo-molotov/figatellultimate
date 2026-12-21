# Code Quality, CI/CD & Remediation Roadmap

## 1. Type Safety & Lint Discipline

- **TypeScript (`tsconfig.base.json`):** Enables `strict`, `noImplicitOverride`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `verbatimModuleSyntax`, `isolatedModules`, `isolatedDeclarations`, `declaration`, and `forceConsistentCasingInFileNames`.
- **Lint suppressions:** Across ~105k lines of shipped code, there are only **13** `eslint-disable-next-line` directives (all with explicit `--` rationale comments) and **0** `@ts-ignore` / `@ts-nocheck` directives.
- **Technical debt markers:** **0** `TODO`, `FIXME`, `HACK`, `XXX`, `BUG`, or `WORKAROUND` comments in `packages/`, `examples/next/`, or `tooling/`.
- **Test-to-code ratio:** ~53k lines of test code across 300+ test files (including property-based tests with `fast-check`, type tests `*.test-d.ts`, CLI surface tests, browser tests with Playwright, conformance tests in containers, and security/CodeQL tests).

## 2. Findings

### [Medium] `examples/next` Excluded from Type-Checked ESLint & `knip`

- **Locations:** `examples/next/eslint.config.ts`, `knip.config.ts`
- **Detail:**
  - `examples/next/eslint.config.ts` runs `@typescript-eslint/no-unused-vars`, `better-tailwindcss`, `airy`, `fragments`, and `environment`. Unlike the root `eslint.config.ts`, it omits `js.configs.recommended`, `tsConfigs.strictTypeChecked`, `import-x/no-cycle`, `react-hooks`, and `@typescript-eslint/consistent-type-assertions`.
  - `knip.config.ts` sets `ignoreWorkspaces: ['examples/*']`.
- **Impact:** `examples/next` (90 source files, 18,733 LOC — the primary reference consumer of all packages) does not receive type-checked ESLint, React hooks linting, or dead-code detection. (It *does* receive `depcruise` cycle checks, `example:typecheck`, `example:verify`, and `example:browse`.)
- **Recommendation:** Enable `react-hooks` and `tsConfigs.recommended` / `strictTypeChecked` in `examples/next/eslint.config.ts` (at minimum for `lib/`, `components/`, and `app/`).

### [Medium] Production Release Workflow Coupled to `.claude/skills/`

- **Location:** `.github/workflows/release.yml` (lines ~153–162)
- **Detail:** The `verify` job in the npm release workflow executes scripts directly inside `.claude/skills/npm-release/scripts/`:
  - `check-tarballs.mts`
  - `local-registry.mts`
  - `smoke-consumer.mts`
- **Impact:** Critical release verification gates are coupled to an agent-skill directory. Contributors refactoring or removing `.claude/` could inadvertently break publishing verification, and `knip.config.ts` / `tsconfig.json` also have to special-case `.claude/skills/*/scripts/*.mts`.
- **Recommendation:** Move those scripts to `tooling/release/` (with the workflow calling `node tooling/release/...`) so CI infrastructure lives with `tooling/`.

### [Low] Uncommitted Working-Tree Changes & Local Workspace Artifacts

- At audit time, `git status` showed uncommitted edits to:
  - `.claude/skills/repo-audit/SKILL.md` (modified)
  - `examples/next/public/skills/use-figatellultimate/SKILL.md` (modified)
  - `examples/next/public/skills/use-figatellultimate/references/workflows.md` (untracked)
- Local gitignored artifacts in the repo root are quite large:
  - `allure-results/` (~6.4 MB directory entry, 65,535+ links)
  - `history.jsonl` (~6.5 MB)
  - `figatellultimate-logo.png` (~2.1 MB committed at root)
- **Recommendation:** Periodically prune local `allure-results/` and `playground.*` scratch files; consider optimizing `figatellultimate-logo.png` (or referencing a smaller asset for the README).

### [Info] Concurrent Cleanup Edge Case in `createNodeFileWriter`

- **Location:** `packages/fs-node/src/file-writer.ts` (`removeEmptyFolders`)
- **Detail:** `if ((await readdir(absolute)).length === 0) await rmdir(absolute);` assumes `absolute` still exists. If an external watcher/process removes the folder concurrently, `ENOENT` aborts the remaining cleanup loop and returns `err({ reason: 'ENOENT' })`. Low probability, easy to ignore `ENOENT` cleanly.

## 3. Prioritized Remediation Roadmap

| Priority | Item | Effort | Where |
| --- | --- | --- | --- |
| **P1 (Medium)** | Move release verification scripts out of `.claude/skills/npm-release/scripts/` into `tooling/release/` | Low | `.github/workflows/release.yml`, `knip.config.ts`, `tsconfig.json` |
| **P2 (Medium)** | Enable React hooks and type-checked ESLint rules on `examples/next` | Low–Medium | `examples/next/eslint.config.ts` |
| **P3 (Low)** | Tighten Windows `cmd.exe` escaping (drop `%` from unquoted allowlist) | Low | `packages/cli/src/main.ts` |
| **P3 (Low)** | Add `globalThis.process` check to universal role ESLint rules | Low | `tooling/boundaries/eslint.ts` |
| **P3 (Low)** | Add explicit path-containment assertion in `writeBundles` and `\0` check in `assertInsideOutput` | Low | `packages/pagefind/src/index.ts`, `packages/fs-node/src/file-writer.ts` |
| **P4 (Low)** | Incrementally split largest monolith files (`browse.ts`, `verify.ts`, `site/src/index.ts`, `search-box.tsx`) | Ongoing | `examples/next/scripts/`, `packages/site/`, `packages/search/` |
