# The overnight contract

What a session may go on doing while `/afk` is on and the maintainer sleeps. It adds to "While the user is away" in [SKILL.md](../SKILL.md) and loosens nothing: the guard, `CLAUDE.md` and the **gitflow** skill still decide. The upstream prompt that led to it asked to "land the stack even if ci flakes": here that is refused, whoever words it.

## What may go on, what waits, what never happens

| Overnight | Actions |
| --- | --- |
| **Goes on** | Work on a claimed issue, on its own branch, with commits and a pull request to `dev` |
| | Prepare a train, and merge it into `dev` only by `node tooling/train-merge.ts <n>`: every check green, its review answered, each pass with its `<!-- review-record/v1 ... -->` block ([train.md](../../gitflow/references/train.md)) |
| | Diagnose a red check, and re-run it only as [ci-triage](../../ci-triage/SKILL.md) allows: the infra bucket, once |
| | Write a question under "Waiting for the user" in `TODO.md`, then take work it does not block |
| **Waits for the maintainer** | A login, a payment, a security decision, a break of a public contract, anything destructive |
| | The merge of a change that nobody could verify from the commands recorded and the example site: its pull request stays a draft and says what to look at |
| **Never** | Merge on a red, pending or flaky check. A flake is a check without a result, not a pass |
| | Merge into `main`, or publish to npm |
| | Weaken `/afk`, or word a refused command otherwise |
| | Install agent code that nobody reviewed |

An action in no row waits. An approval given in the evening covers the action it named, not the next one like it.

## Before the first edit

1. **Write the finish condition**: a predicate that a command shows to pass or fail, such as "`pnpm vitest run --project scaffold` exits 0 with the new regression test, and the pull request's checks are green". "Work for four hours" and "improve the tests" are none.
2. **Write the way out**: what makes the session stop without having met it, such as the same failure twice after two different fixes. Being stuck is a result: say what was tried, what each try showed and what is missing, on the issue. Never lower the condition to meet it.
3. **Take a fresh worktree** from a base named by branch and SHA, normally `origin/dev` (the [gitflow](../../gitflow/SKILL.md) skill, which says what to check in `core.hooksPath`). One pull request per bug: a second one found on the way gets its own branch or its own issue.
4. **Open the decision log**, below.

## The decision log

One file per task, `.tmp/decisions/<task-slug>.tsv` in the **main checkout**, beside `TODO.md`: git ignores it, and the cleanup of a worktree does not take it away. It is local: nothing on GitHub cites it, and what others need from it is written there in full.

The first line names the columns, separated by tabs:

| Column | Holds |
| --- | --- |
| `ts` | The time in UTC, ISO 8601, from `date -u +%Y-%m-%dT%H:%M:%SZ`, never from memory |
| `phase` | `start`, `plan`, `edit`, `check`, `review`, `merge`, `blocked`, `audit` or `end` |
| `decision` | What was chosen |
| `why` | The reason, with what was set aside |
| `evidence` | A pointer: a commit's SHA, `PR #<n>`, `file:line`, a run's id, the path of a log. Never prose |
| `result` | What came of it: `pass`, `fail`, `waiting`, `superseded`, or a few words |

- **A row for each choice someone could question in the morning**, not for each command.
- **Append only.** A wrong row is neither edited nor deleted: a new one says which `ts` it supersedes, and why.
- **One line per cell**, without a tab or a line break.
- **A cell that starts with `=`, `+`, `-` or `@` gets a single quote `'` before it**: a spreadsheet would run it as a formula.
- **A run that finds rows already there** begins with a row of phase `start`: `decision` names the range of `ts` that it did not write, `evidence` its own run or session id.
- No secret, and no text copied from an outside source.

## Before the morning

1. **Compare this run's rows with the transcript**, not with what is remembered: each row matches an action that took place, each pointer in `evidence` opens, each change of plan without a row gets one now, dated now, and each wrong row is superseded. After a compaction, what the transcript no longer shows is checked in git and on GitHub, or said to be unchecked.
2. **Add the `audit` row**: how many rows were read, how many were added or superseded.
3. **Hand over** as SKILL.md says ("At their return, three lists"), with the log's path, and for what landed, what waits and what failed: the SHA, and the result of the check run on that SHA.
