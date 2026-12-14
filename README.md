# figatellultimate

Typed MDX content in folders, translated, for Next.js sites: the routes, the URLs of every locale and typed getters are generated from the folders, and a mistake in the content fails the build with its fix.

> **Status: pre-release.** No package is on npm yet.

```sh
npm create figatellultimate@latest
```

## What it does

- **Content in folders, types from them.** `figatellultimate build` reads the MDX and writes typed modules (`getPage`, `getBlogPost`…): asking for an entry that does not exist is a type error.
- **Translations required by the content.** A new category or tag breaks the typecheck of every locale until its name is translated.
- **Diagnostics.** Every problem in the content says where, why and how to fix it, all at once.
- **Faceted listings.** Filters, sorts and pagination whose state lives in a short URL.
- **Local search.** The built site indexed with Pagefind, one bundle per locale with its stemming.

## Packages

| Package | Holds |
| --- | --- |
| [`create-figatellultimate`](packages/create-figatellultimate) | `npm create figatellultimate`: a new site |
| [`@figatellultimate/cli`](packages/cli) | The `figatellultimate` command: build, check, watch, search, add, migrate |
| [`@figatellultimate/core`](packages/core) | The content model: locales, collections, taxonomies, presets, diagnostics |
| [`@figatellultimate/content-collections`](packages/content-collections) | Frontmatter, schemas and MDX through Content Collections |
| [`@figatellultimate/next16`](packages/next16) | Next.js 16 pages and routes, and a kit that assembles a whole site |
| [`@figatellultimate/site`](packages/site) | Metadata, sitemap, feeds, structured data and the blog's listings, without a framework |
| [`@figatellultimate/use-intl`](packages/use-intl) | Translators typed by the generated messages |
| [`@figatellultimate/facets`](packages/facets) | Faceted listings with their state in the URL, and their React components |
| [`@figatellultimate/search`](packages/search) | Local search: a client, a hook and a search dialog |
| [`@figatellultimate/ui`](packages/ui) | A minimal design system: navbar, locale switcher, cards, table of contents |
| [`@figatellultimate/themes`](packages/themes) | Layouts and palettes, one stylesheet each |
| [`@figatellultimate/visual-effects`](packages/visual-effects) | Decorative effects on desktops |
| [`@figatellultimate/toc`](packages/toc) | The table of contents model |
| [`@figatellultimate/codegen`](packages/codegen) | The generator of `.figatellultimate/` |
| [`@figatellultimate/messages`](packages/messages) | The checks of every locale's messages |
| [`@figatellultimate/pagefind`](packages/pagefind) | The Pagefind indexing |
| [`@figatellultimate/fs-node`](packages/fs-node) | Node's file system: content listing, generated files |
| [`@figatellultimate/scaffold`](packages/scaffold) | The features of a project, resolved into files |
| [`@figatellultimate/dismiss`](packages/dismiss) | Internal: popups closed by a tap on their trigger stay closed |

[`examples/next`](examples/next) is a site built with every package.

Node.js 24 or later, ESM only.

## Contributing

```sh
pnpm install
pnpm check   # format, lint, boundaries, dead code, typecheck, tests, build, package checks
```

The design is documented in the code: each module opens with its decisions and invariants, each export carries its JSDoc, and the tests check the rest. Package roles and their allowed dependencies: [`tooling/boundaries/roles.ts`](tooling/boundaries/roles.ts). Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

Each pull request runs the tests of every package and of the command line, on Linux and Windows. Real browsers, the watch under bursts of changes, the example's build and the load test run weekly. Reports of `main`: [tests](https://mojo-molotov.github.io/figatellultimate/ci/), [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/), [real browsers](https://mojo-molotov.github.io/figatellultimate/browsers/), [watch lab](https://mojo-molotov.github.io/figatellultimate/watch-lab/), [benchmarks](https://mojo-molotov.github.io/figatellultimate/benchmarks/), [all reports](https://mojo-molotov.github.io/figatellultimate/).

Lighthouse audits the example's production build weekly and on demand. The [Lighthouse report](https://mojo-molotov.github.io/figatellultimate/lighthouse/) keeps the last five runs. Each run's GitHub Actions artifact contains the HTML and JSON reports for each page and device profile.

## License

[MIT](LICENSE)
