---
paths:
  - "**/__tests__/**"
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - examples/next/scripts/browse*.ts
  - examples/next/scripts/verify.ts
---

# Tests

Test public contracts from the outside; never mock figatellultimate's own code (edges only). Before adding a new test, widen or strengthen an existing one (`test-families` skill, `references/upkeep.md`).

- **Isolated & deterministic**: own temp dir outside `src/` (`@japa/file-system`, checked by `workspace.test.ts`); restore mocks cleanly (`vi.spyOn` over `Object.defineProperty`); use `git ls-files -z --cached --others --exclude-standard` for repo checks; no network in unit tests; shared `tooling/timeouts.ts` (never per-test/hook/wait timeouts or fixed pauses).
- **Can fail for the right reason**: inputs differ from expected outputs; assert preconditions; no conditionals around assertions; verify each row hits its rule rather than an earlier filter; use `// @ts-expect-error` for negative type checks; check size and magic bytes rather than HTTP 200 alone; test clean builds without leftover output; use `denyStorage` when forbidding storage; check `processorTime` rather than wall clock for complexity tests.
- **Meets reality**: never bend production code for a brittle test; verify real adapters, run generated output in its real consumer, copy real API responses (including empty/`null` keys) into fakes, compare full structured outputs per hook event, and run a negative control beside any manual trial.
- **Filters & allowlists**: test bypass variants (wrappers, full paths, two-step/multiline, case/dots, long inputs, benign neighbor after bad entry), write the bounded promise, and assert exception lists whole with `toEqual`.

See `.claude/skills/test-families/SKILL.md` for test-family placement, regression proofs (`references/regression.md`), and extended case examples (`references/integrity-cases.md`).
