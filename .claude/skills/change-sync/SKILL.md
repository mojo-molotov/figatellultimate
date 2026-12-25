---
name: change-sync
description: Use this skill whenever changing behavior, CLI flags, exports, or policies so code, tests, comments, READMEs, examples, skills, and docs stay aligned in the same change.
---

# Change Synchronization

A change updates every text that describes the old behavior, in the same pull request.

1. Search the whole repository (`git grep`) for the old name, option, default, command, slot or path, and for the sentences that describe it without naming it.
   Look for what reads the same data as well. Once the content source forgot excluded files, `migrate` renamed every file but those and reported success.
   A reader that finds nothing often passes. When the reports' files moved to `runs/<number>/files/`, the check of the deployed site still looked in `files/`, sampled none and would have reported the site fresh. After moving an output, see each of its readers name what it read.
   Search for the old way of doing it too, by each word it was made of, its options included. When a command replaced boarding by hand, two skills still gave the steps by hand. When another replaced the merge, `gh pr merge` was searched, and a skill that named only `--match-head-commit` was missed; the next one missed that same sentence again, this rule read. So once the old way must not come back, a test refuses it in every text, as `tooling/__tests__/repo-skills.test.ts` does for a merge by hand.
   An answer the site gives is checked in two places: `verify.ts` reads the built files at every pull request, `browse*.ts` the running site once a week. The media type of `ard.json` was updated in the first alone, and the weekly run broke on every system.
2. Update what it finds: module headers and JSDoc (a header lists what each part holds: when something moves from one component to another, as the share button did, both lines change and the reason goes there), the package's `README.md`, the example's pages in both languages, `examples/next/public/skills/`, `.claude/skills/`, `CLAUDE.md`, `CONTRIBUTING.md` and `docs/`.
   The skill published for the library's users, `examples/next/public/skills/use-figatellultimate/`, follows the API: a change of an option, an entry, a command or a default that its text describes updates it in the same change.
   A function put around another passes on everything the caller gives: `toMarkdown: llmsMarkdownOf` became `(body) => llmsMarkdownOf(draw(body))`, and the limits given as a second argument stopped there. TypeScript accepts a function that takes fewer parameters than it is given. Read the caller's type, not the name of the first parameter.
   An option handed to a tool means what that tool reads in it: `exclude: 'drafts'` is a whole folder to Content Collections, and was one path to our own copy of the rule. Read how the tool's own code applies it, and test the short form, a pattern that names a folder and a hidden file: the first correction covered the short form alone, and the next review found the two others.
3. A rule you write is true everywhere on the day it lands, and found by whoever needs it.
   "On all seven dashboards" was checked on one: other grids kept their gaps, and the shared download did what the new rule forbids. Search every place the rule covers and fix it there, or say where it stops, then add the check.
   The tests of a hotfix had to be reviewed, said the section on batches: someone following "A hotfix" never read it. Write a step in the procedure where it is done.
   A rule changed in one skill is searched in all: lessons could wait for a lot in gitflow, and issue-delivery still asked for them at once; pushing had become the default, and the handoff still kept the work on the machine.
   A step sending agents to a command with a recorded hazard (`git worktree` and `core.hooksPath` in `gitflow`) links that warning where the step is written. When moving text between skill files or references, compare the moved clauses against the original so no condition is dropped.
   Take no word that already names something here: "never in a batch", said of merges, seemed to forbid the `batch/<date>` branches.
4. What is generated from what you changed and committed is made again: icons, social images, schemas, archives. Nothing rebuilds them online, and an old one looks fine (the reports that CI publishes, and the outputs never committed, `dist/` and `.figatellultimate/`, are rebuilt by their own runs): `git log <last commit of the output>..HEAD -- <its sources>` says whether it is late.
   Make it aside, compare it with the one in place item by item, matched by content and not by number, and look at each difference. **One that changed for no reason you can name is a regression.** A date or an identifier alone is no difference: keep the one in place. Once, the comparison found a chapter cut in two that nobody had seen.
5. Run the tests that compare those texts with the code: `pnpm vitest run --project tooling docs readmes skills`. They check names and paths, never whether a sentence is still true: reread those.
