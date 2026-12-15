# Official sources to re-check

The registry and the tools change fast. Before relying on a version number, a default or a deadline from this skill, re-read the page that owns it. Read them with the web fetch tool; when one disagrees with the skill, follow the page and tell the user.

| Topic | Page | Authoritative for |
|---|---|---|
| Trusted publishing | https://docs.npmjs.com/trusted-publishers/ | CLI/Node minimums, permissions, stage-only default, 2-day expiry, dist-tags over OIDC, providers |
| Staged publishing | https://docs.npmjs.com/staged-publishing/ | `npm stage` flow, approval, new packages |
| Provenance | https://docs.npmjs.com/generating-provenance-statements/ | when provenance is generated, how to disable |
| `npm trust` | https://docs.npmjs.com/cli/v12/commands/npm-trust | configuring trusted publishers from the CLI |
| `npm stage` | https://docs.npmjs.com/cli/v12/commands/npm-stage | staging commands, tags, 2FA needs |
| npm changes | https://github.blog/changelog/ (label: npm) | deprecations, dates |
| changesets automation | https://changesets.dev/guide/automating | the recommended multi-job workflow, staged publishing status |
| changesets CLI | https://changesets.dev/guide/cli | `pack`, `publish-plan`, `publish --stage`, `--from-pack-dir` |
| changesets/action | https://github.com/changesets/action (and its `select-mode/`, `version/`, `pack/`, `publish/` READMEs, releases page) | inputs, outputs, permissions, v1→v2 changes |
| changesets CLI changelog | https://github.com/changesets/changesets/blob/main/packages/cli/CHANGELOG.md | breaking changes, Node support |
| pnpm publish | https://pnpm.io/cli/publish | provenance under trusted publishing |
| OIDC before a token | `lib/utils/oidc.js` of the installed npm; `pnpm/crates/publish/src/publish_options.rs` of pnpm/pnpm | what happens when both are there |
| pnpm workspaces | https://pnpm.io/workspaces | how `workspace:` ranges are rewritten |
| pnpm package.json | https://pnpm.io/package_json | `publishConfig` overrides |
| publint | https://publint.dev/ | manifest/exports rules |
| Are the types wrong | https://github.com/arethetypeswrong/arethetypeswrong.github.io | `attw` CLI, profiles |
| pkg.pr.new | https://github.com/stackblitz-labs/pkg.pr.new | PR preview releases |
| Verdaccio | https://verdaccio.org/docs/ | local registry config |
