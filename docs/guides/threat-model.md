# Threat model

This document describes what figatellultimate protects, its trust boundaries, the main threats across its shipped surfaces, and the controls or open issues that address each one.

For vulnerability reporting, see [SECURITY.md](../../SECURITY.md).

## Assets

- **Author content and configuration** in a user's repository (Markdown/MDX files, frontmatter, schemas, assets).
- **Generated site output** (HTML, XML sitemaps, RSS/JSON feeds, structured data, search indexes, manifests).
- **Developer and CI machines** running the CLI, scaffolder, and workspace scripts.
- **Release pipeline and published packages** on npm and GitHub Releases (supply chain integrity, provenance).

## Trust boundaries and attackers

| Surface | Trusted input | Untrusted / hostile input | Attacker goal |
| --- | --- | --- | --- |
| **Core & site libraries** (`@figatellultimate/*`) | Repository code & typed schema | Malicious frontmatter, URLs, query parameters, Markdown text, dates | XSS (`</script>` breakout, HTML/XML injection), ReDoS, prototype pollution |
| **CLI** (`figatellultimate`) | Local project config & flags | Malicious content files, symlinks, crafted paths, unexpected filenames | Path traversal outside the project root, arbitrary file write, silent network egress |
| **Scaffolder** (`create-figatellultimate`) | Built-in template files | Crafted project names / target directories | Path traversal, command injection during package install |
| **CI & release workflows** | Pinned workflow actions & protected branches | Pull request titles/bodies/branches, compromised transitive npm dependencies | Workflow secret exfiltration, script injection, supply-chain compromise |
| **Agent instructions** (`AGENTS.md`, `CLAUDE.md`, `.claude/`) | Reviewed files of `dev` | A fork's branch, issue and pull request text, third-party skills, plugins and MCP servers | Commands run on a contributor's machine, credentials stolen, a check weakened |
| **Studio** *(planned, [#388](https://github.com/mojo-molotov/figatellultimate/issues/388))* | Local workspace opened by user | Imported content, previews | Local privilege escalation, unauthorized network access |

## Threats and controls

| Threat | Control / test | Status |
| --- | --- | --- |
| **JSON-LD `</script>` breakout / XSS** | `jsonLd()` escapes `<` to `\u003c`; covered by `packages/site/src/__tests__/structured-data.test.ts` | Mitigated |
| **XML/RSS/sitemap injection** | `xmlText()` escapes XML special characters across `sitemapXmlOf`, `sitemapIndexXmlOf`, and `rssOf`; covered by `sitemap.test.ts` and `feed.test.ts` | Mitigated |
| **Silent telemetry / unexpected network calls in CLI or scaffolder** | [No-telemetry policy](telemetry.md) and offline preload test fixture `tooling/__tests__/fixtures/offline.mjs` enforced in `pnpm test:cli` | Mitigated |
| **Malicious transitive dependencies** | Socket firewall check in `.github/workflows/ci.yml` (`Security scan` job), SafeDep's verdict on each new package (`tooling/new-packages.ts`) and lockfile pinning | Mitigated |
| **Static code & workflow vulnerabilities** | CodeQL (`.github/workflows/security.yml`), Semgrep, and zizmor in CI; all GitHub Actions pinned to commit SHAs | Mitigated |
| **Malicious or hijacked agent instructions** | `agent-code-review` skill before installing, and its optional guard on a contributor's machine; CI's security job (`pnpm scan:agents`) refuses hidden text and files a tool runs by itself. Patterns can be written around | Partly mitigated |
| **A hostile pull request, or one under a borrowed identity** | `tooling/pr-trust.ts`: `tooling/train.ts` refuses a stranger's, and any commit nothing vouches for, a friend's included, until a maintainer approved that head; covered by `tooling/__tests__/pr-trust.test.ts`. A merge by hand on GitHub goes around it, and an agent on the maintainer's account could approve | Partly mitigated |
| **A fake of our packages or of our skill** | Official sources in [SECURITY.md](../../SECURITY.md); the published skill holds Markdown only, checked by `tooling/__tests__/agent-code.test.ts`. Nothing stops a copy elsewhere | Partly mitigated |
| **Missing HTTP security headers / CSP defaults** | `securityHeadersOf` (`packages/site/src/security.ts`) and `createSecurityHeaders` for Next.js, which a site turns on itself | Mitigated when used |
| **Untrusted code execution in Vercel preview builds from forks** | `examples/next/vercel.json` restricts deploys to `main` and `batch/**`; Vercel Git Fork Protection is **on** (verified 2026-12-28) and the only Preview environment variable is `ENABLE_EXPERIMENTAL_COREPACK` (no secrets) | Mitigated |
| **Missing SBOM and automated license verification** | Tracked in `#344` (*Publish a software bill of materials*) | Open |
| **Studio local workspace isolation** | No Studio is shipped yet, [#388](https://github.com/mojo-molotov/figatellultimate/issues/388) | Planned |

## Out of scope

- Vulnerabilities inside a downstream user's own hosting provider, custom Next.js routes, third-party analytics, or CMS plugins.
- Malicious code deliberately executed inside a user's own `figatellultimate` config file or plugins.
- Denial of service against third-party deployment platforms.

## Review cadence

Review and update this threat model whenever:

- a new package or executable surface is added (for example, Studio),
- a new parser, template renderer, or external integration is introduced, or
- a security advisory affects one of the trust boundaries above.
