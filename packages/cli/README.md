# @figatellultimate/cli

The figatellultimate command: builds and checks the content, watches it, indexes the built site for search, adds features and migrates locales.

It reads `figatellultimate.config.ts`, writes the typed modules of `.figatellultimate/`, and reports every content problem with its file, its reason and its fix.

## Installation

```sh
pnpm add -D @figatellultimate/cli
```

Node.js 24 or later, ESM only.

## Usage

```sh
figatellultimate build                       # write .figatellultimate/; exit 1 on a content error
figatellultimate check                       # the same analysis, nothing written
figatellultimate watch                       # build, then again on every change
figatellultimate search --site .next/server/app --out public/pagefind --locale-folders
figatellultimate add search                  # add a feature to the project
figatellultimate migrate default-locale en   # print the plan; --write applies it
```

`figatellultimate --help` lists every option.

## License

MIT
