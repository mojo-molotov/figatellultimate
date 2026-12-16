---
name: repo-audit
description: Audit the whole figatellultimate repository, or one side of it (code, architecture, duplication, tests, security, performance, accessibility, documentation, packages, CI), with every tool, workflow report and skill the project has, and always write the result as a dated Markdown report with a grade, proven findings and what was left alone - then teach the skills what it found. Use this skill whenever the user asks for an audit, a full review, a health check, a grade or "what is wrong with the project", before a batch to main or a release that deserves a close look, or when a tool, a workflow or a skill is added and the audit has to know it, even if they only say "check everything".
---

# Auditing the repository

An audit says what is true of the project today, with proof, and what to do first. It comes last: once every other task is done, so that it judges a finished state.

## Before starting

1. **Read the last report** in `.tmp/audit/`, when there is one. Its open findings are checked first: fixed, still there, or no longer true.
2. **Bring the resources up to date**: `references/resources.md` lists every skill, workflow and script the audit rests on. A test refuses one that is missing, but only a reader can say what it is worth: look at what was added since the last report (`git log --diff-filter=A --name-only <its commit>..`), and correct the column "Tells".
3. **Agree on the scope and the cost** with the user. A full audit is long, deserves a high effort, and the workflows it starts take runners: say which ones. `benchmarks.yml` is started only with their word.
4. **Note the commit**. Every fact of the report is about that one.

## Method

1. **Collect**, before any opinion. Run the local scripts, start the workflows or read their last report when it describes the same commit. `lighthouse.yml` measures production: start it once the deployment of `main` is complete and the site answers. Keep the outputs in `.tmp/audit/`. A red result is a finding; a tool that could not run is written as such, never as green.
2. **Read**, side by side, with the skill of each: it knows the method and the false alarms.

   | Side | Skill |
   | --- | --- |
   | structure, seams, depth | `architecture-review` |
   | copies, two truths | `single-source` |
   | tests: missing, weak, piled up | `test-upkeep`, `test-families` |
   | workflows, rights, supply chain | `workflow-security` |
   | build time and memory | `benchmark-analysis` |
   | speed, accessibility and SEO of the site | `lighthouse-audit` |
   | comments, READMEs, pages | `code-comments`, `readme-writing`, `docs-writing` |
   | packages as npm would serve them | `npm-release`, `package-entry` |

3. **Use it as a user would.** Create a site, add a feature, break a file, read the message, follow a page of the documentation to its end. The tools say that the parts hold; only this says that the product does.
4. **Look where nothing looks**: a rule of `CLAUDE.md` or of a header without a check, an option without a page, a workflow nobody reads, a limit known to nobody but its author.
5. **Prove each finding**: a reproduction, a measure, or the lines read. What is not reproduced is listed apart, as a question.
6. **Weigh**: what a user loses, how often, and what the fix costs. A tool's severity is its own, not the project's.

## The report

Always a file, `.tmp/audit/<YYYY-MM-DD>.md`, in the user's language, even when everything is fine and even for one side only. Git ignores it: copy it elsewhere only when asked.

```markdown
# Audit, <date>, commit <sha>

Grade: <x>/20, and the sentence that justifies it.

## To do first
At most five lines, the most useful first.

## Findings
### <what a user or a maintainer meets>
Where · Proof · Consequence · Fix · Cost · Check that will keep it

## Questions
What was seen and not reproduced.

## Sides
| Side | Grade | In one sentence |

## Left alone
What was looked at and is right, or not worth a change, with the reason.

## Resources
| Resource | Result | Date of the data |

## Skills changed
```

A grade is compared with the previous one, and what moved it is said. No finding is invented to fill a section.

## After

1. **Wait for the user's choice** before fixing anything the audit was not asked to fix.
2. **Update the skills**: each finding that could come back goes into the skill whose work would have avoided it, as a rule, a known case or a check of its script. A wrong or outdated instruction met on the way is corrected. Where a test or a lint rule can catch the fault, it is written too (`test-upkeep` first).
3. **List the skills changed** in the report, or say why none was.

## Growing

This skill follows the project. Whoever adds a skill, a workflow or a checking script adds its line to `references/resources.md` in the same change: `tooling/__tests__/repo-skills.test.ts` fails until it is there. A side nobody read yet gets a line in the method's table.
