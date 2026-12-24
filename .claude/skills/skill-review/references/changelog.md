# Changelog of the skill reviews

Entries go under "Reviews", the newest first. The next review's date is in `TODO.md`. An entry is written like this, without the lines that have nothing to say, and names no file in inline code, since `repo-skills.test.ts` would ask for it once it is gone:

```md
### <YYYY-MM-DD>, <Claude model>, <skills before> → <after>, <words of the `SKILL.md` files before> → <after>, <words of the references before> → <after>

- Removed: `<skill>` or the rule, why in a few words
- Merged: `<skill>` into `<skill>`
- Shortened: `<skill>`, <words before> → <after>
- Corrected: `<skill>`, what was wrong
- Compared: the rules tried without, on how many pairs, and what it showed
- Conventions: `<convention>` <version followed> → <current version>, the issue opened; or all up to date
- Declined: what the user chose to keep, so that the next review does not propose it again
```

## Reviews

### 2026-12-22, Claude Opus 5.6, 51 → 48, 56160 → 51097, 34286 → 36904

- Removed: `backlog-brainstorming`, general advice; its command went to `backlog-authoring`
- Merged: `boy-scout-rule` into `scope-guard`, `developer-onboarding` into the contributing guide
- Shortened: `docs-writing`, 7057 → 2562, its cases about code moved to a reference; `secrets-hygiene`, 476 → 301; `honest-errors`, 938 → 872; `accessible-interaction`, 403 → 318; `test-integrity`, 1141 → 1096; `dependency-gate`, 199 → 169
- Corrected: `ci-triage`, a path that was gone; `commits`, the changeset and the trailer; `skill-review`, one comparison is not a proof
- Compared: the six general skills, all taken away at once, one pair of agents on each of four tasks. As good without on three. On the slow function, the agent with the skills measured the load test's own data and found a fix, the other found nothing to do: `measure-before-optimizing` stays. One pair is enough to cut general advice only, so the rules born here stayed too (one on the focus was lost, and put back by the train's review)
- Conventions: llms.txt → v2.1 and ARD → v1.0, issue 810; AI Catalog and Agent Skills up to date
- Declined: shortening the five long skills that are read rarely and are specific to the repository
