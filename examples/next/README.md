# Next.js example

Run the bilingual site from the repository root after `pnpm install`.

```sh
pnpm --filter figatellultimate-example-next dev
```

Open [the French home page](http://localhost:3000/) or [the English one](http://localhost:3000/en). Edit a page in [content/](content/) or change collections and navigation in [figatellultimate.config.ts](figatellultimate.config.ts).

## Verify a production build

```sh
pnpm --filter figatellultimate-example-next example:build
pnpm --filter figatellultimate-example-next example:verify
pnpm --filter figatellultimate-example-next example:browse
pnpm --filter figatellultimate-example-next example:ocarina
```

`example:ocarina` opens the pages in every look and on every screen, several browsers at a time, with [Ocarina](https://github.com/mojo-molotov/ocarina). It requires [uv](https://docs.astral.sh/uv/), which installs Python and Ocarina from [the lockfile](ocarina/uv.lock). Add `--tag phone` or `--only <id>` to run a part of it. Each test leaves its story in pictures: open `ocarina/.reports/dashboard/index.html`, which keeps the last three runs.

The build generates the search index. Run `pnpm --filter figatellultimate-example-next exec next start` to try search with Ctrl+K or ⌘K. Landing pages are excluded.

To test Cache Components, set `CACHE_COMPONENTS=1` for the build and every subsequent check. See [package.json](package.json) for other scripts and [the load test](scripts/load-test.ts) for benchmark options. The load test requires hyperfine 2.
