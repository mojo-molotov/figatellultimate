# Tool design guidelines for agent scripts and MCP integrations

Guidelines for writing typed helper scripts (under `tooling/` or `.claude/skills/`), agent-facing CLI commands, and any future MCP tools so agent runs stay fast, accurate, and bounded in context.

## Core principles

1. **Narrow, verb-first responsibility.** Name each script or tool after the single job it performs (for example `ci-report.mts` for CI triage rather than a generic GitHub wrapper). Avoid overlapping tools that force agents to guess which one to call.
2. **Explicit, minimal parameter schemas.** Accept typed flags (`node:util` `parseArgs` or validated schemas) with sensible defaults, clear help/error messages, and explicit bounds (such as `--lines 30`).
3. **Filter and summarize before returning.** Shape raw API responses and logs in code instead of dumping full payloads into model context. Strip ANSI colors, timestamps, and boilerplate noise; return structured verdicts and counts.
4. **Actionable errors.** Include *what failed*, *why*, and the *exact next command* to inspect omitted details or recover (for example, printing the `gh api` endpoint for raw logs when a regex misses a tool's error format).
5. **Typed scripts before new MCP dependencies.** Prefer small, versioned Node/TypeScript scripts that run locally with existing CLI tools (`git`, `gh`, `pnpm`) over adding persistent MCP servers whose schemas consume context on every turn. When MCP tools are introduced later, load schemas on demand rather than eagerly exposing every tool.
6. **Keep local data local.** Never transmit local files, credentials, or full command histories to external services from a helper script. Return only the minimal summary needed for the task (see the [no-telemetry policy](../guides/telemetry.md)).

## Case study: `ci-report.mts`

[`.claude/skills/ci-triage/scripts/ci-report.mts`](../../.claude/skills/ci-triage/scripts/ci-report.mts) applies these principles to large GitHub Actions runs:

- **Bounded output:** fetches `actions/jobs/<id>/logs` whole in Node (`maxBuffer` 256 MB), filters with `ERROR` and excludes `NOISE` (stack frames, passing lines, blank lines), strips timestamps/colors, and caps printed lines with `--lines` (default `30`).
- **Structured verdict:** separates `infra` failures (runner never acquired, or cancelled before any step ran) from real test/build `failure`s so callers do not waste turns debugging code for a runner outage.
- **Polling built in:** `--wait` polls until every run finishes, replacing ad-hoc shell loops.
- **Retrieving omitted details:** its header documents the exact fallback (`gh api repos/{owner}/{repo}/actions/jobs/<id>/logs`) when an error format does not match the built-in regex patterns.
