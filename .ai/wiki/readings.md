# Reading: Anthropic's articles

date: 2026-12-23. Each claim is a paraphrase from a full read; open the source before relying on a detail. Not followed here, by decision of the repository's owner: any agent, model or AI review in CI.

## Instructions and skills
- Edge cases piled into a prompt do not help; a few varied, canonical examples do. [effective-context-engineering-for-ai-agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
- A skill stays under 500 lines or 5,000 tokens; the rest goes to reference files one level deep. [building-agents-with-skills-equipping-agents-for-specialized-work](https://claude.com/resources/articles/building-agents-with-skills-equipping-agents-for-specialized-work)
- A skill says whether a script is to be run or to be read. Its evaluation starts from a failure seen without it. [equipping-agents-for-the-real-world-with-agent-skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)
- "Rethinking Claude Code best practices" (2026-12-16): `CLAUDE.md` holds what the code does not show, each rule with its reason; a fault seen once does not make a rule; corrections written for an older model are removed.
- [Steering Claude Code](https://claude.com/resources/articles/steering-claude-code-skills-hooks-rules-subagents-and-more) (2026-06-18): `CLAUDE.md` under 200 lines; a rule for some files goes in `.claude/rules/` with `paths:`; a procedure is a skill; what must never happen is a hook or a permission, not a sentence.

## Reviews and tests
- Fresh eyes find faults, and can also push toward over-engineering against hypothetical dangers. [redesigning-source-control](https://www.anthropic.com/research/redesigning-source-control)
- A correction is three things: a rule, a search for the same mistake elsewhere, a test. Edited tests lose strength: compare the assertions before and after. A green check can be satisfied by a throwaway fix. [migrating-api-to-rust](https://www.anthropic.com/research/migrating-api-to-rust)
- Grade the result, not the path; 20 to 50 tasks from real failures are enough to start. [demystifying-evals-for-ai-agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
- A difference smaller than the infrastructure's noise is not a result. [infrastructure-noise](https://www.anthropic.com/research/infrastructure-noise)

## Long runs and tools
- Each part of a harness assumes something the model cannot do: remove them one at a time when the model changes. [harness-design-long-running-apps](https://www.anthropic.com/research/harness-design-long-running-apps)
- A session starts by checking that what exists still works. [effective-harnesses-for-long-running-agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- A tool for an agent prints a few lines, says in its error how to fix it, and keeps the full log in a file. [building-c-compiler](https://www.anthropic.com/research/building-c-compiler), [writing-tools-for-agents](https://www.anthropic.com/research/writing-tools-for-agents)
- What a subagent returns is no more trusted than a page it read. [how-we-contain-claude](https://www.anthropic.com/research/how-we-contain-claude)
- "Getting the most out of Opus 5.6" (2026-12-21): it checks more than needed; run the tests of what changed once, the full suite once at the end.

## Read, nothing to change here
[contextual-retrieval](https://www.anthropic.com/research/contextual-retrieval), [confidential-inference-trusted-vms](https://www.anthropic.com/research/confidential-inference-trusted-vms), [managed-agents](https://www.anthropic.com/research/managed-agents), [advanced-tool-use](https://www.anthropic.com/research/advanced-tool-use), [code-execution-with-mcp](https://www.anthropic.com/research/code-execution-with-mcp)
