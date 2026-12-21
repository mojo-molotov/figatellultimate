---
name: readme-writing
description: How to write and keep true the READMEs of figatellultimate - the npm page of each package, the repository's root README, the example's and the tooling's - with a template per kind, the faults found in this repository's READMEs, a test that keeps them in step with the manifests, and a script that compiles their code examples. Use this skill whenever you create a package, change a package's exports, options, commands or dependencies, write or edit any README.md, change a package.json description, prepare a release, or when the user asks whether the READMEs are up to date, says a README is too long, stale, a list of exports or "slop", even if they only say "update the docs of the package" or "check the npm pages".
---

# Writing READMEs

A package's README is its page on npm: the first thing a developer reads to decide whether the package does what they need, and the place they copy their first lines of code from. It has to answer, in this order, what the package is, how to install it, and what using it looks like. Everything else lives in the code's JSDoc, the module headers and the site's documentation.

The prose of the site's documentation follows the docs-writing skill; comments in code follow code-comments. This skill covers every `README.md` and the `description` of every `package.json`.

## Kinds of READMEs

| README | Reader | Holds |
| --- | --- | --- |
| A published package's | A developer on npm, deciding and then starting | Name, description, a short paragraph, Installation, Usage, Entries when several, License |
| A private package's | A contributor | Name, description, why it is private, one example |
| The root | A visitor of the repository | Its logo and tagline, the documentation's link, the quality reports, license: concise, the site documents the rest |
| The example app's | A contributor running it | What it shows, its commands, a map of its folders, its limitations |
| `tooling/` | A contributor changing a check | What each folder checks, and where the rules are written |

The templates, with this repository's examples, are in `references/templates.md`.

## Work in this order

1. **Read the package first**: its `package.json` (description, `exports`, `bin`, peer dependencies and which are optional, `private`), its entry modules' headers, and the JSDoc `@example` of its main exports. A README written from memory of the package describes what it used to be.
2. **Write the description**, one sentence that says what the package gives its user, in their words. It goes in `package.json` and, word for word, as the README's first paragraph: npm shows the one in search results and the other on the page.
3. **Write the usage example from a JSDoc `@example`** of the package, completed into something a reader can copy: imports included, a name from the reader's project either obvious (`posts`, `config`) or explained in one comment.
4. **Check** (below), then reread as the reader.

## The rules that matter most

**Cognitive funneling.** The broadest and most useful facts first, details later: name, one-line description, a short paragraph, install, usage, then the rest. A reader stops reading as soon as they have decided; the top must be enough to decide.

**One example a reader can run.** Clear, short, real names, the result in a comment when it helps. An example that does not compile is worse than none: it is the line copied first. `scripts/readme-examples.mts` compiles them.

**The API stays in the code.** No list of every export: it rots at the next rename, and the editor already shows each export's JSDoc. A package with several entries gets an "Entries" table: each import path and what it holds, in a few words. Name the two or three exports a reader starts with; the others they find from there.

**Install line with the peers it needs.** `pnpm add` with the package and its required peer dependencies (`react react-dom`, `next`), `-D` for a build-time tool. An optional peer is mentioned where it is needed ("React is needed only for `/react`"). A package that is a dependency, not a peer, is never in the line.

**Say what it does for the user, not how it is built.** "Translators typed by the generated messages", not "the use-intl adapter port of the pure core". Architecture belongs in the module headers.

**No reader address, no filler.** No "you", "your" (checked), no "simply", "easily", "powerful", "blazing". Plain present tense, the subject being the package or the thing described.

**Status where it is true.** A package README describes the package as it will be read on npm, after publishing.

**Badges, judiciously.** A badge earns its place by what it tells the typical reader. Repository-wide reports (tests, coverage, Lighthouse) go in the root README's Quality reports, not on every package page.

## Checks

```sh
pnpm vitest run --project tooling tooling/__tests__/readmes.test.ts   # shape, description, entries, names
node .claude/skills/readme-writing/scripts/readme-examples.mts        # compile every package README's examples
```

`tooling/__tests__/readmes.test.ts` (part of `pnpm check`) fails when:

- a README's title is not its package's name, or its first paragraph is not the manifest's `description`;
- a published package's README lacks Installation, Usage, Entries (when several entries) or License, or License is not last;
- an Entries table misses an entry of `exports`, or lists one that no longer exists;
- the root README loses its logo, its tagline or its sections (Documentation, Architecture, Quality reports and their subheadings, License);
- a README names a package, entry, export, generated module or command that does not exist (`namedApi`);
- a README addresses the reader.

Run `pnpm build` and `pnpm --filter figatellultimate-example-next example:typecheck` first. The script compiles each published README’s TypeScript blocks in memory against the built packages and the example’s generated modules. It supplies typed project inputs and reports unresolved imports and unknown names. The CLI and scaffolder use shell examples. Run the check after changing a package’s API and before a release.

Apply the [claims and originality review](../docs-writing/references/claims-and-originality.md) to comparisons, performance claims and borrowed examples. Check product behavior against the published version. Remove unsupported claims and fabricated citations. Write an independent example or retain the attribution and license required for reused code.

## Check the npm page in isolation

Apply the [historical npm examples](references/sources.md#historical-npm-pages) to each published package.

1. Read the title and description alone. Name the task and environment. If the answer requires the next paragraph, revise the manifest and opening together.
2. Trace the first example’s imports against the install command. Explain extra packages needed only by that example beside it. Keep optional React dependencies out of a headless client’s basic command. For a CLI installed locally, include the package manager’s executable runner.
3. Identify the first observable result, such as a generated file or matching keys. Name the source of project inputs. A successful compilation in the example app can hide undeclared imports, so check the script’s supplied context as well. Keep real imports in the snippet.
4. Check entry points against published exports. Point readers to the first relevant API, leaving option lists to the reference. Verify the final license against the manifest.
5. Run the README tests and the snippet compiler above. Exercise shell examples separately against a built binary in a disposable project.

## Judgment passes

Read the README once for each:

1. **As the npm reader.** Read only the top until the install line. Can they tell what the package does, and whether it is for them?
2. **Against the package.** Every command, option, entry, peer dependency and behavior named is true today. Run `--help` for a CLI.
3. **The example.** Copy it mentally into a new project: is every name imported or explained? Does it show the package's main use, or a detail?
4. **The list test.** Any list of exports, options or features longer than five items: is it a reference the code already holds? Cut it to the entries and the two or three names a reader starts with.
5. **Across READMEs.** Same headings, same order, same install form, same voice on every package page.

## Faults found in this repository

The first audit found, in 21 READMEs, the faults catalogued with their fixes in `references/faults.md`: a private package telling readers to install it, a dependency listed as a peer, commands missing from the CLI's README, a root table missing two packages, descriptions describing half a package, export lists of thirty names, examples using undeclared names and `…` placeholders, architecture jargon, and the reader addressed as "you".

## Sources

Google's documentation guide on READMEs, GitHub's and npm's documentation, the standard-readme specification, Art of README, Make a README, and the READMEs of well-known packages. All are listed, with what each contributes, in `references/sources.md`.
