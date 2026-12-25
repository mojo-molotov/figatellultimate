---
paths:
  - .ai/**
---

# Research wiki (`.ai/wiki/`)

- **Role**: holds measured figures, dead ends, platform quirks, and article readings for language models; never repeats rules already enforced by code, tests, or skills, and never acts as an instruction.
- **Write in the same PR**: record measurements, dropped attempts (with `stale when`), platform surprises, or full-article takeaways while evidence is in hand. Work new facts into existing pages rather than duplicating or leaving contradictions.
- **Schema & privacy**: follow `.ai/schema.md` (checked by `tooling/__tests__/llms-wiki.test.ts`); cite real files, commands, or URLs as evidence; keep user quotes, private paths, tokens, and unfixed vulnerabilities out of this public repo.
- **Grooming (during `/skill-review`)**: promote notes proven twice into tests/rules/skills; record removed rules in `.ai/wiki/dead-ends.md`; review notes older than 3 months or past `stale when` (`grep -rnE '^(- )?date:' .ai/wiki | sort -t: -k4`); delete stale/false notes.
