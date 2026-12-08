# Sources

- Node.js, "Modules: Packages", conditional exports: conditions are matched in object order, the first match wins; custom conditions are enabled with `--conditions`. https://nodejs.org/api/packages.html
- TypeScript, `customConditions`: extra conditions TypeScript resolves package exports with. https://www.typescriptlang.org/tsconfig/customConditions.html
- Colin McDonnell, "Live types in a TypeScript monorepo": a scoped custom condition pointing at the sources, rather than `publishConfig` alone, so that development resolves sources and a published package its build. https://colinhacks.com/essays/live-types-typescript-monorepo
- Nx, "Testing without building dependencies": the same condition in the test runner's resolver. https://nx.dev/docs/kb/testing-without-building-dependencies
- pnpm, `publishConfig`: fields replaced in the manifest at publish, honored by pnpm only. https://pnpm.io/package_json#publishconfig
- publint and Are the Types Wrong? (`attw`): checks of a packed tarball's exports and their types. https://publint.dev, https://arethetypeswrong.github.io
