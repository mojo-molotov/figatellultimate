---
name: package-entry
description: Add an entry point to a figatellultimate package (a subpath export such as `@figatellultimate/cli/next`, a stylesheet) or a whole new package to the pnpm workspace, with every place that has to agree - the manifest's `exports` and `publishConfig`, the `@figatellultimate/source` condition, tsdown's entries, the role and its boundaries, knip, Turborepo, the README's entries table, the scaffolder's versions - and the checks that catch each omission. Use this skill whenever you create a package, add, rename or remove an export or subpath of one, move code into its own entry, add a dependency between workspace packages, or when publint, attw, knip, dependency-cruiser or the workspace tests fail on a manifest, even if the user only says "expose this", "make it importable as …" or "split this into a package".
---

# Adding an entry or a package

A package of this workspace is read three ways. Inside the workspace, TypeScript, Vite, ESLint and dependency-cruiser resolve it through its sources, by the `@figatellultimate/source` export condition. A tool loading a disposable project from `node_modules` (Content Collections) gets its build. Once published, npm users get `dist` only. An entry point exists when the three agree; each place below is one of them, and each check named catches its omission.

## An entry point of an existing package

Take `@figatellultimate/cli/next`, which runs `src/next.ts`:

1. **The manifest's `exports`**, the source condition first (the first matching condition wins):

   ```json
   "./next": {
     "@figatellultimate/source": "./src/next.ts",
     "types": "./dist/next.d.ts",
     "default": "./dist/next.js"
   }
   ```

2. **`publishConfig.exports`**: the same entries without the source condition. `tooling/__tests__/workspace.test.ts` fails when the two differ by anything else. pnpm swaps it in at publish; npm and Yarn ignore it, which is why the release publishes with pnpm.
3. **tsdown's `entry`** (`tsdown.config.ts`): `src/next.ts`, or `dist/next.js` never exists. publint and attw (`pnpm lint:packages`) fail on the packed tarball.
4. **The module header and the JSDoc** of everything it exports, as `CLAUDE.md` asks; the code-comments skill covers them.
5. **The README's entries table**, one row per entry, a package with a single entry has none (readme-writing skill; `tooling/__tests__/readmes.test.ts`).
6. **Test aliases**: nothing to do. `tooling/sources.ts` reads every manifest's source conditions; a new subpath is aliased for vitest as soon as it is in `exports`.
7. **If a disposable project imports it from `node_modules`**, the tests that load it build the package first: a `dependsOn` on `<package>#build` in `turbo.json`, as `@figatellultimate/cli#test` has.

A stylesheet entry (`./styles.css`) points its source condition at `./src/….css`, and the package's `sideEffects` becomes `["*.css"]` (`workspace.test.ts`).

## A new package

Everything above, plus:

1. **`packages/<name>/package.json`**: `"type": "module"`, `"license": "MIT"`, `"sideEffects": false`, `"files": ["dist"]`, `"engines"`, the repository fields copied from a sibling, its `description` (the readme-writing skill says how; the README repeats it word for word), and its role: `"figatellultimate": { "role": "core" | "runtime" | "adapter" | "kit" | "tooling" }`. A package without a valid role makes ESLint and dependency-cruiser throw. Choose the role by what it may import and where it runs (`tooling/boundaries/roles.ts`): code that must run in a browser or at the edge is `core` or `runtime`, never reads `process` or a Node builtin.
2. **Scripts**, copied from a sibling of the same role: `build` (tsdown), `typecheck` (`tsc --noEmit`), `test` (`vitest run --config ../../vitest.config.ts --project <name>`), `lint:package` (`publint --strict && attw --pack . --profile esm-only`), and `test:cli` if it has a binary.
3. **`tsconfig.json`** extending `../../tsconfig.base.json` (`workspace.test.ts`), with `types: ["node"]` only for a Node package.
4. **vitest**: the project is derived from the package folder by `vitest.config.ts`; a component package also goes into the `BROWSER_PACKAGES` of `tooling/boundaries/browser-tests.ts`, so that the weekly Browsers run replays its tests and lint keeps Node's modules out of them. Pure code goes into the coverage `include` of `vitest.config.ts`.
5. **knip** (`knip.config.ts`): nothing for an ordinary package; an `ignoreDependencies` with its reason when a dependency is used only by files generated at test time.
6. **Dependencies on workspace packages** as `"workspace:*"`, then `pnpm install`. dependency-cruiser (`pnpm depcruise`) refuses an import its role does not allow.
7. **The scaffolder**: if a feature of the catalog installs the package, its version is baked from its manifest by `tooling/scaffold-versions.ts`; `packages/scaffold/src/__tests__/versions.test.ts` fails if a feature needs a package without a version.
8. **The README** from the readme-writing skill's template, and a row in the root README's table.
9. **The published skill**, `examples/next/public/skills/use-figatellultimate`: it names every entry a site imports, a new entry of an existing package included. `tooling/__tests__/skills.test.ts` fails otherwise; a package only the CLI imports goes into its `CLI_INTERNALS`.

## Checking

`pnpm check` from the root runs every check named here. When only the manifest changed, the quick loop is:

```sh
pnpm vitest run --project tooling workspace readmes   # manifests, publishConfig, READMEs
pnpm --filter <package> build && pnpm --filter <package> lint:package   # publint and attw on the tarball
pnpm knip && pnpm depcruise
```

Then import the entry the way a user will, from the example or a disposable project: `attw` proves the types resolve, not that the right module comes out.

## Pitfalls met here

- **Sources or build**: workspace packages resolve each other through their sources (the `@figatellultimate/source` export condition; in tests, through Vite only, `tooling/sources.ts`). A tool that loads a disposable project from `node_modules` (Content Collections) gets the built package, as a user's project does: the tests of `cli` and `content-collections`, `pnpm test:lab` and `pnpm test:coverage` build it first through Turborepo.
- **Turborepo's cache**: a `transit` task makes a change in a package invalidate the cached tests and type checks of those depending on it, which read its sources. Turborepo needs a declared `packageManager`: without it, it is stuck at 2.10.0 (from 2.10.1, `turbo run` finds no package once that check is disabled).
- **A source path in a test.** Importing `../../content-collections/src/index.ts` by path from a test works under Vite and breaks once a tool loads the module natively. Import the package by name; the alias or the build resolves it.
- **Resolve conditions in a vitest configuration.** `resolve.conditions` is forwarded to Node as `--conditions`, so a tool loading a project natively gets TypeScript sources it cannot run. The workspace uses exact Vite aliases (`tooling/sources.ts`) instead; the browser configuration, which Node never loads, keeps the condition.
- **A subpath added to `exports` only.** It typechecks and tests pass, through the sources; the tarball has no `dist/<entry>.js`. Only `lint:packages` sees it.

Sources the method draws on are in `references/sources.md`.
