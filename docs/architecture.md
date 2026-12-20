# Architecture guide

A one-sitting overview of the 19 workspace packages, their dependencies, and how a content change flows from the CLI to a built Next.js site.

For the enforced boundary rules, see [`.dependency-cruiser.mjs`](../.dependency-cruiser.mjs) and [ADR 0001](adr/0001-layered-package-architecture.md). For live visual dependency graphs, visit the [dependency graphs](https://mojo-molotov.github.io/figatellultimate/graphs/) report.

## Packages

| Package                                | Responsibility                                                                                                                                             | Workspace dependencies                                                                                  |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `@figatellultimate/core`               | The content model: locales, collections, taxonomies, presets, URLs, and diagnostics, declared as data and checked.                                         | —                                                                                                       |
| `@figatellultimate/dismiss`            | Keeps a popup closed after a tap on its own trigger and once its page is left. Private, bundled into `facets`, `search`, and `ui`.                         | —                                                                                                       |
| `@figatellultimate/facets`             | Faceted collections: filters, sorts, and pagination whose state lives in the URL, with accessible React components.                                        | —                                                                                                       |
| `@figatellultimate/themes`             | Themes: a base, layouts, and palettes, one stylesheet each, over the design system and effects.                                                            | —                                                                                                       |
| `@figatellultimate/toc`                | The table of contents: the tree of an entry's headings and the heading being read, without the DOM.                                                        | —                                                                                                       |
| `@figatellultimate/use-intl`           | The `use-intl` adapter: translators typed by the generated messages, and messages precompiled for the browser.                                             | —                                                                                                       |
| `@figatellultimate/fs-node`            | The Node.js filesystem adapter: lists the content's files and writes the generated ones.                                                                   | `core`                                                                                                  |
| `@figatellultimate/messages`           | Message checks: required keys, ICU syntax, plurals, and arguments of every locale, as diagnostics.                                                         | `core`                                                                                                  |
| `@figatellultimate/pagefind`           | The Pagefind adapter: indexes the built pages, one bundle per locale with its stemming.                                                                    | `core`                                                                                                  |
| `@figatellultimate/search`             | Local search over Pagefind bundles: a headless client, a React hook, and an accessible search dialog.                                                      | `core`                                                                                                  |
| `@figatellultimate/content-collections` | The Content Collections adapter: frontmatter, schemas, and MDX by Content Collections; structure and diagnostics by figatellultimate.                     | `core`, `toc`                                                                                           |
| `@figatellultimate/codegen`            | The code generator: turns the analyzed content into the typed modules of `.figatellultimate/`.                                                             | `core`, `messages`                                                                                      |
| `@figatellultimate/scaffold`           | The scaffolding engine: the features a project is made of, declared as data, resolved into a plan of files and packages.                                   | `core`, `themes`                                                                                        |
| `create-figatellultimate`              | Creates a figatellultimate site: Next.js 16, typed MDX content in folders, translated, with the chosen sections and features.                              | `core`, `scaffold`                                                                                      |
| `@figatellultimate/visual-effects`     | Decorative effects: a glow under the cursor, sparkles in the margins, and cards lit under the mouse (desktops only).                                       | `facets`                                                                                                |
| `@figatellultimate/site`               | Framework-free site helpers: metadata, sitemap, breadcrumbs, structured data, feeds, `llms.txt`, and blog listings.                                        | `core`, `facets`                                                                                        |
| `@figatellultimate/ui`                 | A minimal design system: navbar generated from content, locale switcher, appearance picker, and one stylesheet of tokens.                                  | `facets`, `site`, `toc`                                                                                 |
| `@figatellultimate/cli`                | The `figatellultimate` command: builds and checks content, watches it, indexes the built site for search, adds features, and migrates locales.             | `codegen`, `core`, `fs-node`, `messages`, `pagefind`, `scaffold`                                        |
| `@figatellultimate/next16`             | The Next.js 16 adapter: metadata, sitemap, pages, and routes from the generated modules, and a kit that assembles a whole site.                            | `core`, `facets`, `fs-node`, `search`, `site`, `themes`, `toc`, `ui`, `use-intl`, `visual-effects`      |

## Data flow: from CLI to generated site

```mermaid
flowchart LR
  CLI["@figatellultimate/cli"] --> FS["@figatellultimate/fs-node"]
  CLI --> CC["@figatellultimate/content-collections"]
  FS --> CORE["@figatellultimate/core"]
  CC --> CORE
  CORE --> MSG["@figatellultimate/messages"]
  CORE --> GEN["@figatellultimate/codegen"]
  MSG --> GEN
  GEN --> OUT[".figatellultimate/ (typed modules)"]
  OUT --> NEXT["@figatellultimate/next16"]
  SITE["@figatellultimate/site"] --> NEXT
  UI["@figatellultimate/ui"] --> NEXT
  THEMES["@figatellultimate/themes"] --> NEXT
  NEXT --> BUILD["Next.js build"]
  BUILD --> PF["@figatellultimate/pagefind"]
  PF --> SEARCH["@figatellultimate/search"]
```

1. **Discover & parse:** `cli` uses `fs-node` to list content files and `content-collections` to parse frontmatter, schemas, and MDX bodies.
2. **Validate & assemble:** `core` checks locales, collections, taxonomies, and URLs, producing structured diagnostics; `messages` checks ICU translations.
3. **Generate:** `codegen` emits typed modules under `.figatellultimate/` (written via `fs-node`).
4. **Render:** `next16` composes `site`, `ui`, `themes`, `facets`, `toc`, `use-intl`, `search`, and `visual-effects` into Next.js App Router pages, metadata, sitemaps, feeds, and `llms.txt`.
5. **Index:** after `next build`, `cli` invokes `pagefind` to emit per-locale search bundles consumed by `search`.

## Dependency rules

- Rules are enforced in CI by `pnpm depcruise` using `.dependency-cruiser.mjs` (for `packages` and `tooling`) and `.dependency-cruiser.example.mjs` (for `examples/next`).
- Pure packages (`core`, `messages`, `toc`, `facets`, `dismiss`) must not depend on Node.js globals (including `globalThis.process`) or framework packages.
- Dependency cycles and upward imports from lower layers to higher layers fail CI.
- `@figatellultimate/dismiss` is private and bundled directly into `facets`, `search`, and `ui` rather than published to npm.
