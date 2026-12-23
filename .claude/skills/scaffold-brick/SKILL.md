---
name: scaffold-brick
description: Add or change a brick of figatellultimate's scaffolder - a feature of `@figatellultimate/scaffold`'s catalog (a section such as the blog, an addon such as search or llms.txt), a choice of `npm create figatellultimate` (a flag, a question, a theme, a palette) or a target of `figatellultimate add` - with the feature as data, its files and edits, how it is detected in an existing project, the tests that build every selection, the weekly workflow's pairwise matrix and its coverage check, and the docs to update. Use this skill whenever you touch `packages/scaffold`, `packages/create-figatellultimate` or the `add` command, add a template or a demo page a scaffolded site gets, change what a new project contains, or when the user asks to offer a new option in `npm create`, even if they only say "scaffold X too" or "add X to the starter".
---

# Adding a brick to the scaffolder

`npm create figatellultimate` and `figatellultimate add` share one engine. Create is the base applied to an empty folder, then each feature chosen; add is the same apply on an existing project. A brick is therefore written once, as data, and both commands get it.

```
create-figatellultimate ──> args / questions ──> SelectionInput ─┐
figatellultimate add ─────> targets / menu ──────────────────────┴─> readSelection ──> resolve ──> plan ──> applyPlan
                                                                     (diagnostics)    (pure)              (ts-morph, file port)
```

## The feature

One module per feature in `packages/scaffold/src/catalog/`, gathered by `registry.ts`: adding a brick is a module and a line there, plus its id in `CatalogFeature`.

```ts
// packages/scaffold/src/catalog/llms.ts
export const llms: Feature<'llms'> = defineFeature({
  id: 'llms',                      // the name a user types: `figatellultimate add llms`
  kind: 'addon',                   // 'section' gives the site pages; 'addon' a capability
  summary: 'llms.txt, llms-full.txt and each page as Markdown',
  requires: ['pages'],             // direct needs only; the engine resolves the rest
  files: ({ selection }) => [...], // typed functions of the selection, never template folders
  edits: ({ selection }) => [...], // changes to files another feature wrote (`features/edits.ts`)
  detect: [{ kind: 'file', path: 'app/[locale]/llms.txt/route.ts' }], // how `add` sees it in a project without a trace
});
```

- **Packages by name only** (`dependencies`, `devDependencies`): versions come from `dist/versions.json`, baked at build from the workspace by `tooling/scaffold-versions.ts`. A package not yet in the workspace or the example has no version, and `packages/scaffold/src/__tests__/versions.test.ts` fails.
- **Files** follow the example app: same routes, same kit calls. The example is the reference a scaffolded site must match; when they differ, one of them is wrong. A wiring the example gains (an option of `createMdxTransform` read from the configuration, a security header) goes into `catalog/base.ts` in the same change: an option declared in a scaffolded project's configuration and read by nothing fails silently.
- **Edits, not patches.** A file the base or another feature wrote is changed through an edit (an entry, an item of an array, an import, a statement), so features combine in any order. An edit `add` cannot apply is a conflict listed with the fragment to write by hand; nothing is written then.
- **Texts in every locale.** Interface texts exist in French and English (`catalog/texts.ts`); any other locale borrows English's. Demo content is named in English whatever the locales, its URLs too. French text follows the repository's typography rules. A text that names an address or a folder names its own locale's (`localePrefix`, `localeFolder`): the English page of a French site sent its reader to the French `/llms.txt`.
- **Mistakes in the registry throw** at definition (`InvalidFeatureError`); what a user chooses is answered with diagnostics (`plan/selection.ts`, `plan/diagnostics.ts`), each with suggestions.
- The module's header says what the brick gives, its key decisions and their reason, as `CLAUDE.md` asks.

## A choice of `npm create`

A brick a user turns on or off is a boolean flag with its negation (`--no-search`) in `create-figatellultimate/src/args.ts`, a line of `ADDONS` or `SECTIONS` in `questions.ts`, its default the example's, and a line of the help. Essentials are always asked (folder, sections, locales, default locale); the rest sits under "Customize the rest?". Outside a terminal, a missing essential flag is a usage error, never a prompt. A theme or a palette is a value of `THEMES` or `PALETTES` in `plan/selection.ts`, which `@figatellultimate/themes` must ship.

## Tests

1. **The catalog** (`packages/scaffold/src/catalog/__tests__/catalog.test.ts`): every selection of `SELECTIONS` applies to an empty folder without conflict, every module parsing. Add the brick to a selection, or a selection for it when it changes what others write.
2. **Its own behavior** in the same file: what it writes in each locale and notation, what it leaves alone. Inputs differ from outputs: a selection that would write the base's file unchanged proves nothing.
3. **`add`** on an existing project: detected when present, added when absent, a conflict listed when its edit cannot apply (`packages/scaffold/src/apply/__tests__`).
4. **The command line's surface** (`*.cli.test.ts` of `create-figatellultimate` and `cli`) when a flag, a question or the help changes.
5. **The weekly workflow's matrix** (`.github/workflows/scaffold.yml`): the brick appears in at least one combination, created or added. Combinations are pairwise, not every product: put the brick where it meets something it interacts with (a section it edits, a notation, a locale without texts). `packages/create-figatellultimate/src/__tests__/scaffold-workflow.test.ts` reads the matrix as `npm create` reads its flags and fails when a feature, theme, palette or notation is built by no combination.
6. **A real run** before pushing a large brick: pack the packages, serve them from a local registry and create a site from it (`node tooling/release/local-registry.mts <dir of .tgz> -- npm create figatellultimate@latest site -- --yes`), with each package manager the change touches, since the weekly workflow installs with npm only, or trigger `gh workflow run scaffold.yml` and read it with the ci-triage skill.

## Docs

The example site documents create and add (`examples/next/content/pages/docs/cli.mdx` and its English mirror under `en/`, the quick start): a new flag or target gets its row there, in French and English, following the docs-writing skill. The packages' READMEs change only if their usage example does.

## Checking

```sh
pnpm vitest run --project scaffold
pnpm vitest run --project create-figatellultimate
pnpm check
```
