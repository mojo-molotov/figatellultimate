---
name: skill-review
description: Review figatellultimate's own skills once a month, with a Claude model only - which ones became counterproductive, too long, repeated from one to the next, or hold back what the latest Claude models do well by themselves - and whether the AI conventions the library follows (llms.txt, Agent Skills, ARD, AI Catalog) have changed, then propose what to remove, merge, shorten, correct or bring up to date, and write a report as short as a changelog entry. Use this skill whenever the user is prompting and the next date written in `TODO.md` has passed, or the user asks whether the skills are too long, redundant, outdated, contradictory or in the way, or whether llms.txt and the other AI standards moved, even if they only say "review the skills" or "are the skills still worth it?".
---

# Skill review

A skill costs its description at every session and its text each time it is read. It earns that by changing what gets done. This review looks for those that no longer do.

## When

- **Once a month, during a conversation.** Nothing starts it by itself, no cron nor scheduled agent: it is checked while the user is prompting. `TODO.md` holds a line, "Monthly review of the skills", with the date of each review and the next one's, a month later. `TODO.md` is local: without that line, the next one is a month after the first entry of [references/changelog.md](references/changelog.md). A review is due once that date has passed, or when neither gives one. The user can ask for one sooner.
- **With a Claude model only.** The review judges what Claude does without a rule, which another model cannot tell. Run by any other model, skip it: say so in a line, and leave both dates untouched, so that the review stays due.
- **Once at a time.** The line of `TODO.md` gets its new dates when the review's pull request is merged, not before: before starting, look for a line of `TODO.md` or an open pull request that already holds a review, and resume that one. Note there that one has started.

It is not the weekly review (`CLAUDE.md`, "The weekly review of the skills"), which looks outside for what to add, and whose date is in `TODO.md`. This one looks inside for what to take away.

## What to look for

Read the `Declined` lines of every entry of the changelog: what the user kept is not proposed again, unless something changed since. Then read `CLAUDE.md`, every `SKILL.md` whole, and a reference when its skill is in doubt. Start with those that grew since the last review (the first review leaves `--since` out):

```sh
wc -w .claude/skills/*/SKILL.md | sort -rn
cat .claude/skills/*/references/*.md | wc -w   # text moved to a reference is not text saved
git log --since=<date of the last review> --stat --format='%h %s' -- .claude/skills
```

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

A long skill that is read rarely and changes the result is fine: length alone is no fault.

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
3. **Write the report** in the same pull request: an entry in [references/changelog.md](references/changelog.md), even when nothing changed. A line per change, no prose, no findings that led nowhere.
