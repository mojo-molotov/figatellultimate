# CI release workflows

Contents: 1. Monorepo with changesets/action v2 and trusted publishing · 2. Rules behind it · 3. Adapting it · 4. Single package · 5. Prereleases · 6. Pull request checks · 7. Rehearsing a release

## 1. Monorepo: changesets/action v2, verified tarballs, trusted publishing

Structure from the official guide (changesets.dev/guide/automating, "Trusted Publishing"), plus a `verify` job: `select-mode` decides; `version` opens the Version Packages PR; `pack` builds and packs; `verify` checks the packed tarballs on every OS × Node the packages support; `publish` alone holds `id-token: write` and runs only when `verify` passed. Artifact ids pass between jobs as outputs.

Every action is pinned to the full commit SHA of its release (December 2026 releases below — re-resolve them, see section 2). `<scripts>` is wherever the repository keeps this skill's scripts (e.g. `.claude/skills/npm-release/scripts`); `<node-majors>` is every Node major that `engines` supports and that is still maintained.

```yaml
name: Release

on:
  push:
    branches: [main]

# Reset, then grant per job.
permissions: {}

# Never two releases at once; never cancel one halfway.
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: false

# No dependency cache anywhere in this workflow: a poisoned cache entry would flow into the published tarballs.

jobs:
  select-mode:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    outputs:
      mode: ${{ steps.select-mode.outputs.mode }}
      publish-plan-artifact-id: ${{ steps.select-mode.outputs.publish-plan-artifact-id }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - run: pnpm install --frozen-lockfile
      - id: select-mode
        uses: changesets/action/select-mode@ae32849d5ba541f9ae29e40e22a623bc13562f51 # v2.1.2

  version:
    needs: select-mode
    if: needs.select-mode.outputs.mode == 'version'
    runs-on: ubuntu-latest
    permissions:
      contents: write # to commit the version changes
      pull-requests: write # to open the Version Packages PR
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - run: pnpm install --frozen-lockfile
      - uses: changesets/action/version@ae32849d5ba541f9ae29e40e22a623bc13562f51 # v2.1.2
        env:
          # @changesets/changelog-github reads it to link PRs and authors.
          GITHUB_TOKEN: ${{ github.token }}
        with:
          commit-message: 'chore: version packages'
          pr-title: 'chore: version packages'
          # The lockfile follows the new versions (workspace ranges).
          script: pnpm changeset version && pnpm install --lockfile-only

  pack:
    needs: select-mode
    if: needs.select-mode.outputs.mode == 'publish'
    runs-on: ubuntu-latest
    permissions:
      contents: read
    outputs:
      pack-dir-artifact-id: ${{ steps.pack.outputs.pack-dir-artifact-id }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - id: pack
        uses: changesets/action/pack@ae32849d5ba541f9ae29e40e22a623bc13562f51 # v2.1.2
        with:
          publish-plan-artifact-id: ${{ needs.select-mode.outputs.publish-plan-artifact-id }}

  # The exact tarballs publish will upload, checked as a user meets them. publish needs this job: a failure stops it.
  verify:
    needs: pack
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest]
        node: <node-majors> # e.g. [24, 26]
    runs-on: ${{ matrix.os }}
    permissions:
      contents: read
    defaults:
      run:
        shell: bash
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: ${{ matrix.node }}
      - uses: actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2
        with:
          artifact-ids: ${{ needs.pack.outputs.pack-dir-artifact-id }}
          path: ${{ runner.temp }}/pack
      # Static checks of each tarball (the pack artifact holds packages/*.tgz).
      - run: node <scripts>/check-tarballs.mts "$RUNNER_TEMP/pack"
      - run: for t in "$RUNNER_TEMP"/pack/packages/*.tgz; do npx --yes publint@0.3.25 "$t"; done
      # Clean install from a throwaway registry, then imports, types (bundler, node16) and bins in a fresh consumer.
      # Verdaccio 7 needs Node >= 24; --with adds what a real consumer has (optional peers, @types of peers).
      - run: >-
          node <scripts>/local-registry.mts "$RUNNER_TEMP/pack" --
          node <scripts>/smoke-consumer.mts "$RUNNER_TEMP/pack" --bins

  publish:
    needs: [pack, verify]
    runs-on: ubuntu-latest
    # Optional human gate: an environment with required reviewers. If set, the npm
    # trusted publisher must name the same environment.
    environment: npm
    permissions:
      contents: write # git tags and GitHub releases
      id-token: write # npm trusted publishing (OIDC): this job only
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      # No npm token anywhere in this job: npm and pnpm fall back to it when the OIDC exchange fails.
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      # No dependency's install script runs next to the OIDC token.
      - run: pnpm install --frozen-lockfile --ignore-scripts
      - id: publish
        uses: changesets/action/publish@ae32849d5ba541f9ae29e40e22a623bc13562f51 # v2.1.2
        with:
          pack-dir-artifact-id: ${{ needs.pack.outputs.pack-dir-artifact-id }}
          # One git tag and one GitHub release per published package (`@scope/pkg@1.2.0`), notes from its changelog.
          create-github-releases: true
```

What it publishes where: the npm versions (with provenance) come from the packed artifact, the one `verify` checked; the git tags and GitHub releases are created by the same `publish` step after npm accepted the packages.

Notes:
- `publish` outputs `published` ("true"/"false") and `published-packages` (JSON `[{ name, version }]`) for follow-up steps (post-publish verification, notifications).
- The repository setting **Actions → General → "Allow GitHub Actions to create and approve pull requests"** must be on. PRs created with `GITHUB_TOKEN` don't trigger workflows: if the Version Packages PR must run CI, pass a GitHub App token (`actions/create-github-app-token`) as `github-token` to the version job.
- changesets/action v2 requires `@changesets/cli` 3; v1 users stay on `changesets/action@v1` until they upgrade the CLI. v2 renamed inputs to kebab-case (`publish`→`publish-script`, `commit`→`commit-message`, `title`→`pr-title`…), takes `github-token` as an input, pushes commits through the API by default (`push-with-git-cli` to change), and dropped `.npmrc`/`NPM_TOKEN` handling.
- The version job's artifact output is named differently in the guide and the sub-action README; nothing downstream needs it, so it is left out.
- Changelogs that link PRs and thank authors: `"changelog": ["@changesets/changelog-github", { "repo": "<owner>/<repo>" }]` in `.changeset/config.json` (a dev dependency); it needs `GITHUB_TOKEN` in the environment of `changeset version`, as above.

## 2. Rules behind it

- **Pin every action by commit SHA**, `actions/*` included, the version in a comment. A tag can be moved to malicious code (the tj-actions/changed-files compromise, 2025); a SHA can't. Resolve the release's commit: `gh api repos/<owner>/<repo>/git/ref/tags/<tag>`; if the object is a `tag` (annotated), follow it with `gh api repos/<owner>/<repo>/git/tags/<sha>` to the commit. Let Dependabot (`package-ecosystem: github-actions`) propose the updates — it updates SHA pins and their comments.
- **No cache in the release workflow** (`cache:` on setup-node, `actions/cache`). Caches are shared across workflows on the default branch: a workflow that can be fed untrusted input (e.g. `pull_request_target`, issue comments) can write an entry that the release then restores into the build (the Ultralytics compromise, December 2024). The release is rare; its speed doesn't matter.
- `permissions: {}` at the top, then the minimum per job; `persist-credentials: false` on every checkout.
- `id-token: write` only on `publish`, which installs with `--ignore-scripts` and builds nothing: no dependency code runs next to the token.
- `concurrency` on the workflow, so that two publishes never race, and no `[skip ci]` in a version commit.
- Node 24 on the runner (it bundles npm 11); upgrade npm when the image's is older than the feature needs.
- Provenance is automatic with trusted publishing from a public repository, for a public package, on a cloud-hosted runner; a private repository gets none.
- Audit the workflows on pull requests with zizmor (security) and actionlint (correctness): section 6.
- `publish` needs `verify`: tarballs that fail a check never reach the registry.
- No `NPM_TOKEN` in `publish`: npm and pnpm try OIDC first and fall back to a token, which hides a trusted publisher that does not match. `registry-url` on setup-node is harmless without one, and needed only for another registry.

## 3. Adapting it

- **npm or Yarn instead of pnpm**: replace the setup and install lines (`npm ci`, `npm ci --ignore-scripts` in publish). changesets routes publishing through the project's package manager CLI.
- **pnpm and provenance**: pnpm (11+) attaches provenance by itself under trusted publishing ("When unset, trusted publishing decides"). Reports exist of a pnpm 12 release publishing without an attestation — verify after the first publish (`npm view <pkg>@<v> dist.attestations`). If missing, publish the packed tarballs with `npm publish <tgz>` instead.
- **The single combined action** (`changesets/action@v2` with `publish-script`) is simpler but needs `contents: write`, `pull-requests: write` and `id-token: write` on one job, next to `pnpm install` and the build. Prefer the split above whenever trusted publishing is used.
- **The smoke test's options**: `--skip <regex>` for entries that only load in a browser or a bundler (Node's `import()` can't evaluate them), `--with <pkg>` for what consumers install beside them (`@types/react`, an optional peer an entry needs). If the repo has an example app, building it against the registry's packages is a stronger check still: add a step that copies it outside the repo, rewrites `workspace:` ranges to the released versions and builds with `npm_config_registry` set (inside the `local-registry.mts … --` command).
- **Matrix**: the OSes the packages claim to support; Windows catches path and shell assumptions in bins and build output. Node majors: those in `engines` still maintained (in December 2026: 22 until April 2027, 24, 26). Verdaccio 7 itself needs Node ≥ 24; for an older major, run the registry with `npx -p node@24`, or install with `--tarballs` when packages don't depend on each other.
- **Repos that pin actions and test their workflows** (a test asserting pins, matrices, `fail-fast`…): add the new workflow to those checks.
- **Required checks**: make the release workflow run only on `main`; the PR checks (section 6) are what gate merges.

## 4. Single package

changesets works for one package too (same workflow). Without it, a tag-driven release is the simplest tokenless setup:

```yaml
name: Publish
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  pack:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - run: npm ci
      - run: npm run build && npm test
      - run: npm pack --pack-destination "$RUNNER_TEMP/pack"
      - run: node <scripts>/check-tarballs.mts "$RUNNER_TEMP/pack"
      # One package: installing the tarball itself needs no local registry.
      - run: node <scripts>/smoke-consumer.mts "$RUNNER_TEMP/pack" --tarballs --bins
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: pack
          path: ${{ runner.temp }}/pack
  publish:
    needs: pack
    runs-on: ubuntu-latest
    environment: npm
    permissions:
      contents: write # the GitHub release
      id-token: write
    steps:
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - uses: actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2
        with:
          name: pack
          path: ${{ runner.temp }}/pack
      - run: npm publish "$RUNNER_TEMP"/pack/*.tgz --access public
      - run: gh release create "$GITHUB_REF_NAME" --repo "$GITHUB_REPOSITORY" --generate-notes --verify-tag
        env:
          GH_TOKEN: ${{ github.token }}
```

release-please and semantic-release also work with trusted publishing as long as their publish step runs `npm publish` in a job with `id-token: write`, no token configured, and nothing else running there.

## 5. Prereleases

- changesets: `pnpm changeset pre enter next` on a branch (or main), merge changesets as usual; versions become `x.y.z-next.N` and publish under the `next` dist-tag. `pnpm changeset pre exit` then a normal release for the stable version.
- Plain npm: `npm publish --tag next`. A prerelease must never get `latest`: always pass an explicit `--tag` (recent npm CLIs may refuse a prerelease without one; don't rely on it).
- Moving dist-tags from CI over OIDC needs npm ≥ 11.21 (or 12.2) and "Allow npm dist-tag" enabled on the trusted publisher (off by default).

## 6. Pull request checks

On every PR (fast, no registry access):

- build, then `publint` and `attw --pack` per package;
- `changeset status --since=origin/<base>` (a changed package without a changeset fails) — skip for bots that change only dependencies if the team agrees;
- the tarball checker on `pnpm pack`/`npm pack` output;
- **the workflows themselves**: [zizmor](https://docs.zizmor.sh) audits them for security (template injection, excessive permissions, unpinned actions, cache poisoning, credentials persisted by checkout), [actionlint](https://github.com/rhysd/actionlint) for correctness (expressions, `needs`, shell scripts via shellcheck). A job on PRs that touch `.github/`:

  ```yaml
  zizmor:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      # advanced-security: false fails the job on findings; true sends them to code scanning instead.
      - uses: zizmorcore/zizmor-action@1b4550e929643b8b26a62303c6bd64814271a4f1 # v0.9.2
        with:
          advanced-security: false
  ```

  actionlint has no official action: run its release binary (download script pinned to a version, or the `rhysd/actionlint` image pinned by digest).
- optionally `pkg-pr-new publish './packages/*'` to post installable preview builds on the PR (no npm versions created).

The clean-install smoke test is slower: it runs on the release path (the `verify` job) and can run on demand or weekly, rather than on every PR.

## 7. Rehearsing a release

Before the first real release, and after any change to the release workflow, rehearse everything except the upload — locally, on a branch that is never pushed:

```bash
git switch -c release-rehearsal
pnpm changeset version                     # the versions and changelogs the Version PR will propose
pnpm install --lockfile-only && pnpm build
pnpm changeset publish-plan -o "$TMP/plan.json"
pnpm changeset pack --from-publish-plan "$TMP/plan.json" --out-dir "$TMP/pack"
node <scripts>/check-tarballs.mts "$TMP/pack"
node <scripts>/local-registry.mts "$TMP/pack" -- node <scripts>/smoke-consumer.mts "$TMP/pack" --bins
pnpm -r publish --dry-run --no-git-checks  # the package manager's own last word, nothing uploaded
git switch - && git branch -D release-rehearsal
```

Read the generated changelogs as a user would. In CI, the same path is the `select-mode → pack → verify` chain: a `workflow_dispatch` trigger with a `dry-run` input that skips `publish` lets it run on demand.
