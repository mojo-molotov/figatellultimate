---
name: test-families
description: Write figatellultimate's tests in the right family and the right shape - scenarios in happy-dom on every push, the CLI's surface against the built binary, the same component files replayed in Chromium, Firefox and WebKit, the timing-heavy lab, type tests and fast-check properties - with what each family is for, how to write a test that is right in happy-dom and in a real browser, how to test a process and its signals, which test needs a build first, and the rules on timeouts, randomness and fixtures. Use this skill whenever you write, fix, move or review a test, add a regression test for a bug, a test passes in one environment and fails in another, a test is flaky or slow, or when the user asks how to test something here, even if they only say "add a test", "cover this" or "why does this fail in the browser".
---

# Writing tests here

`CLAUDE.md` states the rules: test from the outside, one test per behavior, inputs that differ from outputs, no per-test timeout, no network. This skill is about choosing where a test goes and writing it so that it holds in every place it runs. Whether a new test is needed at all comes first: the test-upkeep skill.

## Choose the family

| The behavior… | Family | File | Runs |
|---|---|---|---|
| of a pure function, a hook, a component's contract | scenarios | `__tests__/x.test.ts(x)` | `pnpm test`, every push (happy-dom for components) |
| that holds for a whole input space | property, in the scenarios | same file, `fc.assert` | every push, fixed seed |
| of a type: inference, an error a user must get | type test | `__tests__/x.test-d.ts` | `pnpm test` (typecheck mode) |
| a user meets on the command line: help, usage errors, output, exit code, signals | cli | `__tests__/x.cli.test.ts` | `pnpm test:cli` after `pnpm build`, every push |
| that depends on real layout, focus, keyboard, pointer | browsers | the component's ordinary test file | `pnpm test:browser`, weekly |
| that depends on timing under load (the watch under bursts, a race only repetition shows) | lab | `__tests__/x.lab.test.ts` | `pnpm test:lab`, weekly |
| of a file other software reads: the RSS feed, the sitemap | conformance | `tooling/conformance/__tests__/feed-sitemap.conformance.test.ts` | `pnpm test:conformance`, weekly, Docker running |
| of the example as a site: routes, metadata, navigation | example | `examples/next` scripts | `example:build`, `example:verify`, `example:browse` |

**Then choose the sites it is tried on.** Our example is one shape of site, and a scenario that copies it proves that shape alone. For anything the content, the configuration or the address can change, [references/site-shapes.md](references/site-shapes.md) lists the shapes, the values and the journeys that broke here.

A behavior lives in one family. The CLI's surface is not also tested in process; a component's layout is not mocked in happy-dom and checked again by a browser test of its own: the browser family replays the same file.

## Scenarios written once

When several implementations share a contract (two content sources, two URL adapters), the scenario is written once under `__tests__/scenarios/` and replayed through a small adapter interface, as `packages/core/src/__tests__/scenarios/collections.ts` is. A new implementation gets the whole suite by writing its adapter. When the contract is a standard that others implement, the implementations at hand are not enough: read what the standard allows, and replay the shape nobody here uses. Two schema libraries passed every scenario, both made of objects; the standard allows a function, which ArkType uses, and the build refused it.

## A component test right in happy-dom and in a browser

The browser family replays component files unchanged in Chromium, Firefox and WebKit. A test passing in happy-dom only has proved nothing about the browsers, and the weekly run will say so a week late.

- **Layout.** happy-dom lays nothing out: every `getBoundingClientRect` is empty, every element zero-sized. When a test gives boxes, it gives one to every element the code walks, not only to the one it expects: in a browser the others have real boxes, and one of them may lie under the pointer. Prefer reading the real box when the code only needs a point inside it.
- **Pointer.** A press outside a Radix modal needs `userEvent.setup({ pointerEventsCheck: 0 })`: the page under the modal takes no pointer events, as in a browser.
- **Waits.** Testing Library's `waitFor` and `findBy…` wait thirty seconds, set once in `tooling/async-timeout.setup.ts`. A change read after an event is read in a `waitFor`, never after a fixed pause. `vi.waitFor` is outside that setup: use Testing Library's, or give it `ASYNC_TIMEOUT`.
- **Server components.** An async server component is awaited through its element (`await element.type(props)`), behind a type guard rather than an assertion.
- **A missing browser API.** Complete the test's environment (an inert `IntersectionObserver`, a `matchMedia` that answers the query), never the component: a `typeof ResizeObserver` guard that only happy-dom needs is refused by lint (`tooling/boundaries/environment.ts`). Never stub an API as `undefined` to reach a branch no supported browser takes.
- **Event order.** A listener a component registers exists once it is mounted. A test that dispatches a window event (`popstate`, `resize`) renders first, as the page does.
- **DOM access.** The component under test reaches elements through refs; the test queries by role and accessible name, as a user finds them.

A module of Node imported at the top of such a file (`react-dom/server`) stops all its tests in the browsers while the pull request stays green: it turned `dev` red on the day of a batch, although the next line was written. Lint refuses it now (`tooling/boundaries/browser-tests.ts`).

Before pushing a component change, run its file in the browsers: `pnpm test:browser packages/ui/src/__tests__/x.test.tsx`.

### Mobile viewport height

Choose the measurement for the behavior being tested. Use an element’s `clientHeight` for its own overflow, and compare the root’s `clientHeight` with its `scrollHeight` for document travel. For a stable minimum page height, use `svh`. For a dialog or menu that must fit as browser bars move, use `dvh` with the equivalent `vh` fallback first. If zoom or the on-screen keyboard matters, record `visualViewport.height` and `offsetTop` alongside the layout measurements.

For an object anchored in the page, compare its document position (`getBoundingClientRect().top + scrollY`) before and after the bars retract. Use the same height reference for initial placement and subsequent positioning. Record `innerHeight`, root `clientHeight`, scroll position and viewport width at each transition. A change in height alone does not establish that the window was resized.

On a phone, scroll down and back up with the bars expanded and collapsed. Repeat after rotating and zooming. For navigation, record the outgoing position, destination URL and hash, then the position after layout settles and after Back. Report the browser, device and input method. An address also changes when a list is filtered, without a page opening: test that what a new page does (scroll, focus, announcement) stays out of it. Desktop viewport resizing exercises the resize path but cannot reproduce mobile browser chrome.

`pnpm iphone:check` reads the site in iOS Safari on a Mac's simulator, and `pnpm iphone:record` records what moves a page on a real phone, in any browser (`docs/guides/mobile-verification.md`). Neither is a test of the suite: once the cause is known, replay what the browser does in `browse.ts`. A page that opened at its end in Brave alone stayed unexplained until a phone was recorded; its toolbar, returning, put the old scroll back, and the scenario of forward links now does the same.

## A process and its signals

The CLI family runs the built binary in a real process through cli-testing-library (`render(process.execPath, [BIN, ...args])`), so it needs `pnpm build` first; `pnpm test:cli` runs it through Turborepo, which builds.

- A command a test spawns is checked by its effects a user sees: its output, its exit code, the files it writes.
- A signal test sends the signal, waits for the exit, then checks that every child is gone (`process.kill(pid, 0)` throws `ESRCH`). A child spawned through `sh -c` survives on Linux, whose `sh` is dash: the test catches it only on Linux, so the CI's Linux jobs matter as much as a local run on macOS.
- Windows has no POSIX signals; a test of them is skipped there with its reason, and Ctrl+C is described in the module's limitations.

## Tests that need a build

A test whose project a tool loads from `node_modules` (Content Collections loading a disposable config) gets the built package, as a user's project does. Its package's `test` task depends on that build in `turbo.json` (`@figatellultimate/cli#test` on `@figatellultimate/content-collections#build`), and `pnpm test:lab` and `pnpm test:coverage` build first. Never import a workspace package by its source path from such a project: `tooling/sources.ts` aliases sources for Vite only, and Node gets `dist`.

## Properties

Use a fast-check property where an invariant holds for a whole space: a total parser, a round trip, a URL reading. Hand-picked cases become the property's `examples`, checked first. The seed is fixed (`tooling/fast-check.setup.ts`); `FC_SEED=<n> pnpm test` explores another draw, and a counterexample it finds becomes an example. A generator that could produce a degenerate case (an empty list, an input equal to the output) is filtered, or the test asserts its precondition. Which property to choose, how one ends up checking nothing and how to read a counterexample are in `references/properties.md`: read it before writing or reviewing one.

## Files other software reads

The scenarios check the XML figatellultimate writes against what we believe is right; the conformance family checks it with tools that know nothing of us. It once found a sitemap whose dates the official schema refuses, in a file every scenario accepted. A copy of the example is built and served, then FreshRSS subscribes to it, the W3C's validator reads its feed, the official schema and a crawler its sitemap.

- Free tools only, run in containers on the machine, pinned (`tooling/conformance/*.Dockerfile`): never an online validator.
- Check the mapping itself (order, escaping, dates) in the package's scenarios: they run at every push, the conformance tests weekly.
- After a change to `feed.ts`, `sitemap.ts` or their routes, run `pnpm test:conformance` before pushing.

## Tests that read the source

A check that reads TypeScript source (the exports of an entry, the calls of a function) parses it with `ts.createSourceFile` and walks its nodes, without the type checker: a regular expression took the code of a JSDoc `@example` for an export, and missed destructurings (`export const { a } = …`), abstract classes and `export * as`. A check that looks for an API name in a document reads only its code (fenced blocks, line by line as Markdown reads them, and code spans), and not the paths in it: a name found as a word of prose ("format", "ok") or as a segment of `@figatellultimate/use-intl/format` would pass for documented. The same goes for any text with a grammar: a CSS rule moved by a regular expression lost the spaces inside `content: ' , '` and the focus style of `:is(:hover, :focus-visible)`; a Markdown fence inside another ended the block too early. Use the language's own parser, or refuse aloud the forms the pattern does not read. A regular expression stays fine for a file's text that is not code, or for code Vitest transforms before the test reads it, where the patterns must allow its rewriting (quotes, spacing, `(0, …)(` calls).

## Severity

Allure sorts the reports by severity, read from the end of a test's title: `@allure.label.severity:critical`. A title without one is its own slice on the severity chart ("no severity"); the result badge falls back to normal. Most scenario tests carry none. A suite that is one failure mode, such as the watch lab, puts the label on the title the report reads. Judge what a user of the site loses when the behavior breaks, never copy the severity of the test above:

- `blocker`: no site builds.
- `critical`: a wrong or missing page, content published that should not be, a lost or overwritten file, a leaked path, an injection, a page the keyboard cannot use.
- `minor`: a detail of presentation.
- `trivial`: the repository's own housekeeping.

The label comes after the behavior, which must read well without it.

## Allure tags

Open **Tags** in any report, including one built with `pnpm allure`. Each test already has an area. The shared reporter in `tooling/allure.ts` assigns `build`, `content`, `i18n`, `navigation`, `scaffold`, `search`, `site` or `ui` by package and `tooling` to repository tests. Give a new package an area there. Type tests also get `types`, so readers can recognize the ones Vitest includes even in a run filtered by name.

Add a tag when someone filtering across packages or within a large suite would want that subset. Reuse an area where it fits, for example `search` for the CLI's indexing tests. Use `accessibility` for keyboard, focus, assistive technology or reduced motion, `watch` for rebuilds on file changes, `seo` for indexing and metadata, `docs` for documentation checks and `codeql` for the rule results. Reserve `security` for the selection below.

Put the annotation at the end of the individual test title, after any severity. Allure reads the title passed to `it`, including `it.each`, and strips the annotations from the displayed name. A `describe` title stays in the suite path.

```ts
it('returns focus to the trigger when the menu closes @allure.label.severity:critical @allure.label.tag:accessibility', async () => {
  // ...
});
```

## Security

A test of hostile input carries `@allure.label.tag:security` at the end of its title, after its severity: a text that could close its element or open a script, a path out of its folder, an address with another scheme, a header, a workflow's trust. It stays beside the code it checks and runs at every push; the label also puts it in the weekly Security report, next to CodeQL's rules (`security.yml`). At every push, CI also runs Semgrep (`pnpm scan:code`), zizmor (`pnpm scan:workflows`) and an install through Socket's firewall; a finding that is wrong is silenced on its line, with its reason (`nosemgrep: <rule> -- …`, `zizmor: ignore[<audit>] …`). Give the hostile text itself as the input, and check both that it did nothing and that the legitimate text came through whole.

## Configuration

The tests' configuration stays plain: what Vitest and Allure document, never a layer of our own over them, and nothing lists test files by path.

## Fixtures

Disposable file trees are generated at test time with `@japa/file-system`, never committed (the boundaries lint fixtures excepted). A test asserts its precondition when the tree could be empty, so that a loop over nothing cannot pass.

## Running

```sh
pnpm vitest run --project <package> <file>    # one package's scenarios
pnpm test                                     # every package, through Turborepo
pnpm test:cli                                 # the CLI's surface, built first
pnpm test:browser <file>                      # Chromium, Firefox, WebKit
pnpm test:lab                                 # the lab, built first
pnpm test:security                            # the tests labeled as security, in every package
pnpm test:conformance                             # the feed and the sitemap in outside tools, Docker running
pnpm test:coverage                            # a report on the pure code, never a threshold
```

`references/sources.md` lists what this draws on.
