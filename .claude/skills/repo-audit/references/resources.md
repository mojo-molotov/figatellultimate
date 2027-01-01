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
| `project:audit` | missing issues, incomplete fields, orphaned cards, tracking plan drift, pending field updates and missing repository links in an offline snapshot |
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

The example has its own: `example:build`, then `example:verify`, `example:browse` and `example:ocarina`, run in `examples/next`.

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
| `review-answered.yml` | deterministic verification of a train's `## Review` table and SHA-pinned `review-record/v1` comments |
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
| `agent-code-review` | whether what agents obey or run was reviewed, ours and third-party |
| `agent-loops` | whether repeated work has a measurable end, a cap and an independent check |
| `animation` | whether what moves survives a click halfway, ends without a jump, and stops when asked |
| `architecture-review` | where the structure resists a change, abstraction placement, and single-source duplication |
| `backlog-authoring` | whether issues, Projects, templates, waves, and TODO imports stay coherent |
| `camera` | whether framing and timing hold through zoom, reversal and landing |
| `ci-triage` | why a run is red, what is the project's fault and what is GitHub's |
| `code-comments` | whether headers and JSDoc say true and useful things |
| `dependabot` | updates and alerts waiting |
| `docs-writing` | whether site pages, home copy, and READMEs can be understood and followed |
| `experiments` | what was already tried, and what it showed |
| `gitflow` | commits, PR triage, dead branches, branch rules, trains, and what `main` lacks |
| `honest-errors` | whether diagnostics, fallbacks, exit codes, and error states stay truthful |
| `issue-delivery` | whether issues are picked up cleanly and PRs carry verified evidence, changesets, and cleanup |
| `measure-before-optimizing` | whether performance changes rest on benchmarks, profiles, and Lighthouse measurements |
| `modeling` | whether parts, contact, finish and shadows agree across views |
| `npm-release` | what npm would receive; its scripts check the tarballs, nothing is published |
| `report-dashboards` | whether dashboard decisions, comparisons, accessibility, retention, and resets hold |
| `session-handoff` | whether unfinished work is pushed, recorded once, and resumable (including `/afk`) |
| `short-commands` | whether what runs on a person's machine is shown first, short, and explained on request |
| `skill-review` | external tech-watch, skill pruning, session lessons, and `CLAUDE.md` length |
| `test-families` | where tests live, regression proofs, and test upkeep (`break-code.mts`) |
| `verify` | whether the project, run as a user does, still works |

## Outside the repository

- The security alerts of the repository on GitHub: Dependabot's, and CodeQL's.
- The "Review" sections of the last pull requests: a finding that came back several times is a rule to write (CLAUDE.md, "Workflow").
- The site in production, opened by hand on a phone's width and with the keyboard alone.
