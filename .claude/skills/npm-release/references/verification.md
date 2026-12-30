# Verifying what will ship

Contents: 1. Pack like the release · 2. Static checks · 3. Clean install from a local registry · 4. Smoke tests in the consumer · 5. PR previews

## 1. Pack like the release

Pack with the same package manager the release uses, into a folder outside the repo:

- pnpm: `pnpm -r --filter './packages/*' exec pnpm pack --pack-destination <dir>` (rewrites `workspace:` ranges to versions and applies `publishConfig`; private packages are skipped by publish but not by `exec`, so filter them out: `--filter '!<private-pkg>'`). pnpm also copies the **workspace root's LICENSE** into a package that has none.
- npm workspaces: `npm pack --workspaces --pack-destination <dir>`. npm does **not** take a LICENSE from the root, and does **not** exclude `.env` by default — check.
- changesets CLI 3: `changeset publish-plan -o plan.json` then `changeset pack --from-publish-plan plan.json --out-dir <dir>` produces exactly what `changeset publish --from-pack-dir <dir>` will publish (this is what changesets/action's `pack` job runs).

## 2. Static checks

- `node tooling/release/check-tarballs.mts <dir>` — local ranges left, `private`, missing entry targets (`exports`, `main`, `types`, `bin`), secrets, a repository other than the other packages', LICENSE/README, shipped sources/tests, orphan source maps, size. Exit 1 on errors.
- `publint <tgz>` and `attw <tgz>` (`@arethetypeswrong/cli`; `--profile esm-only` for ESM-only packages, `--profile node16` to ignore the old `node10` resolution) accept a tarball directly — run them on the packed file rather than the folder so they see what npm will.
- Size budgets if the project cares: `size-limit` or a simple threshold on the checker's `--json` output.

## 3. Clean install from a local registry

Installing tarballs with `npm install ./a.tgz ./b.tgz` is not faithful: a dependency of `b` on `a@1.2.0` is looked up on the real registry (404 for an unreleased package) unless npm happens to dedupe it, and pnpm won't. A throwaway registry resolves them like npm will after the release.

`node tooling/release/local-registry.mts <dir> [--port 4873] [-- <command>]` starts Verdaccio (`npx verdaccio@7`, Node ≥ 24) with a temporary storage, publishes every tarball found in `<dir>` (recursively) with a throwaway user, and proxies all other packages from npmjs.org. With a command after `--`, it runs it with `npm_config_registry` set, then stops and exits with the command's code — the form for scripts and CI:

```bash
node tooling/release/local-registry.mts <dir> -- node tooling/release/smoke-consumer.mts <dir> --bins --build-site
```

Without a command it stays up until interrupted; run it in the background (it is a server), then in a consumer outside the repo:

```bash
mkdir /tmp/consumer && cd /tmp/consumer && npm init -y
npm install <pkg-a> <pkg-b> --registry http://localhost:4873
# or point a copy of the project's example app at it:
#   cp -r examples/app /tmp/consumer-app && cd /tmp/consumer-app
#   rewrite workspace:* dependencies to the version being released, then
#   npm install --registry http://localhost:4873
```

Not committed anywhere, and the consumer must not live inside the repo (a parent `node_modules` or workspace config would leak in). Stop the registry when done.

Without Verdaccio: `smoke-consumer.mts <dir> --tarballs` installs the tarball files themselves. Enough for one package or packages that don't depend on each other. For a monorepo it can't tell whether inter-package ranges resolve, and it installs them all together, which hides a neighbor imported without being declared: use the registry.

## 4. Smoke tests in the consumer

`node tooling/release/smoke-consumer.mts <dir> [--bins] [--build-site] [--with <pkg>]... [--skip <regex>]... [--tarballs] [--keep]` automates the first three below, each package alone in a fresh folder outside the repo. Type errors count only in the tested packages' own files; errors inside third-party declarations (a framework's `.d.ts`) are reported as a number. The consumer proves what no in-repo check can:

- **Runtime**: `node --input-type=module -e "await import('<pkg>'); await import('<pkg>/<subpath>')"` for every public entry (list them from each `exports`). For React/browser entries, import them in a bundler build instead (the example app's build).
- **Types**: a `check.ts` importing every entry, compiled with `tsc --noEmit` under `moduleResolution: "bundler"` and again under `"node16"` (and `strict`, `verbatimModuleSyntax`), with `skipLibCheck: false` so the shipped `.d.ts` files are checked.
- **CLI**: run each `bin` (`npx <bin> --help`) from the consumer.
- **Framework apps**: building the project's example app against the installed packages (outside the monorepo) is the strongest single check — it exercises every entry point, the CSS exports, client/server boundaries (`'use client'` directives surviving the bundle), and the CLI if the build uses it.

Make this a script plus a CI job (on the release path before publish, on demand, or weekly), not a manual ritual.

## 5. PR previews with pkg.pr.new

`npx pkg-pr-new publish './packages/*'` (GitHub App `pkg-pr-new` installed on the repo) publishes each PR's build to pkg.pr.new and comments install URLs on the PR. Nothing goes to npm: no versions burned, no dist-tags touched. Useful to let users or downstream repos try a fix before release.
