# README templates

## Contents

- Published package
- Private package
- Root README
- Example app
- Package description

## Published package

````md
# @figatellultimate/<name>

<The manifest's description, word for word: one sentence, what the package gives its user.>

<One to three sentences: what it does in practice, who runs it (the CLI, the kit), what it pairs with.>

## Installation

```sh
pnpm add @figatellultimate/<name> <required peers>
```

Node.js 24 or later, ESM only.

## Usage

```ts
<A runnable example from the package's JSDoc @example: imports, the main call, the result in a comment.>
```

<Optional: one or two sentences for what the example cannot show (an optional peer, `--help`).>

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/<name>` | <A few words, naming the main exports> |
| `@figatellultimate/<name>/<entry>` | <A few words> |

## License

MIT
````

The Entries section exists exactly when `exports` has more than one entry (`./package.json` aside); the test checks that it lists them all. A tool used at build time installs with `-D`.

Example, `@figatellultimate/search`:

````md
# @figatellultimate/search

Local search for figatellultimate sites over Pagefind bundles: a headless client, a React hook and an accessible search dialog.

It searches the bundles `figatellultimate search` writes, one per locale, in the browser: no server.

## Installation

```sh
pnpm add @figatellultimate/search react react-dom
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { createSearch } from '@figatellultimate/search';

const search = createSearch({ locale: 'fr', collections: ['pages', 'blog'] }); // loads /pagefind/fr/pagefind.js
const page = await search.query('chevaux', { collections: ['blog'], sort: 'date-desc' });
```

React and React DOM are needed only for `@figatellultimate/search/react`.
````

A command-line package shows commands instead of code, one per line with a comment, and points to `--help` for the options.

## Private package

Title, description, then why it is private and where it ends up ("bundled into `@figatellultimate/facets` and `@figatellultimate/search` at build time"), and one example for the contributor. No installation section: nobody can install it.

## Root README

Concise: the documentation site holds the rest.

1. The centered logo and the tagline, then a rule.
2. "Documentation": the site's link.
3. "Architecture": one sentence and the link to the dependency graphs, drawn by `pnpm graphs`.
4. "Quality reports": a subheading per kind of test (Unit, integration and functional; End-to-end and acceptance; Performance; Security; Conformance and interoperability), a list of links under each, then the index of all reports. A report published by a workflow appears here. Lighthouse is under Conformance: it audits accessibility, SEO and good practices as well as speed. The other kinds are [Atlassian's](https://www.atlassian.com/continuous-delivery/software-testing/types-of-software-testing), where a load test is a performance test.
5. "License".

## Example app

What the app shows and with which versions; its commands, each with a comment; a "Map" table of its folders with a few words each; then what a reader needs that the code does not say (how to try another rendering mode, its limitations). No file-by-file inventory: the module headers hold that.

## Package description

The `description` of `package.json`, also the README's first paragraph:

- one sentence, at most about 160 characters, so that npm's search results show it whole;
- what the package gives its user, starting with what it is ("The Pagefind adapter of figatellultimate: …", "Local search for figatellultimate sites …");
- no architecture vocabulary (port, pure core, composition root), no list of exports, no backticks (npm shows them raw).
