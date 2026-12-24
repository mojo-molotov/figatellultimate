---
name: verify
description: Try a change of figatellultimate by running it as a user does - the example site in a browser, the command, a project created from the packages, a component, a published report - from a fresh clone, without a screen, with test data only. Use this skill whenever a change is about to be committed, called done or put in a pull request, or when asked to run, start, try or check the project for real.
---

# Verify by using it

Tests say that the code does what its author thought of. This says what a person meets. Pick the rows the change touches; run nothing else.

## Once per clone

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox webkit   # only for a browser
```

`pnpm run doctor` says what the machine lacks. Everything below runs without an account, a key or a network call to a service of ours.

## What to run

| The change touches | Run | Look at |
| --- | --- | --- |
| a page, a route, the content, a package the site uses | the example site, below | the page, on a phone's width and a desktop's |
| a component | `pnpm test:browser` | the component on a page of the example too |
| the command | `node ../../packages/cli/dist/bin.js <command>`, in `examples/next` | what it prints, its exit code, the files it wrote |
| what `npm create figatellultimate` or `add` writes | "A real run" of the `scaffold-brick` skill | the created site, built and opened |
| a published report | the report, below | the page, with the keyboard, in both themes |
| what npm publishes | `verification.md` of the `npm-release` skill | the packed files, installed elsewhere |

Commands run what `dist/` holds: build the package first (`pnpm turbo run build --filter=<package>`), or the old code is what you try.

## The example site

```sh
pnpm --filter figatellultimate-example-next example:build    # its content is the test data
pnpm --filter figatellultimate-example-next example:verify   # the HTML: addresses, metadata, sitemap, feeds
pnpm --filter figatellultimate-example-next example:browse   # its scenarios, in Chromium; starts and stops the site
```

To look by yourself, `pnpm --filter figatellultimate-example-next exec next start -p 3100`, then a script with Playwright: open the page, do what the change is for, read the result, take a screenshot and look at it. Stop the server you started, by its process.

## A report

With the data of its last publication, never invented:

```sh
git fetch origin reports/<family>
git archive FETCH_HEAD <family>/runs | tar -x -C <folder>
node tooling/reports-index.ts page --family <family> --title <title> \
  --markdown <folder>/<family>/runs/<run>/report.md --assets <folder>/<family>/runs/<run>/files \
  --dir <folder>/page/<family>
```

Then open `<folder>/page/<family>/index.html`. Benchmarks and CI publish other files: the `report-dashboards` skill has them.

## Say what was seen

Give the command, what was looked at, and what it showed. Name apart what was not tried and why: a screen reader and a real phone belong to a person. A failure is fixed, then the same steps are run again, from the first.
