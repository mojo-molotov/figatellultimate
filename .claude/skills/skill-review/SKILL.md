---
name: skill-review
description: Review figatellultimate's own skills once a month, with a Claude model only - which ones became counterproductive, too long, repeated from one to the next, or hold back what the latest Claude models do well by themselves - then propose what to remove, merge, shorten or correct, and write a report as short as a changelog entry, whose date says when the next review is due. Use this skill whenever a session starts and the last entry of its changelog is more than a month old, or the user asks whether the skills are too long, redundant, outdated, contradictory or in the way, even if they only say "review the skills" or "are the skills still worth it?".
---

# Skill review

A skill costs its description at every session and its text each time it is read. It earns that by changing what gets done. This review looks for those that no longer do.

## When

- **Once a month.** The last review is the first entry of [references/changelog.md](references/changelog.md), its date is the only record: no entry, or one more than a month old, means that a review is due. The user can ask for one sooner.
- **With a Claude model only.** The review judges what Claude does without a rule, which another model cannot tell. Run by any other model, skip it: say so in a line, and leave the changelog untouched, so that the review stays due.

It is not the weekly review (`CLAUDE.md`, "The weekly review of the skills"), which looks outside for what to add. This one looks inside for what to take away.

## What to look for

Read `CLAUDE.md`, then every `SKILL.md` whole, and a reference when its skill is in doubt. Start with those that grew since the last review:

```sh
wc -w .claude/skills/*/SKILL.md | sort -rn
git log --since=<date of the last review> --stat --format='%h %s' -- .claude/skills
```

| Fault | How it shows | Remedy |
| --- | --- | --- |
| Counterproductive | following it gave a worse result, more passes or needless questions (the pull requests' review sections, the user's corrections) | correct it, or remove it |
| Too long | what a task needs is buried; cases pile up under a rule that already covers them | keep the rule and its most telling case; move the rest to `references/` |
| Repeated | two skills, or a skill and `CLAUDE.md`, state the same rule | keep it in the one whose work it is; the other names that skill |
| Contradictory | two skills ask for opposite things, or claim the same request in their descriptions | decide which is right, draw the boundary in both descriptions |
| Holds Claude back | see below | remove it, or state the goal instead of the steps |
| Outdated | a command, an option or a habit that changed; missing files are already caught by `tooling/__tests__/repo-skills.test.ts` | correct it |

**What holds Claude back** is a rule the current model does not need: general advice it already follows, steps dictated where the goal is enough, a remedy for the mistake of an older model, a "never" with no reason that forbids the right answer in some case. Three questions settle it:

1. Does the rule come from a fault seen here, or a decision of the user? Then it stays, unless a later one contradicts it.
2. Does it say something the model cannot guess: a command, a path, a threshold, a convention of this repository? Then it stays.
3. Neither? Give the same small task to two fresh subagents, one with the skill and one without. When the results are as good, the rule goes. This skill asks for those subagents; keep them to the few rules where the doubt matters.

A long skill that is read rarely and changes the result is fine: length alone is no fault.

## Then

1. **Propose, change nothing yet**: give the user the list, each line with the skill, the fault, its evidence and the remedy. A rule that holds a decision of the user is named as such.
2. **Apply what they agreed to** on a `feature/<name>` branch, by pull request (the gitflow skill). A skill removed or merged also leaves the table of `CLAUDE.md` and `.claude/skills/repo-audit/references/resources.md`, and the skills that name it.
3. **Write the report** in the same pull request: an entry on top of [references/changelog.md](references/changelog.md), even when nothing changed. A line per change, no prose, no findings that led nowhere.
