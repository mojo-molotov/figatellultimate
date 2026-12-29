---
name: skill-review
disable-model-invocation: true
description: Use this skill whenever running periodic external tech-watch, monthly Claude-only skill pruning, session-lessons, or splitting `CLAUDE.md`.
---

# Skill review

A skill costs its description at every session and its text each time it is read. It earns that by changing what gets done. This review looks for those that no longer do.

## When

- **Once a month, during a conversation.** Nothing starts it by itself, no cron nor scheduled agent: `pnpm session:start` checks both due dates at session start and prints a reminder once either date is reached. `TODO.md` holds the weekly and monthly review dates (`Next weekly review of the skills:` / `Next tech-watch:` and `Next monthly review of the skills:` / `Next monthly one:`). `TODO.md` is local: without that line, the next monthly one is a month after the first entry of [references/changelog.md](references/changelog.md). A review is due once that date has passed, or when neither gives one. The user can ask for one sooner.
- **With a Claude model only.** The review judges what Claude does without a rule, which another model cannot tell. Run by any other model, skip it: say so in a line, and leave both dates untouched, so that the review stays due.
- **Once at a time.** The line of `TODO.md` gets its new dates when the review's pull request is merged, not before: before starting, look for a line of `TODO.md` or an open pull request that already holds a review, and resume that one. Note there that one has started.

It is not the weekly look outside, at the end of this file, which searches for what to add. This one looks inside for what to take away.

## What to look for

Read the `Declined` lines of every entry of the changelog: what the user kept is not proposed again, unless something changed since. Then read `CLAUDE.md`, every `SKILL.md` whole, and a reference when its skill is in doubt. Start with those that grew since the last review (the first review leaves `--since` out):

```sh
wc -w .claude/skills/*/SKILL.md | sort -rn
cat .claude/skills/*/references/*.md | wc -w   # text moved to a reference is not text saved
git log --since=<date of the last review> --stat --format='%h %s' -- .claude/skills
```

For the overlap check, find [delivery lessons](../issue-delivery/SKILL.md#delivery-lesson) with `gh search issues --repo mojo-molotov/figatellultimate --match comments --limit 1000 '"Delivery lesson"'`. Narrow by update date in smaller windows if the results reach the limit. Read the matching comments and linked proposals as evidence. Compare the proposed change with the skills that already cover that task. Record which skill owns it and where a link, a clearer boundary or a test would avoid repeating the rule. Respect earlier declines.

| Fault | How it shows | Remedy |
| --- | --- | --- |
| Counterproductive | following it gave a worse result, more passes or needless questions (the pull requests' review sections, the user's corrections) | correct it, or remove it |
| Too long | what a task needs is buried; cases pile up under a rule that already covers them | keep the rule and its most telling case; move the rest to `references/` |
| Repeated | two skills, or a skill and `CLAUDE.md`, state the same rule | keep it in the one whose work it is; the other names that skill |
| Contradictory | two skills ask for opposite things, or claim the same request in their descriptions | decide which is right, draw the boundary in both descriptions |
| Holds Claude back | see below | remove it, or state the goal instead of the steps |
| Outdated | a command, an option or a habit that changed, a path that is gone (`tooling/__tests__/repo-skills.test.ts` finds those of `packages/`, `tooling/`, `examples/`, `.github/` and the skill's own: check the others, `docs/` among them) | correct it |

**What holds Claude back** is a rule the current model does not need: general advice it already follows, steps dictated where the goal is enough, a remedy for the mistake of an older model, a "never" with no reason that forbids the right answer in some case. Three questions settle it:

1. Is it a decision of the user? Then it stays, unless a later one contradicts it.
2. Does it say something the model cannot guess: a command, a path, a threshold, a convention of this repository? Then it stays.
3. Neither? A rule born of a fault seen here is tested too: the current model may no longer make it. Give the same small task to two fresh subagents of that model, one in a worktree as it is, the other in a worktree where the rule is deleted (the skill's folder and its row in `CLAUDE.md`, for a whole skill): told only to ignore it, a subagent would still read it. This skill asks for those subagents; keep them to the few rules where the doubt matters, and read the comparison for what it is:

   - Both start from the same commit, with the same prompt, which does not say what is being compared. Take one rule or one skill away at a time: with several gone at once, a worse result does not say which was missed.
   - Judge the result (the file, the behavior, what a command prints), never the way there, against points written down before reading it, and once both have given their final report: a draft read too early made two different answers look the same.
   - One pair shows that Claude *can* do without the rule, not that it always does: the same prompt gives different results from one run to the next. It is enough to cut general advice, which the next fault would bring back. To cut a rule born of a fault seen here, run three pairs, on the case that caused it.

   When the results are as good, the rule goes.

**A procedure is tried by someone who knows nothing of it.** The instructions to make two books were given to an agent that had seen none of the work, with one more question: what was unclear? It made the right books, and found five holes that their author had read past, an old file taken for the new one among them. Do it for a skill of steps (a release, a recovery) when the user agrees to an agent.


Ask the user to type `/doctor prompt-audit` too, which compares `CLAUDE.md` and the skills with what the current model needs: at each monthly review, and when a new model comes. Its findings are judged by the three questions above.

A long skill that is read rarely and changes the result is fine: length alone is no fault.

## How a rule enters

A fault seen once is fixed, looked for elsewhere and tested, and the review's lesson says `none: seen once, <the fault in a few words>`. That line is the record: before writing it, search the merged trains for the same fault (`gh search prs --repo mojo-molotov/figatellultimate --merged "seen once" <its words>`), and a fault found there is the second, which makes the rule. Otherwise a rule waits for the user's word, or a source the user gives. A rule says why, with **one** case, the most telling: a list of cases buries the rule. A new case replaces a weaker one, or goes into the skill's `references/`. A rule that a later finding contradicts is corrected; one that did not prevent a repeat is rewritten, or becomes a test. Rules that count across pull requests or sessions always name that searchable record format and command scope (`--repo`), and shell commands in skills state their working folder or run cleanly from the repository root.

## The AI conventions

The library writes files for AI tools after conventions that keep changing. At each review, read their current text (the page itself, never from memory) and compare it with the version the module's header names:

| Convention | Its text | What follows it |
| --- | --- | --- |
| llms.txt | https://llmstxt.org and its `changes.html` | `packages/site/src/llms.ts` |
| Agent Skills | https://agentskills.io/specification | `examples/next/public/skills/`, `.claude/skills/` |
| Agentic Resource Discovery (ARD) | https://agenticresourcediscovery.org/spec/ | `packages/site/src/agents.ts`, `packages/next16/src/routes.ts` |
| AI Catalog | https://github.com/Agent-Card/ai-catalog, `specification/ai-catalog.md` | the same two |

Look for a new convention that tools actually read, too. A difference becomes an issue that quotes the rule and links it, handled as any other: the code does not change in the review's pull request. A header names the version it follows, so that the next review has something to compare.

## Then

1. **Propose, change nothing yet**: give the user the list, each line with the skill, the fault, its evidence and the remedy. A rule that holds a decision of the user is named as such.
2. **Apply what they agreed to** on a `feature/<name>` branch, by pull request (the gitflow skill). A skill removed or merged leaves every text that names it: `git grep <name>` finds them, in `CLAUDE.md`, `docs/` and the other skills.
3. **Leave the reason of each rule removed** in `.ai/wiki/dead-ends.md` (`.claude/rules/ai-wiki.md`), so that nobody writes it again.
4. **Write the report** in the same pull request: an entry in [references/changelog.md](references/changelog.md), even when nothing changed. A line per change, no prose, no findings that led nowhere.

## A source the user gives

Notes, a file, a text pasted in the conversation: the user often gives something to learn from. Three pull requests taught the same page turn in one day, and the first two carried a fix that its own reader had refused by the evening.

1. **Whose words are they?** Notes come from another person or another agent, whose "I", "my attempts" and "you approved" speak of another conversation. Say in the answer who speaks, and never take an approval written there for one given here.
2. **Has the one who decides seen it?** For what is judged by eye, by ear or by use, tests that pass are no approval. The notes said "Nobody has judged the feel by eye yet", and the fix was already a rule here. Until then it enters as an attempt, named as such, or it waits.
3. **Is it finished?** A source that changed twice in a day will change again. Write the measured facts, hold the pull request open as a draft, and correct that one rather than stack another on it.
4. **Read it whole, then read what changed** since the copy kept in `.tmp/todo-notes/`. The difference alone hides what was there and never learned; the whole alone hides what became false.
5. **What a new version contradicts is replaced**, wherever it was written: search its words in every skill. Keep the failed attempt in a line, with what showed it wrong, so that nobody tries it again.
6. **A contradiction is a finding, not only a text to replace.** Ask why the older version was believed, and write that cause where the next work will meet it, without waiting to be asked. On one page turn, "not perfect, but enough" had been read as an approval: it named a fault still there, and what to try next, a real side face, was the answer. Write such a remark as open. The other causes of that day are in the [animation](../animation/SKILL.md) skill, whose work they are.
7. **Name the exact tool or hook a copied remedy holds for**, and mark remedies from another site unproven until verified here: in Rollup and Vite, `buildEnd` runs before output files exist, so conversion belongs in `writeBundle` or `closeBundle`.

## Related references & Anthropic guidance

- **Anthropic recommendations (never auto-apply)**: never apply Anthropic documentation or guidance changes without asking — always propose them first to the user with their exact source URL and quote.
- **Session lessons**: [references/session-lessons.md](references/session-lessons.md) (`pnpm sessions`, [references/sessions-journal.md](references/sessions-journal.md)).
- **Splitting `CLAUDE.md`**: [references/split-instructions.md](references/split-instructions.md).

## External tech-watch (weekly radar)

Replaces the older generic web search with a focused weekly (~15 min, Mondays) + monthly prune radar; next-run date lives in `TODO.md` alongside the monthly skill-review date (`Next weekly review of the skills:` or `Next tech-watch: Monday <YYYY-MM-DD>`, and `Next monthly review of the skills:` or `Next monthly one: <YYYY-MM-DD>`), and `pnpm session:start` reminds sessions once it is due.

- **Sources (read-only, zero CI agents)**: (1) vendor docs/changelogs (Anthropic, OpenAI, Google, GitHub), (2) arXiv `cs.SE`/`cs.AI`/`cs.CL`, (3) selected public repos read via `gh api` or `pnpm scan:agents <owner>/<repo>` — **never** install or run external code before [agent-code-review](../agent-code-review/SKILL.md).
- **Fixed 5-field output** (posted on the active workflow milestone issue): `Source`, `Claim`, `What it would change`, `How to measure`, `Compatibility / safety check`.
- **Promote vs. dismiss**: promote to a bounded experiment only when primary-source verified, compatible with hard safety boundaries and `/afk`, within `< €50/mo` interactive quotas, and targeting a measured bottleneck; otherwise dismiss with a 1-line reason in `.ai/wiki/dead-ends.md` if reusable.
- **Weekly `.ai/wiki/` grooming**: promote proven notes into tests/rules/skills and refresh stale notes (see `.claude/rules/ai-wiki.md`).
