# npm registry setup

The user does these steps (they need their npm account and 2FA). Give them an exact, ordered checklist with the package names filled in.

Contents: 1. Requirements · 2. First publish of a new package · 3. Trusted publishers · 4. Staged publishing · 5. Hardening · 6. Timeline (2025–2027)

## 1. Requirements (as of December 2026)

| Feature | npm CLI | Node | Other |
|---|---|---|---|
| Trusted publishing (OIDC) | ≥ 11.5.1 | ≥ 22.14.0 | cloud-hosted runner (GitHub Actions, GitLab CI/CD, CircleCI); self-hosted not supported |
| `npm trust` command | ≥ 11.15.0 | | package must already exist; account with 2FA |
| Staged publishing | ≥ 11.15.0 | ≥ 22.14.0 | approval needs a maintainer with 2FA |
| dist-tags over OIDC | ≥ 11.21.0 (or ≥ 12.2.0) | | "Allow npm dist-tag" on the trusted publisher |
| Provenance | automatic with trusted publishing | | public repo + public package; GitHub/GitLab only; none for private repos |

`package.json` `repository.url` must exactly match the repository the workflow runs in.

## 2. First publish of a package that doesn't exist yet

A trusted publisher can only be attached to an existing package (`npm trust` refuses otherwise). Two ways in:

1. **Maintainer publishes once by hand, from verified tarballs** (the simplest): build and pack in CI or locally, verify (verification.md), then `npm publish <pkg>.tgz --access public` per package with 2FA. No provenance on that first version. Then configure trust (section 3) so every later version comes from CI.
   - For a monorepo, publishing at a version like `0.0.0-bootstrap` under a non-`latest` tag (`--tag bootstrap`) reserves the names without presenting a real release; the first real release then comes from CI with provenance. Remove the tag afterwards (`npm dist-tag rm <pkg> bootstrap`).
2. **Staged publishing can create a new package**: `npm stage publish` (from the maintainer's machine or with a stage-only token) creates it; until a maintainer approves, npm shows a public placeholder version `0.0.0-stage`. Approve with 2FA, then configure trust.

Check the scope first: `npm org ls <scope>` / the npmjs.com org page — the user must own `@scope` (create the org if needed; free for public packages).

## 3. Trusted publishers

Per package (a monorepo needs one per published package):

```bash
npm trust github <pkg> --file release.yml --repo <owner>/<repo> --env npm --allow-publish --yes
#   --allow-stage-publish instead of (or with) --allow-publish to allow staging only
npm trust list <pkg>
npm trust revoke <pkg> --id=<trust-id>
```

or npmjs.com → package → Settings → Trusted publishing (GitHub Actions: owner, repository, workflow **filename** with `.yml`, optional environment, allowed actions).

- Since **2026-09-03**, a new configuration allows `npm stage publish` and only allows direct `npm publish` if ticked ("Allowed actions" / `--allow-publish`). A workflow running `changeset publish`/`npm publish` needs direct publish allowed.
- npm doesn't validate the configuration when saved; a typo in the filename or environment surfaces as a 404/403 at publish time.
- A new configuration must have its first successful publish **within 2 days**, or it expires and must be recreated: configure trust right before the first CI release, not a week ahead.
- The first `npm trust` call asks for 2FA; for many packages, npmjs.com's "skip two-factor authentication for the next 5 minutes" plus `--yes` and a short pause between calls avoids one prompt per package.
- Docs disagree on the number of configurations per package (up to 10 on the trusted-publishers page; one on the `npm trust` page). Check `npm trust list` before adding a second.
- Reusable workflows: `id-token: write` on the caller and the callee.

## 4. Staged publishing

The registry-side human gate: CI stages, a maintainer approves.

- CI: `npm stage publish` (allowed for every trusted publisher; never prompts for 2FA). Prereleases need an explicit `--tag`; the tag is fixed once staged.
- Review: `npm stage list [<pkg>]`, `npm stage view <stage-id>`, `npm stage download <stage-id>` (inspect the exact tarball).
- Approve: `npm stage approve <stage-id>` (2FA) or npmjs.com → Staged Packages (batch approval: up to 100 versions, one per package, one 2FA challenge). `npm stage reject <stage-id>`.
- These review commands need interactive authentication — they cannot run over OIDC.
- changesets: CLI 3.1 has `changeset publish --stage` / `"stagedPublishing": true` (pnpm ≥ 11.3, npm ≥ 11.15, Yarn ≥ 4.16), but changesets' own automation guide still says staged publishing doesn't work with it in CI. Check the current guide; until it works, a GitHub environment with required reviewers on the publish job gives a dependable human gate.

## 5. Hardening

- Package settings → Publishing access: **"Require two-factor authentication and disallow tokens"** once trusted publishing works — no token can publish anymore.
- Revoke old automation/granular tokens; delete `NPM_TOKEN` secrets from the repo and org.
- 2FA (security key or authenticator) on every maintainer account; keep maintainers few.
- GitHub side: protect `main`, require reviews on the Version Packages PR, an environment (`npm`) with required reviewers and restricted to `main`, SHA-pinned actions, `permissions: {}` by default, Dependabot for actions.
- If CI must keep a token for a while: a granular token scoped to the packages, **stage-only** (it can't publish directly even if set to bypass 2FA), short expiry.

## 6. Timeline (2025–2027)

- 2025-07-31: trusted publishing (OIDC) generally available.
- 2025 (after the "Shai-Hulud" supply-chain worm): classic tokens revoked, granular tokens shortened, 2FA pushed for publishing.
- 2026-05-22: staged publishing generally available (npm ≥ 11.15).
- 2026-07-08: npm 12; install-time security defaults; 2FA-bypass tokens deprecated for account/package management (effective early August).
- 2026-09-03: new trusted publisher configurations default to stage-only.
- 2026-09-18: stage-only granular tokens.
- 2026-10-02: staging can create a new package.
- ~2027-01 (announced target): 2FA-bypass tokens can no longer publish directly — only read private packages and stage.
