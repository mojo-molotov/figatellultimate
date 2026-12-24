# figatellultimate — collaboration instructions

figatellultimate is a typed, filesystem-driven content management library (MDX), with an i18n layer whose schema is derived from the content, a headless faceted-collection engine with its state in the URL, local search, and a minimal design system. It is a pnpm monorepo: the packages under `packages/`, a Next.js example app under `examples/next`, and the repository's own checks under `tooling/`.

This file holds what applies to every change, and what starts something. The rules of one kind of work are in its skill, read before starting: the [table](#skills) names it.

## Principle

**An invariant is written, then checked.** A rule stated here, in a skill or in a module's header has a test, a lint rule or a CI step that fails when it drifts, wherever one can exist. A rule nobody checks ends up false.

## Where knowledge lives

There are no architecture, spec, roadmap or decision documents: **the code and the tests are the documentation**. `docs/` holds only what code cannot say (the internal-docs skill), and a plan stays on its issue.

- **Every module opens with a header comment**: what it is, its architecture, its key design decisions and why, its essential invariants with the test that checks them, its limitations. **Every export carries a full JSDoc**, with an `@example` for public functions and components. Their form is in the code-comments skill, checked by `tooling/__tests__/docs.test.ts`.
- A decision taken with the user goes into the header of the module it shapes, with its reason: what the code does and why, never "as asked by the user".
- **No ids**: no decision, spec, step or bug numbers in code, tests, changesets or package metadata. A test title describes the behavior it checks.
- **A file tree is generated, never drawn by hand**: a page lists the files in a `tree` block, drawn when the site is built. Checked by `tooling/__tests__/file-trees.test.ts`.
- figatellultimate is a new project: comments never compare it with a previous one.

## Skills

A task one of these covers starts by reading its skill, `.claude/skills/<name>/SKILL.md`: this file says what the rules are, a skill says how to do the work, and holds the rules of that work alone. A skill written for this work lives there, never in a personal folder, even when it is "for Claude". `tooling/__tests__/repo-skills.test.ts` checks that this table lists them all, and that the files they name exist.

| Skill | Read it to |
| --- | --- |
| `abstraction-placement` | detect and move misplaced shared abstractions to the right layer without premature hoisting |
| `accessible-interaction` | build or change a component or an interactive report |
| `agent-code-review` | review a skill, a plugin, an MCP server or a hook before installing it, or a suspicious pull request when asked |
| `agent-loops` | choose a loop, its proof, its stop and its cap before repeating work |
| `animation` | make something move on a page, or find why it flickers, jerks or jumps at its end |
| `architecture-review` | review a package, the repository, a range of commits or an external audit |
| `backlog-authoring` | draft GitHub issues with Scope, testable Done when, milestones, labels, and effort |
| `backlog-consolidation` | organize tracking epics, waves, cross-references, and duplicate closures |
| `benchmark-analysis` | read the published benchmarks and their flame graphs, find what costs time or memory |
| `change-sync` | keep code, tests, docs, READMEs, and skills aligned after a behavior change |
| `ci-triage` | read, sort and fix a GitHub Actions run |
| `code-comments` | write or clean up a module header, a JSDoc, a comment |
| `commits` | write a commit message, split work into commits |
| `cross-platform` | write a script, a process or a test that runs on every system |
| `dead-code-sweep` | remove unused exports, files, or dependencies after a refactor |
| `dependabot` | merge Dependabot's pull requests on trains of their own, remove their branches |
| `dependency-gate` | evaluate, classify, and verify adding, replacing, or removing dependencies |
| `docs-writing` | write the documentation and any prose of the example site |
| `exercises` | cut a plan or a run of tasks into exercises, do them, correct them, put what they taught into the skills |
| `experiments` | keep a backlog of research, try an idea small, judge it and learn from it |
| `gitflow` | create a branch, open or merge a pull request, prepare a release or a hotfix |
| `github-projects` | create, link, audit, and synchronize GitHub Projects fields, items, and views |
| `home-copywriting` | write the home page or a landing page |
| `honest-errors` | design actionable diagnostics, explicit fallbacks, exit codes, and error/empty states |
| `internal-docs` | organize or update internal docs under `docs/` |
| `issue-delivery` | verify Done when evidence, finalize PRs, capture lessons, and clean up after merge |
| `issue-pickup` | check readiness, avoid duplicate work, and branch cleanly before starting an issue |
| `layer-boundaries` | fix forbidden imports, prevent cycles, and tighten dependency-cruiser rules |
| `lighthouse-audit` | measure the site's performance, accessibility and SEO |
| `llms-wiki` | search and feed `.ai/wiki/`, where language models keep figures, dead ends and readings |
| `measure-before-optimizing` | propose or implement a performance optimization |
| `npm-release` | publish the packages to npm |
| `package-entry` | add an entry point or a package |
| `pr-triage` | review pull requests for overlap, check merge order, and clean up merged worktrees |
| `public-contract-safety` | protect public exports, configs, CLI output, and schemas from breaking changes |
| `readme-writing` | write a README or a package's `description` |
| `regression-first` | reproduce bugs and cover them with meaningful regression tests before closing fixes |
| `repo-audit` | audit the repository, whole or one side of it, and write its report |
| `report-dashboards` | design, review and validate the custom CI dashboards and their data retention |
| `report-reset` | reset or rebuild published report branches and dashboards safely without touching main or dev |
| `scaffold-brick` | change what `npm create figatellultimate` or `figatellultimate add` writes |
| `scope-guard` | keep a change focused on the requested task and surface extra edits |
| `secrets-hygiene` | prevent secrets and private paths from leaking into logs, artifacts, reports, or packages |
| `session-handoff` | stop a work session or resume one without losing or repeating work; write `TODO.md`, sort its raw notes |
| `session-lessons` | reread past sessions: what the user had to repeat, which rules did not hold, which notes became false |
| `short-commands` | give the user a command to type or a text to copy, or start a script from the internet: the notice to read it first, the review together |
| `single-source` | find what is written twice, choose the one that holds the truth |
| `skill-review` | search the web each week for what could enrich the skills; review each month whether they still help: too long, repeated, or holding Claude back; and whether the AI conventions the library follows have changed |
| `split-instructions` | split a `CLAUDE.md` grown too long: what stays, what moves into a skill, the proof that nothing was lost |
| `template-review` | match drafts to the issue forms, refine the forms and the pull request template from real ones |
| `test-families` | choose where a test goes, and write it |
| `test-integrity` | keep automated tests deterministic, isolated, and free of flaky waits or mocks |
| `test-upkeep` | check the existing tests before keeping a new one: adjust, merge or remove rather than pile up |
| `todo-to-github` | turn a TODO into a reviewed GitHub plan and reconcile issue links |
| `verify` | try a change by running the project as a user does, before calling it done |
| `workflow-security` | add or change a GitHub Actions workflow, review what an outsider could do with one |

**Two reviews of the skills come due by date**, and nothing else starts them. At the start of a session, compare the two dates kept in `TODO.md` with today's: each week, from Monday, what the web could add to them; each month, what to take away from them, with a Claude model only. Both are in the skill-review skill, and the weekly one comes with a pass of session-lessons.

## Workflow

Write GitHub issues, pull requests and **all comments** on them in **English**. An issue goes from issue-pickup to issue-delivery, through gitflow, commits and ci-triage.

1. **Questions**: one from the user is answered in the first line of the next text, before any more work. An open design decision is asked with AskUserQuestion, at most 4 questions of 2 to 4 options, the recommended one first and marked. Each question recalls its context, with a `preview` when variants need to be compared. If the user answers outside the options or postpones, follow their answer without insisting. What has an obvious conventional answer is not asked: choose, and say so. **A command the user has to type, or a text they asked to copy, is short, given alone, and ends the turn; a script, theirs to run or yours to start from the internet, comes with the notice to read it first** (the short-commands skill).
2. **Existing tests first**: before writing any test, a tooling one included, follow the test-upkeep skill: strengthen, widen or add a row to a test that exists. A new test is the last resort, and the commit's body says why none could be widened.
3. **Test first**: scenarios written once and replayed on each implementation, type tests, a regression test for every bug found.
4. **Implement** the smallest increment that makes the tests pass, one module at a time.
5. **Document in the code**, as above; the README only if the usage example changes.
6. **Check**: the tests of what changed as you go, `pnpm check` once at the end, then the change itself, run as a user would (the verify skill).
7. **Prepare the review**: a changeset for changed packages, the result summarized, a Conventional Commit message proposed. **Finished work is committed and pushed without asking**, on its own branch, with its pull request; a merge into `main` and a publication wait for the user's word.

### The todolist

`TODO.md`, at the root and ignored by git, is what the work resumes from. Update it unprompted as tasks move, and always before the conversation is compacted. Show it in the terminal **only when the user asks for it**, never as a reminder, nor after a push. Anyone may leave raw notes in it: normalize them before any task. Its layout, and what becomes of a note, are in the session-handoff skill.

### After a review

Each finding of a review or an audit, and **each mistake the user points out**, is sorted without waiting to be asked: a slip in this diff, or a fault the next change could make again. For one that could come back, look for the same fault elsewhere in the repository, fix each place, then keep it from returning: a test or a lint rule where one can catch it, else the skill whose work would have avoided it, in the same pull request or the next, or in lots when many reviews are coming (the gitflow skill). "Learn from it" means that a file changes, and the answer names it.

- **This is obligatory**: `tooling/train-merge.ts`, the only way to merge a train, refuses one without its lessons, and `tooling/main-merge.ts` a batch while one is still to write.
- A rule enters a skill once two pull requests have shown the fault, or the user has pointed it out or gives a source to learn from, named as such; never as generic advice. A fault seen once, and how a rule is written, are in the skill-review skill.
- **Anthropic's official guidance wins** over a rule written here, the latest article first, read at its source, never as quoted. Applied without asking, unless it loosens a check or a permission: the user decides. Never an agent in CI, nor what costs API usage.

## Branches

The repository follows **gitflow**. The gitflow skill has the commands, checked by CI (`tooling/gitflow.ts`) and by the `pre-push` hook.

- `main` holds what is stable and tested; `dev`, the default branch, what comes next: the weekly workflows run on it and the reports describe it. **Nothing is pushed to either directly**: each change arrives by pull request, its checks green.
- Work starts from `dev` on a `feature/<name>` or `fix/<name>` branch, one subject per branch, and joins `dev` on a `train/<date>`, which is reviewed whole. "Commit and push" means: on the branch of that work, with its pull request to `dev`.
- A batch joins `main` with the user's agreement, once `dev` is all green, weekly workflows included, and its tests have been reviewed. It publishes nothing: a release is started by hand, on the user's word.
- A merged branch is deleted at once, on GitHub and on the machine, its worktree with it.

## Architecture

- **A DX layer, not a content engine.** Generic content processing (files, frontmatter, schemas, MDX, watching, routing, i18n formatting) is delegated to an existing tool behind a port, replaceable; figatellultimate implements what is specific to it.
- **Ports and adapters.** The core never imports an adapter, does no I/O and never reads `process`. Package roles and their allowed dependencies live in `tooling/boundaries/roles.ts`, enforced by ESLint and dependency-cruiser, as is the absence of import cycles, in `tooling/` and in the example too (the layer-boundaries skill).
- **Composition, not inheritance.** The pipeline is a composition of pure functions; collections and taxonomies are declared as data, never subclassed.
- **Validate what comes from outside.** The `define*` builders validate and freeze each part of the configuration where it is written; frontmatter is checked by the collection's schema (any Standard Schema) before it is read; types are derived from what was validated.
- **Silent libraries.** Packages print nothing by themselves: diagnostics are returned values, and only the CLI writes them.
- **Injection seams for tests** (a content source, a URL adapter, the CLI's I/O) are explicit parameters, documented as such.
- **Decorative looks stay out of `@figatellultimate/ui`**, a minimal design system (parts with `data-slot`, styled by tokens): decorative components live in `@figatellultimate/visual-effects` (their mechanics, every look a token), and a theme of `@figatellultimate/themes` or the app decides where they show and how they look.
- **Next.js is read in its installed version**: before changing code that uses Next, read the guide of `examples/next/node_modules/next/dist/docs/`; what older versions did may be wrong today.
- **React reaches elements through refs**, never `querySelector`, `querySelectorAll` or `closest` (lint-checked, tests excepted).
- **No environment detection** (`typeof window`, a guard on `matchMedia`, a "mounted" state set in an effect), for server rendering, a test environment or anything else: a component reads the browser through `useSyncExternalStore`, and an incomplete test environment is completed in the test. What is refused and what stays allowed is in `tooling/boundaries/environment.ts`, enforced by lint.

## Errors

- **Expected failures are values**, in the `Result` of `@figatellultimate/core` (`shared/result.ts`): `andThen` chains dependent steps, `combine` accumulates every error so a user sees every problem at once. A function throws only for a programming error or an invalid configuration, and its JSDoc says so with `@throws`.
- **Typed diagnostics.** Each failure is a discriminated value with a `code`; a diagnostic says where, why and how to fix, in English.

## Typing and tooling

- TypeScript `strict` and the stricter options of `tsconfig.base.json`; type-only imports are separate. **Types never promise more than the runtime guarantees.**
- **At least 99 % of each package's identifiers are typed** (`pnpm typecheck:coverage`): a guard against `any` spreading unseen, not a score to raise. An `any` whose value is checked upstream is fine; one in a published type is not.
- **No type assertions** (`as const` aside, lint-checked): a guard, a schema or a better-typed API instead; a rare exception carries an `eslint-disable-next-line` with its reason. Prefer `x = … as const satisfies T` over an annotation, and `{ a: false } as const` over `{ a: false as const }`.
- **Scripts are typed**, those of the skills included: `.ts` or `.mts`, which Node runs as they are; `.mjs` only where the tool that reads the file requires it (Allure, PostCSS, dependency-cruiser, a GitHub action's entry).
- **Fixed by `pnpm exec eslint . --fix`**: airy functions, tests included (a blank line before a `return`, after a group of declarations, around control flow), and no useless fragments. No unused variables.
- One package's tests: `pnpm vitest run --project <name>`. The packages' own tasks run through Turborepo, cached and in dependency order (`turbo.json`).
- **Dependencies**: no `pnpm.overrides` nor any equivalent, and no build script allowed to make an install pass (the dependency-gate skill).
- **Whoever opens the repository starts nothing**: no hook, MCP server, agent settings nor `node_modules` are committed (but `.claude/settings.json`, which only blocks what cannot be undone), and nothing in what agents read hides from a reader (`pnpm scan:agents`). `AGENTS.md` sends the other tools here and repeats none of these rules.
- **No agent ever runs in CI**: no coding agent, no model, no AI review, in any workflow, whatever its rights or its trigger. Anyone can write what it would read, and so tell it what to do. Actions are pinned to a full commit SHA, images to a digest (the workflow-security skill).
- No coverage ignore on a whole file or a range (lint-checked); generated output (`.figatellultimate/`, `dist/`) is never committed.

## Tests

Test what matters, from the outside, the way a user meets it: the public contract, never private state, and no mock of figatellultimate's own code (only at the edges: a framework's router, a browser API). The test-families skill says where a test goes and when each family runs.

- **Lean**: one test per behavior; a table (`it.each`) or a property rather than near-identical tests; a test that another family covers better is removed.
- **Tests live in a sibling `__tests__` folder**; disposable file trees are generated at test time (`@japa/file-system`), never committed fixtures (the boundaries lint fixtures excepted).
- **Scenarios are written once** and replayed on every implementation through a small adapter interface.
- **Inputs differ from expected outputs**, so a no-op cannot pass; random data is seeded, and a test asserts its own precondition when a degenerate case is possible.
- **Timeouts are generous and set once** (`tooling/timeouts.ts`), never on a single test, hook or wait; a fixed pause before reading a change is a `waitFor`.
- **No network in unit tests.** Coverage is a report on the pure code, never a threshold.

## Language

- **Always answer the user in English**, whatever the language of their messages, which are read as they are written.
- **Write everything in the repository in English**: code, comments, JSDoc, tool output, commit messages, READMEs, this file. The exceptions are the example's French, its content and its messages, and a comment addressed to readers inside a code snippet of a multilingual article, written in the article's language.
- **American spelling** in identifiers and test titles: `center`, `color`, `behavior`, never `centre`, `colour`, `behaviour` (`tooling/__tests__/american-spelling.test.ts` has the list).
- **The example's text follows its typography**: apostrophes are `’` in both languages, and French takes its no-break spaces. `tooling/__tests__/french-typography.test.ts` states the rule and checks it; the docs-writing skill says where it stops.
