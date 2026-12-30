# Reviewing a change to figatellultimate

What a review of this repository reports, and how it ranks it. The rules of the code itself are in [CLAUDE.md](CLAUDE.md).

## Important

These packages build other people's sites: a fault ranks by what it does there.

1. **A site built wrong without a word**: a page missing, a dead link, a feed or a preview naming the wrong address, French content under an English URL. It counts even when nothing crashes.
2. **A public contract broken**: an export, an option, a default, a generated file or a command's output changed with no changeset saying so.
3. **Hostile content that gets out**: frontmatter, MDX, a query string or a path reaching a file, a header or a page's markup unescaped.
4. **A type that promises more than the runtime gives.**
5. **A page unusable** by keyboard, with a screen reader, on a phone, or without JavaScript where it worked before.
6. **A gate of this repository weakened**: a merge command, the agents' scanner, a workflow or a test that lets through what it refused.

Anything else is a nit, style and naming included: five at most, the others as a count, unless the review was asked for every finding (a train's, in the gitflow skill).

## What a finding needs

- A file, a line and a concrete case: these steps, then this wrong result. Without one it is a question, written as such.
- Whether it is one case or a pattern. The same fault is often in the other language, theme, collection or package: name each place, so that all are fixed at once.
- A remedy no larger than the fault. No option nobody asked for, no guard against a case that cannot happen, no check another module already does.

## Look twice at

- **Who wrote it, then what it runs**: `node tooling/pr-trust.ts <n>` for each pull request, or each passenger of a train. A stranger's is read as potentially malicious, line by line; a friend's account can be stolen, so the files it lists as "Read first" are read whoever wrote them. A build, install or test command that changed without its title saying so is Important ([the signs](.claude/skills/agent-code-review/references/hostile-pull-requests.md)).
- **A test changed with the code it tests**: an assertion removed, loosened or turned into a snapshot makes its pass worthless.
- **A feature `examples/next` lacks, unexplained**.
- **A text that states a rule**: `CLAUDE.md`, the skills and `docs/` must not contradict one another, nor a command do something else than the sentence above it.
- **Something emptied before it is used**: follow each early return after it, and each case the use leaves out. The watch emptied the changes reported to it, then returned: they were lost, with nothing said. What was taken and not used goes back.
- **A part that broke before**: read the last fixes of the files changed (`git log --oneline --grep='^fix' -- <file>`), and check that none is undone.

## Fresh-Context Review Protocol

Independent reviews use either `/code-review` (Claude Code) or a tool-neutral fresh-context review:

- **Tier 1 (standard):** invoke a **different model/session** or a **read-only fresh-context subagent** receiving only `REVIEW.md`, `CLAUDE.md`, the diff (`git diff origin/dev...HEAD`), and recent `fix` log — never the author's rationale or conversation history.
- **Tier 2 (fallback only):** if no isolated session or second model is available, disclose `same-session (degraded)` explicitly in the train's `## Review` section.

The coordinator can explain structural changes separately with [optional train diagrams](.claude/skills/architecture-review/SKILL.md). Keep them outside the fresh-context review.

## Leave out

- What CI fails on: formatting, lint, types, the boundaries between packages, an export that the package checks find missing.
- A danger nobody can meet: a finding names who hits it and how. A guard against a case that cannot happen is itself a finding.
- The lockfile, generated files and the published reports, which have no backward compatibility.
