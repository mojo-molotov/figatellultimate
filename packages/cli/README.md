# @figatellultimate/cli

Build, validate and watch figatellultimate content from the command line.

Run commands from the folder containing `figatellultimate.config.ts`. Start with `pnpm exec figatellultimate check` to see diagnostics before writing any files.

## Installation

```sh
pnpm add -D @figatellultimate/cli
```

Node.js 24 or later, ESM only.

## Usage

```sh
pnpm exec figatellultimate build                       # write .figatellultimate/; exit 1 on a content error
pnpm exec figatellultimate check                       # the same analysis, nothing written
pnpm exec figatellultimate watch                       # build, then again on every change
pnpm exec figatellultimate dev -- next dev             # watch, and next dev once the content is built
pnpm exec figatellultimate search --site .next/server/app --out public/pagefind --locale-folders
pnpm exec figatellultimate add search                  # add a feature to the project
pnpm exec figatellultimate migrate default-locale en   # print the plan; --write applies it
pnpm exec figatellultimate completions zsh             # print completions (bash, zsh, fish, powershell)
```

`figatellultimate --help` lists every option.

## Output modes

- **Terminal UI** (default in an interactive TTY outside CI): spinners, grouped notes, and ANSI colors via `node:util` `styleText`.
- **Plain text** (automatic in CI, redirected pipes, or when `NO_COLOR` is set): unstyled lines safe for logs on macOS, Linux, and Windows.
- **`-q, --quiet`**: suppresses progress, info, warnings, and summaries; prints errors only.
- **`--json`** (`build`, `check`, `inspect`, `search`): emits one JSON document at the end of the run, including usage and configuration errors (mutually exclusive with `--quiet`).

## Exit codes

| Code | Meaning                                                                                                   |
| ---- | --------------------------------------------------------------------------------------------------------- |
| `0`  | Success (no errors).                                                                                      |
| `1`  | Content or analysis errors found.                                                                         |
| `2`  | Invalid CLI usage or configuration.                                                                       |
| `3`  | Unexpected failure.                                                                                       |

`dev` exits with the child command's exit code when the command stops on its own.

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/cli` | The command line, run from code (`main`) |
| `@figatellultimate/cli/next` | The Next plugin: `next dev` runs the watch, `next build` builds first (`withFigatellultimateNext`) |

## License

MIT
