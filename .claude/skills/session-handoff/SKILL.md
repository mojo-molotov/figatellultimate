---
name: session-handoff
description: Use this skill whenever starting, resuming, or handing off a session, updating `TODO.md` (`todo.mts`), normalizing raw notes, or working away (`/afk on`).
---

# Session Handoff

A handoff says where to look, not what is true: GitHub and git moved since it was written. One issue's state goes on that issue (**issue-delivery**); this skill is for the whole session.

## Where the state goes

| What | Where |
| --- | --- |
| Code | a branch, pushed when the user authorized it, even unfinished: a worktree of a temporary folder does not survive a cleanup |
| What an issue has and lacks | a comment on it |
| Order of the work, next step, what waits for the user | `TODO.md`, its "Resume from" line first |
| A lesson | the skill it concerns, never the handoff |
| A figure, a dead end, a platform's behavior | `.ai/wiki/` (`.claude/rules/ai-wiki.md`) |

## The todolist

`TODO.md` is local, gitignored, written in English, and shown in the terminal only when the user asks. Keep one line per request with its link, drop tasks to `.tmp/todo-notes/done.md` once merged in `dev`, and put only immediately actionable items under "Waiting for the user".
Run `node .claude/skills/session-handoff/scripts/todo.mts --copy` before and after each edit and `todo.mts` after each finished step, and archive any raw notes under `.tmp/todo-notes/<YYYY-MM-DD>.md` before normalizing them.
Read the full formatting, review, and raw-note rules in [references/checklist.md](./references/checklist.md).

## When a file is written

`TODO.md` is what the work resumes from. A handoff file exists in two cases only:

- **The user asks for one.** A single file outside the repository, named in `TODO.md`. Two were once left, one at the root and one beside the repository, and the older still asked for work already merged.
- **A subagent needs context** that a few lines of prompt cannot hold, or that several of them share. It is a temporary file in the session's scratchpad, never in the repository, holding the brief of [agent-delegation](../../../docs/contributing/agent-delegation.md) plus what the agent cannot find by itself: decisions already taken, dead ends, facts with the command that proved them. The prompt gives its absolute path. The need for an agent comes first: wanting to try a handoff is no reason to start one.

## Handing over

1. Stop starting things. Finish or park the current step; an issue barely begun is released (**issue-delivery**), not left half built.
2. Push every finished branch, with its pull request. An unfinished one is committed and pushed too, without a pull request, so that it does not live on one machine alone: name it in `TODO.md`, with its worktree and what it lacks.
3. Stop your own background tasks, or say which one still runs and what it will do: a script waiting for green checks merges after you left.
4. For each branch, write its issue, its head's SHA, the last check **run on that SHA** and its result, then the exact next command. "Checked before the rebase" is not "checked".
5. Write what the next session cannot guess: a rebase that must skip a commit (`git rebase --onto`), a file two branches both change, a command that failed and why.
   Say what was never explained too: a fault that went away without a cause is not solved, and the next session would take it for so. And for the first step, what to do if it fails.
6. Copy the user's open questions and standing requests word for word. An approval covers the action it was given for: do not hand it over as a general one.
7. Write down what was measured, dropped or read (`.claude/rules/ai-wiki.md`), in the pull request it comes from.
8. Say that you stop, then do stop. A session that announced its end and went on made the user believe two agents were on the same work.

## When the user has something to type

Read [short-commands](../short-commands/SKILL.md) first: one line, the notice that says how to read the script and offers to review it together, the command last, then stop. In `TODO.md`, a script that waits for them carries both as well: the command that shows it, and the offer. `scripts/todo.mts` refuses a command of more than 60 characters in the list.

## While the user is away

The user leaves, the session goes on: nobody answers a question, a prompt or a request for a click until they are back.

1. **Before they go, try what the work ahead needs**: a push, `gh`, a browser, the simulator, each once and for real. Name in one message what is missing and what only they can do (a setting on GitHub, a click on a phone), as steps to follow at once. On 23 December 2026 the user waited for a setting that a check still running held back: say how long, or that they can go.
2. **They switch the guard's mode themselves** (`/afk on` in Claude Code, `pnpm guard:agents afk on` elsewhere), so that it refuses rather than asks. What it refuses waits for them: never word a command otherwise to get it through.
3. **A choice that has a sound default is taken, and listed.** One that is theirs alone (a merge into `main`, a publication, a deletion, a setting) goes under "Waiting for the user" with what it needs, and the work moves on to something else.
4. **What is written to them meanwhile gives them nothing to do.** A step of theirs goes to that list alone, worded for later: "When you are back: …". "Before you return, please run the install command" was sent to someone away: they could not follow it, and asked what it meant.
5. **`TODO.md` is updated at each step finished**, not at the end: the session may stop at any time.
6. **At their return, three lists, the first one first**: what waits for them; what was done and seen working, with where; what was done and not tried, and why. A fix that a test covers and nobody opened in a browser belongs to the third.

### Overnight

Work that goes on while the maintainer sleeps follows the [overnight contract](./references/overnight.md): read it whole before the first edit. It holds what goes on, what waits and what never happens (a merge on a red, pending or flaky check first of all), a finish condition that passes or fails, a fresh worktree, a decision log that is only added to, and its audit before the morning.

## Resuming

1. Read `TODO.md`, then any handoff it names. Take each statement as something to check.
2. Compare with reality before changing anything: run `pnpm session:start` (~10 lines of ground-truth branch, HEAD, cleanliness, `dev` sync, worktree, hooks, AFK, and open-PR state), `pnpm branches --fetch --worktrees --check-hooks`, and, when `TODO.md` exists, `pnpm todo:reconcile` (read-only check for `TODO.md` lines whose PRs are merged/issues closed, plus squash-merged local branches and worktrees). Also run `pnpm todo:reconcile` before compaction when `TODO.md` exists so finished items do not stay marked in progress. Then see that what is there still works (the tests of the branch to resume): a fault found later would be blamed on the new work.
3. Look for another session at work: a branch, a pull request or a comment newer than the handoff. Read its author before concluding: seven numbers that appeared at once were Dependabot's. When someone else holds a branch, leave it to them and ask the user who continues.
4. Where the handoff and GitHub disagree, GitHub is right: correct `TODO.md`, and tell the user what differed.
5. Delete the handoff file once each of its open points is in `TODO.md`, on an issue or in a skill. Compare them one by one first: git keeps no copy of it.

## Reviewing a handoff

Every handoff file is reviewed twice, since its writer already knows what it leaves out.

1. **Before giving it**, reread it as someone who has only the file: is each SHA, number and path still true, does each command run as written, is anything named without being explained?
2. **After it was used**, compare it with what happened: what the reader asked, searched for again, got wrong or redid (missing or unclear), what was false by then (it belonged on GitHub), and what served nothing (to cut). A subagent is asked for the first two in its report.

What could come back becomes a rule here, with its case, or corrects one; a slip in one file does not. Then delete the file: the lesson stays, not the document.
