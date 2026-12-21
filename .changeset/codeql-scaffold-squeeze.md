---
"@figatellultimate/scaffold": patch
---

Replace the backtracking whitespace-stripping regex in `packages/scaffold/src/apply/source.ts` with a linear single-pass scanner to eliminate the CodeQL `js/polynomial-redos` alert.
