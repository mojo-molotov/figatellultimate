# Supported versions matrix

Current runtime, framework and operating system versions exercised by CI in this repository.

## Runtimes and tooling

| Component | Requirement / pinned version | Source of truth |
| --- | --- | --- |
| **Node.js** | `>=24` (CI tests Node `24` and `26`) | [`package.json`](../../package.json), [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) |
| **pnpm** | `12.18.0` | [`package.json`](../../package.json) (`packageManager`) |
| **TypeScript** | `6.0.3` | [`package.json`](../../package.json) (`devDependencies`) |

## Example app stack

| Package | Version | Source of truth |
| --- | --- | --- |
| **Next.js** | `16.4.6` | [`examples/next/package.json`](../../examples/next/package.json) |
| **React / React DOM** | `19.3.1` | [`examples/next/package.json`](../../examples/next/package.json) |

## Operating systems verified in CI

| OS | Workflow |
| --- | --- |
| **Linux** (`ubuntu-latest`) | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (Node `24` and `26`) |
| **Windows** (`windows-latest`) | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (Node `24` and `26`) |
| **macOS** | [`.github/workflows/macos.yml`](../../.github/workflows/macos.yml) (Node `24` and `26`) |

## Security fixes

Per [SECURITY.md](../../SECURITY.md), only the latest release of each package receives security fixes.
