# What the audit rests on

Each line is checked by `tooling/__tests__/repo-skills.test.ts`: a skill, a workflow or a checking script that is missing here fails it, and so does one that is gone.

## Scripts

Run from the repository's root with `pnpm <script>`. `pnpm check` already runs the formatting, the lint, the imports, the unused code, the types, the tests, the build and the packages.

| Script | Tells |
| --- | --- |
| `check` | everything a change must pass before it is pushed |
| `depcruise` | forbidden imports and cycles |
| `format:check` | the formatting |
| `graphs` | the graphs of imports, in `.tmp/` |
| `knip` | unused files, exports and dependencies |
| `lint` | the code's rules, the packages' roles |
| `lint:packages` | the published exports and types (publint, attw) |
| `scan:agents` | what agents read here: hidden text, dangerous commands, files a tool runs by itself |
| `scan:code` | security faults in the code (Semgrep) |
| `scan:smells` | duplicated code, the most complex functions (Qlty) |
| `scan:workflows` | security faults in the workflows (zizmor) |
| `test` | the scenarios of every package |
| `test:browser` | the components in real browsers |
| `test:cli` | the command line, from the built binary |
| `test:codeql` | nothing on a machine: it turns CodeQL's results into a report, in `security.yml` |
| `test:conformance` | the feed and the sitemap, Docker running |
| `test:coverage` | what no scenario reaches in the pure code |
| `test:lab` | races of the watch mode |
| `test:security` | hostile input |
| `test:tooling` | the repository's own rules (all six suites) |
| `test:tooling:docs-skills` | skills, docs, wiki, and gitflow workflow tests |
| `test:tooling:example` | example site content, typography, and browse tests |
| `test:tooling:github` | GitHub Actions, train, and report-publication tests |
| `test:tooling:packages` | package docs, READMEs, boundaries, and contract tests |
| `test:tooling:repo` | whole-repository git, agent-code, and workspace invariants |
| `test:tooling:unit` | self-contained tooling unit tests |
| `typecheck` | the types |
| `typecheck:coverage` | the share of identifiers without `any` |
| `typecheck:root` | the root configuration and tooling types |

The example has its own: `example:build`, then `example:verify` and `example:browse`, run in `examples/next`.

## Workflows

Read the last run when it describes the audited commit, start it otherwise (`ci-triage` has the commands). Their reports are online: https://mojo-molotov.github.io/figatellultimate/

| Workflow | Tells |
| --- | --- |
| `benchmarks.yml` | build times, peak memory, flame graphs; started only with the user's word |
| `browsers.yml` | the components in Chromium, Firefox and WebKit |
| `ci.yml` | the checks and tests of every change, the security scan |
| `conformance.yml` | the feed and the sitemap, read by outside tools |
| `example-pr.yml` | the example built on a pull request |
| `example.yml` | the example built whole, and browsed in Chromium |
| `graphs.yml` | who imports whom, drawn; cycles |
| `packages.yml` | what changed for the packages' users since npm: exports, weight, changesets |
| `gitflow.yml` | what each train and batch carried, their reviews, what is on its way, what stands out |
| `roadmap.yml` | public roadmap generated from GitHub milestones |
| `train-notice.yml` | what tells a pull request that it arrives on a train |
| `lighthouse.yml` | performance, accessibility, best practices and SEO of the site in production |
| `load.yml` | the served site under load, with budgets |
| `macos.yml` | the packages and the CLI on macOS |
| `release.yml` | the rehearsal of a release: never started to publish during an audit |
| `reports-site.yml` | nothing by itself: it puts the other reports online |
| `scaffold.yml` | sites created with each package manager and set of choices |
| `security.yml` | CodeQL, and the tests of hostile input |
| `watch-lab.yml` | the watch mode under bursts of changes |

## Skills

| Skill | Tells |
| --- | --- |
| `abstraction-placement` | whether shared abstractions sit at the right architectural layer |
| `accessible-interaction` | whether UI and interactive reports work with keyboard, touch, screen readers, and themes |
| `agent-code-review` | whether what agents obey or run was reviewed, ours and third-party |
| `agent-loops` | whether repeated work has a measurable end, a cap and an independent check |
| `animation` | whether what moves survives a click halfway, ends without a jump, and stops when asked |
| `architecture-review` | where the structure resists a change |
| `backlog-authoring` | whether issues follow Scope, testable Done when, milestone, label, and effort conventions |
| `backlog-consolidation` | whether tracking issues, waves, and duplicate closures keep the backlog coherent |
| `benchmark-analysis` | what costs time or memory |
| `change-sync` | whether behavior changes stay synchronized across code, tests, docs, and skills |
| `ci-triage` | why a run is red, what is the project's fault and what is GitHub's |
| `code-comments` | whether headers and JSDoc say true and useful things |
| `commits` | whether the history can be read |
| `cross-platform` | whether scripts, paths, and tests stay portable across Windows, macOS, and Linux |
| `dead-code-sweep` | whether dead code removals are backed by knip and repo search |
| `dependabot` | updates and alerts waiting |
| `dependency-gate` | whether dependency additions/removals respect platform reuse, licenses, and supply chain |
| `docs-writing` | whether the pages can be understood and followed; its scanner |
| `exercises` | whether what went wrong in a run of work was compared with what was foreseen, and changed a skill |
| `experiments` | what was already tried, and what it showed |
| `gitflow` | dead branches, rules of the branches, what `main` lacks |
| `github-projects` | whether GitHub Projects stay linked, documented, and synchronized idempotently |
| `home-copywriting` | whether the home page says what the project is |
| `honest-errors` | whether diagnostics, fallbacks, exit codes, and error states stay truthful |
| `internal-docs` | whether internal `docs/` stay organized and separate from public site docs |
| `issue-delivery` | whether PRs carry verified evidence, changesets, lessons, and post-merge cleanup |
| `issue-pickup` | whether issues are ready, unclaimed, and branched cleanly before work starts |
| `layer-boundaries` | whether dependency violations are fixed structurally without silences or cycles |
| `lighthouse-audit` | how to measure the site without being fooled |
| `llms-wiki` | what was already measured or dropped on the subject, and whether its notes are fed and moved into the repository |
| `measure-before-optimizing` | whether performance changes rest on before/after measurements |
| `npm-release` | what npm would receive; its scripts check the tarballs, nothing is published |
| `package-entry` | whether each entry is declared everywhere it must be |
| `pr-triage` | whether PR reviews preserve unique work, verify checks and respect merge holds |
| `public-contract-safety` | whether exports, configs, CLI outputs, and schemas preserve compatibility |
| `readme-writing` | whether the READMEs are short and true |
| `regression-first` | whether bug fixes are reproduced and guarded by meaningful regression tests |
| `report-dashboards` | whether dashboard decisions, comparisons, accessibility and retention match the published data |
| `report-reset` | whether report resets leave main and dev untouched and rebuild cleanly |
| `scaffold-brick` | whether what the scaffolder writes follows the library |
| `scope-guard` | whether diffs stay focused on the requested task |
| `secrets-hygiene` | whether secrets and private paths stay out of logs, artifacts, reports, and packages |
| `session-handoff` | whether unfinished work is pushed, recorded once, and resumable |
| `session-lessons` | whether past corrections held, its journal what came back |
| `short-commands` | whether what runs on a person's machine is shown first, short, and explained on request |
| `single-source` | what is written twice, what disagrees |
| `skill-review` | whether the skills still help, its changelog what past reviews changed |
| `split-instructions` | whether `CLAUDE.md` is short, and holds only what every task needs |
| `template-review` | whether the issue forms and the pull request template match what people really write |
| `test-families` | whether each test is where it catches the most |
| `test-integrity` | whether tests stay deterministic, isolated, and free of flaky waits or retries |
| `test-upkeep` | which tests repeat or prove nothing |
| `todo-to-github` | whether TODO imports preserve priorities, open work and existing links |
| `verify` | whether the project, run as a user does, still works |
| `workflow-security` | what an outsider could do through CI |

## Outside the repository

- The security alerts of the repository on GitHub: Dependabot's, and CodeQL's.
- The "Review" sections of the last pull requests: a finding that came back several times is a rule to write (CLAUDE.md, "After a review").
- The site in production, opened by hand on a phone's width and with the keyboard alone.
