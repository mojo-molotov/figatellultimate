# Starter templates plan

Principles for adding optional starter templates beyond the default `create-figatellultimate` scaffold (`#346`).

## Principles

- **Keep the default scaffold small:** additional starters (for example, docs-first, blog-first, minimal landing page) remain opt-in flags rather than bloating the default output.
- **Share core bricks:** reuse the same scaffold bricks and version pinning (`tooling/scaffold-versions.ts`) so templates never drift apart.
- **Verified in CI:** every shipped starter must install, typecheck, build, and pass offline CLI surface tests before release.
- **Clear documentation:** list each starter's purpose, included collections, and customization entry points in the CLI help output.
