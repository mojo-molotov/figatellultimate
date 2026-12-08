# Faults found in this repository's READMEs

Each fault, how it showed, and its fix. The first six were wrong facts; the others made true facts hard to use.

## Contents

- Install a private package
- A dependency listed as a peer
- Commands missing
- Root table out of step
- Half a description
- An example that does not compile
- The export list
- Architecture vocabulary
- The reader addressed
- A footer on every page
- A file inventory

## Install a private package

`@figatellultimate/dismiss` is `private` and bundled into two packages at build time, but its README said `pnpm add @figatellultimate/dismiss`, and the root table listed it with its entries as a package to use. A private package's README says it is internal, and where it ends up.

## A dependency listed as a peer

`@figatellultimate/ui` told readers to `pnpm add @figatellultimate/ui react radix-ui`. `radix-ui` is a dependency, installed with the package; its peers are `react` and `react-dom`, and `react-dom` was missing. Read `peerDependencies` and `peerDependenciesMeta` before writing the install line.

## Commands missing

The CLI's README showed `build`, `watch`, `search` and `migrate`; `check` and `add` existed and were not there. Read `--help` when writing about a command line.

## Root table out of step

The root README's packages table missed `@figatellultimate/scaffold` and `create-figatellultimate`, the package a new user runs first. Now checked by `readmes.test.ts`.

## Half a description

`@figatellultimate/fs-node`: "lists content paths for the PathLister port", while it also writes the generated files. `@figatellultimate/site`: "metadata, sitemap and static params", while it also builds breadcrumbs, feeds, structured data, `llms.txt` and the blog's listings. A description is reread whenever a package gains a module.

## An example that does not compile

```tsx
// Before: `navigationOf` from nowhere, and a `…` that is no code.
<Navbar items={navigationOf(locale)} current={url} t={t} labels={{ nav: 'Navigation', menu: 'Menu' }}>
<Collector><EntryCard … /></Collector>;

// After: the generated module named, and the placeholder replaced by prose.
import { navigationOf } from '#figatellultimate/navigation';
```

Other cases: `defineCollection` and `defineConfig` used without their import, a config missing a required option (`splitRoutes`), a route factory missing a required one (`toMarkdown`). `readme-examples.mjs` finds all of them.

## The export list

```md
<!-- Before -->
- **`@figatellultimate/facets/react`**: React hooks (`useFacetedCollection`, `usePagedCollection`, `useResponsiveBatches`,
  `useBatchPagination`, `useHistoryUrl`), accessible unstyled components (`FacetOptions`, `SortSelect`, `Pagination`,
  `PageSelect`, `ListingOptions`, `FacetsReset`, `ResponsiveBatchList`, `BatchPagination`, …), resilient lazy helpers…

<!-- After -->
| `@figatellultimate/facets/react` | Hooks (`useFacetedCollection`, `usePagedCollection`) and unstyled accessible components (`FacetOptions`, `SortSelect`, `Pagination`) |
```

The next16 README listed about forty names in two bullets. A list like this is out of date at the next rename and helps nobody choose; the editor shows every export with its JSDoc.

## Architecture vocabulary

"The pure core of figatellultimate … without any I/O", "the ContentSource port", "composition roots". These are true and matter to a contributor, in the module headers. A user reads what the package does for them: "The content model of figatellultimate: locales, collections, taxonomies, presets, URLs and diagnostics, declared as data and checked."

## The reader addressed

"What it aims to give you", "derived from your content", "the bricks you choose". The project's documentation does not address the reader; neither do its READMEs. Checked by `readmes.test.ts`.

## A footer on every page

Every package README ended with links to the repository-wide test report and coverage, the same two links on eighteen pages, none about the package. They now appear once, in the root README.

## A file inventory

The example's README held a table of fifteen rows whose cells ran to fifty words, naming every route file and what it re-exports. It was accurate but unreadable, and missed two scripts. A map of folders, a few words each, tells a contributor where to look; the module headers say the rest.
