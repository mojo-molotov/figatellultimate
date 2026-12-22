---
name: repo-audit
description: Audit the whole figatellultimate repository, or one side of it (code, architecture, duplication, tests, security, performance, accessibility, documentation, packages, CI), with every tool, workflow report and skill the project has, and always write the result as a dated Markdown report with a grade, proven findings and what was left alone - then teach the skills what it found. Use this skill whenever the user asks for an audit, a full review, a health check, a grade or "what is wrong with the project", before a batch to main or a release that deserves a close look, or when a tool, a workflow or a skill is added and the audit has to know it, even if they only say "check everything".
---

# Auditing the repository

An audit says what is true of the project today, with proof, and what to do first. It comes last: once every other task is done, so that it judges a finished state.

## Before starting

1. **Read the last report** in `.tmp/audit/`, when there is one. Its open findings are checked first: fixed, still there, or no longer true.
2. **Bring the resources up to date**: `references/resources.md` lists every skill, workflow and script the audit rests on. A test refuses one that is missing, but only a reader can say what it is worth: look at what was added since the last report (`git log --diff-filter=A --name-only <its commit>..`), and correct the column "Tells".
3. **Set the scope and cost from the request.** For a full audit, start with local checks and existing GitHub evidence. Reuse an applicable completed workflow before starting a new one. State which workflows need fresh runners and why. `benchmarks.yml` is started only with the user's word.
4. **Record each revision.** Identify the source checkout, the workflow input, the deployed build (for this site, `X-App-Revision`), and the package version installed from the registry. Check a tree diff when two commits have different SHAs and appear to contain the same code. Label each result with the revision or version it actually covers.

## Method

1. **Collect**, before any opinion. Keep the commands and outputs in `.tmp/audit/`. Check individual jobs and results, including skips, cache hits, and tool exit codes. A cached result records a past run. A green workflow can contain an advisory metric, an expected skip, or a test that writes unexpected errors. Read the underlying output before counting a check as evidence. For an intermittent failure, record both the earlier failure and the outcome of each retry.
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

3. **Use it as a user would.** Start in a disposable project with a documented install path. Create a site, add a feature, compare CLI help and documentation to the resulting files and lockfile, and try the diagnosis and recovery of a broken document. Follow a public page through an everyday interaction such as searching, switching languages, or following a filtered link. Record the browser, viewport, and input method.
4. **Look where nothing looks**: a rule of `CLAUDE.md` or of a header without a check, an option without a page, a workflow nobody reads, a limit known to nobody but its author.
5. **Prove each finding** with a reproduction, a measure, or the lines that settle it. Record any remaining question and the next observation that could settle it. For page performance, compare a representative route with a control on the same deployment and profile over several runs. Give the median and range, and rely on trace attribution or a controlled change before naming a cause.
6. **Weigh**: what a user loses, how often, and what the fix costs. A tool's severity is its own, not the project's.

## The report

Always write `.tmp/audit/<YYYY-MM-DD>.md` in the user's language. Link to supporting Markdown and evidence when a full audit needs more room. Git ignores the directory.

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

Compare the grade with the previous one and explain whether the change comes from the product, new evidence, or broader coverage. Reconcile confirmed findings with the existing GitHub backlog when it is available. Update GitHub when the user asks for it.

## After

1. **Wait for the user's choice** before fixing anything the audit was not asked to fix.
2. **Update the skills**: each finding that could come back goes into the skill whose work would have avoided it, as a rule, a known case or a check of its script. A wrong or outdated instruction met on the way is corrected. Where a test or a lint rule can catch the fault, it is written too (`test-upkeep` first).
3. **List the skills changed** in the report, or say why none was: one line per finding, with the skill, test or lint rule that now holds its lesson, or "one-off" and why. A finding tracked by an issue is not a lesson learned: the audit of 21 December 2026 opened thirteen issues, and its main lesson, code delivered where nothing runs it, had a test the same day but no skill to avoid the fault before the code is written. A test catches it, a skill avoids it: say which of the two is missing.

## Growing

This skill follows the project. Whoever adds a skill, a workflow or a checking script adds its line to `references/resources.md` in the same change: `tooling/__tests__/repo-skills.test.ts` fails until it is there. A side nobody read yet gets a line in the method's table.
