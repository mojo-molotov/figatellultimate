---
name: session-handoff
description: Use this skill whenever a work session ends or resumes - credits or context running out, a machine restarting, another agent or session taking over, the user leaving while the work goes on, the user asking for a handoff document or for the todolist, raw notes left in TODO.md, a subagent needing context passed by file, or a first message like "continue" or "resume the todo" - so that nothing is lost, done twice, or done by two sessions at once.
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

## The todolist

`TODO.md` is a local file, ignored by git, written in English, which the user opens when they want. Its first line gives the date and time of its last update, and its second, "Resume from", the next step: they are for whoever resumes the work. Shown in the terminal only when the user asks for it, it is then whole:

- after those two lines, "Ultra reviews you can start": a line per train large enough for one (the gitflow skill says which), with its pull requests, its size and the exact command, `/code-review ultra <n>`. It is information, nothing waits for it, and it is never asked as a question. A line stays after the train's merge, so that the user can still start the review afterwards, and goes once the review is run or the user drops it; the findings of a late one are fixed on a new branch;
- sections by subject, each titled with a letter (`**A. Documentation**`), and one numbering running through all of them;
- a line per task: its number, its state (🔄 in progress, ⬜ to do), then what it is in a few plain words, with its pull request when it has one. **A task done leaves the list** the moment its pull request is in `dev`, for `.tmp/todo-notes/done.md`: on 24 December 2026, 116 lines of 285 were done, and the user could no longer find what they had asked for;
- **one request, one line, with its link.** What the user asks is never folded into another task's line, even when that task will answer it: they looked for the repository they had named, https://github.com/snyk/agent-scan, and did not see it at the end of a sub-line marked done; a pull request on a wiki had no line at all;
- audits, whatever their subject, in the last section: they start once every other task is done, so that they judge the finished state, and only the update of the skills, the final report and the clean-up come after them;
- last, "Waiting for the user": **only what they can do now**, each with its exact steps, or that nothing waits. What comes later stays in its task and enters this list the moment it can be done. **What the conversation asks already does not enter it**, a try above all: they answer there, and the line outlives the answer. **Read the list again at each message of theirs, before replying**: what the message settles leaves it in the same turn. Three times in one day they reread there something settled or not ready: "One command that installs the new version of the hook" named a command nobody had written, and they asked whether it was not done already; "try `/afk on`" was still there once they had tried it twice, beside a review of a train merged the day before.

**A copy before and after each edit**: `node .claude/skills/session-handoff/scripts/todo.mts --copy` keeps one in `.tmp/todo-copies/` (the forty last) and names every open task and every link that the edit lost. At a handoff, and when the user asks whether something was forgotten, reread their messages against the list too: a request that never became a line is in no copy.

After each step finished, and before an answer that names this list, `node .claude/skills/session-handoff/scripts/todo.mts` names the lines to reread: tasks still open whose pull requests are all closed, and lines of the user's that they cannot act on. It only sees numbers: a task gets its pull request's the moment that one is opened (two tasks long merged named only their branch, and stayed open).

**Raw notes** may be left in it by anyone, in any language and any form. Whoever resumes the work normalizes them before any task: each request becomes a numbered line, and one already covered goes to the task that covers it. A question, or a note whose meaning is not certain, is never guessed at: it goes under "Waiting for the user", word for word. Git keeps no history of this file, so the raw text is added at the end of `.tmp/todo-notes/<YYYY-MM-DD>.md`, whatever that file already holds, before it is removed, and the answer to the user says what each note became.

## When a file is written

`TODO.md` is what the work resumes from. A handoff file exists in two cases only:

- **The user asks for one.** A single file outside the repository, named in `TODO.md`. On 22 December 2026 two were left, one at the root and one beside the repository, six hours apart, and the older still asked for work already merged.
- **A subagent needs context** that a few lines of prompt cannot hold, or that several of them share. It is a temporary file in the session's scratchpad, never in the repository, holding the brief of [agent-delegation](../../../docs/contributing/agent-delegation.md) plus what the agent cannot find by itself: decisions already taken, dead ends, facts with the command that proved them. The prompt gives its absolute path. The need for an agent comes first: wanting to try a handoff is no reason to start one.

## Handing over

1. Stop starting things. Finish or park the current step; an issue barely begun is released (**issue-pickup**), not left half built.
2. Push the branches of the work the user asked to deliver, and list those without a pull request. One they never asked to push stays local: name it, with its worktree, under "Waiting for the user".
3. Stop your own background tasks, or say which one still runs and what it will do: a script waiting for green checks merges after you left.
4. For each branch, write its issue, its head's SHA, the last check **run on that SHA** and its result, then the exact next command. "Checked before the rebase" is not "checked".
5. Write what the next session cannot guess: a rebase that must skip a commit (`git rebase --onto`), a file two branches both change, a command that failed and why.
6. Copy the user's open questions and standing requests word for word. An approval covers the action it was given for: do not hand it over as a general one.
7. Say that you stop, then do stop. A session that announced its end and went on made the user believe two agents were on the same work.

## When the user has something to type

**The message is the command, and it ends the turn.** What they type waits in the queue while the work goes on, and a command placed in the middle of a progress report is not seen. On 23 December 2026 one was given that way: the user, there and ready, had to ask for it a second time. The same evening a prompt they had asked for, to copy elsewhere, was followed by more work in the same turn: it went out of sight, and they had to ask again. A text to copy follows the same rule. So: the command first, in a block of its own, one line on what it does, nothing on the rest, then stop. The work resumes at their answer, or when a task in the background ends. Never write that a command is coming.

**It is short: 60 characters at most, on one line.** Longer, it goes into a script under `.tmp/`, which git ignores and which is never pushed, and the user types that name: `! sh .tmp/afk.sh`. A command of 170 characters, with two whole paths, made a scrolling box in the terminal, and could not be copied. `scripts/todo.mts` refuses a longer one in the list.

## While the user is away

The user leaves, the session goes on: nobody answers a question, a prompt or a request for a click until they are back.

1. **Before they go, try what the work ahead needs**: a push, `gh`, a browser, the simulator, each once and for real. Name in one message what is missing and what only they can do (a setting on GitHub, a click on a phone), as steps to follow at once. On 23 December 2026 the user waited for a setting that a check still running held back: say how long, or that they can go.
2. **They switch the guard's mode themselves** (`/afk on` in Claude Code, `pnpm guard:agents afk on` elsewhere), so that it refuses rather than asks. What it refuses waits for them: never word a command otherwise to get it through.
3. **A choice that has a sound default is taken, and listed.** One that is theirs alone (a merge into `main`, a publication, a deletion, a setting) goes under "Waiting for the user" with what it needs, and the work moves on to something else.
4. **What is written to them meanwhile gives them nothing to do.** A step of theirs goes to that list alone, worded for later: "When you are back: …". "Before you return, please run the install command" was sent to someone away: they could not follow it, and asked what it meant.
5. **`TODO.md` is updated at each step finished**, not at the end: the session may stop at any time.
6. **At their return, three lists, the first one first**: what waits for them; what was done and seen working, with where; what was done and not tried, and why. A fix that a test covers and nobody opened in a browser belongs to the third.

## Resuming

1. Read `TODO.md`, then any handoff it names. Take each statement as something to check.
2. Compare with reality before changing anything: `git fetch --prune`, `git status -sb`, `git worktree list`, the open pull requests with their heads and checks, the state of the issues named.
3. Look for another session at work: a branch, a pull request or a comment newer than the handoff. Read its author before concluding: seven numbers that appeared at once were Dependabot's. When someone else holds a branch, leave it to them and ask the user who continues.
4. Where the handoff and GitHub disagree, GitHub is right: correct `TODO.md`, and tell the user what differed.
5. Delete the handoff file once each of its open points is in `TODO.md`, on an issue or in a skill. Compare them one by one first: git keeps no copy of it.

## Reviewing a handoff

Every handoff file is reviewed twice, since its writer already knows what it leaves out.

1. **Before giving it**, reread it as someone who has only the file: is each SHA, number and path still true, does each command run as written, is anything named without being explained?
2. **After it was used**, compare it with what happened: what the reader asked, searched for again, got wrong or redid (missing or unclear), what was false by then (it belonged on GitHub), and what served nothing (to cut). A subagent is asked for the first two in its report.

What could come back becomes a rule here, with its case, or corrects one; a slip in one file does not. Then delete the file: the lesson stays, not the document.
