---
name: session-handoff
description: Use this skill whenever a work session ends or resumes - credits or context running out, a machine restarting, another agent or session taking over, the user asking for a handoff document, or a first message like "continue" or "resume the todo" - so that nothing is lost, done twice, or done by two sessions at once.
---

# Session Handoff

A handoff says where to look, not what is true: GitHub and git moved since it was written. One issue's state goes on that issue (**issue-delivery**); this skill is for the whole session.

## Where the state goes

| What | Where |
| --- | --- |
| Code | a pushed branch, even unfinished: a worktree of a temporary folder does not survive a cleanup |
| What an issue has and lacks | a comment on it |
| Order of the work, next step, what waits for the user | `TODO.md`, its "Resume from" line first |
| A lesson | the skill it concerns, never the handoff |

**No handoff file by default**: `TODO.md` is what the work resumes from. When the user asks for one, write a single file outside the repository and name it in `TODO.md`. On 22 December 2026 two were left, one at the root and one beside the repository, six hours apart, and the older still asked for work already merged.

## Handing over

1. Stop starting things. Finish or park the current step; an issue barely begun is released (**issue-pickup**), not left half built.
2. Push every branch that holds work, and list those without a pull request.
3. Stop your own background tasks, or say which one still runs and what it will do: a script waiting for green checks merges after you left.
4. For each branch, write its issue, its head's SHA, the last check **run on that SHA** and its result, then the exact next command. "Checked before the rebase" is not "checked".
5. Write what the next session cannot guess: a rebase that must skip a commit (`git rebase --onto`), a file two branches both change, a command that failed and why.
6. Copy the user's open questions and standing requests word for word. An approval covers the action it was given for: do not hand it over as a general one.
7. Say that you stop, then do stop. A session that announced its end and went on made the user believe two agents were on the same work.

## Resuming

1. Read `TODO.md`, then any handoff it names. Take each statement as something to check.
2. Compare with reality before changing anything: `git fetch --prune`, `git status -sb`, `git worktree list`, the open pull requests with their heads and checks, the state of the issues named.
3. Look for another session at work: a branch, a pull request or a comment newer than the handoff. Read its author before concluding: seven numbers that appeared at once were Dependabot's. When someone else holds a branch, leave it to them and ask the user who continues.
4. Where the handoff and GitHub disagree, GitHub is right: correct `TODO.md`, and tell the user what differed.
5. Delete the handoff file once each of its open points is in `TODO.md`, on an issue or in a skill. Compare them one by one first: git keeps no copy of it.
